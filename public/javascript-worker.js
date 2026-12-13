/* Native JavaScript educational runtime — Unified Protocol v4 + Legacy token compatibility. */
(() => {
  "use strict";
  const PROTOCOL = 4;
  const LIMIT = 50000;
  const MAX_SOURCE = 100000;
  const MAX_STDIN = 16000;
  const MAX_REQUESTS = 100;

  const send = self.postMessage.bind(self);
  const delay = self.setTimeout.bind(self);
  const clearDelay = typeof self.clearTimeout === "function" ? self.clearTimeout.bind(self) : () => {};
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  const stringify = JSON.stringify.bind(JSON);
  const keys = Object.keys.bind(Object);
  const defineProp = Object.defineProperty.bind(Object);
  const getProto = Object.getPrototypeOf.bind(Object);
  const objectIs = Object.is.bind(Object);
  const isArray = Array.isArray.bind(Array);
  const arrayFrom = Array.from.bind(Array);
  const strSlice = Function.prototype.call.bind(String.prototype.slice);
  const arrSlice = Function.prototype.call.bind(Array.prototype.slice);
  const arrMap = Function.prototype.call.bind(Array.prototype.map);
  const arrJoin = Function.prototype.call.bind(Array.prototype.join);
  const weakSetHas = Function.prototype.call.bind(WeakSet.prototype.has);
  const weakSetAdd = Function.prototype.call.bind(WeakSet.prototype.add);
  const weakSetDelete = Function.prototype.call.bind(WeakSet.prototype.delete);
  const now = performance.now.bind(performance);
  const MAX_CLEARS = 50;
  const outputLimitError = new Error("__FORMETHODS_OUTPUT_LIMIT__");
  const needInputError = new Error("__FORMETHODS_NEED_INPUT__");

  // Measure the exact line offset added by AsyncFunction in this browser engine.
  const lineOffset = (() => {
    try {
      const probe = new AsyncFunction('"use strict";return new Error().stack;\n//# sourceURL=experiment.js')();
      const match = typeof probe === "string" && probe.match(/experiment\.js:(\d+)/);
      return match ? Math.max(0, Number(match[1]) - 1) : 2;
    } catch {
      return 2;
    }
  })();

  function extractLocation(error) {
    if (!error || typeof error !== "object" || typeof error.stack !== "string") return null;
    const match = error.stack.match(/experiment\.js:(\d+)(?::(\d+))?/);
    if (!match) return null;
    const rawLine = Number(match[1]);
    const line = Math.max(1, rawLine - lineOffset);
    const column = match[2] ? Number(match[2]) : undefined;
    return { line, column };
  }

  function format(value, nested = false, seen = new WeakSet(), depth = 0) {
    try {
      if (typeof value === "string") {
        const short = value.length > 4000 ? strSlice(value, 0, 4000) + "…" : value;
        return nested ? stringify(short) : short;
      }
      if (typeof value === "bigint") return `${value}n`;
      if (typeof value === "function") return `[Function${value.name ? `: ${value.name}` : ""}]`;
      if (typeof value === "symbol") return String(value);
      if (objectIs(value, -0)) return "-0";
      if (value === null || typeof value !== "object") return String(value);
      if (value instanceof RegExp) return String(value);
      if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? "Invalid Date" : value.toISOString();
      }
      if (weakSetHas(seen, value)) return "[Circular]";
      if (depth >= 5) return "[Object]";
      weakSetAdd(seen, value);
      let result;
      const render = (item) => format(item, true, seen, depth + 1);
      if (value instanceof Error) {
        const loc = extractLocation(value);
        const base = strSlice(`${value.name}: ${value.message}`, 0, 4000);
        result = loc ? `${base}\n  at experiment.js:${loc.line}${loc.column ? `:${loc.column}` : ""}` : base;
      } else if (isArray(value)) {
        result = `[${arrJoin(arrMap(arrSlice(value, 0, 50), render), ", ")}${value.length > 50 ? ", …" : ""}]`;
      } else if (ArrayBuffer.isView(value) && !(value instanceof DataView)) {
        const arr = arrSlice(value, 0, 50);
        const len = value.length ?? value.byteLength ?? 0;
        result = `${value.constructor.name}(${len}) [${arrJoin(arr, ", ")}${len > 50 ? ", …" : ""}]`;
      } else if (value instanceof Map) {
        result = `Map {${arrJoin(
          arrMap(arrSlice(arrayFrom(value.entries()), 0, 50), ([key, item]) => `${render(key)} => ${render(item)}`),
          ", ",
        )}}`;
      } else if (value instanceof Set) {
        result = `Set {${arrJoin(arrMap(arrSlice(arrayFrom(value.values()), 0, 50), render), ", ")}}`;
      } else {
        const names = keys(value);
        result = `{${arrJoin(
          arrMap(arrSlice(names, 0, 50), (key) => `${stringify(key)}: ${render(value[key])}`),
          ", ",
        )}${names.length > 50 ? ", …" : ""}}`;
      }
      weakSetDelete(seen, value);
      return strSlice(result, 0, 12000);
    } catch {
      return "[Unserializable]";
    }
  }

  /**
   * Lexical scanner for interactive JS:
   * - Detects standalone prompt()/readline()/input() calls (skipping strings, templates, comments, regexes, member calls, declarations).
   * - If bare calls only occur at top-level or inside async functions, wraps them as `(await prompt(...))` with zero added newlines (exact line numbers preserved) for true single-run async suspension.
   * - If any bare call occurs inside a synchronous function/callback (e.g. `function ask() { return prompt(); }` or `.map(() => prompt())`), flags `useSyncReplay = true` so the worker runs clean synchronous cooperative replay.
   */
  function analyzeInteractiveJs(source) {
    const READER_NAMES = new Set(["prompt", "readline", "input"]);
    const REGEX_PREV_KEYWORDS = new Set([
      "return", "case", "throw", "in", "of", "typeof", "void", "delete",
      "new", "yield", "await", "else", "do", "instanceof", "export", "default",
    ]);
    const CONTROL_KEYWORDS = new Set(["if", "for", "while", "switch", "catch", "with"]);
    const DECL_KEYWORDS = new Set(["var", "let", "const", "function", "class"]);

    // Tokenize into minimal significant tokens (skipping whitespace & comments).
    const tokens = [];
    const len = source.length;
    let i = 0;
    const tplBraceStack = []; // brace depth inside each active template `${ ... }`

    const isIdStart = (ch) => /[A-Za-z_$]/.test(ch);
    const isIdPart = (ch) => /[A-Za-z0-9_$]/.test(ch);

    const canStartRegex = () => {
      if (tokens.length === 0) return true;
      const prev = tokens[tokens.length - 1];
      if (prev.type === "id") return REGEX_PREV_KEYWORDS.has(prev.value);
      if (prev.type === "punct") {
        return prev.value !== ")" && prev.value !== "]" && prev.value !== "++" && prev.value !== "--";
      }
      return false;
    };

    const scanTemplateSegment = (startIdx) => {
      let j = startIdx;
      while (j < len) {
        const c = source[j];
        if (c === "\\") {
          j += 2;
        } else if (c === "`") {
          return { end: j + 1, interpolated: false };
        } else if (c === "$" && source[j + 1] === "{") {
          return { end: j + 2, interpolated: true };
        } else {
          j++;
        }
      }
      return { end: len, interpolated: false };
    };

    while (i < len) {
      const c = source[i];
      if (c === " " || c === "\t" || c === "\r" || c === "\n" || c === "\f" || c === "\v") {
        i++;
        continue;
      }
      // Line comment
      if (c === "/" && source[i + 1] === "/") {
        i += 2;
        while (i < len && source[i] !== "\n" && source[i] !== "\r") i++;
        continue;
      }
      // Block comment
      if (c === "/" && source[i + 1] === "*") {
        i += 2;
        while (i < len && !(source[i] === "*" && source[i + 1] === "/")) i++;
        i = Math.min(len, i + 2);
        continue;
      }
      // Strings
      if (c === "'" || c === '"') {
        const quote = c;
        const start = i++;
        while (i < len) {
          if (source[i] === "\\") {
            i += 2;
          } else if (source[i] === quote) {
            i++;
            break;
          } else {
            i++;
          }
        }
        tokens.push({ type: "str", value: source.slice(start, i), start, end: i });
        continue;
      }
      // Template literal start
      if (c === "`") {
        const start = i;
        const seg = scanTemplateSegment(i + 1);
        i = seg.end;
        tokens.push({ type: "tpl", value: source.slice(start, i), start, end: i });
        if (seg.interpolated) {
          tplBraceStack.push(0);
          tokens.push({ type: "punct", value: "${", start: i - 2, end: i });
        }
        continue;
      }
      // Closing brace that may resume a template literal
      if (c === "}" && tplBraceStack.length > 0 && tplBraceStack[tplBraceStack.length - 1] === 0) {
        tplBraceStack.pop();
        tokens.push({ type: "punct", value: "}", start: i, end: i + 1 });
        const segStart = i + 1;
        const seg = scanTemplateSegment(segStart);
        i = seg.end;
        tokens.push({ type: "tpl", value: source.slice(segStart, i), start: segStart, end: i });
        if (seg.interpolated) {
          tplBraceStack.push(0);
          tokens.push({ type: "punct", value: "${", start: i - 2, end: i });
        }
        continue;
      }
      // Regex literal
      if (c === "/" && canStartRegex()) {
        const start = i++;
        let inClass = false;
        while (i < len) {
          const ch = source[i];
          if (ch === "\\") {
            i += 2;
          } else if (ch === "[") {
            inClass = true;
            i++;
          } else if (ch === "]") {
            inClass = false;
            i++;
          } else if (ch === "/" && !inClass) {
            i++;
            while (i < len && /[a-z]/i.test(source[i])) i++;
            break;
          } else if (ch === "\n" || ch === "\r") {
            break;
          } else {
            i++;
          }
        }
        tokens.push({ type: "regex", value: source.slice(start, i), start, end: i });
        continue;
      }
      // Identifier
      if (isIdStart(c)) {
        const start = i++;
        while (i < len && isIdPart(source[i])) i++;
        tokens.push({ type: "id", value: source.slice(start, i), start, end: i });
        continue;
      }
      // Number
      if (/[0-9]/.test(c)) {
        const start = i++;
        while (i < len && /[0-9a-zA-Z_.]/.test(source[i])) i++;
        tokens.push({ type: "num", value: source.slice(start, i), start, end: i });
        continue;
      }
      // Multi-char punctuation
      const two = source.slice(i, i + 2);
      if (two === "=>" || two === "?." || two === "++" || two === "--") {
        tokens.push({ type: "punct", value: two, start: i, end: i + 2 });
        i += 2;
        continue;
      }
      if (c === "{" && tplBraceStack.length > 0) {
        tplBraceStack[tplBraceStack.length - 1]++;
      } else if (c === "}" && tplBraceStack.length > 0) {
        tplBraceStack[tplBraceStack.length - 1]--;
      }
      tokens.push({ type: "punct", value: c, start: i, end: i + 1 });
      i++;
    }

    // Detect locally declared/shadowed reader identifiers.
    const shadowed = new Set();
    for (let t = 0; t < tokens.length; t++) {
      const tok = tokens[t];
      if (tok.type === "id" && READER_NAMES.has(tok.value)) {
        const prev = tokens[t - 1];
        if (prev && prev.type === "id" && DECL_KEYWORDS.has(prev.value)) {
          shadowed.add(tok.value);
        }
      }
    }

    // Pre-compute matching delimiter index in O(N) so lookup is O(1) on pathological inputs.
    const matchParen = new Int32Array(tokens.length).fill(-1);
    const matchBrace = new Int32Array(tokens.length).fill(-1);
    const parenStack = [];
    const braceStack = [];
    for (let k = 0; k < tokens.length; k++) {
      if (tokens[k].type !== "punct") continue;
      const v = tokens[k].value;
      if (v === "(") parenStack.push(k);
      else if (v === ")" && parenStack.length > 0) matchParen[parenStack.pop()] = k;
      else if (v === "{" || v === "${") braceStack.push(k);
      else if (v === "}" && braceStack.length > 0) matchBrace[braceStack.pop()] = k;
    }
    const findMatching = (openIdx, openCh) => {
      if (openIdx < 0 || openIdx >= tokens.length) return -1;
      if (openCh === "(") return matchParen[openIdx];
      if (openCh === "{") return matchBrace[openIdx];
      return -1;
    };

    // Walk tokens tracking whether we are inside any synchronous (non-async) function body.
    // We store sync-function token ranges [bodyStartTok, bodyEndTok] for both `{ ... }` and concise arrows.
    const syncRanges = [];
    for (let t = 0; t < tokens.length; t++) {
      const tok = tokens[t];
      // `function [name](...) { ... }` or `function* [name](...) { ... }`
      if (tok.type === "id" && tok.value === "function") {
        const isAsync = t > 0 && tokens[t - 1].type === "id" && tokens[t - 1].value === "async";
        let cursor = t + 1;
        if (tokens[cursor]?.type === "punct" && tokens[cursor].value === "*") cursor++;
        if (tokens[cursor]?.type === "id") cursor++;
        if (tokens[cursor]?.type === "punct" && tokens[cursor].value === "(") {
          const closeParen = findMatching(cursor, "(", ")");
          if (closeParen !== -1 && tokens[closeParen + 1]?.type === "punct" && tokens[closeParen + 1].value === "{") {
            const closeBrace = findMatching(closeParen + 1, "{", "}");
            if (!isAsync && closeBrace !== -1) {
              syncRanges.push([closeParen + 1, closeBrace]);
            }
          }
        }
      }
      // Arrow function `... => ...`
      if (tok.type === "punct" && tok.value === "=>") {
        let isAsync = false;
        const prev = tokens[t - 1];
        if (prev?.type === "id") {
          isAsync = t >= 2 && tokens[t - 2].type === "id" && tokens[t - 2].value === "async";
        } else if (prev?.type === "punct" && prev.value === ")") {
          // Walk backwards to matching `(`
          let depth = 0;
          let openIdx = -1;
          for (let k = t - 1; k >= 0; k--) {
            if (tokens[k].type === "punct") {
              if (tokens[k].value === ")") depth++;
              else if (tokens[k].value === "(") {
                depth--;
                if (depth === 0) {
                  openIdx = k;
                  break;
                }
              }
            }
          }
          if (openIdx > 0 && tokens[openIdx - 1].type === "id" && tokens[openIdx - 1].value === "async") {
            isAsync = true;
          }
        }
        if (!isAsync) {
          const next = tokens[t + 1];
          if (next?.type === "punct" && next.value === "{") {
            const closeBrace = findMatching(t + 1, "{", "}");
            if (closeBrace !== -1) syncRanges.push([t + 1, closeBrace]);
          } else {
            // Concise arrow expression: scan until unbalanced `)`, `]`, `}`, `,`, or `;`
            let pDepth = 0;
            let bDepth = 0;
            let kDepth = 0;
            let endIdx = tokens.length - 1;
            for (let k = t + 1; k < tokens.length; k++) {
              const tv = tokens[k];
              if (tv.type === "punct") {
                if (tv.value === "(") pDepth++;
                else if (tv.value === ")") {
                  if (pDepth === 0) { endIdx = k - 1; break; }
                  pDepth--;
                } else if (tv.value === "[") bDepth++;
                else if (tv.value === "]") {
                  if (bDepth === 0) { endIdx = k - 1; break; }
                  bDepth--;
                } else if (tv.value === "{" || tv.value === "${") kDepth++;
                else if (tv.value === "}") {
                  if (kDepth === 0) { endIdx = k - 1; break; }
                  kDepth--;
                } else if ((tv.value === "," || tv.value === ";") && pDepth === 0 && bDepth === 0 && kDepth === 0) {
                  endIdx = k - 1;
                  break;
                }
              }
            }
            syncRanges.push([t + 1, endIdx]);
          }
        }
      }
      // Method shorthand `name(...) { ... }` inside object literal or class
      if (tok.type === "id" && !CONTROL_KEYWORDS.has(tok.value) && tok.value !== "function") {
        const next = tokens[t + 1];
        const prev = tokens[t - 1];
        if (
          next?.type === "punct" &&
          next.value === "(" &&
          (!prev || prev.type !== "punct" || (prev.value !== "." && prev.value !== "?.")) &&
          (!prev || prev.type !== "id" || prev.value !== "function")
        ) {
          const closeParen = findMatching(t + 1, "(", ")");
          if (closeParen !== -1 && tokens[closeParen + 1]?.type === "punct" && tokens[closeParen + 1].value === "{") {
            const isAsync = prev?.type === "id" && prev.value === "async";
            const closeBrace = findMatching(closeParen + 1, "{", "}");
            if (!isAsync && closeBrace !== -1) {
              syncRanges.push([closeParen + 1, closeBrace]);
            }
          }
        }
      }
    }

    const isInsideSyncFn = (tokIdx) => {
      for (let r = 0; r < syncRanges.length; r++) {
        if (tokIdx >= syncRanges[r][0] && tokIdx <= syncRanges[r][1]) return true;
      }
      return false;
    };

    const rewrites = [];
    let hasBareCallInSyncFn = false;
    let hasExplicitAwait = false;

    for (let t = 0; t < tokens.length; t++) {
      const tok = tokens[t];
      if (tok.type !== "id" || !READER_NAMES.has(tok.value) || shadowed.has(tok.value)) continue;
      const next = tokens[t + 1];
      if (!next || next.type !== "punct" || next.value !== "(") continue;
      const prev = tokens[t - 1];
      if (prev && prev.type === "punct" && (prev.value === "." || prev.value === "?.")) continue;
      if (prev && prev.type === "id" && DECL_KEYWORDS.has(prev.value)) continue;

      const closeParen = findMatching(t + 1, "(", ")");
      if (closeParen === -1) continue;
      // Skip method definitions like `prompt() { ... }`
      if (tokens[closeParen + 1]?.type === "punct" && tokens[closeParen + 1].value === "{") continue;

      if (prev && prev.type === "id" && prev.value === "await") {
        hasExplicitAwait = true;
        continue;
      }

      if (isInsideSyncFn(t)) {
        hasBareCallInSyncFn = true;
      } else {
        rewrites.push({ start: tok.start, end: tokens[closeParen].end });
      }
    }

    if (hasBareCallInSyncFn) {
      return { transformed: source, useSyncReplay: true, hasExplicitAwait };
    }
    if (rewrites.length === 0) {
      return { transformed: source, useSyncReplay: false, hasExplicitAwait };
    }

    // Apply non-overlapping insertions `(await ` at start and `)` at end in O(N).
    const edits = [];
    for (const r of rewrites) {
      edits.push({ pos: r.start, order: 1, text: "(await " });
      edits.push({ pos: r.end, order: 0, text: ")" });
    }
    edits.sort((a, b) => (a.pos !== b.pos ? a.pos - b.pos : a.order - b.order));
    const chunks = [];
    let cursor = 0;
    for (const e of edits) {
      if (e.pos > cursor) chunks.push(source.slice(cursor, e.pos));
      chunks.push(e.text);
      cursor = e.pos;
    }
    if (cursor < source.length) chunks.push(source.slice(cursor));
    return { transformed: chunks.join(""), useSyncReplay: false, hasExplicitAwait };
  }

  let initialized = false;
  let isV4 = false;
  let id = 0;
  let token = "";
  let mode = "predefined";
  let stdout = "";
  let stderr = "";
  let totalEmitted = 0;
  let clearCount = 0;
  let truncated = false;
  let finished = false;
  let scheduled = false;
  let start = 0;
  let waitedMs = 0;
  let activeInput = null;
  let suppressOutput = false;

  const emitSnapshot = (type, error = "", errorLine = null) => {
    if (isV4) {
      if (type === "output") {
        send({ id, protocol: PROTOCOL, mode, type: "stream", stream: "stdout", stdout, stderr });
      } else if (type === "done") {
        const runMs = Math.max(0, now() - start - waitedMs);
        send({
          id,
          protocol: PROTOCOL,
          mode,
          type: "result",
          status: truncated ? "output-limit" : error ? "runtime-error" : "success",
          stdout,
          stderr,
          diagnostics: "",
          error,
          errorLine,
          returnValue: null,
          runMs,
          waitedMs,
          truncated,
        });
      }
    } else {
      send({ token, type, stdout, stderr, truncated, error });
    }
  };

  function scheduleOutputEmit() {
    if (!scheduled) {
      scheduled = true;
      delay(() => {
        scheduled = false;
        if (!finished) emitSnapshot("output");
      }, 50);
    }
  }

  function appendRaw(channel, text) {
    if (finished || suppressOutput || !text) return;
    if (truncated) throw outputLimitError;
    const remaining = LIMIT - totalEmitted;
    const chunk = strSlice(text, 0, Math.max(0, remaining));
    if (channel === "stderr") stderr += chunk;
    else stdout += chunk;
    totalEmitted += chunk.length;
    const hitLimit = text.length > remaining;
    if (text.length >= remaining) truncated = true;
    scheduleOutputEmit();
    if (hitLimit) {
      throw outputLimitError;
    }
  }

  function append(channel, values) {
    if (finished || suppressOutput) return;
    const line = arrJoin(arrMap(arrSlice(values, 0, 50), (value) => format(value)), " ") + "\n";
    appendRaw(channel, line);
  }

  function finish(error = "", errorLine = null) {
    if (finished) return;
    finished = true;
    emitSnapshot("done", strSlice(String(error), 0, 8000), errorLine);
  }

  const failure = (value) => {
    if (value === needInputError) return;
    if (value === outputLimitError || String(value?.message || "").includes("__FORMETHODS_OUTPUT_LIMIT__")) {
      truncated = true;
      finish("", null);
      return;
    }
    const loc = extractLocation(value);
    finish(format(value) || 'Uncaught thrown value: ""', loc ? loc.line : null);
  };

  self.addEventListener("error", (event) => {
    event.preventDefault();
    const err = event.error;
    if (err === needInputError) return;
    if (err === outputLimitError) {
      truncated = true;
      finish("", null);
      return;
    }
    const loc =
      extractLocation(err) ||
      (typeof event.lineno === "number" && event.lineno > lineOffset ? { line: event.lineno - lineOffset } : null);
    finish(err ? format(err) : event.message, loc ? loc.line : null);
  });

  self.addEventListener("unhandledrejection", (event) => {
    event.preventDefault();
    if (event.reason === needInputError) return;
    failure(event.reason);
  });

  self.addEventListener("message", async (event) => {
    if (event.isTrusted === false) return;
    const data = event.data;
    if (!data || typeof data !== "object") return;

    if (data.type === "warmup") {
      send({
        ...(data.id !== undefined ? { id: data.id } : {}),
        protocol: PROTOCOL,
        type: "ready",
        version: "ES2024",
      });
      return;
    }

    if (data.type === "input") {
      if (!activeInput?.pending || data.id !== id || data.request !== activeInput.request) return;
      if (
        data.text !== null &&
        (typeof data.text !== "string" ||
          /[\r\n]/.test(data.text) ||
          activeInput.size + data.text.length + 1 > MAX_STDIN)
      ) {
        return;
      }
      if (data.text !== null) activeInput.size += data.text.length + 1;
      const resolve = activeInput.pending;
      activeInput.pending = null;
      resolve(data.text);
      return;
    }

    if (initialized || typeof data.code !== "string") return;
    isV4 = data.protocol === PROTOCOL;
    if (!isV4 && typeof data.token !== "string") return;

    initialized = true;
    id = typeof data.id === "number" && Number.isFinite(data.id) ? data.id : 1;
    token = typeof data.token === "string" ? data.token : String(id);
    mode = data.mode ?? "predefined";
    if (isV4 && mode !== "predefined" && mode !== "interactive") {
      finish("PROTOCOL_MISMATCH");
      return;
    }
    const interactive = isV4 && mode === "interactive";

    if (isV4) {
      send({ id, protocol: PROTOCOL, mode, type: "accepted" });
    }

    if (data.code.length > MAX_SOURCE) {
      finish("Source exceeds 100,000 characters.");
      return;
    }
    if (data.stdin !== undefined && typeof data.stdin !== "string") {
      finish("Standard input must be text.");
      return;
    }
    const rawStdin = data.stdin ?? "";
    if (rawStdin.length > MAX_STDIN) {
      finish("Standard input exceeds 16,000 characters.");
      return;
    }

    const stdinLines = (() => {
      if (!rawStdin) return [];
      const normalized = rawStdin.replace(/\r\n?/g, "\n");
      return (normalized.endsWith("\n") ? normalized.slice(0, -1) : normalized).split("\n");
    })();
    let stdinIndex = 0;
    const readStdinLineSync = () => (stdinIndex < stdinLines.length ? stdinLines[stdinIndex++] : null);

    activeInput = { request: 0, size: 0, pending: null };
    const waitForNextLine = () => {
      if (finished) return Promise.resolve(null);
      if (activeInput.pending || ++activeInput.request > MAX_REQUESTS) {
        throw new Error("Input request limit exceeded (100)");
      }
      const waitStarted = now();
      return new Promise((resolve) => {
        activeInput.pending = (line) => {
          waitedMs += now() - waitStarted;
          resolve(line);
        };
        send({ id, protocol: PROTOCOL, mode, type: "waiting", request: activeInput.request, stdout, stderr });
      });
    };

    const readStdinLineInteractive = (promptText) => {
      if (finished) return Promise.resolve(null);
      if (promptText !== undefined && promptText !== null && String(promptText).length > 0) {
        appendRaw("stdout", String(promptText));
      }
      return waitForNextLine();
    };

    // Cooperative synchronous replay state (used only when bare prompt()/readline()/input()
    // is invoked inside a synchronous helper function or array callback).
    const replayState = {
      lines: [],
      eof: false,
      loaded: 0,
      suppressUntil: 0,
      triggered: false,
    };

    const readStdinLineReplay = (promptText) => {
      if (finished) return null;
      if (promptText !== undefined && promptText !== null && String(promptText).length > 0) {
        appendRaw("stdout", String(promptText));
      }
      if (replayState.loaded < replayState.lines.length) {
        const value = replayState.lines[replayState.loaded++];
        suppressOutput = replayState.loaded < replayState.suppressUntil;
        return value;
      }
      if (replayState.eof) {
        replayState.loaded++;
        suppressOutput = replayState.loaded < replayState.suppressUntil;
        return null;
      }
      replayState.triggered = true;
      throw needInputError;
    };

    // Strip same-origin storage, transport, and worker IPC APIs on self AND its prototype chain
    // before running user code so prototype lookups cannot recover postMessage/fetch/caches/etc.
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
          defineProp(target, name, { value: undefined, configurable: false, writable: false });
        } catch {
          /* Property may already be non-configurable; CSP independently blocks network/workers. */
        }
      }
    }

    const capturedConsole = Object.freeze({
      log: (...values) => append("stdout", values),
      info: (...values) => append("stdout", values),
      debug: (...values) => append("stdout", values),
      warn: (...values) => append("stderr", values),
      error: (...values) => append("stderr", values),
      assert: (condition, ...values) => {
        if (!condition) append("stderr", ["Assertion failed:", ...values]);
      },
      clear: () => {
        if (suppressOutput || finished) return;
        if (++clearCount > MAX_CLEARS) throw outputLimitError;
        stdout = "";
        stderr = "";
        scheduleOutputEmit();
      },
    });
    defineProp(self, "console", { value: capturedConsole, configurable: false, writable: false });

    const analysis = interactive ? analyzeInteractiveJs(data.code) : { transformed: data.code, useSyncReplay: false };
    const stdinReader = !interactive
      ? () => readStdinLineSync()
      : analysis.useSyncReplay
        ? readStdinLineReplay
        : readStdinLineInteractive;

    for (const [name, fn] of [
      ["prompt", stdinReader],
      ["readline", stdinReader],
      ["input", stdinReader],
    ]) {
      Object.defineProperty(self, name, { value: fn, configurable: false, writable: false });
    }

    start = now();
    if (isV4) {
      send({ id, protocol: PROTOCOL, mode, type: "phase", phase: "running" });
    }

    try {
      let fn;
      try {
        fn = new AsyncFunction(`"use strict";${analysis.transformed}\n//# sourceURL=experiment.js`);
      } catch (syntaxError) {
        if (analysis.transformed !== data.code) {
          fn = new AsyncFunction(`"use strict";${data.code}\n//# sourceURL=experiment.js`);
        } else {
          throw syntaxError;
        }
      }

      if (interactive && analysis.useSyncReplay) {
        // Track user setTimeout calls so aborted replay turns do not leak stale callbacks.
        const nativeSetTimeout = self.setTimeout;
        const nativeClearTimeout = self.clearTimeout;
        const turnTimers = new Set();
        self.setTimeout = (cb, ms, ...args) => {
          const handle = nativeSetTimeout((...cbArgs) => {
            turnTimers.delete(handle);
            if (typeof cb === "function") cb(...cbArgs);
          }, ms, ...args);
          turnTimers.add(handle);
          return handle;
        };
        self.clearTimeout = (handle) => {
          turnTimers.delete(handle);
          return nativeClearTimeout(handle);
        };

        const clearTurnTimers = () => {
          for (const handle of turnTimers) clearDelay(handle);
          turnTimers.clear();
        };

        while (!finished) {
          replayState.loaded = 0;
          replayState.suppressUntil = replayState.lines.length + (replayState.eof ? 1 : 0);
          replayState.triggered = false;
          suppressOutput = replayState.suppressUntil > 0;
          try {
            await fn();
            if (!replayState.triggered) {
              break;
            }
          } catch (err) {
            if (err !== needInputError && !replayState.triggered) {
              clearTurnTimers();
              throw err;
            }
          }
          clearTurnTimers();
          suppressOutput = false;
          const nextLine = await waitForNextLine();
          if (nextLine === null) {
            replayState.eof = true;
          } else {
            replayState.lines.push(nextLine);
          }
        }
        suppressOutput = false;
      } else {
        await fn();
      }

      delay(() => {
        if (!finished) {
          if (!isV4) send({ token, type: "timing", durationMs: now() - start });
          finish();
        }
      }, 20);
    } catch (error) {
      suppressOutput = false;
      failure(error);
    }
  });
})();
