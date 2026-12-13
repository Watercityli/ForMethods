export type EditingLanguage = "python" | "javascript" | "cpp" | "csharp" | "html" | "css";

export type SelectionDirection = "forward" | "backward" | "none";

export type EditSnapshot = {
  value: string;
  selectionStart: number;
  selectionEnd: number;
  selectionDirection?: SelectionDirection;
};

export type EditKeyEvent = {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
};

export type EditResult = {
  value: string;
  selectionStart: number;
  selectionEnd: number;
  selectionDirection?: SelectionDirection;
  insertText?: string;
  replaceStart?: number;
  replaceEnd?: number;
};

const OPEN_BRACKET_PAIRS: Readonly<Record<string, string>> = {
  "(": ")",
  "[": "]",
  "{": "}",
};

const CLOSING_BRACKETS = new Set([")", "]", "}"]);

const AUTO_CLOSE_BRACKET_NEXT_RE = /[\s)\]},;:]/;

const WORD_CHAR_RE = /[\p{L}\p{N}_]/u;

const PYTHON_STRING_PREFIX_RE = /(?:^|[^\p{L}\p{N}_])(?:[fFrRbBuU]|[fFrR][rRfF]|[bBrR][rRbB])$/u;

const HTML_VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

const HTML_OPEN_TAG_END_RE = /<([a-zA-Z][\w:-]*)(?:\s[^<>]*?)?>$/;
const HTML_CLOSE_TAG_START_RE = /^<\/([a-zA-Z][\w:-]*)\s*>/;

export function getIndentWidth(language: EditingLanguage): number {
  return language === "html" || language === "css" ? 2 : 4;
}

export function getIndentUnit(language: EditingLanguage): string {
  return " ".repeat(getIndentWidth(language));
}

function getLineStart(text: string, pos: number): number {
  if (pos <= 0) return 0;
  const idx = text.lastIndexOf("\n", pos - 1);
  return idx === -1 ? 0 : idx + 1;
}

function getLineEnd(text: string, pos: number): number {
  const idx = text.indexOf("\n", pos);
  return idx === -1 ? text.length : idx;
}

function getLeadingWhitespace(line: string): string {
  const match = line.match(/^[ \t]*/);
  return match ? match[0] : "";
}

function isEscaped(text: string, pos: number): boolean {
  let backslashes = 0;
  for (let i = pos - 1; i >= 0 && text[i] === "\\"; i--) {
    backslashes++;
  }
  return backslashes % 2 === 1;
}

function isWordChar(ch: string): boolean {
  return ch.length > 0 && WORD_CHAR_RE.test(ch);
}

function isQuoteForLanguage(key: string, language: EditingLanguage): boolean {
  if (key === '"' || key === "'") return true;
  if (key === "`" && language !== "cpp") return true;
  return false;
}

/**
 * Printable character typing guard that also supports Windows AltGr
 * (which reports ctrlKey: true && altKey: true on Turkish Q / European layouts)
 * and macOS Option (altKey: true) for typing {, }, [, ], and `.
 */
function isPrintableKeyModifier(event: EditKeyEvent): boolean {
  return !event.metaKey && (!event.ctrlKey || event.altKey);
}

function countUnescapedQuotes(text: string, quote: string): number {
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === quote && !isEscaped(text, i)) {
      count++;
    }
  }
  return count;
}

function makeReplacement(
  value: string,
  replaceStart: number,
  replaceEnd: number,
  insertText: string,
  selectionStart: number,
  selectionEnd = selectionStart,
  selectionDirection?: SelectionDirection,
): EditResult {
  const nextValue = value.slice(0, replaceStart) + insertText + value.slice(replaceEnd);
  return {
    value: nextValue,
    selectionStart,
    selectionEnd,
    ...(selectionDirection ? { selectionDirection } : {}),
    insertText,
    replaceStart,
    replaceEnd,
  };
}

function makeCursorMove(
  value: string,
  selectionStart: number,
  selectionEnd = selectionStart,
  selectionDirection?: SelectionDirection,
): EditResult {
  return {
    value,
    selectionStart,
    selectionEnd,
    ...(selectionDirection ? { selectionDirection } : {}),
  };
}

function extractTrailingOpenHtmlTag(trimmedBefore: string): string | null {
  if (trimmedBefore.endsWith("/>")) return null;
  const match = HTML_OPEN_TAG_END_RE.exec(trimmedBefore);
  if (!match) return null;
  const tagName = match[1].toLowerCase();
  if (HTML_VOID_TAGS.has(tagName)) return null;
  return tagName;
}

function handleSmartEnter(
  value: string,
  start: number,
  end: number,
  language: EditingLanguage,
): EditResult | null {
  const lineStart = getLineStart(value, start);
  const beforeOnLine = value.slice(lineStart, start);
  const currentIndent = getLeadingWhitespace(beforeOnLine);
  const indentUnit = getIndentUnit(language);
  const trimmedBefore = beforeOnLine.trimEnd();
  const afterCursor = value.slice(end);
  const firstCharAfter = afterCursor[0] ?? "";

  // 1. Bracket pair expansion: {|}, (|), [|]
  const isBracketPair =
    (trimmedBefore.endsWith("{") && firstCharAfter === "}") ||
    (trimmedBefore.endsWith("(") && firstCharAfter === ")") ||
    (trimmedBefore.endsWith("[") && firstCharAfter === "]");

  // 2. HTML matching tag pair expansion: <div>|</div>
  let isHtmlTagPair = false;
  if (!isBracketPair && language === "html") {
    const openTag = extractTrailingOpenHtmlTag(trimmedBefore);
    if (openTag) {
      const closeMatch = HTML_CLOSE_TAG_START_RE.exec(afterCursor);
      if (closeMatch && closeMatch[1].toLowerCase() === openTag) {
        isHtmlTagPair = true;
      }
    }
  }

  if (isBracketPair || isHtmlTagPair) {
    const innerIndent = currentIndent + indentUnit;
    const insertText = `\n${innerIndent}\n${currentIndent}`;
    const cursorPos = start + 1 + innerIndent.length;
    return makeReplacement(value, start, end, insertText, cursorPos);
  }

  // 3. Block auto-indent
  let shouldIndent =
    trimmedBefore.endsWith("{") ||
    trimmedBefore.endsWith("(") ||
    trimmedBefore.endsWith("[");

  if (!shouldIndent && language === "python") {
    const stripped = trimmedBefore.trimStart();
    if (!stripped.startsWith("#") && trimmedBefore.endsWith(":")) {
      shouldIndent = true;
    }
  }

  if (!shouldIndent && language === "html") {
    if (extractTrailingOpenHtmlTag(trimmedBefore) !== null) {
      shouldIndent = true;
    }
  }

  const nextIndent = shouldIndent ? currentIndent + indentUnit : currentIndent;
  if (nextIndent.length === 0) {
    return null;
  }

  const insertText = `\n${nextIndent}`;
  const cursorPos = start + insertText.length;
  return makeReplacement(value, start, end, insertText, cursorPos);
}

function handlePairedBackspace(
  value: string,
  start: number,
  end: number,
  language: EditingLanguage,
): EditResult | null {
  if (start !== end || start <= 0 || start >= value.length) {
    return null;
  }

  const prev = value[start - 1];
  const next = value[start];

  const expectedClose = OPEN_BRACKET_PAIRS[prev];
  if (expectedClose && next === expectedClose) {
    return makeReplacement(value, start - 1, start + 1, "", start - 1);
  }

  if (isQuoteForLanguage(prev, language) && next === prev && !isEscaped(value, start - 1)) {
    return makeReplacement(value, start - 1, start + 1, "", start - 1);
  }

  return null;
}

function handleOpenPairOrQuote(
  value: string,
  start: number,
  end: number,
  key: string,
  language: EditingLanguage,
): EditResult | null {
  const isBracket = Object.prototype.hasOwnProperty.call(OPEN_BRACKET_PAIRS, key);
  const isQuote = !isBracket && isQuoteForLanguage(key, language);
  if (!isBracket && !isQuote) return null;

  const close = isBracket ? OPEN_BRACKET_PAIRS[key] : key;

  // Wrap non-empty selection and keep inner text selected
  if (start !== end) {
    const selected = value.slice(start, end);
    return makeReplacement(value, start, end, key + selected + close, start + 1, end + 1);
  }

  const nextChar = value[start] ?? "";

  if (isBracket) {
    if (nextChar === "" || AUTO_CLOSE_BRACKET_NEXT_RE.test(nextChar)) {
      return makeReplacement(value, start, start, key + close, start + 1);
    }
    return null;
  }

  // Quote handling (collapsed cursor)
  if (isEscaped(value, start)) {
    return null;
  }

  const lineStart = getLineStart(value, start);
  const linePrefix = value.slice(lineStart, start);
  const quoteCountBefore = countUnescapedQuotes(linePrefix, key);

  // 1. Skip-over when closing an open quote on the current line
  if (nextChar === key && quoteCountBefore % 2 === 1) {
    return makeCursorMove(value, start + 1);
  }

  // Do not auto-close when already inside an unclosed quote on this line
  if (quoteCountBefore % 2 === 1) {
    return null;
  }

  const prevChar = start > 0 ? value[start - 1] : "";

  // Keep Python triple quotes (""", ''') and C# raw string literals (""") clean
  if (prevChar === key || nextChar === key) {
    return null;
  }

  // Avoid auto-closing right before a word character (e.g., |foo)
  if (isWordChar(nextChar)) {
    return null;
  }

  // Avoid auto-closing right after a word character (e.g., don't, 1'000, İstanbul'da),
  // while still allowing Python string prefixes (f", r", b", u", fr", rf", br", rb").
  if (isWordChar(prevChar)) {
    const isPyPrefix =
      language === "python" &&
      (key === '"' || key === "'") &&
      PYTHON_STRING_PREFIX_RE.test(linePrefix);
    if (!isPyPrefix) {
      return null;
    }
  }

  return makeReplacement(value, start, start, key + close, start + 1);
}

function handleClosingBracket(
  value: string,
  start: number,
  end: number,
  key: string,
  language: EditingLanguage,
): EditResult | null {
  if (start !== end || !CLOSING_BRACKETS.has(key)) {
    return null;
  }

  // 1. Skip-over existing identical closing bracket
  if (value[start] === key) {
    return makeCursorMove(value, start + 1);
  }

  // 2. Smart closing-bracket dedent on an indentation-only line
  const lineStart = getLineStart(value, start);
  const lineEnd = getLineEnd(value, start);
  const beforeOnLine = value.slice(lineStart, start);
  const afterOnLine = value.slice(start, lineEnd);

  if (beforeOnLine.length === 0 || !/^[ \t]+$/.test(beforeOnLine) || !/^[ \t]*$/.test(afterOnLine)) {
    return null;
  }

  const indentWidth = getIndentWidth(language);
  const dedentRe = new RegExp(`(?:\t| {1,${indentWidth}})$`);
  const dedented = beforeOnLine.replace(dedentRe, "");
  if (dedented.length === beforeOnLine.length) {
    return null;
  }

  const insertText = dedented + key;
  return makeReplacement(value, lineStart, start, insertText, lineStart + insertText.length);
}

function getBlockRange(value: string, start: number, end: number): { blockStart: number; blockEnd: number } {
  const blockStart = getLineStart(value, start);
  const effectiveEnd = end > start && value[end - 1] === "\n" ? end - 1 : end;
  const blockEnd = getLineEnd(value, effectiveEnd);
  return { blockStart, blockEnd };
}

type LineTransformMeta = {
  origStart: number;
  newStart: number;
  editCol: number;
  prefixDelta: number;
  suffixCol: number;
  suffixDelta: number;
  origLength: number;
  newLength: number;
};

function mapOffsetThroughLines(
  pos: number,
  metas: LineTransformMeta[],
  isSelectionStart: boolean,
  isCollapsed: boolean,
): number {
  for (let i = 0; i < metas.length; i++) {
    const m = metas[i];
    const origEnd = m.origStart + m.origLength;
    if (pos >= m.origStart && pos <= origEnd) {
      const col = pos - m.origStart;
      if (col < m.editCol) {
        return m.newStart + col;
      }
      if (col === m.editCol && isSelectionStart && !isCollapsed && m.prefixDelta > 0) {
        return m.newStart + col;
      }
      if (col <= m.suffixCol) {
        return m.newStart + Math.max(m.editCol, col + m.prefixDelta);
      }
      if (m.suffixDelta < 0 && col < m.suffixCol - m.suffixDelta) {
        return m.newStart + Math.max(m.editCol, m.suffixCol + m.prefixDelta);
      }
      return m.newStart + Math.max(m.editCol, col + m.prefixDelta + m.suffixDelta);
    }
  }

  const last = metas[metas.length - 1];
  const origBlockEnd = last.origStart + last.origLength;
  const newBlockEnd = last.newStart + last.newLength;
  return newBlockEnd + (pos - origBlockEnd);
}

function handleToggleLineComment(
  value: string,
  start: number,
  end: number,
  language: EditingLanguage,
): EditResult {
  const { blockStart, blockEnd } = getBlockRange(value, start, end);
  const block = value.slice(blockStart, blockEnd);
  const lines = block.split("\n");
  const isCollapsed = start === end;

  if (language === "css" || language === "html") {
    const open = language === "css" ? "/*" : "<!--";
    const close = language === "css" ? "*/" : "-->";
    const nonEmpty = lines.filter((line) => line.trim().length > 0);

    // Single blank / whitespace-only line: insert empty wrapper comment and place cursor inside
    if (lines.length === 1 && nonEmpty.length === 0) {
      const indent = lines[0];
      const inserted = `${indent}${open}  ${close}`;
      const cursor = blockStart + indent.length + open.length + 1;
      return makeReplacement(value, blockStart, blockEnd, inserted, cursor);
    }

    const isLineWrapped = (line: string): boolean => {
      const trimmed = line.trim();
      return trimmed.startsWith(open) && trimmed.endsWith(close) && trimmed.length >= open.length + close.length;
    };

    const allCommented = nonEmpty.length > 0 && nonEmpty.every(isLineWrapped);
    const nextLines: string[] = [];
    const metas: LineTransformMeta[] = [];
    let origOffset = blockStart;
    let newOffset = blockStart;

    for (const line of lines) {
      if (line.trim().length === 0) {
        nextLines.push(line);
        metas.push({
          origStart: origOffset,
          newStart: newOffset,
          editCol: line.length,
          prefixDelta: 0,
          suffixCol: line.length,
          suffixDelta: 0,
          origLength: line.length,
          newLength: line.length,
        });
      } else {
        const indent = getLeadingWhitespace(line);
        const rest = line.slice(indent.length);
        const trailingMatch = rest.match(/[ \t]*$/);
        const trailing = trailingMatch ? trailingMatch[0] : "";
        const core = rest.slice(0, rest.length - trailing.length);
        const editCol = indent.length;
        const suffixCol = indent.length + core.length;

        if (allCommented) {
          let inner = core.slice(open.length, core.length - close.length);
          let prefixRemoved = open.length;
          let suffixRemoved = close.length;

          if (inner.startsWith(" ") && inner.endsWith(" ") && inner.length >= 2) {
            inner = inner.slice(1, -1);
            prefixRemoved += 1;
            suffixRemoved += 1;
          } else if (inner.startsWith(" ")) {
            inner = inner.slice(1);
            prefixRemoved += 1;
          } else if (inner.endsWith(" ")) {
            inner = inner.slice(0, -1);
            suffixRemoved += 1;
          }

          const nextLine = `${indent}${inner}${trailing}`;
          nextLines.push(nextLine);
          metas.push({
            origStart: origOffset,
            newStart: newOffset,
            editCol,
            prefixDelta: -prefixRemoved,
            suffixCol: suffixCol - suffixRemoved,
            suffixDelta: -suffixRemoved,
            origLength: line.length,
            newLength: nextLine.length,
          });
        } else {
          const nextLine = `${indent}${open} ${core} ${close}${trailing}`;
          nextLines.push(nextLine);
          metas.push({
            origStart: origOffset,
            newStart: newOffset,
            editCol,
            prefixDelta: open.length + 1,
            suffixCol,
            suffixDelta: close.length + 1,
            origLength: line.length,
            newLength: nextLine.length,
          });
        }
      }

      origOffset += line.length + 1;
      newOffset += nextLines[nextLines.length - 1].length + 1;
    }

    const insertText = nextLines.join("\n");
    const newStart = mapOffsetThroughLines(start, metas, true, isCollapsed);
    const newEnd = isCollapsed ? newStart : mapOffsetThroughLines(end, metas, false, false);
    return makeReplacement(value, blockStart, blockEnd, insertText, newStart, Math.max(newStart, newEnd));
  }

  // Line-prefix comments: Python (# ), JS / C++ / C# (// )
  const token = language === "python" ? "#" : "//";
  const prefix = `${token} `;
  const nonEmpty = lines.filter((line) => line.trim().length > 0);

  if (lines.length === 1 && nonEmpty.length === 0) {
    const indent = lines[0];
    const inserted = `${indent}${prefix}`;
    const cursor = blockStart + inserted.length;
    return makeReplacement(value, blockStart, blockEnd, inserted, cursor);
  }

  const allCommented =
    nonEmpty.length > 0 && nonEmpty.every((line) => line.trimStart().startsWith(token));

  // Find shared leading indent for clean vertical alignment when commenting multi-line blocks
  let commonIndent: string | null = null;
  if (!allCommented && nonEmpty.length > 0) {
    const indents = nonEmpty.map(getLeadingWhitespace);
    let shortest = indents[0];
    for (const ind of indents) {
      if (ind.length < shortest.length) shortest = ind;
    }
    if (indents.every((ind) => ind.startsWith(shortest))) {
      commonIndent = shortest;
    }
  }

  const nextLines: string[] = [];
  const metas: LineTransformMeta[] = [];
  let origOffset = blockStart;
  let newOffset = blockStart;

  for (const line of lines) {
    if (line.trim().length === 0) {
      nextLines.push(line);
      metas.push({
        origStart: origOffset,
        newStart: newOffset,
        editCol: line.length,
        prefixDelta: 0,
        suffixCol: line.length,
        suffixDelta: 0,
        origLength: line.length,
        newLength: line.length,
      });
    } else if (allCommented) {
      const indent = getLeadingWhitespace(line);
      const rest = line.slice(indent.length);
      const removeLen = rest.startsWith(prefix) ? prefix.length : token.length;
      const nextLine = indent + rest.slice(removeLen);
      nextLines.push(nextLine);
      metas.push({
        origStart: origOffset,
        newStart: newOffset,
        editCol: indent.length,
        prefixDelta: -removeLen,
        suffixCol: line.length,
        suffixDelta: 0,
        origLength: line.length,
        newLength: nextLine.length,
      });
    } else {
      const insertCol = commonIndent !== null ? commonIndent.length : getLeadingWhitespace(line).length;
      const nextLine = line.slice(0, insertCol) + prefix + line.slice(insertCol);
      nextLines.push(nextLine);
      metas.push({
        origStart: origOffset,
        newStart: newOffset,
        editCol: insertCol,
        prefixDelta: prefix.length,
        suffixCol: line.length,
        suffixDelta: 0,
        origLength: line.length,
        newLength: nextLine.length,
      });
    }

    origOffset += line.length + 1;
    newOffset += nextLines[nextLines.length - 1].length + 1;
  }

  const insertText = nextLines.join("\n");
  const newStart = mapOffsetThroughLines(start, metas, true, isCollapsed);
  const newEnd = isCollapsed ? newStart : mapOffsetThroughLines(end, metas, false, false);
  return makeReplacement(value, blockStart, blockEnd, insertText, newStart, Math.max(newStart, newEnd));
}

function handleBlockIndent(
  value: string,
  start: number,
  end: number,
  outdent: boolean,
  language: EditingLanguage,
): EditResult {
  const indentWidth = getIndentWidth(language);
  const indentUnit = getIndentUnit(language);
  const { blockStart, blockEnd } = getBlockRange(value, start, end);
  const block = value.slice(blockStart, blockEnd);
  const blockLines = block.split("\n");

  if (outdent) {
    const outdentRe = new RegExp(`^(?:\t| {1,${indentWidth}})`);
    let removedFirst = 0;
    let removedTotal = 0;

    const unindented = blockLines
      .map((line, idx) => {
        const match = line.match(outdentRe);
        if (!match) return line;
        const len = match[0].length;
        if (idx === 0) removedFirst = len;
        removedTotal += len;
        return line.slice(len);
      })
      .join("\n");

    if (removedTotal === 0) {
      // Return no-op EditResult so Cmd+[ on macOS does not trigger browser Back navigation
      return makeCursorMove(value, start, end);
    }

    const newStart = Math.max(blockStart, start - removedFirst);
    const newEnd = Math.max(newStart, end - removedTotal);
    return makeReplacement(value, blockStart, blockEnd, unindented, newStart, newEnd);
  }

  const indented = blockLines.map((line) => indentUnit + line).join("\n");
  const newStart = start === blockStart && start !== end ? blockStart : start + indentUnit.length;
  const newEnd = end + indentUnit.length * blockLines.length;
  return makeReplacement(value, blockStart, blockEnd, indented, newStart, newEnd);
}

function handleMoveLine(
  value: string,
  start: number,
  end: number,
  direction: "up" | "down",
): EditResult {
  const { blockStart, blockEnd } = getBlockRange(value, start, end);

  if (direction === "up") {
    if (blockStart === 0) {
      return makeCursorMove(value, start, end);
    }
    const prevLineStart = getLineStart(value, blockStart - 1);
    const prevLine = value.slice(prevLineStart, blockStart - 1);
    const blockText = value.slice(blockStart, blockEnd);
    const swapped = `${blockText}\n${prevLine}`;
    const delta = -(prevLine.length + 1);
    const newStart = Math.max(0, start + delta);
    const newEnd = Math.max(newStart, end + delta);
    return makeReplacement(value, prevLineStart, blockEnd, swapped, newStart, newEnd);
  }

  if (blockEnd >= value.length) {
    return makeCursorMove(value, start, end);
  }

  const nextLineStart = blockEnd + 1;
  const nextLineEnd = getLineEnd(value, nextLineStart);
  const nextLine = value.slice(nextLineStart, nextLineEnd);
  const blockText = value.slice(blockStart, blockEnd);
  const swapped = `${nextLine}\n${blockText}`;
  const delta = nextLine.length + 1;
  const newStart = Math.min(value.length, start + delta);
  const newEnd = Math.min(value.length, end + delta);
  return makeReplacement(value, blockStart, nextLineEnd, swapped, newStart, Math.max(newStart, newEnd));
}

function handleSmartHome(
  value: string,
  start: number,
  end: number,
  shiftKey: boolean,
  selectionDirection?: SelectionDirection,
): EditResult {
  if (!shiftKey) {
    const caret = selectionDirection === "backward" ? start : end;
    const lineStart = getLineStart(value, caret);
    const lineEnd = getLineEnd(value, caret);
    const firstNonWs = lineStart + getLeadingWhitespace(value.slice(lineStart, lineEnd)).length;
    const target = caret === firstNonWs ? lineStart : firstNonWs;
    return makeCursorMove(value, target, target, "none");
  }

  const isCollapsed = start === end;
  const anchor = isCollapsed ? start : selectionDirection === "forward" ? start : end;
  const focus = isCollapsed ? start : selectionDirection === "forward" ? end : start;

  const lineStart = getLineStart(value, focus);
  const lineEnd = getLineEnd(value, focus);
  const firstNonWs = lineStart + getLeadingWhitespace(value.slice(lineStart, lineEnd)).length;
  const target = focus === firstNonWs ? lineStart : firstNonWs;

  if (target <= anchor) {
    return makeCursorMove(value, target, anchor, target === anchor ? "none" : "backward");
  }
  return makeCursorMove(value, anchor, target, "forward");
}

export function computeEditorKeyEdit(
  state: EditSnapshot,
  event: EditKeyEvent,
  language: EditingLanguage,
): EditResult | null {
  const { value } = state;
  const rawStart = Number.isFinite(state.selectionStart) ? state.selectionStart : 0;
  const rawEnd = Number.isFinite(state.selectionEnd) ? state.selectionEnd : rawStart;
  const start = Math.max(0, Math.min(value.length, Math.min(rawStart, rawEnd)));
  const end = Math.max(0, Math.min(value.length, Math.max(rawStart, rawEnd)));

  // 1. Toggle Line Comment: Ctrl+/ or Cmd+/
  if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key === "/") {
    return handleToggleLineComment(value, start, end, language);
  }

  // 2. Block Indent / Outdent: Ctrl+] / Ctrl+[ (bare Tab/Shift+Tab left untouched for WCAG 2.1.2)
  if (
    (event.ctrlKey || event.metaKey) &&
    !event.altKey &&
    !event.shiftKey &&
    (event.key === "]" || event.key === "[")
  ) {
    return handleBlockIndent(value, start, end, event.key === "[", language);
  }

  // 3. Move Line Up / Down: Alt+ArrowUp / Alt+ArrowDown
  if (
    event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey &&
    (event.key === "ArrowUp" || event.key === "ArrowDown")
  ) {
    return handleMoveLine(value, start, end, event.key === "ArrowUp" ? "up" : "down");
  }

  // 4. Smart Home (plain Home & Shift+Home)
  if (!event.ctrlKey && !event.metaKey && !event.altKey && event.key === "Home") {
    return handleSmartHome(value, start, end, event.shiftKey, state.selectionDirection);
  }

  // 5. Paired Backspace (no modifiers)
  if (!event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && event.key === "Backspace") {
    return handlePairedBackspace(value, start, end, language);
  }

  // 6. Smart Enter & Auto-Indent (plain Enter; leaves Ctrl/Cmd+Enter Run shortcut untouched)
  if (!event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && event.key === "Enter") {
    return handleSmartEnter(value, start, end, language);
  }

  // 7. Printable pair / quote / closing-bracket behaviors (AltGr-safe)
  if (isPrintableKeyModifier(event) && event.key.length === 1) {
    if (CLOSING_BRACKETS.has(event.key)) {
      return handleClosingBracket(value, start, end, event.key, language);
    }
    return handleOpenPairOrQuote(value, start, end, event.key, language);
  }

  return null;
}
