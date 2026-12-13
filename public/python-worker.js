/* Python 3.12 (Pyodide v0.27.7) Worker — Unified Protocol v4 + JSPI & Non-JSPI Live Input + Legacy v1/v2 compatibility. */
const PROTOCOL = 4;
const LIMIT = 50000;
const MAX_SOURCE = 100000;
const MAX_STDIN = 16000;
const MAX_REQUESTS = 100;
const CACHE_NAME = "formethods-pyodide-v0.27.7";
const runtimeBase = new URL("pyodide/v0.27.7/", self.location.href).href;
const PYODIDE_SHA256 = Object.freeze({
  "pyodide.js": "b4cb23a53aba19c221659b9fb40a2f18281d685691dc06647fb0afd0681baf98",
  "pyodide.asm.js": "6b4c90de5b7172873f04f21884d0e9d2274e305fe32116558fe3e4fbe3618d51",
  "pyodide.asm.wasm": "a50dd1843f805a0b7c45b61037ee0d7b26dfe85efe0e18ef95a34ad24e401f5f",
  "python_stdlib.zip": "16611534726e5d8ac2bd8f926410b2dcb8d6f49aa24913463533b457a2115c16",
  "pyodide-lock.json": "9c45b916001a750f4102fc287494f3eab215909c7535c626a20db80fd6333e2c",
});

async function sha256Hex(buffer) {
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function contentTypeForPyodide(filename) {
  if (filename.endsWith(".wasm")) return "application/wasm";
  if (filename.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (filename.endsWith(".json")) return "application/json; charset=utf-8";
  if (filename.endsWith(".zip")) return "application/zip";
  return "application/octet-stream";
}

const nativeFetch = self.fetch.bind(self);
const nativePostMessage = self.postMessage.bind(self);
const defineProp = Object.defineProperty.bind(Object);
const getProto = Object.getPrototypeOf.bind(Object);
let booting = true;
let announcedDownload = false;
let runtime = null;
let runtimePromise = null;
let pyodideScriptLoaded = false;
let active = null;

// Cache pinned same-origin Pyodide assets in Cache Storage during bootstrap, then deny all network access.
self.fetch = async (input, options) => {
  const url = new URL(
    typeof input === "string" || input instanceof URL ? input.toString() : input.url,
    self.location.href,
  );
  const method = options?.method ? String(options.method).toUpperCase() : "GET";
  if (
    !booting ||
    method !== "GET" ||
    url.origin !== self.location.origin ||
    !url.href.startsWith(runtimeBase)
  ) {
    throw new Error("Network access is unavailable in the Python playground.");
  }
  const filename = url.href.slice(runtimeBase.length);
  const expectedHash = Object.hasOwn(PYODIDE_SHA256, filename) ? PYODIDE_SHA256[filename] : null;
  let cache = null;
  try {
    cache = await caches.open(CACHE_NAME);
    const hit = await cache.match(url.href);
    if (hit) {
      if (expectedHash) {
        const cachedBytes = await hit.arrayBuffer();
        if ((await sha256Hex(cachedBytes)) === expectedHash) {
          return new Response(cachedBytes, {
            headers: { "Content-Type": contentTypeForPyodide(filename) },
          });
        }
        await cache.delete(url.href).catch(() => {});
      } else {
        return hit;
      }
    }
  } catch {
    /* Fall back to HTTP cache if Cache Storage is unavailable. */
  }
  if (!announcedDownload) {
    announcedDownload = true;
    nativePostMessage({ protocol: PROTOCOL, type: "downloading" });
  }
  const response = await nativeFetch(url.href, options);
  if (!response.ok) {
    throw new Error(`Pyodide asset ${url.pathname}: HTTP ${response.status}`);
  }
  if (expectedHash) {
    const bytes = await response.arrayBuffer();
    if ((await sha256Hex(bytes)) !== expectedHash) {
      throw new Error(`Pyodide asset integrity check failed: ${filename}`);
    }
    const verified = new Response(bytes, {
      headers: { "Content-Type": contentTypeForPyodide(filename) },
    });
    if (cache) {
      try {
        await cache.put(url.href, verified.clone());
      } catch {
        /* Ignore storage quota errors. */
      }
    }
    return verified;
  }
  if (cache) {
    try {
      await cache.put(url.href, response.clone());
    } catch {
      /* Ignore storage quota errors. */
    }
  }
  return response;
};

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

function extractPythonErrorLine(errorText) {
  if (!errorText) return null;
  const matches = Array.from(
    String(errorText).matchAll(/File\s+"<(?:exec|string|unknown)>",\s+line\s+(\d+)/g),
  );
  const last = matches.at(-1);
  return last ? Number(last[1]) : null;
}

function ensureRuntime() {
  if (runtime) return Promise.resolve(runtime);
  if (!runtimePromise) {
    runtimePromise = (async () => {
      try {
        if (!pyodideScriptLoaded) {
          importScripts(`${runtimeBase}pyodide.js`);
          pyodideScriptLoaded = true;
        }
        const loaded = await loadPyodide({ indexURL: runtimeBase });
        lockGlobalSurface();
        runtime = loaded;
        return loaded;
      } catch (err) {
        runtimePromise = null;
        throw err;
      }
    })();
  }
  return runtimePromise;
}

self.addEventListener("message", async (event) => {
  if (event.isTrusted === false) return;
  const data = event.data;
  if (!data || typeof data !== "object") return;

  if (data.type === "warmup") {
    try {
      await ensureRuntime();
      nativePostMessage({
        ...(data.id !== undefined ? { id: data.id } : {}),
        protocol: PROTOCOL,
        type: "ready",
        version: "Python 3.12 (Pyodide 0.27.7)",
      });
    } catch (error) {
      nativePostMessage({
        ...(data.id !== undefined ? { id: data.id } : {}),
        protocol: PROTOCOL,
        type: "warmup-error",
        error: String(error?.message || error),
      });
    }
    return;
  }

  if (data.type === "input") {
    if (!active?.pending || data.id !== active.id || data.request !== active.request) return;
    if (
      data.text !== null &&
      (typeof data.text !== "string" ||
        /[\r\n]/.test(data.text) ||
        active.inputSize + data.text.length + 1 > MAX_STDIN)
    ) {
      return;
    }
    const resume = active.pending;
    active.pending = null;
    if (data.text !== null) active.inputSize += data.text.length + 1;
    resume(data.text);
    return;
  }

  if (active || typeof data.code !== "string") return;

  const id = data.id;
  const isV4 = data.protocol === PROTOCOL;
  const mode = data.mode ?? "predefined";
  const interactive = mode === "interactive";
  const attempt = (active = { id, request: 0, pending: null, inputSize: 0 });
  const send = (message) =>
    nativePostMessage(
      isV4
        ? { id, protocol: PROTOCOL, mode, ...message }
        : { id, ...message },
    );

  const started = performance.now();
  let runStarted = started;
  let waitedMs = 0;
  let stdout = "";
  let stderr = "";
  let truncated = false;
  let suppressOutput = false;
  const outputLimitError = new Error("__FORMETHODS_OUTPUT_LIMIT__");

  try {
    if (isV4) send({ type: "accepted" });
    if (mode !== "predefined" && mode !== "interactive") {
      throw new Error("PROTOCOL_MISMATCH");
    }
    if (data.stdin !== undefined && typeof data.stdin !== "string") {
      throw new Error("Standard input must be text.");
    }
    if (data.code.length > MAX_SOURCE || (data.stdin ?? "").length > MAX_STDIN) {
      throw new Error("Source/input size limit exceeded");
    }

    if (!runtime) {
      if (isV4) send({ type: "phase", phase: "loading" });
      else send({ type: "loading" });
      await ensureRuntime();
    }

    runStarted = performance.now();
    if (isV4) send({ type: "phase", phase: "running" });
    else send({ type: "running" });

    let lastUpdate = 0;
    let outDecoder = new TextDecoder();
    let errDecoder = new TextDecoder();
    const append = (text, isError) => {
      if (!text || suppressOutput) return;
      const current = isError ? stderr : stdout;
      const overLimit = current.length + text.length > LIMIT;
      if (overLimit) truncated = true;
      const next = current + text.slice(0, Math.max(0, LIMIT - current.length));
      if (isError) stderr = next;
      else stdout = next;

      const now = performance.now();
      if (isV4 && now - lastUpdate >= 80) {
        send({ type: "stream", stream: isError ? "stderr" : "stdout", stdout, stderr });
        lastUpdate = now;
      } else if (data.protocol === 2 && now - lastUpdate >= 100) {
        send({ type: "output", stdout, stderr });
        lastUpdate = now;
      }

      if (overLimit) {
        throw outputLimitError;
      }
    };

    runtime.setStdout({
      write: (buffer) => {
        if (!suppressOutput) {
          append(outDecoder.decode(buffer, { stream: true }), false);
        }
        return buffer.length;
      },
    });
    runtime.setStderr({
      write: (buffer) => {
        if (!suppressOutput) {
          append(errDecoder.decode(buffer, { stream: true }), true);
        }
        return buffer.length;
      },
    });

    const requestLine = () => {
      if (active !== attempt || attempt.pending || ++attempt.request > MAX_REQUESTS) {
        throw new Error("Input request limit exceeded");
      }
      const waitStart = performance.now();
      return new Promise((resolve) => {
        attempt.pending = (value) => {
          waitedMs += performance.now() - waitStart;
          resolve(value);
        };
        send({ type: "waiting", request: attempt.request, stdout, stderr });
      });
    };

    const hasJspi =
      typeof WebAssembly.Suspending === "function" && typeof WebAssembly.promising === "function";

    let value;
    if (interactive && !hasJspi) {
      // Non-JSPI browser fallback (e.g. Firefox / Safari / older Chromium):
      // Cooperative replay with BaseException sentinel + output suppression for already-consumed turns.
      const suppliedLines = [];
      let eof = false;

      while (true) {
        outDecoder = new TextDecoder();
        errDecoder = new TextDecoder();
        let needInput = false;
        const globals = runtime.toPy({ __name__: "__main__" });
        const transport = runtime.toPy({});
        transport.set("_supplied_lines", suppliedLines);
        transport.set("_supplied_eof", eof);
        transport.set("_set_suppress", (flag) => {
          suppressOutput = Boolean(flag);
        });
        transport.set("_mark_need_input", () => {
          needInput = true;
        });

        try {
          runtime.runPython(
            `
import io as _io, sys as _sys
_saved_stdin = _sys.stdin
class _FmNeedInput(BaseException):
    pass
class _ReplayInput(_io.TextIOBase):
    def __init__(self, lines, eof_flag):
        self._lines = list(lines)
        self._eof_flag = bool(eof_flag)
        self._suppress_until = len(self._lines) + (1 if self._eof_flag else 0)
        self._loaded = 0
        self._pending = ""
        self._eof = False
        _set_suppress(self._loaded < self._suppress_until)
    def readable(self):
        return True
    def _receive(self):
        _sys.stdout.flush()
        _sys.stderr.flush()
        if self._loaded < len(self._lines):
            line = self._lines[self._loaded]
            self._loaded += 1
            _set_suppress(self._loaded < self._suppress_until)
            self._pending += str(line) + "\\n"
            return
        if self._eof_flag:
            self._loaded += 1
            _set_suppress(self._loaded < self._suppress_until)
            self._eof = True
            return
        _mark_need_input()
        raise _FmNeedInput()
    def readline(self, size=-1):
        if size == 0:
            return ""
        while "\\n" not in self._pending and not self._eof:
            self._receive()
        end = self._pending.find("\\n") + 1
        if end == 0:
            end = len(self._pending)
        if size >= 0:
            end = min(end, size)
        value, self._pending = self._pending[:end], self._pending[end:]
        return value
    def read(self, size=-1):
        while not self._eof and (size < 0 or len(self._pending) < size):
            self._receive()
        end = len(self._pending) if size < 0 else size
        value, self._pending = self._pending[:end], self._pending[end:]
        return value
_sys.stdin = _ReplayInput(_supplied_lines, _supplied_eof)
`,
            { globals: transport },
          );
          value = await runtime.runPythonAsync(data.code, { globals });
        } catch (err) {
          if (needInput) {
            try {
              runtime.runPython("import sys; sys.stdout.flush(); sys.stderr.flush()");
            } catch {
              /* Ignore flush error if output limit already tripped. */
            }
            try {
              append(outDecoder.decode(), false);
              append(errDecoder.decode(), true);
            } catch {
              /* Output limit already recorded. */
            }
            try {
              runtime.runPython("_sys.stdin = _saved_stdin", { globals: transport });
            } catch {
              /* Ignore restore failure. */
            }
            transport.destroy();
            globals.destroy();
            suppressOutput = false;
            const nextLine = await requestLine();
            if (nextLine === null) {
              eof = true;
            } else {
              suppliedLines.push(nextLine);
            }
            continue;
          }
          throw err;
        } finally {
          suppressOutput = false;
          try {
            runtime.runPython("import sys; sys.stdout.flush(); sys.stderr.flush()");
          } catch {
            /* Ignore flush error if output limit already tripped. */
          }
          try {
            runtime.runPython("_sys.stdin = _saved_stdin", { globals: transport });
          } catch {
            /* Ignore restore failure. */
          }
          try {
            transport.destroy();
          } catch {
            /* Already destroyed in needInput branch. */
          }
          try {
            globals.destroy();
          } catch {
            /* Already destroyed in needInput branch. */
          }
          try {
            append(outDecoder.decode(), false);
            append(errDecoder.decode(), true);
          } catch {
            /* Output limit already recorded. */
          }
        }
        break;
      }
    } else {
      const globals = runtime.toPy({ __name__: "__main__" });
      const transport = runtime.toPy({});
      transport.set("_buffer", String(data.stdin ?? ""));
      transport.set("_interactive", interactive);
      transport.set("_request_line", requestLine);

      runtime.runPython(
        `
import io as _io, sys as _sys
from pyodide.ffi import run_sync as _run_sync
_saved_stdin = _sys.stdin
class _TerminalInput(_io.TextIOBase):
    def __init__(self):
        self._pending = ""
        self._eof = False
    def readable(self):
        return True
    def _receive(self):
        _sys.stdout.flush()
        _sys.stderr.flush()
        line = _run_sync(_request_line())
        if line is None:
            self._eof = True
        else:
            self._pending += str(line) + "\\n"
    def readline(self, size=-1):
        if size == 0:
            return ""
        while "\\n" not in self._pending and not self._eof:
            self._receive()
        end = self._pending.find("\\n") + 1
        if end == 0:
            end = len(self._pending)
        if size >= 0:
            end = min(end, size)
        value, self._pending = self._pending[:end], self._pending[end:]
        return value
    def read(self, size=-1):
        while not self._eof and (size < 0 or len(self._pending) < size):
            self._receive()
        end = len(self._pending) if size < 0 else size
        value, self._pending = self._pending[:end], self._pending[end:]
        return value
_sys.stdin = _TerminalInput() if _interactive else _io.StringIO(_buffer)
`,
        { globals: transport },
      );

      try {
        value = await runtime.runPythonAsync(data.code, { globals });
      } finally {
        try {
          runtime.runPython("import sys; sys.stdout.flush(); sys.stderr.flush()");
        } catch {
          /* Ignore flush error if output limit already tripped. */
        } finally {
          try {
            runtime.runPython("_sys.stdin = _saved_stdin", { globals: transport });
          } catch {
            /* Ignore restore failure. */
          }
          transport.destroy();
          globals.destroy();
          try {
            append(outDecoder.decode(), false);
            append(errDecoder.decode(), true);
          } catch {
            /* Output limit already recorded. */
          }
        }
      }
    }

    let returnValue = null;
    if (value != null) {
      const rawReturn = String(value);
      const room = Math.max(0, LIMIT - stdout.length);
      if (rawReturn.length > room) {
        truncated = true;
        returnValue = rawReturn.slice(0, room);
      } else {
        returnValue = rawReturn;
      }
    }
    value?.destroy?.();
    const runMs = Math.max(0, performance.now() - runStarted - waitedMs);
    const durationMs = performance.now() - started;

    if (isV4) {
      send({
        type: "result",
        status: truncated ? "output-limit" : "success",
        stdout,
        stderr,
        diagnostics: "",
        error: "",
        errorLine: null,
        returnValue,
        runMs,
        waitedMs,
        truncated,
      });
    } else {
      send({
        type: "result",
        result: {
          stdout,
          stderr,
          truncated,
          error: null,
          returnValue,
          durationMs,
        },
      });
    }
  } catch (error) {
    suppressOutput = false;
    const rawMsg = String(error?.message || error);
    const isOutputLimit = truncated || rawMsg.includes("__FORMETHODS_OUTPUT_LIMIT__");
    if (isOutputLimit) truncated = true;
    const errorMsg = isOutputLimit ? "" : rawMsg.slice(0, 8000);
    const errorLine = isOutputLimit ? null : extractPythonErrorLine(errorMsg);
    const runMs = Math.max(0, performance.now() - runStarted - waitedMs);
    const durationMs = performance.now() - started;
    const loadError = !runtime;

    if (isV4) {
      send({
        type: "result",
        status: truncated
          ? "output-limit"
          : loadError
            ? "load-error"
            : "runtime-error",
        stdout,
        stderr,
        diagnostics: "",
        error: errorMsg,
        errorLine,
        returnValue: null,
        runMs,
        waitedMs,
        truncated,
        loadError,
      });
    } else {
      send({
        type: "result",
        result: {
          stdout,
          stderr,
          truncated,
          error: isOutputLimit ? null : errorMsg,
          returnValue: null,
          durationMs,
        },
        loadError,
      });
    }
  } finally {
    suppressOutput = false;
    active = null;
  }
});
