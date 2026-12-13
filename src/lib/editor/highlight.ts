import type { EditorLanguage, SyntaxToken, TokenType } from "./types";

const BRACKET_CHARS = new Set(["(", ")", "[", "]", "{", "}"]);

class TokenCollector {
  readonly tokens: SyntaxToken[] = [];
  private readonly code: string;
  private readonly offset: number;

  constructor(code: string, offset = 0) {
    this.code = code;
    this.offset = offset;
  }

  emit(type: TokenType, start: number, end: number): void {
    if (end <= start) return;
    const text = this.code.slice(start, end);
    const absStart = start + this.offset;
    const absEnd = end + this.offset;
    const prev = this.tokens[this.tokens.length - 1];
    if (
      prev &&
      type === "plain" &&
      prev.type === "plain" &&
      prev.end === absStart
    ) {
      prev.text += text;
      prev.end = absEnd;
      return;
    }
    this.tokens.push({ type, text, start: absStart, end: absEnd });
  }

  emitSubTokens(subTokens: SyntaxToken[]): void {
    for (let i = 0; i < subTokens.length; i += 1) {
      const tok = subTokens[i];
      const prev = this.tokens[this.tokens.length - 1];
      if (
        prev &&
        tok.type === "plain" &&
        prev.type === "plain" &&
        prev.end === tok.start
      ) {
        prev.text += tok.text;
        prev.end = tok.end;
      } else {
        this.tokens.push(tok);
      }
    }
  }
}

function isDigit(code: number): boolean {
  return code >= 48 && code <= 57;
}

function isHexDigit(code: number): boolean {
  return (
    (code >= 48 && code <= 57) ||
    (code >= 65 && code <= 70) ||
    (code >= 97 && code <= 102)
  );
}

function isBinaryDigit(code: number): boolean {
  return code === 48 || code === 49;
}

function isOctalDigit(code: number): boolean {
  return code >= 48 && code <= 55;
}

function isAsciiLetter(code: number): boolean {
  return (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
}

function isHorizontalWhitespace(code: number): boolean {
  return code === 32 || code === 9;
}

function isWhitespace(code: number): boolean {
  return (
    code === 32 ||
    code === 9 ||
    code === 10 ||
    code === 13 ||
    code === 12 ||
    code === 11
  );
}

function isIdentStart(code: number, allowDollar = false): boolean {
  return (
    isAsciiLetter(code) ||
    code === 95 ||
    (allowDollar && code === 36) ||
    code >= 128
  );
}

function isIdentPart(code: number, allowDollar = false): boolean {
  return isIdentStart(code, allowDollar) || isDigit(code);
}

function isAtLineStart(code: string, pos: number): boolean {
  let i = pos - 1;
  while (i >= 0) {
    const ch = code.charCodeAt(i);
    if (ch === 10 || ch === 13) return true;
    if (!isHorizontalWhitespace(ch)) return false;
    i -= 1;
  }
  return true;
}

function peekNextNonSpaceChar(code: string, pos: number): string {
  let i = pos;
  while (i < code.length && isHorizontalWhitespace(code.charCodeAt(i))) {
    i += 1;
  }
  return i < code.length ? code[i] : "";
}

function isAllCapsConstant(word: string): boolean {
  if (word.length < 2) return false;
  let hasLetter = false;
  for (let i = 0; i < word.length; i += 1) {
    const c = word.charCodeAt(i);
    if (c >= 65 && c <= 90) {
      hasLetter = true;
    } else if ((c >= 48 && c <= 57) || c === 95) {
      continue;
    } else {
      return false;
    }
  }
  return hasLetter;
}

function isPascalCaseType(word: string): boolean {
  if (word.length < 2) return false;
  const first = word.charCodeAt(0);
  if (first < 65 || first > 90) return false;
  for (let i = 1; i < word.length; i += 1) {
    const c = word.charCodeAt(i);
    if (c >= 97 && c <= 122) return true;
  }
  return false;
}

function scanEscapeLength(code: string, pos: number): number {
  const len = code.length;
  if (pos + 1 >= len) return 1;
  const next = code[pos + 1];
  if (next === "x") {
    let end = pos + 2;
    while (end < len && end < pos + 4 && isHexDigit(code.charCodeAt(end))) {
      end += 1;
    }
    return end - pos;
  }
  if (next === "u") {
    if (pos + 2 < len && code[pos + 2] === "{") {
      let end = pos + 3;
      while (end < len && isHexDigit(code.charCodeAt(end))) {
        end += 1;
      }
      if (end < len && code[end] === "}") {
        return end + 1 - pos;
      }
      return end - pos;
    }
    let end = pos + 2;
    while (end < len && end < pos + 6 && isHexDigit(code.charCodeAt(end))) {
      end += 1;
    }
    return end - pos;
  }
  if (next === "U") {
    let end = pos + 2;
    while (end < len && end < pos + 10 && isHexDigit(code.charCodeAt(end))) {
      end += 1;
    }
    return end - pos;
  }
  if (next === "N" && pos + 2 < len && code[pos + 2] === "{") {
    const closeIdx = code.indexOf("}", pos + 3);
    if (closeIdx !== -1 && closeIdx - pos <= 64) {
      return closeIdx + 1 - pos;
    }
  }
  if (next === "\r" && pos + 2 < len && code[pos + 2] === "\n") {
    return 3;
  }
  return 2;
}

function scanQuotedString(
  code: string,
  start: number,
  quote: string,
  allowMultiline: boolean,
  isRaw: boolean,
  collector: TokenCollector,
  prefixEnd = start
): number {
  const len = code.length;
  let pos = prefixEnd + quote.length;
  let segStart = start;

  while (pos < len) {
    const ch = code[pos];
    if (!allowMultiline && (ch === "\n" || ch === "\r")) {
      collector.emit("string", segStart, pos);
      return pos;
    }

    if (ch === "\\") {
      if (isRaw) {
        pos += pos + 1 < len ? 2 : 1;
        continue;
      }
      if (pos > segStart) {
        collector.emit("string", segStart, pos);
      }
      const escLen = scanEscapeLength(code, pos);
      collector.emit("escape", pos, pos + escLen);
      pos += escLen;
      segStart = pos;
      continue;
    }

    if (
      quote.length === 1
        ? ch === quote
        : code.startsWith(quote, pos)
    ) {
      pos += quote.length;
      collector.emit("string", segStart, pos);
      return pos;
    }

    pos += 1;
  }

  collector.emit("string", segStart, pos);
  return pos;
}

function scanLineComment(
  code: string,
  start: number,
  collector: TokenCollector
): number {
  let pos = start;
  while (pos < code.length && code[pos] !== "\n" && code[pos] !== "\r") {
    pos += 1;
  }
  collector.emit("comment", start, pos);
  return pos;
}

function scanBlockComment(
  code: string,
  start: number,
  collector: TokenCollector
): number {
  const closeIdx = code.indexOf("*/", start + 2);
  const end = closeIdx === -1 ? code.length : closeIdx + 2;
  collector.emit("comment", start, end);
  return end;
}

function matchOperator(code: string, pos: number, ops: readonly string[]): string {
  for (let i = 0; i < ops.length; i += 1) {
    const op = ops[i];
    if (code.startsWith(op, pos)) {
      return op;
    }
  }
  return "";
}

function scanNumber(
  code: string,
  start: number,
  options: {
    allowUnderscore?: boolean;
    allowApostrophe?: boolean;
    allowBigInt?: boolean;
    allowImaginary?: boolean;
    cppSuffixes?: boolean;
    csharpSuffixes?: boolean;
  }
): number {
  const len = code.length;
  let pos = start;

  const isSep = (idx: number, validator: (c: number) => boolean): boolean => {
    const ch = code[idx];
    if (options.allowUnderscore && ch === "_") {
      return idx + 1 < len && validator(code.charCodeAt(idx + 1));
    }
    if (options.allowApostrophe && ch === "'") {
      return idx + 1 < len && validator(code.charCodeAt(idx + 1));
    }
    return false;
  };

  if (code[pos] === "0" && pos + 1 < len) {
    const next = code[pos + 1];
    if (next === "x" || next === "X") {
      pos += 2;
      while (
        pos < len &&
        (isHexDigit(code.charCodeAt(pos)) || isSep(pos, isHexDigit))
      ) {
        pos += 1;
      }
      pos = consumeNumericSuffix(code, pos, options);
      return pos;
    }
    if (next === "b" || next === "B") {
      pos += 2;
      while (
        pos < len &&
        (isBinaryDigit(code.charCodeAt(pos)) || isSep(pos, isBinaryDigit))
      ) {
        pos += 1;
      }
      pos = consumeNumericSuffix(code, pos, options);
      return pos;
    }
    if (next === "o" || next === "O") {
      pos += 2;
      while (
        pos < len &&
        (isOctalDigit(code.charCodeAt(pos)) || isSep(pos, isOctalDigit))
      ) {
        pos += 1;
      }
      pos = consumeNumericSuffix(code, pos, options);
      return pos;
    }
  }

  while (pos < len && (isDigit(code.charCodeAt(pos)) || isSep(pos, isDigit))) {
    pos += 1;
  }

  if (
    pos < len &&
    code[pos] === "." &&
    !(pos + 1 < len && code[pos + 1] === ".") &&
    (pos > start || (pos + 1 < len && isDigit(code.charCodeAt(pos + 1))))
  ) {
    // Avoid swallowing method calls on integers like `1.toString()` unless followed by digit or space/punct
    if (
      pos + 1 < len &&
      isIdentStart(code.charCodeAt(pos + 1)) &&
      code[pos + 1] !== "e" &&
      code[pos + 1] !== "E" &&
      code[pos + 1] !== "f" &&
      code[pos + 1] !== "F" &&
      code[pos + 1] !== "j" &&
      code[pos + 1] !== "J"
    ) {
      return consumeNumericSuffix(code, pos, options);
    }
    pos += 1;
    while (pos < len && (isDigit(code.charCodeAt(pos)) || isSep(pos, isDigit))) {
      pos += 1;
    }
  }

  if (pos < len && (code[pos] === "e" || code[pos] === "E")) {
    let expEnd = pos + 1;
    if (expEnd < len && (code[expEnd] === "+" || code[expEnd] === "-")) {
      expEnd += 1;
    }
    if (expEnd < len && isDigit(code.charCodeAt(expEnd))) {
      pos = expEnd + 1;
      while (
        pos < len &&
        (isDigit(code.charCodeAt(pos)) || isSep(pos, isDigit))
      ) {
        pos += 1;
      }
    }
  }

  return consumeNumericSuffix(code, pos, options);
}

function consumeNumericSuffix(
  code: string,
  pos: number,
  options: {
    allowBigInt?: boolean;
    allowImaginary?: boolean;
    cppSuffixes?: boolean;
    csharpSuffixes?: boolean;
  }
): number {
  const len = code.length;
  if (pos >= len) return pos;
  const ch = code[pos];

  if (options.allowBigInt && ch === "n") {
    return pos + 1;
  }
  if (options.allowImaginary && (ch === "j" || ch === "J")) {
    return pos + 1;
  }
  if (options.cppSuffixes) {
    let end = pos;
    while (end < len) {
      const c = code[end];
      if (
        c === "u" ||
        c === "U" ||
        c === "l" ||
        c === "L" ||
        c === "f" ||
        c === "F" ||
        c === "z" ||
        c === "Z"
      ) {
        end += 1;
      } else {
        break;
      }
    }
    return end;
  }
  if (options.csharpSuffixes) {
    let end = pos;
    while (end < len) {
      const c = code[end];
      if (
        c === "u" ||
        c === "U" ||
        c === "l" ||
        c === "L" ||
        c === "f" ||
        c === "F" ||
        c === "d" ||
        c === "D" ||
        c === "m" ||
        c === "M"
      ) {
        end += 1;
      } else {
        break;
      }
    }
    return end;
  }
  return pos;
}

/* ============================================================================
 * PYTHON TOKENIZER
 * ========================================================================== */

const PYTHON_KEYWORDS = new Set([
  "def",
  "class",
  "if",
  "elif",
  "else",
  "for",
  "while",
  "return",
  "import",
  "from",
  "as",
  "with",
  "try",
  "except",
  "finally",
  "raise",
  "pass",
  "break",
  "continue",
  "yield",
  "lambda",
  "async",
  "await",
  "in",
  "not",
  "and",
  "or",
  "is",
  "match",
  "case",
  "global",
  "nonlocal",
  "del",
  "assert",
]);

const PYTHON_CONSTANTS = new Set([
  "True",
  "False",
  "None",
  "self",
  "cls",
  "Ellipsis",
  "NotImplemented",
]);

const PYTHON_TYPES = new Set([
  "int",
  "str",
  "float",
  "bool",
  "list",
  "dict",
  "set",
  "tuple",
  "bytes",
  "bytearray",
  "frozenset",
  "complex",
  "object",
  "memoryview",
  "slice",
  "Exception",
  "ValueError",
  "TypeError",
  "KeyError",
  "IndexError",
  "RuntimeError",
  "ZeroDivisionError",
  "AttributeError",
  "FileNotFoundError",
  "StopIteration",
  "NotImplementedError",
  "AssertionError",
  "ImportError",
  "OSError",
]);

const PYTHON_BUILTINS = new Set([
  "print",
  "len",
  "range",
  "enumerate",
  "zip",
  "map",
  "filter",
  "sorted",
  "reversed",
  "sum",
  "min",
  "max",
  "abs",
  "round",
  "pow",
  "divmod",
  "input",
  "open",
  "type",
  "isinstance",
  "issubclass",
  "hasattr",
  "getattr",
  "setattr",
  "delattr",
  "id",
  "hash",
  "repr",
  "chr",
  "ord",
  "bin",
  "oct",
  "hex",
  "any",
  "all",
  "iter",
  "next",
  "callable",
  "dir",
  "vars",
  "globals",
  "locals",
  "super",
  "format",
  "eval",
  "exec",
  "compile",
  "breakpoint",
  "staticmethod",
  "classmethod",
  "property",
  "help",
]);

const PYTHON_STRING_PREFIXES = new Set([
  "r",
  "u",
  "b",
  "f",
  "rb",
  "br",
  "rf",
  "fr",
]);

const PYTHON_OPS = [
  "//=",
  "**=",
  "<<=",
  ">>=",
  "==",
  "!=",
  "<=",
  ">=",
  "//",
  "**",
  "<<",
  ">>",
  ":=",
  "->",
  "+=",
  "-=",
  "*=",
  "/=",
  "%=",
  "&=",
  "|=",
  "^=",
  "@=",
  "+",
  "-",
  "*",
  "/",
  "%",
  "=",
  "<",
  ">",
  "&",
  "|",
  "^",
  "~",
  "@",
] as const;

function scanPythonFString(
  code: string,
  start: number,
  prefixEnd: number,
  quote: string,
  isRaw: boolean,
  collector: TokenCollector,
  baseOffset: number
): number {
  const len = code.length;
  const allowMultiline = quote.length === 3;
  let pos = prefixEnd + quote.length;
  let segStart = start;

  while (pos < len) {
    const ch = code[pos];
    if (!allowMultiline && (ch === "\n" || ch === "\r")) {
      collector.emit("string", segStart, pos);
      return pos;
    }

    if (ch === "\\") {
      if (isRaw) {
        pos += pos + 1 < len ? 2 : 1;
        continue;
      }
      if (pos > segStart) {
        collector.emit("string", segStart, pos);
      }
      const escLen = scanEscapeLength(code, pos);
      collector.emit("escape", pos, pos + escLen);
      pos += escLen;
      segStart = pos;
      continue;
    }

    if (ch === "{" && pos + 1 < len && code[pos + 1] === "{") {
      if (pos > segStart) collector.emit("string", segStart, pos);
      collector.emit("escape", pos, pos + 2);
      pos += 2;
      segStart = pos;
      continue;
    }

    if (ch === "}" && pos + 1 < len && code[pos + 1] === "}") {
      if (pos > segStart) collector.emit("string", segStart, pos);
      collector.emit("escape", pos, pos + 2);
      pos += 2;
      segStart = pos;
      continue;
    }

    if (ch === "{") {
      // Find matching } accounting for nested braces and quotes
      const closeBrace = findInterpolationClose(code, pos + 1, allowMultiline);
      if (closeBrace !== -1) {
        if (pos > segStart) collector.emit("string", segStart, pos);
        collector.emit("punctuation", pos, pos + 1);
        const exprEnd = findPythonFormatSpecSplit(code, pos + 1, closeBrace);
        if (exprEnd > pos + 1) {
          const exprCode = code.slice(pos + 1, exprEnd);
          const sub = tokenizePython(exprCode, baseOffset + pos + 1);
          collector.emitSubTokens(sub);
        }
        if (exprEnd < closeBrace) {
          collector.emit("escape", exprEnd, closeBrace);
        }
        collector.emit("punctuation", closeBrace, closeBrace + 1);
        pos = closeBrace + 1;
        segStart = pos;
        continue;
      }
    }

    if (quote.length === 1 ? ch === quote : code.startsWith(quote, pos)) {
      pos += quote.length;
      collector.emit("string", segStart, pos);
      return pos;
    }

    pos += 1;
  }

  collector.emit("string", segStart, pos);
  return pos;
}

function findInterpolationClose(
  code: string,
  start: number,
  allowMultiline: boolean
): number {
  let depth = 1;
  let pos = start;
  const len = code.length;
  while (pos < len) {
    const ch = code[pos];
    if (!allowMultiline && (ch === "\n" || ch === "\r")) {
      return -1;
    }
    if (ch === '"' || ch === "'") {
      const q = ch;
      pos += 1;
      while (pos < len) {
        if (code[pos] === "\\") {
          pos += 2;
          continue;
        }
        if (code[pos] === q) {
          pos += 1;
          break;
        }
        if (!allowMultiline && (code[pos] === "\n" || code[pos] === "\r")) {
          return -1;
        }
        pos += 1;
      }
      continue;
    }
    if (ch === "{") {
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return pos;
    }
    pos += 1;
  }
  return -1;
}

function findPythonFormatSpecSplit(
  code: string,
  start: number,
  end: number
): number {
  let depth = 0;
  let pos = start;
  while (pos < end) {
    const ch = code[pos];
    if (ch === '"' || ch === "'") {
      const q = ch;
      pos += 1;
      while (pos < end) {
        if (code[pos] === "\\") {
          pos += 2;
          continue;
        }
        if (code[pos] === q) {
          pos += 1;
          break;
        }
        pos += 1;
      }
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") {
      depth += 1;
    } else if (ch === ")" || ch === "]" || ch === "}") {
      depth -= 1;
    } else if (depth === 0) {
      if (ch === ":" && code[pos + 1] !== "=") {
        return pos;
      }
      if (
        ch === "!" &&
        pos + 1 < end &&
        (code[pos + 1] === "r" ||
          code[pos + 1] === "s" ||
          code[pos + 1] === "a") &&
        (pos + 2 === end || code[pos + 2] === ":")
      ) {
        return pos;
      }
    }
    pos += 1;
  }
  return end;
}

function tokenizePython(code: string, baseOffset = 0): SyntaxToken[] {
  const collector = new TokenCollector(code, baseOffset);
  const len = code.length;
  let pos = 0;
  let prevMeaningful = "";
  let prevType: TokenType = "plain";

  while (pos < len) {
    const ch = code[pos];
    const chCode = code.charCodeAt(pos);

    if (isWhitespace(chCode)) {
      const start = pos;
      while (pos < len && isWhitespace(code.charCodeAt(pos))) {
        pos += 1;
      }
      collector.emit("plain", start, pos);
      continue;
    }

    if (ch === "#") {
      pos = scanLineComment(code, pos, collector);
      continue;
    }

    // Decorator at line start
    if (ch === "@" && isAtLineStart(code, pos)) {
      const start = pos;
      pos += 1;
      while (pos < len && isHorizontalWhitespace(code.charCodeAt(pos))) {
        pos += 1;
      }
      while (
        pos < len &&
        (isIdentPart(code.charCodeAt(pos)) || code[pos] === ".")
      ) {
        pos += 1;
      }
      collector.emit("preprocessor", start, pos);
      prevMeaningful = code.slice(start, pos);
      prevType = "preprocessor";
      continue;
    }

    // String with optional prefix (f, r, b, u, rf, fr, rb, br)
    if (isAsciiLetter(chCode)) {
      let prefEnd = pos;
      while (prefEnd < len && prefEnd < pos + 2 && isAsciiLetter(code.charCodeAt(prefEnd))) {
        prefEnd += 1;
      }
      if (
        prefEnd < len &&
        (code[prefEnd] === '"' || code[prefEnd] === "'") &&
        PYTHON_STRING_PREFIXES.has(code.slice(pos, prefEnd).toLowerCase())
      ) {
        const prefix = code.slice(pos, prefEnd).toLowerCase();
        const qChar = code[prefEnd];
        const triple =
          code[prefEnd + 1] === qChar && code[prefEnd + 2] === qChar
            ? qChar + qChar + qChar
            : qChar;
        const isRaw = prefix.includes("r");
        const isF = prefix.includes("f");
        if (isF) {
          pos = scanPythonFString(
            code,
            pos,
            prefEnd,
            triple,
            isRaw,
            collector,
            baseOffset
          );
        } else {
          pos = scanQuotedString(
            code,
            pos,
            triple,
            triple.length === 3,
            isRaw,
            collector,
            prefEnd
          );
        }
        prevMeaningful = triple;
        prevType = "string";
        continue;
      }
    }

    if (ch === '"' || ch === "'") {
      const triple =
        code[pos + 1] === ch && code[pos + 2] === ch ? ch + ch + ch : ch;
      pos = scanQuotedString(
        code,
        pos,
        triple,
        triple.length === 3,
        false,
        collector
      );
      prevMeaningful = triple;
      prevType = "string";
      continue;
    }

    // Numbers
    if (
      isDigit(chCode) ||
      (ch === "." && pos + 1 < len && isDigit(code.charCodeAt(pos + 1)))
    ) {
      const end = scanNumber(code, pos, {
        allowUnderscore: true,
        allowImaginary: true,
      });
      collector.emit("number", pos, end);
      prevMeaningful = code.slice(pos, end);
      prevType = "number";
      pos = end;
      continue;
    }

    // Identifiers
    if (isIdentStart(chCode)) {
      const start = pos;
      pos += 1;
      while (pos < len && isIdentPart(code.charCodeAt(pos))) {
        pos += 1;
      }
      const word = code.slice(start, pos);
      const nextChar = peekNextNonSpaceChar(code, pos);
      let type: TokenType = "plain";

      if (prevMeaningful === "def" && prevType === "keyword") {
        type = "function";
      } else if (prevMeaningful === "class" && prevType === "keyword") {
        type = "type";
      } else if (prevMeaningful === "." && prevType === "punctuation") {
        type = nextChar === "(" ? "function" : "property";
      } else if (PYTHON_KEYWORDS.has(word)) {
        type = "keyword";
      } else if (PYTHON_CONSTANTS.has(word)) {
        type = "constant";
      } else if (PYTHON_TYPES.has(word)) {
        type = "type";
      } else if (PYTHON_BUILTINS.has(word) || nextChar === "(") {
        type = "function";
      } else if (isAllCapsConstant(word)) {
        type = "constant";
      } else if (isPascalCaseType(word)) {
        type = "type";
      }

      collector.emit(type, start, pos);
      prevMeaningful = word;
      prevType = type;
      continue;
    }

    // Operators
    const op = matchOperator(code, pos, PYTHON_OPS);
    if (op) {
      collector.emit("operator", pos, pos + op.length);
      prevMeaningful = op;
      prevType = "operator";
      pos += op.length;
      continue;
    }

    // Punctuation
    if (
      BRACKET_CHARS.has(ch) ||
      ch === "," ||
      ch === ":" ||
      ch === ";" ||
      ch === "."
    ) {
      collector.emit("punctuation", pos, pos + 1);
      prevMeaningful = ch;
      prevType = "punctuation";
      pos += 1;
      continue;
    }

    collector.emit("plain", pos, pos + 1);
    prevMeaningful = ch;
    prevType = "plain";
    pos += 1;
  }

  return collector.tokens;
}

/* ============================================================================
 * C++ TOKENIZER
 * ========================================================================== */

const CPP_KEYWORDS = new Set([
  "using",
  "namespace",
  "if",
  "else",
  "for",
  "while",
  "do",
  "switch",
  "case",
  "default",
  "return",
  "break",
  "continue",
  "class",
  "struct",
  "union",
  "enum",
  "public",
  "private",
  "protected",
  "virtual",
  "override",
  "final",
  "const",
  "constexpr",
  "consteval",
  "constinit",
  "static",
  "inline",
  "extern",
  "volatile",
  "register",
  "thread_local",
  "template",
  "typename",
  "try",
  "catch",
  "throw",
  "new",
  "delete",
  "noexcept",
  "sizeof",
  "alignof",
  "alignas",
  "decltype",
  "typeid",
  "static_cast",
  "dynamic_cast",
  "const_cast",
  "reinterpret_cast",
  "operator",
  "friend",
  "explicit",
  "mutable",
  "concept",
  "requires",
  "co_await",
  "co_return",
  "co_yield",
  "goto",
  "asm",
  "static_assert",
  "typedef",
  "and",
  "or",
  "not",
]);

const CPP_TYPES = new Set([
  "void",
  "bool",
  "char",
  "char8_t",
  "char16_t",
  "char32_t",
  "wchar_t",
  "short",
  "int",
  "long",
  "float",
  "double",
  "auto",
  "signed",
  "unsigned",
  "size_t",
  "ptrdiff_t",
  "int8_t",
  "int16_t",
  "int32_t",
  "int64_t",
  "uint8_t",
  "uint16_t",
  "uint32_t",
  "uint64_t",
  "string",
  "wstring",
  "string_view",
  "vector",
  "array",
  "deque",
  "list",
  "forward_list",
  "map",
  "multimap",
  "set",
  "multiset",
  "unordered_map",
  "unordered_set",
  "stack",
  "queue",
  "priority_queue",
  "pair",
  "tuple",
  "optional",
  "variant",
  "any",
  "span",
  "unique_ptr",
  "shared_ptr",
  "weak_ptr",
  "function",
  "thread",
  "mutex",
  "lock_guard",
  "unique_lock",
  "future",
  "promise",
  "ifstream",
  "ofstream",
  "fstream",
  "stringstream",
  "istringstream",
  "ostringstream",
  "istream",
  "ostream",
  "iostream",
  "exception",
  "runtime_error",
  "invalid_argument",
  "out_of_range",
  "logic_error",
  "std",
]);

const CPP_CONSTANTS = new Set([
  "true",
  "false",
  "nullptr",
  "NULL",
  "this",
  "npos",
  "EOF",
]);

const CPP_FUNCTIONS = new Set([
  "cout",
  "cin",
  "cerr",
  "clog",
  "endl",
  "flush",
  "getline",
  "printf",
  "scanf",
  "puts",
  "sort",
  "stable_sort",
  "find",
  "find_if",
  "count",
  "count_if",
  "reverse",
  "min",
  "max",
  "swap",
  "move",
  "forward",
  "make_unique",
  "make_shared",
  "make_pair",
  "make_tuple",
  "to_string",
  "stoi",
  "stod",
  "stol",
  "stoll",
  "begin",
  "end",
  "abs",
  "sqrt",
  "pow",
  "floor",
  "ceil",
  "accumulate",
  "transform",
  "copy",
  "fill",
  "lower_bound",
  "upper_bound",
  "binary_search",
]);

const CPP_OPS = [
  "<=>",
  "<<=",
  ">>=",
  "->*",
  ".*",
  "::",
  "<<",
  ">>",
  "->",
  "++",
  "--",
  "==",
  "!=",
  "<=",
  ">=",
  "&&",
  "||",
  "+=",
  "-=",
  "*=",
  "/=",
  "%=",
  "&=",
  "|=",
  "^=",
  "+",
  "-",
  "*",
  "/",
  "%",
  "=",
  "<",
  ">",
  "!",
  "~",
  "&",
  "|",
  "^",
  "?",
] as const;

function scanCppRawString(
  code: string,
  start: number,
  quotePos: number,
  collector: TokenCollector
): number {
  const len = code.length;
  const openParen = code.indexOf("(", quotePos + 1);
  if (openParen === -1) {
    return scanQuotedString(code, start, '"', false, false, collector, quotePos);
  }
  const delim = code.slice(quotePos + 1, openParen);
  if (delim.length > 16 || /[\s()\\]/.test(delim)) {
    return scanQuotedString(code, start, '"', false, false, collector, quotePos);
  }
  const closing = `)${delim}"`;
  const closeIdx = code.indexOf(closing, openParen + 1);
  const end = closeIdx === -1 ? len : closeIdx + closing.length;
  collector.emit("string", start, end);
  return end;
}

function tokenizeCpp(code: string, baseOffset = 0): SyntaxToken[] {
  const collector = new TokenCollector(code, baseOffset);
  const len = code.length;
  let pos = 0;
  let prevMeaningful = "";
  let prevType: TokenType = "plain";
  let expectIncludeHeader = false;

  while (pos < len) {
    const ch = code[pos];
    const chCode = code.charCodeAt(pos);

    if (isWhitespace(chCode)) {
      const start = pos;
      let sawNewline = false;
      while (pos < len && isWhitespace(code.charCodeAt(pos))) {
        if (code[pos] === "\n" || code[pos] === "\r") sawNewline = true;
        pos += 1;
      }
      if (sawNewline) expectIncludeHeader = false;
      collector.emit("plain", start, pos);
      continue;
    }

    // Header `<iostream>` right after `#include`
    if (expectIncludeHeader && ch === "<") {
      const start = pos;
      pos += 1;
      while (pos < len && code[pos] !== ">" && code[pos] !== "\n" && code[pos] !== "\r") {
        pos += 1;
      }
      if (pos < len && code[pos] === ">") pos += 1;
      collector.emit("preprocessor", start, pos);
      prevMeaningful = code.slice(start, pos);
      prevType = "preprocessor";
      expectIncludeHeader = false;
      continue;
    }
    if (expectIncludeHeader && ch === '"') {
      pos = scanQuotedString(code, pos, '"', false, false, collector);
      prevMeaningful = '"';
      prevType = "string";
      expectIncludeHeader = false;
      continue;
    }
    expectIncludeHeader = false;

    // Comments
    if (ch === "/" && code[pos + 1] === "/") {
      pos = scanLineComment(code, pos, collector);
      continue;
    }
    if (ch === "/" && code[pos + 1] === "*") {
      pos = scanBlockComment(code, pos, collector);
      continue;
    }

    // Preprocessor directive at start of line
    if (ch === "#" && isAtLineStart(code, pos)) {
      const start = pos;
      pos += 1;
      while (pos < len && isHorizontalWhitespace(code.charCodeAt(pos))) {
        pos += 1;
      }
      const wordStart = pos;
      while (pos < len && isIdentPart(code.charCodeAt(pos))) {
        pos += 1;
      }
      const directive = code.slice(wordStart, pos);
      collector.emit("preprocessor", start, pos);
      prevMeaningful = `#${directive}`;
      prevType = "preprocessor";
      expectIncludeHeader = directive === "include";
      continue;
    }

    // Prefixed raw or unicode strings / chars: R"...", u8"...", L"...", u'...'
    if (ch === "R" && code[pos + 1] === '"') {
      pos = scanCppRawString(code, pos, pos + 1, collector);
      prevMeaningful = '"';
      prevType = "string";
      continue;
    }
    if (
      (ch === "u" && code[pos + 1] === "8" && code[pos + 2] === "R" && code[pos + 3] === '"')
    ) {
      pos = scanCppRawString(code, pos, pos + 3, collector);
      prevMeaningful = '"';
      prevType = "string";
      continue;
    }
    if (
      (ch === "u" || ch === "U" || ch === "L") &&
      code[pos + 1] === "R" &&
      code[pos + 2] === '"'
    ) {
      pos = scanCppRawString(code, pos, pos + 2, collector);
      prevMeaningful = '"';
      prevType = "string";
      continue;
    }
    if (
      ch === "u" &&
      code[pos + 1] === "8" &&
      (code[pos + 2] === '"' || code[pos + 2] === "'")
    ) {
      pos = scanQuotedString(code, pos, code[pos + 2], false, false, collector, pos + 2);
      prevMeaningful = code[pos - 1];
      prevType = "string";
      continue;
    }
    if (
      (ch === "u" || ch === "U" || ch === "L") &&
      (code[pos + 1] === '"' || code[pos + 1] === "'")
    ) {
      pos = scanQuotedString(code, pos, code[pos + 1], false, false, collector, pos + 1);
      prevMeaningful = code[pos - 1];
      prevType = "string";
      continue;
    }

    if (ch === '"' || ch === "'") {
      pos = scanQuotedString(code, pos, ch, false, false, collector);
      prevMeaningful = ch;
      prevType = "string";
      continue;
    }

    // Numbers
    if (
      isDigit(chCode) ||
      (ch === "." && pos + 1 < len && isDigit(code.charCodeAt(pos + 1)))
    ) {
      const end = scanNumber(code, pos, {
        allowApostrophe: true,
        cppSuffixes: true,
      });
      collector.emit("number", pos, end);
      prevMeaningful = code.slice(pos, end);
      prevType = "number";
      pos = end;
      continue;
    }

    // Identifiers
    if (isIdentStart(chCode)) {
      const start = pos;
      pos += 1;
      while (pos < len && isIdentPart(code.charCodeAt(pos))) {
        pos += 1;
      }
      const word = code.slice(start, pos);
      const nextChar = peekNextNonSpaceChar(code, pos);
      let type: TokenType = "plain";

      if (
        (prevMeaningful === "." || prevMeaningful === "->") &&
        (prevType === "punctuation" || prevType === "operator")
      ) {
        type = nextChar === "(" ? "function" : "property";
      } else if (CPP_KEYWORDS.has(word)) {
        type = "keyword";
      } else if (
        (prevMeaningful === "class" ||
          prevMeaningful === "struct" ||
          prevMeaningful === "enum" ||
          prevMeaningful === "typename") &&
        prevType === "keyword"
      ) {
        type = "type";
      } else if (CPP_CONSTANTS.has(word)) {
        type = "constant";
      } else if (CPP_TYPES.has(word)) {
        type = "type";
      } else if (CPP_FUNCTIONS.has(word)) {
        type = "function";
      } else if (nextChar === "(") {
        type = "function";
      } else if (isAllCapsConstant(word)) {
        type = "constant";
      } else if (isPascalCaseType(word)) {
        type = "type";
      }

      collector.emit(type, start, pos);
      prevMeaningful = word;
      prevType = type;
      continue;
    }

    // Operators
    const op = matchOperator(code, pos, CPP_OPS);
    if (op) {
      collector.emit("operator", pos, pos + op.length);
      prevMeaningful = op;
      prevType = "operator";
      pos += op.length;
      continue;
    }

    // Punctuation
    if (
      BRACKET_CHARS.has(ch) ||
      ch === "," ||
      ch === ";" ||
      ch === ":" ||
      ch === "."
    ) {
      collector.emit("punctuation", pos, pos + 1);
      prevMeaningful = ch;
      prevType = "punctuation";
      pos += 1;
      continue;
    }

    collector.emit("plain", pos, pos + 1);
    prevMeaningful = ch;
    prevType = "plain";
    pos += 1;
  }

  return collector.tokens;
}

/* ============================================================================
 * JAVASCRIPT TOKENIZER
 * ========================================================================== */

const JS_KEYWORDS = new Set([
  "const",
  "let",
  "var",
  "function",
  "return",
  "if",
  "else",
  "for",
  "while",
  "do",
  "switch",
  "case",
  "default",
  "break",
  "continue",
  "class",
  "extends",
  "new",
  "try",
  "catch",
  "finally",
  "throw",
  "async",
  "await",
  "import",
  "export",
  "from",
  "as",
  "typeof",
  "instanceof",
  "in",
  "of",
  "void",
  "delete",
  "yield",
  "static",
  "get",
  "set",
  "debugger",
  "with",
]);

const JS_TYPES = new Set([
  "Array",
  "Object",
  "String",
  "Number",
  "Boolean",
  "Map",
  "Set",
  "WeakMap",
  "WeakSet",
  "Promise",
  "Date",
  "Math",
  "JSON",
  "RegExp",
  "Error",
  "TypeError",
  "RangeError",
  "SyntaxError",
  "ReferenceError",
  "Symbol",
  "BigInt",
  "Uint8Array",
  "Int32Array",
  "ArrayBuffer",
  "DataView",
  "URL",
  "URLSearchParams",
  "Proxy",
  "Reflect",
  "Intl",
  "console",
  "window",
  "document",
  "globalThis",
  "navigator",
  "localStorage",
  "sessionStorage",
]);

const JS_CONSTANTS = new Set([
  "true",
  "false",
  "null",
  "undefined",
  "NaN",
  "Infinity",
  "this",
  "super",
  "arguments",
]);

const JS_BUILTINS = new Set([
  "parseInt",
  "parseFloat",
  "isNaN",
  "isFinite",
  "encodeURI",
  "decodeURI",
  "encodeURIComponent",
  "decodeURIComponent",
  "setTimeout",
  "setInterval",
  "clearTimeout",
  "clearInterval",
  "fetch",
  "alert",
  "prompt",
  "confirm",
  "structuredClone",
  "queueMicrotask",
  "requestAnimationFrame",
]);

const JS_OPS = [
  ">>>=",
  "===",
  "!==",
  ">>>",
  "<<=",
  ">>=",
  "**=",
  "&&=",
  "||=",
  "??=",
  "...",
  "=>",
  "?.",
  "??",
  "==",
  "!=",
  "<=",
  ">=",
  "&&",
  "||",
  "**",
  "++",
  "--",
  "<<",
  ">>",
  "+=",
  "-=",
  "*=",
  "/=",
  "%=",
  "&=",
  "|=",
  "^=",
  "+",
  "-",
  "*",
  "/",
  "%",
  "=",
  "<",
  ">",
  "!",
  "~",
  "&",
  "|",
  "^",
  "?",
] as const;

const JS_REGEX_PRECEDING_KEYWORDS = new Set([
  "return",
  "case",
  "throw",
  "typeof",
  "void",
  "delete",
  "in",
  "of",
  "instanceof",
  "yield",
  "await",
  "else",
  "do",
]);

function canStartJsRegex(prevMeaningful: string, prevType: TokenType): boolean {
  if (!prevMeaningful) return true;
  if (prevType === "operator") return prevMeaningful !== "++" && prevMeaningful !== "--";
  if (prevType === "punctuation") {
    return (
      prevMeaningful === "(" ||
      prevMeaningful === "[" ||
      prevMeaningful === "{" ||
      prevMeaningful === "," ||
      prevMeaningful === ";" ||
      prevMeaningful === ":"
    );
  }
  if (prevType === "keyword") {
    return JS_REGEX_PRECEDING_KEYWORDS.has(prevMeaningful);
  }
  return false;
}

function tryScanJsRegex(
  code: string,
  start: number,
  collector: TokenCollector
): number {
  const len = code.length;
  let pos = start + 1;
  let inClass = false;
  let closed = false;

  while (pos < len) {
    const ch = code[pos];
    if (ch === "\n" || ch === "\r") return -1;
    if (ch === "\\") {
      pos += pos + 1 < len ? 2 : 1;
      continue;
    }
    if (ch === "[") {
      inClass = true;
    } else if (ch === "]") {
      inClass = false;
    } else if (ch === "/" && !inClass) {
      closed = true;
      pos += 1;
      break;
    }
    pos += 1;
  }

  if (!closed) return -1;

  while (pos < len && isAsciiLetter(code.charCodeAt(pos))) {
    pos += 1;
  }

  // Emit with escape highlighting inside the regex
  let scan = start;
  let segStart = start;
  while (scan < pos) {
    if (code[scan] === "\\" && scan + 1 < pos) {
      if (scan > segStart) collector.emit("string", segStart, scan);
      collector.emit("escape", scan, scan + 2);
      scan += 2;
      segStart = scan;
      continue;
    }
    scan += 1;
  }
  if (pos > segStart) collector.emit("string", segStart, pos);
  return pos;
}

function findJsTemplateExprEnd(code: string, start: number): number {
  const len = code.length;
  let depth = 1;
  let pos = start;

  while (pos < len) {
    const ch = code[pos];
    if (ch === "/" && code[pos + 1] === "/") {
      pos += 2;
      while (pos < len && code[pos] !== "\n" && code[pos] !== "\r") pos += 1;
      continue;
    }
    if (ch === "/" && code[pos + 1] === "*") {
      const close = code.indexOf("*/", pos + 2);
      pos = close === -1 ? len : close + 2;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      const q = ch;
      pos += 1;
      while (pos < len) {
        if (code[pos] === "\\") {
          pos += 2;
          continue;
        }
        if (q === "`" && code[pos] === "$" && code[pos + 1] === "{") {
          const innerClose = findJsTemplateExprEnd(code, pos + 2);
          if (innerClose === -1) return -1;
          pos = innerClose + 1;
          continue;
        }
        if (code[pos] === q) {
          pos += 1;
          break;
        }
        pos += 1;
      }
      continue;
    }
    if (ch === "{") {
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return pos;
    }
    pos += 1;
  }
  return -1;
}

function scanJsTemplateLiteral(
  code: string,
  start: number,
  collector: TokenCollector,
  baseOffset: number
): number {
  const len = code.length;
  let pos = start + 1;
  let segStart = start;

  while (pos < len) {
    const ch = code[pos];
    if (ch === "\\") {
      if (pos > segStart) collector.emit("string", segStart, pos);
      const escLen = scanEscapeLength(code, pos);
      collector.emit("escape", pos, pos + escLen);
      pos += escLen;
      segStart = pos;
      continue;
    }
    if (ch === "$" && code[pos + 1] === "{") {
      const exprEnd = findJsTemplateExprEnd(code, pos + 2);
      if (exprEnd !== -1) {
        if (pos > segStart) collector.emit("string", segStart, pos);
        collector.emit("punctuation", pos, pos + 1);
        collector.emit("punctuation", pos + 1, pos + 2);
        if (exprEnd > pos + 2) {
          const exprCode = code.slice(pos + 2, exprEnd);
          const sub = tokenizeJavaScript(exprCode, baseOffset + pos + 2);
          collector.emitSubTokens(sub);
        }
        collector.emit("punctuation", exprEnd, exprEnd + 1);
        pos = exprEnd + 1;
        segStart = pos;
        continue;
      }
    }
    if (ch === "`") {
      pos += 1;
      collector.emit("string", segStart, pos);
      return pos;
    }
    pos += 1;
  }

  collector.emit("string", segStart, pos);
  return pos;
}

function tokenizeJavaScript(code: string, baseOffset = 0): SyntaxToken[] {
  const collector = new TokenCollector(code, baseOffset);
  const len = code.length;
  let pos = 0;
  let prevMeaningful = "";
  let prevType: TokenType = "plain";

  while (pos < len) {
    const ch = code[pos];
    const chCode = code.charCodeAt(pos);

    if (isWhitespace(chCode)) {
      const start = pos;
      while (pos < len && isWhitespace(code.charCodeAt(pos))) {
        pos += 1;
      }
      collector.emit("plain", start, pos);
      continue;
    }

    // Comments
    if (ch === "/" && code[pos + 1] === "/") {
      pos = scanLineComment(code, pos, collector);
      continue;
    }
    if (ch === "/" && code[pos + 1] === "*") {
      pos = scanBlockComment(code, pos, collector);
      continue;
    }

    // Regex literal
    if (
      ch === "/" &&
      code[pos + 1] !== "/" &&
      code[pos + 1] !== "*" &&
      canStartJsRegex(prevMeaningful, prevType)
    ) {
      const regexEnd = tryScanJsRegex(code, pos, collector);
      if (regexEnd !== -1) {
        prevMeaningful = "/";
        prevType = "string";
        pos = regexEnd;
        continue;
      }
    }

    // Strings & template literals
    if (ch === '"' || ch === "'") {
      pos = scanQuotedString(code, pos, ch, false, false, collector);
      prevMeaningful = ch;
      prevType = "string";
      continue;
    }
    if (ch === "`") {
      pos = scanJsTemplateLiteral(code, pos, collector, baseOffset);
      prevMeaningful = "`";
      prevType = "string";
      continue;
    }

    // Numbers
    if (
      isDigit(chCode) ||
      (ch === "." && pos + 1 < len && isDigit(code.charCodeAt(pos + 1)))
    ) {
      const end = scanNumber(code, pos, {
        allowUnderscore: true,
        allowBigInt: true,
      });
      collector.emit("number", pos, end);
      prevMeaningful = code.slice(pos, end);
      prevType = "number";
      pos = end;
      continue;
    }

    // Identifiers (including $ and #privateField)
    if (
      isIdentStart(chCode, true) ||
      (ch === "#" && pos + 1 < len && isIdentStart(code.charCodeAt(pos + 1), true))
    ) {
      const start = pos;
      pos += 1;
      while (pos < len && isIdentPart(code.charCodeAt(pos), true)) {
        pos += 1;
      }
      const word = code.slice(start, pos);
      const nextChar = peekNextNonSpaceChar(code, pos);
      let type: TokenType = "plain";

      if (
        (prevMeaningful === "." || prevMeaningful === "?.") &&
        (prevType === "punctuation" || prevType === "operator")
      ) {
        type = nextChar === "(" ? "function" : "property";
      } else if (prevMeaningful === "function" && prevType === "keyword") {
        type = "function";
      } else if (
        (prevMeaningful === "class" ||
          prevMeaningful === "extends" ||
          prevMeaningful === "new") &&
        prevType === "keyword"
      ) {
        type = "type";
      } else if (JS_KEYWORDS.has(word)) {
        type = "keyword";
      } else if (JS_CONSTANTS.has(word)) {
        type = "constant";
      } else if (JS_TYPES.has(word)) {
        type = "type";
      } else if (JS_BUILTINS.has(word) || nextChar === "(") {
        type = "function";
      } else if (
        nextChar === ":" &&
        (prevMeaningful === "{" || prevMeaningful === ",") &&
        prevType === "punctuation"
      ) {
        type = "property";
      } else if (word.startsWith("#")) {
        type = "property";
      } else if (isAllCapsConstant(word)) {
        type = "constant";
      } else if (isPascalCaseType(word)) {
        type = "type";
      }

      collector.emit(type, start, pos);
      prevMeaningful = word;
      prevType = type;
      continue;
    }

    // Operators
    const op = matchOperator(code, pos, JS_OPS);
    if (op) {
      collector.emit("operator", pos, pos + op.length);
      prevMeaningful = op;
      prevType = "operator";
      pos += op.length;
      continue;
    }

    // Punctuation
    if (
      BRACKET_CHARS.has(ch) ||
      ch === "," ||
      ch === ";" ||
      ch === ":" ||
      ch === "."
    ) {
      collector.emit("punctuation", pos, pos + 1);
      prevMeaningful = ch;
      prevType = "punctuation";
      pos += 1;
      continue;
    }

    collector.emit("plain", pos, pos + 1);
    prevMeaningful = ch;
    prevType = "plain";
    pos += 1;
  }

  return collector.tokens;
}

/* ============================================================================
 * C# TOKENIZER
 * ========================================================================== */

const CSHARP_KEYWORDS = new Set([
  "using",
  "namespace",
  "class",
  "struct",
  "record",
  "interface",
  "enum",
  "delegate",
  "event",
  "public",
  "private",
  "protected",
  "internal",
  "static",
  "readonly",
  "const",
  "virtual",
  "override",
  "abstract",
  "sealed",
  "partial",
  "extern",
  "volatile",
  "unsafe",
  "fixed",
  "async",
  "await",
  "if",
  "else",
  "for",
  "foreach",
  "in",
  "while",
  "do",
  "switch",
  "case",
  "default",
  "break",
  "continue",
  "return",
  "goto",
  "try",
  "catch",
  "finally",
  "throw",
  "new",
  "var",
  "ref",
  "out",
  "params",
  "is",
  "as",
  "typeof",
  "sizeof",
  "nameof",
  "checked",
  "unchecked",
  "where",
  "select",
  "from",
  "orderby",
  "ascending",
  "descending",
  "group",
  "by",
  "into",
  "join",
  "on",
  "equals",
  "let",
  "get",
  "set",
  "init",
  "add",
  "remove",
  "yield",
  "lock",
  "base",
  "operator",
  "implicit",
  "explicit",
  "required",
  "scoped",
  "when",
  "with",
  "and",
  "or",
  "not",
]);

const CSHARP_TYPES = new Set([
  "void",
  "bool",
  "byte",
  "sbyte",
  "short",
  "ushort",
  "int",
  "uint",
  "long",
  "ulong",
  "nint",
  "nuint",
  "float",
  "double",
  "decimal",
  "char",
  "string",
  "object",
  "dynamic",
  "List",
  "Dictionary",
  "HashSet",
  "SortedSet",
  "SortedDictionary",
  "Queue",
  "Stack",
  "LinkedList",
  "Array",
  "Tuple",
  "ValueTuple",
  "Task",
  "ValueTask",
  "Func",
  "Action",
  "Predicate",
  "IEnumerable",
  "IList",
  "ICollection",
  "IDictionary",
  "IReadOnlyList",
  "IReadOnlyDictionary",
  "IComparable",
  "IEquatable",
  "IDisposable",
  "IAsyncEnumerable",
  "Span",
  "ReadOnlySpan",
  "Memory",
  "Console",
  "Math",
  "Convert",
  "String",
  "StringBuilder",
  "DateTime",
  "TimeSpan",
  "DateOnly",
  "TimeOnly",
  "Guid",
  "Regex",
  "Enumerable",
  "Random",
  "Environment",
  "Path",
  "File",
  "Directory",
  "StreamReader",
  "StreamWriter",
  "Exception",
  "ArgumentException",
  "ArgumentNullException",
  "InvalidOperationException",
  "IndexOutOfRangeException",
  "KeyNotFoundException",
  "NullReferenceException",
  "NotImplementedException",
  "FormatException",
]);

const CSHARP_CONSTANTS = new Set(["true", "false", "null", "this"]);

const CSHARP_OPS = [
  ">>>=",
  "??=",
  "<<=",
  ">>=",
  ">>>",
  "=>",
  "?.",
  "??",
  "==",
  "!=",
  "<=",
  ">=",
  "&&",
  "||",
  "++",
  "--",
  "<<",
  ">>",
  "->",
  "..",
  "+=",
  "-=",
  "*=",
  "/=",
  "%=",
  "&=",
  "|=",
  "^=",
  "+",
  "-",
  "*",
  "/",
  "%",
  "=",
  "<",
  ">",
  "!",
  "~",
  "&",
  "|",
  "^",
  "?",
] as const;

function scanCSharpVerbatimString(
  code: string,
  start: number,
  quotePos: number,
  interpolated: boolean,
  collector: TokenCollector,
  baseOffset: number
): number {
  const len = code.length;
  let pos = quotePos + 1;
  let segStart = start;

  while (pos < len) {
    const ch = code[pos];
    if (ch === '"') {
      if (code[pos + 1] === '"') {
        if (pos > segStart) collector.emit("string", segStart, pos);
        collector.emit("escape", pos, pos + 2);
        pos += 2;
        segStart = pos;
        continue;
      }
      pos += 1;
      collector.emit("string", segStart, pos);
      return pos;
    }

    if (interpolated && ch === "{" && code[pos + 1] === "{") {
      if (pos > segStart) collector.emit("string", segStart, pos);
      collector.emit("escape", pos, pos + 2);
      pos += 2;
      segStart = pos;
      continue;
    }
    if (interpolated && ch === "}" && code[pos + 1] === "}") {
      if (pos > segStart) collector.emit("string", segStart, pos);
      collector.emit("escape", pos, pos + 2);
      pos += 2;
      segStart = pos;
      continue;
    }
    if (interpolated && ch === "{") {
      const closeBrace = findInterpolationClose(code, pos + 1, true);
      if (closeBrace !== -1) {
        if (pos > segStart) collector.emit("string", segStart, pos);
        collector.emit("punctuation", pos, pos + 1);
        const exprEnd = findCSharpFormatSplit(code, pos + 1, closeBrace);
        if (exprEnd > pos + 1) {
          const exprCode = code.slice(pos + 1, exprEnd);
          const sub = tokenizeCSharp(exprCode, baseOffset + pos + 1);
          collector.emitSubTokens(sub);
        }
        if (exprEnd < closeBrace) {
          collector.emit("escape", exprEnd, closeBrace);
        }
        collector.emit("punctuation", closeBrace, closeBrace + 1);
        pos = closeBrace + 1;
        segStart = pos;
        continue;
      }
    }

    pos += 1;
  }

  collector.emit("string", segStart, pos);
  return pos;
}

function scanCSharpInterpolatedString(
  code: string,
  start: number,
  quotePos: number,
  collector: TokenCollector,
  baseOffset: number
): number {
  const len = code.length;
  let pos = quotePos + 1;
  let segStart = start;

  while (pos < len) {
    const ch = code[pos];
    if (ch === "\n" || ch === "\r") {
      collector.emit("string", segStart, pos);
      return pos;
    }
    if (ch === "\\") {
      if (pos > segStart) collector.emit("string", segStart, pos);
      const escLen = scanEscapeLength(code, pos);
      collector.emit("escape", pos, pos + escLen);
      pos += escLen;
      segStart = pos;
      continue;
    }
    if (ch === "{" && code[pos + 1] === "{") {
      if (pos > segStart) collector.emit("string", segStart, pos);
      collector.emit("escape", pos, pos + 2);
      pos += 2;
      segStart = pos;
      continue;
    }
    if (ch === "}" && code[pos + 1] === "}") {
      if (pos > segStart) collector.emit("string", segStart, pos);
      collector.emit("escape", pos, pos + 2);
      pos += 2;
      segStart = pos;
      continue;
    }
    if (ch === "{") {
      const closeBrace = findInterpolationClose(code, pos + 1, false);
      if (closeBrace !== -1) {
        if (pos > segStart) collector.emit("string", segStart, pos);
        collector.emit("punctuation", pos, pos + 1);
        const exprEnd = findCSharpFormatSplit(code, pos + 1, closeBrace);
        if (exprEnd > pos + 1) {
          const exprCode = code.slice(pos + 1, exprEnd);
          const sub = tokenizeCSharp(exprCode, baseOffset + pos + 1);
          collector.emitSubTokens(sub);
        }
        if (exprEnd < closeBrace) {
          collector.emit("escape", exprEnd, closeBrace);
        }
        collector.emit("punctuation", closeBrace, closeBrace + 1);
        pos = closeBrace + 1;
        segStart = pos;
        continue;
      }
    }
    if (ch === '"') {
      pos += 1;
      collector.emit("string", segStart, pos);
      return pos;
    }
    pos += 1;
  }

  collector.emit("string", segStart, pos);
  return pos;
}

function findCSharpFormatSplit(code: string, start: number, end: number): number {
  let depth = 0;
  let pos = start;
  let ternaryDepth = 0;
  while (pos < end) {
    const ch = code[pos];
    if (ch === '"' || ch === "'") {
      const q = ch;
      pos += 1;
      while (pos < end) {
        if (code[pos] === "\\") {
          pos += 2;
          continue;
        }
        if (code[pos] === q) {
          pos += 1;
          break;
        }
        pos += 1;
      }
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") {
      depth += 1;
    } else if (ch === ")" || ch === "]" || ch === "}") {
      depth -= 1;
    } else if (depth === 0) {
      if (ch === "?" && code[pos + 1] !== "?" && code[pos + 1] !== ".") {
        ternaryDepth += 1;
      } else if (ch === ":") {
        if (ternaryDepth > 0) {
          ternaryDepth -= 1;
        } else {
          return pos;
        }
      }
    }
    pos += 1;
  }
  return end;
}

function tokenizeCSharp(code: string, baseOffset = 0): SyntaxToken[] {
  const collector = new TokenCollector(code, baseOffset);
  const len = code.length;
  let pos = 0;
  let prevMeaningful = "";
  let prevType: TokenType = "plain";
  let attributeBracketDepth = 0;

  while (pos < len) {
    const ch = code[pos];
    const chCode = code.charCodeAt(pos);

    if (isWhitespace(chCode)) {
      const start = pos;
      while (pos < len && isWhitespace(code.charCodeAt(pos))) {
        pos += 1;
      }
      collector.emit("plain", start, pos);
      continue;
    }

    // Comments
    if (ch === "/" && code[pos + 1] === "/") {
      pos = scanLineComment(code, pos, collector);
      continue;
    }
    if (ch === "/" && code[pos + 1] === "*") {
      pos = scanBlockComment(code, pos, collector);
      continue;
    }

    // Preprocessor directive at line start (#region, #if, #endif, #pragma, etc.)
    if (ch === "#" && isAtLineStart(code, pos)) {
      const start = pos;
      pos += 1;
      while (pos < len && isHorizontalWhitespace(code.charCodeAt(pos))) {
        pos += 1;
      }
      while (pos < len && isIdentPart(code.charCodeAt(pos))) {
        pos += 1;
      }
      collector.emit("preprocessor", start, pos);
      prevMeaningful = code.slice(start, pos);
      prevType = "preprocessor";
      continue;
    }

    // Verbatim / interpolated strings: $@"...", @$"...", @"...", $"..."
    if (
      (ch === "$" && code[pos + 1] === "@" && code[pos + 2] === '"') ||
      (ch === "@" && code[pos + 1] === "$" && code[pos + 2] === '"')
    ) {
      pos = scanCSharpVerbatimString(code, pos, pos + 2, true, collector, baseOffset);
      prevMeaningful = '"';
      prevType = "string";
      continue;
    }
    if (ch === "@" && code[pos + 1] === '"') {
      pos = scanCSharpVerbatimString(code, pos, pos + 1, false, collector, baseOffset);
      prevMeaningful = '"';
      prevType = "string";
      continue;
    }
    if (ch === "$" && code[pos + 1] === '"') {
      pos = scanCSharpInterpolatedString(code, pos, pos + 1, collector, baseOffset);
      prevMeaningful = '"';
      prevType = "string";
      continue;
    }

    // C# 11 raw string literals """..."""
    if (ch === '"' && code[pos + 1] === '"' && code[pos + 2] === '"') {
      let qCount = 3;
      while (pos + qCount < len && code[pos + qCount] === '"') qCount += 1;
      const delim = '"'.repeat(qCount);
      const closeIdx = code.indexOf(delim, pos + qCount);
      const end = closeIdx === -1 ? len : closeIdx + qCount;
      collector.emit("string", pos, end);
      prevMeaningful = delim;
      prevType = "string";
      pos = end;
      continue;
    }

    if (ch === '"' || ch === "'") {
      pos = scanQuotedString(code, pos, ch, false, false, collector);
      prevMeaningful = ch;
      prevType = "string";
      continue;
    }

    // Numbers
    if (
      isDigit(chCode) ||
      (ch === "." && pos + 1 < len && isDigit(code.charCodeAt(pos + 1)))
    ) {
      const end = scanNumber(code, pos, {
        allowUnderscore: true,
        csharpSuffixes: true,
      });
      collector.emit("number", pos, end);
      prevMeaningful = code.slice(pos, end);
      prevType = "number";
      pos = end;
      continue;
    }

    // Detect `[Attribute]` at start of line or after `{` / `;` / `]`
    if (
      ch === "[" &&
      (isAtLineStart(code, pos) ||
        prevMeaningful === "{" ||
        prevMeaningful === ";" ||
        prevMeaningful === "]")
    ) {
      const nextCh = peekNextNonSpaceChar(code, pos + 1);
      if (nextCh && isAsciiLetter(nextCh.charCodeAt(0))) {
        attributeBracketDepth = 1;
      }
      collector.emit("punctuation", pos, pos + 1);
      prevMeaningful = "[";
      prevType = "punctuation";
      pos += 1;
      continue;
    }
    if (ch === "]" && attributeBracketDepth > 0) {
      attributeBracketDepth -= 1;
      collector.emit("punctuation", pos, pos + 1);
      prevMeaningful = "]";
      prevType = "punctuation";
      pos += 1;
      continue;
    }

    // Identifiers (including @escapedKeyword)
    if (
      isIdentStart(chCode) ||
      (ch === "@" && pos + 1 < len && isIdentStart(code.charCodeAt(pos + 1)))
    ) {
      const start = pos;
      const isEscapedIdent = ch === "@";
      pos += 1;
      while (pos < len && isIdentPart(code.charCodeAt(pos))) {
        pos += 1;
      }
      const word = code.slice(start, pos);
      const nextChar = peekNextNonSpaceChar(code, pos);
      let type: TokenType = "plain";

      if (isEscapedIdent) {
        type = "plain";
      } else if (
        attributeBracketDepth > 0 &&
        (prevMeaningful === "[" || prevMeaningful === ",")
      ) {
        type = "preprocessor";
      } else if (
        (prevMeaningful === "." || prevMeaningful === "?.") &&
        (prevType === "punctuation" || prevType === "operator")
      ) {
        type = nextChar === "(" ? "function" : "property";
      } else if (word === "default") {
        type = nextChar === ":" ? "keyword" : "constant";
      } else if (CSHARP_KEYWORDS.has(word)) {
        type = "keyword";
      } else if (
        (prevMeaningful === "class" ||
          prevMeaningful === "struct" ||
          prevMeaningful === "record" ||
          prevMeaningful === "interface" ||
          prevMeaningful === "enum" ||
          prevMeaningful === "new") &&
        prevType === "keyword"
      ) {
        type = "type";
      } else if (CSHARP_CONSTANTS.has(word)) {
        type = "constant";
      } else if (CSHARP_TYPES.has(word)) {
        type = "type";
      } else if (nextChar === "(") {
        type = "function";
      } else if (isAllCapsConstant(word)) {
        type = "constant";
      } else if (isPascalCaseType(word)) {
        type = "type";
      }

      collector.emit(type, start, pos);
      prevMeaningful = word;
      prevType = type;
      continue;
    }

    // Operators
    const op = matchOperator(code, pos, CSHARP_OPS);
    if (op) {
      collector.emit("operator", pos, pos + op.length);
      prevMeaningful = op;
      prevType = "operator";
      pos += op.length;
      continue;
    }

    // Punctuation
    if (
      BRACKET_CHARS.has(ch) ||
      ch === "," ||
      ch === ";" ||
      ch === ":" ||
      ch === "."
    ) {
      collector.emit("punctuation", pos, pos + 1);
      prevMeaningful = ch;
      prevType = "punctuation";
      pos += 1;
      continue;
    }

    collector.emit("plain", pos, pos + 1);
    prevMeaningful = ch;
    prevType = "plain";
    pos += 1;
  }

  return collector.tokens;
}

/* ============================================================================
 * HTML TOKENIZER
 * ========================================================================== */

function scanHtmlEntityEnd(code: string, start: number): number {
  const len = code.length;
  let pos = start + 1;
  if (pos >= len) return -1;

  if (code[pos] === "#") {
    pos += 1;
    if (pos < len && (code[pos] === "x" || code[pos] === "X")) {
      pos += 1;
      const hexStart = pos;
      while (pos < len && pos - hexStart < 8 && isHexDigit(code.charCodeAt(pos))) {
        pos += 1;
      }
      if (pos > hexStart && pos < len && code[pos] === ";") return pos + 1;
      return -1;
    }
    const decStart = pos;
    while (pos < len && pos - decStart < 8 && isDigit(code.charCodeAt(pos))) {
      pos += 1;
    }
    if (pos > decStart && pos < len && code[pos] === ";") return pos + 1;
    return -1;
  }

  const nameStart = pos;
  while (
    pos < len &&
    pos - nameStart < 32 &&
    (isAsciiLetter(code.charCodeAt(pos)) || isDigit(code.charCodeAt(pos)))
  ) {
    pos += 1;
  }
  if (pos > nameStart && pos < len && code[pos] === ";") return pos + 1;
  return -1;
}

function emitHtmlAttrString(
  code: string,
  start: number,
  quote: string,
  collector: TokenCollector
): number {
  const len = code.length;
  let pos = start + 1;
  let segStart = start;

  while (pos < len) {
    const ch = code[pos];
    if (ch === "&") {
      const entityEnd = scanHtmlEntityEnd(code, pos);
      if (entityEnd !== -1) {
        if (pos > segStart) collector.emit("string", segStart, pos);
        collector.emit("escape", pos, entityEnd);
        pos = entityEnd;
        segStart = pos;
        continue;
      }
    }
    if (ch === quote) {
      pos += 1;
      collector.emit("string", segStart, pos);
      return pos;
    }
    pos += 1;
  }

  collector.emit("string", segStart, pos);
  return pos;
}

function findHtmlCloseTag(code: string, from: number, tagName: string): number {
  const needle = `</${tagName}`;
  const lower = code.toLowerCase();
  let idx = lower.indexOf(needle, from);
  while (idx !== -1) {
    const after = idx + needle.length;
    if (
      after >= code.length ||
      code[after] === ">" ||
      isWhitespace(code.charCodeAt(after))
    ) {
      return idx;
    }
    idx = lower.indexOf(needle, idx + 2);
  }
  return -1;
}

function tokenizeHtml(code: string, baseOffset = 0): SyntaxToken[] {
  const collector = new TokenCollector(code, baseOffset);
  const len = code.length;
  let pos = 0;

  while (pos < len) {
    const ch = code[pos];

    // HTML comment <!-- ... -->
    if (code.startsWith("<!--", pos)) {
      const closeIdx = code.indexOf("-->", pos + 4);
      const end = closeIdx === -1 ? len : closeIdx + 3;
      collector.emit("comment", pos, end);
      pos = end;
      continue;
    }

    // CDATA <![CDATA[...]]>
    if (code.startsWith("<![CDATA[", pos)) {
      const closeIdx = code.indexOf("]]>", pos + 9);
      const end = closeIdx === -1 ? len : closeIdx + 3;
      collector.emit("preprocessor", pos, end);
      pos = end;
      continue;
    }

    // <!DOCTYPE ...> or <!...>
    if (ch === "<" && code[pos + 1] === "!") {
      const closeIdx = code.indexOf(">", pos + 2);
      const end = closeIdx === -1 ? len : closeIdx + 1;
      collector.emit("preprocessor", pos, end);
      pos = end;
      continue;
    }

    // Tag <tag ...> or </tag>
    if (
      ch === "<" &&
      pos + 1 < len &&
      (code[pos + 1] === "/" || isAsciiLetter(code.charCodeAt(pos + 1)))
    ) {
      const isClosing = code[pos + 1] === "/";
      const delimEnd = isClosing ? pos + 2 : pos + 1;
      collector.emit("punctuation", pos, delimEnd);
      pos = delimEnd;

      // Tag name
      const nameStart = pos;
      while (pos < len) {
        const c = code.charCodeAt(pos);
        if (
          isAsciiLetter(c) ||
          isDigit(c) ||
          code[pos] === "-" ||
          code[pos] === "_" ||
          code[pos] === ":"
        ) {
          pos += 1;
        } else {
          break;
        }
      }
      const tagName = code.slice(nameStart, pos).toLowerCase();
      if (pos > nameStart) {
        collector.emit("tag", nameStart, pos);
      }

      // Attributes until > or />
      let selfClosing = false;
      let expectingValue = false;
      while (pos < len) {
        const c = code[pos];
        const cCode = code.charCodeAt(pos);

        if (isWhitespace(cCode)) {
          const wsStart = pos;
          while (pos < len && isWhitespace(code.charCodeAt(pos))) pos += 1;
          collector.emit("plain", wsStart, pos);
          continue;
        }

        if (c === "/" && code[pos + 1] === ">") {
          collector.emit("punctuation", pos, pos + 2);
          pos += 2;
          selfClosing = true;
          break;
        }

        if (c === ">") {
          collector.emit("punctuation", pos, pos + 1);
          pos += 1;
          break;
        }

        if (c === "=") {
          collector.emit("operator", pos, pos + 1);
          pos += 1;
          expectingValue = true;
          continue;
        }

        if (c === '"' || c === "'") {
          pos = emitHtmlAttrString(code, pos, c, collector);
          expectingValue = false;
          continue;
        }

        if (expectingValue) {
          const valStart = pos;
          while (
            pos < len &&
            !isWhitespace(code.charCodeAt(pos)) &&
            code[pos] !== ">" &&
            !(code[pos] === "/" && code[pos + 1] === ">")
          ) {
            pos += 1;
          }
          collector.emit("string", valStart, pos);
          expectingValue = false;
          continue;
        }

        // Attribute name
        const attrStart = pos;
        while (
          pos < len &&
          !isWhitespace(code.charCodeAt(pos)) &&
          code[pos] !== "=" &&
          code[pos] !== ">" &&
          code[pos] !== '"' &&
          code[pos] !== "'" &&
          !(code[pos] === "/" && code[pos + 1] === ">")
        ) {
          pos += 1;
        }
        if (pos > attrStart) {
          collector.emit("property", attrStart, pos);
        } else {
          collector.emit("plain", pos, pos + 1);
          pos += 1;
        }
      }

      // Embedded <style> or <script> blocks
      if (!isClosing && !selfClosing && (tagName === "style" || tagName === "script")) {
        const closeTagStart = findHtmlCloseTag(code, pos, tagName);
        const contentEnd = closeTagStart === -1 ? len : closeTagStart;
        if (contentEnd > pos) {
          const inner = code.slice(pos, contentEnd);
          const subTokens =
            tagName === "style"
              ? tokenizeCss(inner, baseOffset + pos)
              : tokenizeJavaScript(inner, baseOffset + pos);
          collector.emitSubTokens(subTokens);
          pos = contentEnd;
        }
      }
      continue;
    }

    // HTML entities in text content
    if (ch === "&") {
      const entityEnd = scanHtmlEntityEnd(code, pos);
      if (entityEnd !== -1) {
        collector.emit("escape", pos, entityEnd);
        pos = entityEnd;
        continue;
      }
    }

    // Plain text until next < or &
    const textStart = pos;
    pos += 1;
    while (pos < len && code[pos] !== "<" && code[pos] !== "&") {
      pos += 1;
    }
    collector.emit("plain", textStart, pos);
  }

  return collector.tokens;
}

/* ============================================================================
 * CSS TOKENIZER
 * ========================================================================== */

const CSS_VALUE_KEYWORDS = new Set([
  "none",
  "auto",
  "inherit",
  "initial",
  "unset",
  "revert",
  "block",
  "inline",
  "inline-block",
  "flex",
  "inline-flex",
  "grid",
  "inline-grid",
  "contents",
  "table",
  "relative",
  "absolute",
  "fixed",
  "sticky",
  "static",
  "solid",
  "dashed",
  "dotted",
  "double",
  "hidden",
  "visible",
  "scroll",
  "clip",
  "center",
  "start",
  "end",
  "left",
  "right",
  "top",
  "bottom",
  "stretch",
  "baseline",
  "space-between",
  "space-around",
  "space-evenly",
  "wrap",
  "nowrap",
  "column",
  "row",
  "row-reverse",
  "column-reverse",
  "bold",
  "bolder",
  "lighter",
  "normal",
  "italic",
  "pointer",
  "default",
  "transparent",
  "currentColor",
  "currentcolor",
  "border-box",
  "content-box",
  "cover",
  "contain",
  "ease",
  "ease-in",
  "ease-out",
  "ease-in-out",
  "linear",
  "infinite",
  "forwards",
  "backwards",
  "both",
  "all",
  "screen",
  "print",
  "monospace",
  "sans-serif",
  "serif",
  "system-ui",
]);

const CSS_LOGIC_KEYWORDS = new Set(["and", "not", "only", "or", "from", "to"]);

function isCssIdentChar(ch: string, code: number): boolean {
  return (
    isAsciiLetter(code) ||
    isDigit(code) ||
    ch === "-" ||
    ch === "_" ||
    code >= 128
  );
}

function isCssPropertyAhead(code: string, afterIdent: number): boolean {
  let i = afterIdent;
  const len = code.length;
  while (i < len && isHorizontalWhitespace(code.charCodeAt(i))) i += 1;
  if (i >= len || code[i] !== ":" || code[i + 1] === ":") return false;

  // Scan forward after `:` to distinguish `prop: value;` from `a:hover {`
  let j = i + 1;
  let parenDepth = 0;
  while (j < len) {
    const c = code[j];
    if (c === "(") parenDepth += 1;
    else if (c === ")") {
      if (parenDepth === 0) return true;
      parenDepth -= 1;
    } else if (c === '"' || c === "'") {
      const q = c;
      j += 1;
      while (j < len && code[j] !== q) {
        if (code[j] === "\\") j += 1;
        j += 1;
      }
    } else if (parenDepth === 0) {
      if (c === ";" || c === "}") return true;
      if (c === "{") return false;
      if (c === "\n" || c === "\r") return true;
    }
    j += 1;
  }
  return true;
}

function scanCssNumberAndUnit(code: string, start: number): number {
  const len = code.length;
  let pos = start;
  if (code[pos] === "-" || code[pos] === "+") pos += 1;
  while (pos < len && isDigit(code.charCodeAt(pos))) pos += 1;
  if (pos < len && code[pos] === "." && pos + 1 < len && isDigit(code.charCodeAt(pos + 1))) {
    pos += 1;
    while (pos < len && isDigit(code.charCodeAt(pos))) pos += 1;
  }
  // Optional unit (% or letters like px, rem, vh, deg, ms)
  if (pos < len && code[pos] === "%") {
    return pos + 1;
  }
  if (pos < len && isAsciiLetter(code.charCodeAt(pos))) {
    while (pos < len && isAsciiLetter(code.charCodeAt(pos))) pos += 1;
  }
  return pos;
}

function tokenizeCss(code: string, baseOffset = 0): SyntaxToken[] {
  const collector = new TokenCollector(code, baseOffset);
  const len = code.length;
  let pos = 0;
  let braceDepth = 0;
  let inValue = false;
  let parenDepth = 0;
  let prevMeaningful = "";
  let prevType: TokenType = "plain";

  while (pos < len) {
    const ch = code[pos];
    const chCode = code.charCodeAt(pos);

    if (isWhitespace(chCode)) {
      const start = pos;
      while (pos < len && isWhitespace(code.charCodeAt(pos))) pos += 1;
      collector.emit("plain", start, pos);
      continue;
    }

    // Comments
    if (ch === "/" && code[pos + 1] === "*") {
      pos = scanBlockComment(code, pos, collector);
      continue;
    }

    // Strings
    if (ch === '"' || ch === "'") {
      pos = scanQuotedString(code, pos, ch, false, false, collector);
      prevMeaningful = ch;
      prevType = "string";
      continue;
    }

    // At-rules (@media, @keyframes, @import, @layer, etc.)
    if (ch === "@") {
      const start = pos;
      pos += 1;
      while (pos < len && isCssIdentChar(code[pos], code.charCodeAt(pos))) {
        pos += 1;
      }
      collector.emit("preprocessor", start, pos);
      prevMeaningful = code.slice(start, pos);
      prevType = "preprocessor";
      continue;
    }

    // !important
    if (ch === "!" && code.slice(pos + 1, pos + 10).toLowerCase() === "important") {
      const after = pos + 10;
      if (after >= len || !isCssIdentChar(code[after], code.charCodeAt(after))) {
        collector.emit("keyword", pos, after);
        prevMeaningful = "!important";
        prevType = "keyword";
        pos = after;
        continue;
      }
    }

    // Hex colors in value context (#fff, #1a2b3c, #1a2b3c80) OR ID selectors (#app)
    if (ch === "#") {
      const start = pos;
      pos += 1;
      while (pos < len && isCssIdentChar(code[pos], code.charCodeAt(pos))) {
        pos += 1;
      }
      const hexPart = code.slice(start + 1, pos);
      const isValidHex =
        (hexPart.length === 3 ||
          hexPart.length === 4 ||
          hexPart.length === 6 ||
          hexPart.length === 8) &&
        /^[0-9a-fA-F]+$/.test(hexPart);
      const tokType: TokenType = inValue && isValidHex ? "number" : "tag";
      collector.emit(tokType, start, pos);
      prevMeaningful = code.slice(start, pos);
      prevType = tokType;
      continue;
    }

    // Class selector `.card` in selector context
    if (
      ch === "." &&
      !inValue &&
      pos + 1 < len &&
      (isAsciiLetter(code.charCodeAt(pos + 1)) ||
        code[pos + 1] === "_" ||
        code[pos + 1] === "-")
    ) {
      const start = pos;
      pos += 1;
      while (pos < len && isCssIdentChar(code[pos], code.charCodeAt(pos))) {
        pos += 1;
      }
      collector.emit("tag", start, pos);
      prevMeaningful = code.slice(start, pos);
      prevType = "tag";
      continue;
    }

    // Numbers + units (including negative numbers in value context or `.5rem`)
    if (
      isDigit(chCode) ||
      (ch === "." && pos + 1 < len && isDigit(code.charCodeAt(pos + 1))) ||
      ((ch === "-" || ch === "+") &&
        inValue &&
        pos + 1 < len &&
        (isDigit(code.charCodeAt(pos + 1)) ||
          (code[pos + 1] === "." &&
            pos + 2 < len &&
            isDigit(code.charCodeAt(pos + 2)))) &&
        prevMeaningful !== ")" &&
        !/[0-9a-zA-Z%]$/.test(prevMeaningful))
    ) {
      const end = scanCssNumberAndUnit(code, pos);
      collector.emit("number", pos, end);
      prevMeaningful = code.slice(pos, end);
      prevType = "number";
      pos = end;
      continue;
    }

    // Pseudo-elements `::before` and pseudo-classes `:hover` in selector context
    if (ch === ":" && !inValue) {
      const isDouble = code[pos + 1] === ":";
      const afterColon = isDouble ? pos + 2 : pos + 1;
      if (
        (isDouble || prevType !== "property") &&
        afterColon < len &&
        (isAsciiLetter(code.charCodeAt(afterColon)) || code[afterColon] === "-")
      ) {
        let end = afterColon;
        while (end < len && isCssIdentChar(code[end], code.charCodeAt(end))) {
          end += 1;
        }
        const isFunc = end < len && code[end] === "(";
        const tokType: TokenType = isFunc ? "function" : "tag";
        collector.emit(tokType, pos, end);
        prevMeaningful = code.slice(pos, end);
        prevType = tokType;
        pos = end;
        continue;
      }
      // Declaration colon!
      collector.emit("punctuation", pos, pos + 1);
      prevMeaningful = ":";
      prevType = "punctuation";
      if (braceDepth > 0 || parenDepth > 0) {
        inValue = true;
      }
      pos += 1;
      continue;
    }

    // Braces, parens, brackets, semicolons, colons, commas
    if (ch === "{") {
      braceDepth += 1;
      inValue = false;
      collector.emit("punctuation", pos, pos + 1);
      prevMeaningful = ch;
      prevType = "punctuation";
      pos += 1;
      continue;
    }
    if (ch === "}") {
      braceDepth = Math.max(0, braceDepth - 1);
      inValue = false;
      collector.emit("punctuation", pos, pos + 1);
      prevMeaningful = ch;
      prevType = "punctuation";
      pos += 1;
      continue;
    }
    if (ch === ";") {
      inValue = false;
      collector.emit("punctuation", pos, pos + 1);
      prevMeaningful = ch;
      prevType = "punctuation";
      pos += 1;
      continue;
    }
    if (ch === "(") {
      parenDepth += 1;
      collector.emit("punctuation", pos, pos + 1);
      prevMeaningful = ch;
      prevType = "punctuation";
      pos += 1;
      continue;
    }
    if (ch === ")") {
      parenDepth = Math.max(0, parenDepth - 1);
      if (parenDepth === 0 && braceDepth === 0) {
        inValue = false;
      }
      collector.emit("punctuation", pos, pos + 1);
      prevMeaningful = ch;
      prevType = "punctuation";
      pos += 1;
      continue;
    }
    if (ch === "[" || ch === "]" || ch === "," || ch === ":") {
      collector.emit("punctuation", pos, pos + 1);
      prevMeaningful = ch;
      prevType = "punctuation";
      pos += 1;
      continue;
    }

    // Identifiers: CSS custom properties, properties, functions, selectors, value keywords
    if (
      isAsciiLetter(chCode) ||
      ch === "_" ||
      chCode >= 128 ||
      (ch === "-" &&
        pos + 1 < len &&
        (isAsciiLetter(code.charCodeAt(pos + 1)) ||
          code[pos + 1] === "-" ||
          code[pos + 1] === "_"))
    ) {
      const start = pos;
      pos += 1;
      while (pos < len && isCssIdentChar(code[pos], code.charCodeAt(pos))) {
        pos += 1;
      }
      const word = code.slice(start, pos);
      const nextImmediate = pos < len ? code[pos] : "";
      let type: TokenType = "plain";

      if (word.startsWith("--")) {
        type = "property";
      } else if (nextImmediate === "(") {
        type = "function";
      } else if (!inValue && (braceDepth > 0 || parenDepth > 0) && isCssPropertyAhead(code, pos)) {
        type = "property";
      } else if (CSS_LOGIC_KEYWORDS.has(word.toLowerCase()) && (braceDepth === 0 || !inValue)) {
        type = "keyword";
      } else if (inValue) {
        type = CSS_VALUE_KEYWORDS.has(word) || CSS_VALUE_KEYWORDS.has(word.toLowerCase())
          ? "constant"
          : "plain";
      } else {
        type = "tag";
      }

      collector.emit(type, start, pos);
      prevMeaningful = word;
      prevType = type;
      continue;
    }

    // Combinators & math operators
    if (
      ch === ">" ||
      ch === "+" ||
      ch === "~" ||
      ch === "*" ||
      ch === "/" ||
      ch === "-" ||
      ch === "=" ||
      ch === "|" ||
      ch === "^" ||
      ch === "$"
    ) {
      collector.emit("operator", pos, pos + 1);
      prevMeaningful = ch;
      prevType = "operator";
      pos += 1;
      continue;
    }

    collector.emit("plain", pos, pos + 1);
    prevMeaningful = ch;
    prevType = "plain";
    pos += 1;
  }

  return collector.tokens;
}

/* ============================================================================
 * PUBLIC API
 * ========================================================================== */

export function tokenizeCode(
  code: string,
  language: EditorLanguage
): SyntaxToken[] {
  if (!code) return [];
  switch (language) {
    case "python":
      return tokenizePython(code);
    case "javascript":
      return tokenizeJavaScript(code);
    case "cpp":
      return tokenizeCpp(code);
    case "csharp":
      return tokenizeCSharp(code);
    case "html":
      return tokenizeHtml(code);
    case "css":
      return tokenizeCss(code);
    default:
      return [{ type: "plain", text: code, start: 0, end: code.length }];
  }
}
