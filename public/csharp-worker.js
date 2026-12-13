/* Dedicated, warm-reusable .NET 10 / Roslyn C# 14 Worker — Unified Protocol v4 + Interactive Live Input + Legacy compatibility. */
globalThis.dotnetSidecar = true;
const PROTOCOL = 4;
const MAX_SOURCE = 100000;
const MAX_INPUT = 16000;
const MAX_REQUESTS = 100;
const STREAM_LIMIT = 25000;
const NEED_INPUT_MARKER = `__FM_NEED_INPUT_${
  typeof crypto?.randomUUID === "function"
    ? crypto.randomUUID().replace(/-/g, "")
    : Math.random().toString(36).slice(2)
}__`;

const root = new URL("./csharp-runtime/v1/", self.location.href);
const nativeFetch = self.fetch.bind(self);
const send = self.postMessage.bind(self);
const defineProp = Object.defineProperty.bind(Object);
const getProto = Object.getPrototypeOf.bind(Object);

function lockGlobalSurface() {
  booting = false;
  const blockedGlobals = [
    "fetch",
    "XMLHttpRequest",
    "WebSocket",
    "WebTransport",
    "EventSource",
    "importScripts",
    "Worker",
    "SharedWorker",
    "BroadcastChannel",
    "indexedDB",
    "caches",
    "navigator",
    "cookieStore",
    "locks",
    "MessageChannel",
    "MessagePort",
    "postMessage",
    "close",
    "onmessage",
    "onmessageerror",
    "onerror",
    "onunhandledrejection",
    "onrejectionhandled",
    "addEventListener",
    "removeEventListener",
    "dispatchEvent",
    "webkitRequestFileSystem",
    "webkitRequestFileSystemSync",
    "DedicatedWorkerGlobalScope",
    "WorkerGlobalScope",
  ];
  for (let target = self; target && target !== Object.prototype; target = getProto(target)) {
    if (typeof EventTarget === "function" && target === EventTarget.prototype) break;
    for (const name of blockedGlobals) {
      try {
        defineProp(target, name, {
          value: undefined,
          configurable: false,
          writable: false,
        });
      } catch {
        /* Property may already be non-configurable. */
      }
    }
  }
}

let booting = true;
let announcedDownload = false;
let active = false;
let hostPromise = null;
let currentRun = null;
let activeInput = null;

// Appended after user code ONLY in interactive mode when the snippet references stdin reads.
// Uses C# 14 `file` types + [ModuleInitializer] + `#line hidden` so user line numbers stay exact
// and no type name can collide with user declarations.
const LIVE_INPUT_SHIM = `
#nullable enable
#line hidden
file sealed class __FmNeedInputException : global::System.Exception
{
    public __FmNeedInputException() : base("${NEED_INPUT_MARKER}") { }
}
file sealed class __FmLiveState
{
    internal readonly string[] Lines;
    internal readonly bool Eof;
    internal readonly int SuppressUntil;
    internal int Loaded;
    internal __FmLiveState(string[] lines, bool eof)
    {
        Lines = lines;
        Eof = eof;
        SuppressUntil = lines.Length + (eof ? 1 : 0);
        Loaded = 0;
    }
    internal bool SuppressOutput => Loaded < SuppressUntil;
}
file sealed class __FmLiveWriter : global::System.IO.TextWriter
{
    private readonly global::System.IO.TextWriter _inner;
    private readonly __FmLiveState _state;
    internal __FmLiveWriter(global::System.IO.TextWriter inner, __FmLiveState state)
    {
        _inner = inner;
        _state = state;
    }
    public override global::System.Text.Encoding Encoding => _inner.Encoding;
    public override void Write(char value) { if (!_state.SuppressOutput) _inner.Write(value); }
    public override void Write(string? value) { if (!_state.SuppressOutput) _inner.Write(value); }
    public override void Write(char[] buffer, int index, int count) { if (!_state.SuppressOutput) _inner.Write(buffer, index, count); }
    public override void Flush() => _inner.Flush();
}
file sealed class __FmLiveReader : global::System.IO.TextReader
{
    private readonly __FmLiveState _state;
    private string? _buf;
    private int _pos;
    private bool _hitEof;
    internal __FmLiveReader(__FmLiveState state) { _state = state; }
    private bool EnsureLine()
    {
        if (_buf is not null && _pos < _buf.Length) return true;
        if (_hitEof) return false;
        if (_state.Loaded < _state.Lines.Length)
        {
            _buf = _state.Lines[_state.Loaded++] + "\\n";
            _pos = 0;
            return true;
        }
        if (_state.Eof)
        {
            _state.Loaded++;
            _hitEof = true;
            _buf = null;
            _pos = 0;
            return false;
        }
        global::System.Console.Out.Flush();
        global::System.Console.Error.Flush();
        throw new __FmNeedInputException();
    }
    public override int Peek() => EnsureLine() ? _buf![_pos] : -1;
    public override int Read() => EnsureLine() ? _buf![_pos++] : -1;
    public override string? ReadLine()
    {
        if (!EnsureLine()) return null;
        int start = _pos;
        int nl = _buf!.IndexOf('\\n', start);
        if (nl >= 0)
        {
            string res = _buf.Substring(start, nl - start);
            _pos = nl + 1;
            return res;
        }
        string tail = _buf.Substring(start);
        _pos = _buf.Length;
        return tail;
    }
    public override string ReadToEnd()
    {
        var sb = new global::System.Text.StringBuilder();
        while (EnsureLine())
        {
            sb.Append(_buf, _pos, _buf!.Length - _pos);
            _pos = _buf.Length;
        }
        return sb.ToString();
    }
}
file static class __FmLiveBootstrap
{
    [global::System.Runtime.CompilerServices.ModuleInitializer]
    internal static void Init()
    {
        var raw = global::System.Console.In;
        string? eofLine = raw.ReadLine();
        string? countLine = raw.ReadLine();
        bool eof = eofLine == "1";
        int count = int.TryParse(countLine, out int n) && n >= 0 ? n : 0;
        var lines = new string[count];
        for (int i = 0; i < count; i++) lines[i] = raw.ReadLine() ?? "";
        var state = new __FmLiveState(lines, eof);
        global::System.Console.SetIn(new __FmLiveReader(state));
        global::System.Console.SetOut(new __FmLiveWriter(global::System.Console.Out, state));
        global::System.Console.SetError(new __FmLiveWriter(global::System.Console.Error, state));
    }
}
`;

function mayReadStdin(code) {
  return /\b(?:ReadLine|Read|Peek|ReadToEnd|ReadBlock|In)\b/.test(code);
}

self.fetch = (input, options) => {
  const url = new URL(
    typeof input === "string" || input instanceof URL ? input : input.url,
    root,
  );
  const method = options?.method ? String(options.method).toUpperCase() : "GET";
  if (
    !booting ||
    method !== "GET" ||
    url.origin !== root.origin ||
    !url.href.startsWith(root.href)
  ) {
    return Promise.reject(new Error("Network access is unavailable in the C# playground."));
  }
  return nativeFetch(url, options);
};

async function boot() {
  const manifestResponse = await nativeFetch(new URL("manifest.json", root));
  if (!manifestResponse.ok) throw new Error("C# runtime manifest unavailable.");
  const manifest = await manifestResponse.json();
  let cache;
  try {
    cache = await caches.open("formethods-csharp-v1");
  } catch {
    /* Private browsing storage can be unavailable. */
  }
  let downloadedBytes = 0;
  let cachedBytes = 0;

  async function asset(name) {
    const file = manifest.files.find((item) => item.name === name);
    if (!file) throw new Error(`Unknown runtime asset: ${name}`);
    const resolved = new URL(file.stored, root);
    if (resolved.origin !== root.origin || !resolved.href.startsWith(root.href)) {
      throw new Error(`Invalid runtime asset path: ${name}`);
    }
    const url = resolved.href;
    let response = null;
    const cachedHit = cache && (await cache.match(url));
    if (cachedHit) {
      const cachedBytes = await cachedHit.arrayBuffer();
      const cachedHash = Array.from(
        new Uint8Array(await crypto.subtle.digest("SHA-256", cachedBytes)),
        (b) => b.toString(16).padStart(2, "0"),
      ).join("");
      if (cachedHash === file.sha256) {
        response = new Response(cachedBytes);
      } else {
        await cache.delete(url).catch(() => {});
      }
    }
    if (response) {
      cachedBytes += file.bytes;
    } else {
      if (!announcedDownload) {
        announcedDownload = true;
        send({ protocol: PROTOCOL, type: "downloading" });
      }
      response = await nativeFetch(url);
      if (!response.ok) throw new Error(`C# asset download failed: ${name}`);
      const bytes = await response.arrayBuffer();
      const hash = Array.from(
        new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
        (b) => b.toString(16).padStart(2, "0"),
      ).join("");
      if (hash !== file.sha256) throw new Error(`C# asset integrity check failed: ${name}`);
      response = new Response(bytes);
      downloadedBytes += bytes.byteLength;
      try {
        await cache?.put(url, response.clone());
      } catch {
        /* Run without persistent cache. */
      }
    }
    return file.stored.endsWith(".gz")
      ? new Response(response.body.pipeThrough(new DecompressionStream("gzip")), {
          headers: {
            "Content-Type": name.endsWith(".wasm") ? "application/wasm" : "application/octet-stream",
          },
        })
      : response;
  }

  const { dotnet } = await import(new URL("dotnet.js", root).href);
  const runtime = await dotnet
    .withDiagnosticTracing(false)
    .withResourceLoader((type, name) => {
      if (type === "dotnetjs" || name.endsWith(".js")) {
        const resolved = new URL(name, root);
        if (resolved.origin !== root.origin || !resolved.href.startsWith(root.href)) {
          throw new Error(`Invalid runtime script path: ${name}`);
        }
        return resolved.href;
      }
      return asset(name);
    })
    .create();

  runtime.setModuleImports("host", {
    phase: (value) => {
      if (!currentRun) return;
      // On interactive replay turns (> 0) or clean-error fallback, avoid flickering the compiling badge.
      if (currentRun.suppressCompilePhase && value === "compiling") return;
      if (currentRun.isV4) {
        send({
          id: currentRun.id,
          protocol: PROTOCOL,
          mode: currentRun.mode,
          type: "phase",
          phase: value,
        });
      } else {
        send({ type: "phase", phase: value });
      }
    },
    stream: (stdout, stderr) => {
      if (!currentRun || !currentRun.inExecute) return;
      if (currentRun.isV4) {
        const mergedOut = (currentRun.accStdout + stdout).slice(0, STREAM_LIMIT);
        const mergedErr = (currentRun.accStderr + stderr).slice(0, STREAM_LIMIT);
        send({
          id: currentRun.id,
          protocol: PROTOCOL,
          mode: currentRun.mode,
          type: "stream",
          stream: "stdout",
          stdout: mergedOut,
          stderr: mergedErr,
        });
      }
    },
  });

  const exports = await runtime.getAssemblyExports(runtime.getConfig().mainAssemblyName);
  const program = exports.Program;
  const hasByteLoader = typeof program.AddReferenceBytes === "function";

  for (const name of manifest.references) {
    const bytes = new Uint8Array(await (await asset(name)).arrayBuffer());
    if (hasByteLoader) {
      program.AddReferenceBytes(bytes);
    } else {
      let binary = "";
      for (let i = 0; i < bytes.length; i += 8192) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
      }
      program.AddReference(btoa(binary));
    }
  }

  booting = false;
  // Prime Roslyn compiler/binder JIT caches silently once so the first user Run is immediate.
  try {
    await program.Execute(";", "");
  } catch {
    /* Ignore priming probe errors. */
  }
  const version = program.Version();
  lockGlobalSurface();
  return { program, version, downloadedBytes, cachedBytes };
}

function ensureHost() {
  if (!hostPromise) {
    hostPromise = boot().catch((err) => {
      if (booting) hostPromise = null;
      throw err;
    });
  }
  return hostPromise;
}

self.addEventListener("message", async (event) => {
  if (event.isTrusted === false) return;
  const data = event.data;
  if (!data || typeof data !== "object") return;

  if (data.type === "warmup") {
    try {
      const wasCold = !hostPromise;
      const { version, downloadedBytes, cachedBytes } = await ensureHost();
      send({
        ...(data.id !== undefined ? { id: data.id } : {}),
        protocol: PROTOCOL,
        type: "ready",
        version,
        downloadedBytes: wasCold ? downloadedBytes : 0,
        cachedBytes: wasCold ? cachedBytes : downloadedBytes + cachedBytes,
      });
    } catch (error) {
      send({
        ...(data.id !== undefined ? { id: data.id } : {}),
        protocol: PROTOCOL,
        type: "warmup-error",
        error: String(error?.message || error),
      });
    }
    return;
  }

  if (data.type === "input") {
    const state = activeInput;
    if (!state || !state.pending || data.id !== state.id || data.request !== state.request) return;
    if (
      data.text !== null &&
      (typeof data.text !== "string" ||
        /[\r\n]/.test(data.text) ||
        state.size + data.text.length + 1 > MAX_INPUT)
    ) {
      return;
    }
    if (data.text !== null) state.size += data.text.length + 1;
    const resolve = state.pending;
    state.pending = null;
    resolve(data.text);
    return;
  }

  if (active || data.type !== "run") return;
  active = true;

  const isV4 = data.protocol === PROTOCOL;
  const id = typeof data.id === "number" && Number.isFinite(data.id) ? data.id : 1;
  const mode = data.mode ?? "predefined";
  const interactive = isV4 && mode === "interactive";
  const rawInput = data.stdin !== undefined ? data.stdin : data.input !== undefined ? data.input : "";
  const input = typeof rawInput === "string" ? rawInput : null;
  currentRun = {
    id,
    isV4,
    mode,
    accStdout: "",
    accStderr: "",
    suppressCompilePhase: false,
    inExecute: false,
  };

  const emitPhase = (phase) => {
    if (isV4) send({ id, protocol: PROTOCOL, mode, type: "phase", phase });
    else send({ type: "phase", phase });
  };

  try {
    if (isV4) {
      send({ id, protocol: PROTOCOL, mode, type: "accepted" });
      if (mode !== "predefined" && mode !== "interactive") {
        throw new Error("PROTOCOL_MISMATCH");
      }
    }
    if (
      typeof data.code !== "string" ||
      data.code.length > MAX_SOURCE ||
      typeof input !== "string" ||
      input.length > MAX_INPUT
    ) {
      throw new Error("Source or input exceeds the playground limit.");
    }

    const isCold = !hostPromise;
    if (booting) {
      emitPhase("loading");
    }
    const { program, version, downloadedBytes, cachedBytes } = await ensureHost();
    send({
      ...(isV4 ? { id, protocol: PROTOCOL } : {}),
      type: "ready",
      version,
      downloadedBytes: isCold ? downloadedBytes : 0,
      cachedBytes: isCold ? cachedBytes : downloadedBytes + cachedBytes,
    });

    if (interactive && mayReadStdin(data.code)) {
      const shimmedSource = `${data.code}\n${LIVE_INPUT_SHIM}`;
      const lines = [];
      let eof = false;
      let accStdout = "";
      let accStderr = "";
      let truncated = false;
      let firstCompileMs;
      let totalRunMs = 0;
      let waitedMs = 0;
      let turn = 0;
      const inputState = { id, request: 0, size: 0, pending: null };
      activeInput = inputState;

      let finalResult = null;
      while (true) {
        currentRun.accStdout = accStdout;
        currentRun.accStderr = accStderr;
        currentRun.suppressCompilePhase = turn > 0;
        const encodedInput = `${eof ? "1" : "0"}\n${lines.length}\n${lines.join("\n")}`;
        currentRun.inExecute = true;
        let result;
        try {
          result = JSON.parse(await program.Execute(shimmedSource, encodedInput));
        } finally {
          currentRun.inExecute = false;
        }
        if (firstCompileMs === undefined && typeof result.compileMs === "number") {
          firstCompileMs = result.compileMs;
        }
        if (typeof result.runMs === "number") {
          totalRunMs += result.runMs;
        }

        // If the shimmed source failed to compile, re-run the untouched original source so
        // Roslyn reports 100% pure user diagnostics and exact errorLine with zero shim noise.
        if (!result.compiled) {
          currentRun.suppressCompilePhase = true;
          currentRun.inExecute = true;
          try {
            finalResult = JSON.parse(await program.Execute(data.code, ""));
          } finally {
            currentRun.inExecute = false;
          }
          break;
        }

        const chunkOut = result.stdout ?? "";
        const chunkErr = result.stderr ?? "";
        const outRoom = Math.max(0, STREAM_LIMIT - accStdout.length);
        const errRoom = Math.max(0, STREAM_LIMIT - accStderr.length);
        if (chunkOut.length > outRoom || chunkErr.length > errRoom || result.truncated) {
          truncated = true;
        }
        accStdout += chunkOut.slice(0, outRoom);
        accStderr += chunkErr.slice(0, errRoom);
        currentRun.accStdout = accStdout;
        currentRun.accStderr = accStderr;

        const needsMoreInput =
          typeof result.error === "string" && result.error.includes(NEED_INPUT_MARKER);

        if (needsMoreInput && !truncated) {
          if (++inputState.request > MAX_REQUESTS) {
            finalResult = {
              ...result,
              stdout: accStdout,
              stderr: accStderr,
              error: `Input request limit exceeded (${MAX_REQUESTS})`,
              truncated,
              compileMs: firstCompileMs ?? result.compileMs,
              runMs: totalRunMs,
            };
            break;
          }
          const waitingAt = performance.now();
          const nextLine = await new Promise((resolve) => {
            inputState.pending = resolve;
            send({
              id,
              protocol: PROTOCOL,
              mode,
              type: "waiting",
              request: inputState.request,
              stdout: accStdout,
              stderr: accStderr,
              compileMs: firstCompileMs,
            });
          });
          waitedMs += performance.now() - waitingAt;
          if (nextLine === null) {
            eof = true;
          } else {
            lines.push(nextLine);
          }
          turn++;
          continue;
        }

        finalResult = {
          ...result,
          stdout: accStdout,
          stderr: accStderr,
          error: truncated ? "" : (result.error ?? ""),
          truncated,
          compileMs: firstCompileMs ?? result.compileMs,
          runMs: totalRunMs,
        };
        break;
      }

      send({
        id,
        protocol: PROTOCOL,
        mode,
        type: "result",
        status: !finalResult.compiled
          ? "compile-error"
          : finalResult.truncated
            ? "output-limit"
            : finalResult.error
              ? "runtime-error"
              : "success",
        stdout: finalResult.stdout ?? "",
        stderr: finalResult.stderr ?? "",
        diagnostics: finalResult.diagnostics ?? "",
        error: finalResult.error ?? "",
        errorLine: finalResult.errorLine ?? null,
        compiled: Boolean(finalResult.compiled),
        compileMs: finalResult.compileMs,
        runMs: finalResult.runMs,
        waitedMs,
        truncated: Boolean(finalResult.truncated),
      });
      return;
    }

    currentRun.inExecute = true;
    let result;
    try {
      result = JSON.parse(await program.Execute(data.code, input));
    } finally {
      currentRun.inExecute = false;
    }
    if (isV4) {
      send({
        id,
        protocol: PROTOCOL,
        mode,
        type: "result",
        status: !result.compiled
          ? "compile-error"
          : result.truncated
            ? "output-limit"
            : result.error
              ? "runtime-error"
              : "success",
        stdout: result.stdout ?? "",
        stderr: result.stderr ?? "",
        diagnostics: result.diagnostics ?? "",
        error: result.error ?? "",
        errorLine: result.errorLine ?? null,
        compiled: Boolean(result.compiled),
        compileMs: result.compileMs,
        runMs: result.runMs,
        truncated: Boolean(result.truncated),
      });
    } else {
      send({ type: "result", result });
    }
  } catch (error) {
    const message = String(error?.message || error).slice(0, 8000);
    // Reset hostPromise if initial bootstrap failed so a retry can re-attempt loading.
    if (booting) hostPromise = null;
    if (isV4) {
      send({
        id,
        protocol: PROTOCOL,
        mode,
        type: "result",
        status: booting ? "load-error" : "runtime-error",
        stdout: currentRun?.accStdout ?? "",
        stderr: currentRun?.accStderr ?? "",
        diagnostics: "",
        error: message,
        errorLine: null,
        compiled: false,
        truncated: false,
        loadError: booting,
      });
    } else {
      send({ type: "failure", error: message });
    }
  } finally {
    activeInput = null;
    currentRun = null;
    active = false;
  }
});
