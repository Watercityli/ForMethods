/* Classic worker: trusted Clang host; guest code runs as WASI without DOM/network imports. */
// Resolve assets beside this worker, including the deployment base path.
const BASE = new URL("cpp-runtime/v0.3.0/", self.location.href).pathname;
const LIMIT = 50000;
let toolchain;
let busy = false;

// Cache only the pinned same-origin toolchain. Cache denial/quota failure falls back to HTTP.
const nativeFetch = self.fetch.bind(self);
self.fetch = async (input, options) => {
  const url = new URL(
    typeof input === "string" ? input : (input.url ?? input.href),
    self.location.href,
  );
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE))
    return nativeFetch(input, options);
  let cache;
  try {
    cache = await caches.open("formethods-cpp-v0.3.0");
    const hit = await cache.match(url.href);
    if (hit) return hit;
  } catch {
    /* HTTP cache remains available. */
  }
  const response = await nativeFetch(input, options);
  if (!response.ok)
    throw new Error(`Runtime asset ${url.pathname}: HTTP ${response.status}`);
  if (cache) {
    try {
      await cache.put(url.href, response.clone());
    } catch {
      /* Quota is not a compilation failure. */
    }
  }
  return response;
};

self.onmessage = async ({ data }) => {
  if (busy || typeof data.code !== "string") return;
  busy = true;
  const id = data.id;
  const send = (message) => self.postMessage({ id, ...message });
  let phase = "loading",
    stdout = "",
    stderr = "",
    diagnostics = "",
    compileMs = 0,
    runMs = 0,
    truncated = false;
  let runStarted = 0,
    lastUpdate = 0;
  const outputLimit = new Error("Output limit exceeded");
  const emit = (stream, chunk) => {
    const room = LIMIT - stdout.length - stderr.length;
    if (stream === "stdout") stdout += chunk.slice(0, room);
    else stderr += chunk.slice(0, room);
    const now = performance.now();
    if (now - lastUpdate >= 100) {
      send({ type: "output", stdout, stderr });
      lastUpdate = now;
    }
    if (chunk.length > room) {
      truncated = true;
      throw outputLimit;
    }
  };
  try {
    if (data.code.length > 100000 || String(data.stdin ?? "").length > 16000)
      throw new Error("Source/input size limit exceeded");
    if (!toolchain) {
      send({ type: "status", status: "loading" });
      importScripts(`${BASE}clang-wasm-toolchain.global.js`);
      toolchain = await self.clangWasmToolchain.createToolchain({
        baseUrl: new URL(BASE, self.location.href).href,
        maxAssetBytes: 128 * 1024 * 1024,
      });
      const runtime = toolchain.runtime;
      // Pin the guest's linear memory limit at link time, without exposing flags to source input.
      const originalRun = runtime.run.bind(runtime);
      runtime.run = (module, out, ...args) =>
        originalRun(
          module,
          out,
          ...args,
          ...(args[0] === "wasm-ld" ? ["--max-memory=134217728"] : []),
        );
    }
    phase = "compiling";
    send({ type: "status", status: phase });
    const runtime = toolchain.runtime;
    runtime.log = true;
    runtime.showTiming = false;
    let raw = "";
    const capture = (chunk) => {
      const room = LIMIT - raw.length;
      raw += String(chunk).slice(0, room);
      if (chunk.length > room)
        throw new Error("Compiler diagnostic limit exceeded");
    };
    runtime.stdout = capture;
    runtime.memfs.stdout = capture;
    const start = performance.now();
    let artifact;
    try {
      artifact = await runtime.compileArtifact(data.code, {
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
    }
    phase = "running";
    send({ type: "status", status: phase, compileMs });
    let inputRead = false;
    runStarted = performance.now();
    const result = await toolchain.execute(artifact, {
      // Console-only guest: remove preopened in-memory directories too, so file
      // writes cannot grow a JS filesystem outside the guest's Wasm memory cap.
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
    });
    runMs = performance.now() - runStarted;
    send({
      type: "result",
      status: result.exitCode === 0 ? "success" : "runtime-error",
      stdout,
      stderr,
      diagnostics,
      exitCode: result.exitCode,
      compileMs,
      runMs,
      truncated,
    });
  } catch (error) {
    if (phase === "running") runMs = performance.now() - runStarted;
    send({
      type: "result",
      status: truncated
        ? "output-limit"
        : phase === "loading"
          ? "load-error"
          : phase === "compiling"
            ? "compile-error"
            : "runtime-error",
      stdout,
      stderr,
      diagnostics,
      error: error === outputLimit ? "" : String(error?.message ?? error),
      compileMs,
      runMs,
      truncated,
    });
    if (phase === "loading" || phase === "compiling") {
      toolchain?.dispose();
      toolchain = null;
    }
  } finally {
    busy = false;
  }
};
