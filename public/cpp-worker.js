/* Clang 22.1.8 C++20 WASI Worker — Unified Protocol v4 + Protocol v3 + Legacy compatibility. */
const BASE = new URL("cpp-runtime/v0.3.0/", self.location.href).pathname;
const LIMIT = 50000;
const PROTOCOL_V4 = 4;
const PROTOCOL_V3 = 3;
const MAX_WARM_COMPILES = 40;
const MAX_ARTIFACT_CACHE = 32;
const CPP_SHA256 = Object.freeze({
  "runtime-manifest.v1.json": "1420808d0391ff2d8a2fdf2a9f6bbce8f728e06b1ed1651029ed80b226101444",
  "bin/memfs.wasm.gz": "cbca9e27ceafbca840603a39fc71e4f83bfb085237c8eab84fd0401ac76806c7",
  "bin/clang.wasm.gz": "b1174438d9a67b7ff11e623541b9a0572c024a9e798084b9b021dd9da2da0874",
  "bin/lld.wasm.gz": "f842a9b5df3c6d326f0260bfd313c11c2e22bc8b8ae0387deede9a4af55779cd",
  "bin/sysroot.tar.gz": "195e8083bace1baf86014f134a210db354cd77825988eaac7d262161cf496c4f",
  "clang-wasm-toolchain.global.js": "dfc2459e4e99d2b3e57485c68a129b4ebb1e7e24c0f8d15a070e114a029831f5",
});

async function sha256Hex(buffer) {
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

let toolchain;
let toolchainPromise = null;
let toolchainScriptLoaded = false;
let announcedDownload = false;
let warmCompiles = 0;
let busy = false;
let activeInput = null;
let precompileTask = null;
const artifactCache = new Map();

// Cache pinned same-origin toolchain assets in Cache Storage; deny all other network access.
const nativeFetch = self.fetch.bind(self);
const nativePostMessage = self.postMessage.bind(self);
self.fetch = async (input, options) => {
  const url = new URL(
    typeof input === "string" || input instanceof URL
      ? input.toString()
      : (input.url ?? input.href),
    self.location.href,
  );
  const method = options?.method ? String(options.method).toUpperCase() : "GET";
  if (
    method !== "GET" ||
    url.origin !== self.location.origin ||
    !url.pathname.startsWith(BASE)
  ) {
    throw new Error("Network access is unavailable in the C++ playground.");
  }
  const relPath = url.pathname.slice(BASE.length);
  const expectedHash = Object.hasOwn(CPP_SHA256, relPath) ? CPP_SHA256[relPath] : null;
  let cache;
  try {
    cache = await caches.open("formethods-cpp-v0.3.0");
    const hit = await cache.match(url.href);
    if (hit) {
      if (expectedHash) {
        const cachedBytes = await hit.arrayBuffer();
        if ((await sha256Hex(cachedBytes)) === expectedHash) {
          return new Response(cachedBytes, { headers: hit.headers });
        }
        await cache.delete(url.href).catch(() => {});
      } else {
        return hit;
      }
    }
  } catch {
    /* HTTP cache remains available. */
  }
  if (!announcedDownload) {
    announcedDownload = true;
    nativePostMessage({ protocol: PROTOCOL_V4, type: "downloading" });
  }
  const response = await nativeFetch(url.href, options);
  if (!response.ok) {
    throw new Error(`Runtime asset ${url.pathname}: HTTP ${response.status}`);
  }
  if (expectedHash) {
    const bytes = await response.arrayBuffer();
    if ((await sha256Hex(bytes)) !== expectedHash) {
      throw new Error(`C++ runtime asset integrity check failed: ${relPath}`);
    }
    const verified = new Response(bytes, { headers: response.headers });
    if (cache) {
      try {
        await cache.put(url.href, verified.clone());
      } catch {
        /* Storage quota is not a compilation failure. */
      }
    }
    return verified;
  }
  if (cache) {
    try {
      await cache.put(url.href, response.clone());
    } catch {
      /* Storage quota is not a compilation failure. */
    }
  }
  return response;
};

function extractCppErrorLine(diagnostics) {
  if (!diagnostics) return null;
  const match = String(diagnostics).match(/(?:^|\n)main\.cpp:(\d+):\d+:\s*(?:fatal )?error:/);
  return match ? Number(match[1]) : null;
}

function ensureToolchain() {
  if (toolchain) return Promise.resolve(toolchain);
  if (!toolchainPromise) {
    toolchainPromise = (async () => {
      try {
        if (!toolchainScriptLoaded) {
          importScripts(`${BASE}clang-wasm-toolchain.global.js`);
          toolchainScriptLoaded = true;
        }
        const created = await self.clangWasmToolchain.createToolchain({
          baseUrl: new URL(BASE, self.location.href).href,
          maxAssetBytes: 128 * 1024 * 1024,
        });
        const runtime = created.runtime;
        const originalRun = runtime.run.bind(runtime);
        runtime.run = (module, out, ...args) =>
          originalRun(
            module,
            out,
            ...args,
            ...(args[0] === "wasm-ld" ? ["--max-memory=134217728"] : []),
          );
        toolchain = created;
        return created;
      } catch (err) {
        toolchainPromise = null;
        throw err;
      }
    })();
  }
  return toolchainPromise;
}

function getCachedArtifact(code) {
  const entry = artifactCache.get(code);
  if (!entry) return null;
  artifactCache.delete(code);
  artifactCache.set(code, entry);
  if (toolchain?.runtime && entry.buildKey !== undefined) {
    toolchain.runtime.lastBuildKey = entry.buildKey;
  }
  return entry;
}

function setCachedArtifact(code, entry) {
  if (artifactCache.has(code)) artifactCache.delete(code);
  artifactCache.set(code, entry);
  if (artifactCache.size > MAX_ARTIFACT_CACHE) {
    const oldest = artifactCache.keys().next().value;
    if (oldest !== undefined) artifactCache.delete(oldest);
  }
}

async function compileCppSource(code, onMeta) {
  const runtime = toolchain.runtime;
  runtime.log = true;
  runtime.showTiming = false;
  let raw = "";
  const capture = (chunk) => {
    const room = LIMIT - raw.length;
    raw += String(chunk).slice(0, room);
    if (chunk.length > room) throw new Error("Compiler diagnostic limit exceeded");
  };
  runtime.stdout = capture;
  runtime.memfs.stdout = capture;

  const start = performance.now();
  let artifact;
  let diagnostics = "";
  let compileMs = 0;
  try {
    artifact = await runtime.compileArtifact(code, {
      language: "CPP",
      fileName: "main.cpp",
      cppVersion: "C++20",
      compileArgs: [
        "-std=c++20",
        "-O0",
        "-Wall",
        "-Wextra",
        "-ferror-limit",
        "10",
        "-fgnuc-version=4.2.1",
      ],
    });
  } finally {
    compileMs = performance.now() - start;
    diagnostics = self.clangWasmToolchain.compilerDiagnostics(raw).join("\n");
    onMeta?.(compileMs, diagnostics);
    if (artifact) {
      setCachedArtifact(code, { artifact, diagnostics, buildKey: runtime.lastBuildKey });
    }
  }
  return { artifact, diagnostics, compileMs };
}

self.addEventListener("message", async (event) => {
  if (event.isTrusted === false) return;
  const data = event.data;
  if (!data || typeof data !== "object") return;

  if (data.type === "warmup") {
    try {
      await ensureToolchain();
      nativePostMessage({
        ...(data.id !== undefined ? { id: data.id } : {}),
        protocol: PROTOCOL_V4,
        type: "ready",
        version: "Clang 22.1.8 (C++20)",
      });
    } catch (error) {
      nativePostMessage({
        ...(data.id !== undefined ? { id: data.id } : {}),
        protocol: PROTOCOL_V4,
        type: "warmup-error",
        error: String(error?.message ?? error).slice(0, 8000),
      });
    }
    return;
  }

  if (data.type === "precompile") {
    const code = data.code;
    if (
      busy ||
      precompileTask ||
      typeof code !== "string" ||
      !code.trim() ||
      code.length > 100000 ||
      artifactCache.has(code)
    ) {
      if (typeof code === "string" && artifactCache.has(code)) {
        nativePostMessage({ protocol: PROTOCOL_V4, type: "precompiled", ok: true });
      }
      return;
    }
    precompileTask = {
      code,
      promise: (async () => {
        try {
          await ensureToolchain();
          if (!busy && !artifactCache.has(code)) {
            await compileCppSource(code);
            warmCompiles += 1;
          }
        } catch {
          /* Precompilation errors surface only if the user explicitly clicks Run. */
        } finally {
          precompileTask = null;
          nativePostMessage({
            protocol: PROTOCOL_V4,
            type: "precompiled",
            ok: artifactCache.has(code),
          });
        }
      })(),
    };
    return;
  }

  if (data.type === "input") {
    const state = activeInput;
    if (!state || data.id !== state.id || data.request !== state.request || !state.pending) return;
    if (
      data.text !== null &&
      (typeof data.text !== "string" ||
        /[\r\n]/.test(data.text) ||
        state.size + data.text.length + 1 > 16000)
    ) {
      return;
    }
    if (data.text !== null) state.size += data.text.length + 1;
    const resolve = state.pending;
    state.pending = null;
    resolve(data.text);
    return;
  }

  if (busy || typeof data.code !== "string") return;
  busy = true;

  const id = data.id;
  const mode = data.mode ?? "predefined";
  const reqProtocol = data.protocol;
  const isV4 = reqProtocol === PROTOCOL_V4;
  const outProtocol = isV4 ? PROTOCOL_V4 : PROTOCOL_V3;
  const send = (message) => nativePostMessage({ id, protocol: outProtocol, mode, ...message });
  const interactive = mode === "interactive";

  let phase = "loading";
  let stdout = "";
  let stderr = "";
  let diagnostics = "";
  let compileMs = 0;
  let runMs = 0;
  let waitedMs = 0;
  let truncated = false;
  let runStarted = 0;
  let lastUpdate = 0;
  const outputLimit = new Error("Output limit exceeded");

  const emitStatus = (nextPhase, extra = {}) => {
    phase = nextPhase;
    if (isV4) {
      send({ type: "phase", phase: nextPhase, status: nextPhase, ...extra });
    } else {
      send({ type: "status", status: nextPhase, ...extra });
    }
  };

  const emit = (stream, chunk) => {
    const room = LIMIT - stdout.length - stderr.length;
    if (stream === "stdout") stdout += chunk.slice(0, room);
    else stderr += chunk.slice(0, room);
    const now = performance.now();
    if (now - lastUpdate >= 80) {
      if (isV4) send({ type: "stream", stream, stdout, stderr });
      else send({ type: "output", stdout, stderr });
      lastUpdate = now;
    }
    if (chunk.length > room) {
      truncated = true;
      throw outputLimit;
    }
  };

  try {
    if (reqProtocol !== undefined && reqProtocol !== PROTOCOL_V3 && reqProtocol !== PROTOCOL_V4) {
      throw new Error("CPP_PROTOCOL_MISMATCH");
    }
    if (mode !== "interactive" && mode !== "predefined") {
      throw new Error("CPP_PROTOCOL_MISMATCH");
    }
    send({ type: "accepted" });
    if (data.stdin !== undefined && typeof data.stdin !== "string") {
      throw new Error("Standard input must be text.");
    }
    if (data.code.length > 100000 || (data.stdin ?? "").length > 16000) {
      throw new Error("Source/input size limit exceeded");
    }
    if ((reqProtocol === PROTOCOL_V3 || isV4) && interactive && data.stdin) {
      throw new Error("Live input cannot use predefined stdin.");
    }

    if (precompileTask) {
      await precompileTask.promise.catch(() => {});
    }

    // Periodically recycle the MemFS/Wasm toolchain after long sequential runs (e.g. corpus tests)
    // to prevent unbounded Wasm/MemFS heap growth while reusing Cache Storage binaries.
    if (toolchain && warmCompiles >= MAX_WARM_COMPILES) {
      toolchain.dispose();
      toolchain = null;
      toolchainPromise = null;
      artifactCache.clear();
      warmCompiles = 0;
    }

    if (!toolchain) {
      emitStatus("loading");
      await ensureToolchain();
    }

    const cached = getCachedArtifact(data.code);
    let artifact;
    if (cached) {
      artifact = cached.artifact;
      diagnostics = cached.diagnostics;
      compileMs = 0;
    } else {
      warmCompiles += 1;
      emitStatus("compiling");
      const compiled = await compileCppSource(data.code, (ms, diag) => {
        compileMs = ms;
        diagnostics = diag;
      });
      artifact = compiled.artifact;
      diagnostics = compiled.diagnostics;
      compileMs = compiled.compileMs;
    }

    emitStatus("running", { compileMs });
    let inputRead = false;
    runStarted = performance.now();
    const options = {
      extraImports: ({ host }) => {
        host.fds.splice(3);
        return {};
      },
      stdin: () => {
        if (inputRead) return null;
        inputRead = true;
        return data.stdin || null;
      },
      stdout: (chunk) => emit("stdout", chunk),
      stderr: (chunk) => emit("stderr", chunk),
    };

    let result;
    if (interactive) {
      const state = { id, request: 0, size: 0, pending: null };
      activeInput = state;
      const { executeInteractive } = await import(
        new URL("cpp-input/v1/adapter.js", self.location.href).href
      );
      result = await executeInteractive(artifact, {
        ...options,
        line: async () => {
          if (++state.request > 100) throw new Error("Input request limit exceeded (100)");
          const waitingAt = performance.now();
          const text = await new Promise((resolve) => {
            state.pending = resolve;
            send({ type: "waiting", request: state.request, stdout, stderr, compileMs });
          });
          waitedMs += performance.now() - waitingAt;
          return text;
        },
      });
    } else {
      result = await toolchain.execute(artifact, options);
    }

    runMs = Math.max(0, performance.now() - runStarted - waitedMs);
    send({
      type: "result",
      status: result.exitCode === 0 ? "success" : "runtime-error",
      stdout,
      stderr,
      diagnostics,
      error: "",
      errorLine: extractCppErrorLine(diagnostics),
      exitCode: result.exitCode,
      compileMs,
      runMs,
      waitedMs,
      truncated,
    });
  } catch (error) {
    if (phase === "running") runMs = Math.max(0, performance.now() - runStarted - waitedMs);
    const errText = error === outputLimit ? "" : String(error?.message ?? error).slice(0, 8000);
    const isCompileFailure = phase === "compiling";
    send({
      type: "result",
      status: truncated
        ? "output-limit"
        : phase === "loading"
          ? "load-error"
          : isCompileFailure
            ? "compile-error"
            : "runtime-error",
      stdout,
      stderr,
      diagnostics: diagnostics.slice(0, LIMIT),
      error: isCompileFailure && diagnostics ? "" : errText,
      errorLine: extractCppErrorLine(diagnostics),
      compileMs,
      runMs,
      waitedMs,
      truncated,
    });
    // Keep the 29 MB Clang/LLD/MemFS toolchain warm across user compile errors;
    // only dispose if bootstrap failed or if compiling threw without diagnostics (internal Wasm trap).
    if (phase === "loading" || (isCompileFailure && !diagnostics)) {
      toolchain?.dispose();
      toolchain = null;
      toolchainPromise = null;
      artifactCache.clear();
    }
  } finally {
    activeInput = null;
    busy = false;
  }
});
