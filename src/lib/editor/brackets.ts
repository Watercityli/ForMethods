import type { BracketMatch, SyntaxToken, TokenType } from "./types";

const OPEN_TO_CLOSE: Record<string, string> = {
  "(": ")",
  "[": "]",
  "{": "}",
};

const CLOSE_TO_OPEN: Record<string, string> = {
  ")": "(",
  "]": "[",
  "}": "{",
};

function isIgnoredTokenType(type: TokenType): boolean {
  return type === "string" || type === "comment" || type === "escape";
}

function isOpenBracket(ch: string): boolean {
  return ch === "(" || ch === "[" || ch === "{";
}

function isCloseBracket(ch: string): boolean {
  return ch === ")" || ch === "]" || ch === "}";
}

function isBracketChar(ch: string): boolean {
  return isOpenBracket(ch) || isCloseBracket(ch);
}

/**
 * Binary search for the token index whose [start, end) range contains `pos`.
 */
function findTokenIndexAt(tokens: SyntaxToken[], pos: number): number {
  let lo = 0;
  let hi = tokens.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const tok = tokens[mid];
    if (pos < tok.start) {
      hi = mid - 1;
    } else if (pos >= tok.end) {
      lo = mid + 1;
    } else {
      return mid;
    }
  }
  return -1;
}

function isActiveBracketAt(
  code: string,
  pos: number,
  tokens: SyntaxToken[]
): { tokenIndex: number; ch: string } | null {
  if (pos < 0 || pos >= code.length) return null;
  const ch = code[pos];
  if (!isBracketChar(ch)) return null;
  const tokenIndex = findTokenIndexAt(tokens, pos);
  if (tokenIndex === -1) return null;
  if (isIgnoredTokenType(tokens[tokenIndex].type)) return null;
  return { tokenIndex, ch };
}

/**
 * Finds the matching bracket for the bracket adjacent to `cursorPos`
 * (preferring `cursorPos - 1`, then `cursorPos`), ignoring brackets inside
 * `string`, `comment`, or `escape` tokens.
 */
export function findMatchingBracket(
  code: string,
  cursorPos: number,
  tokens: SyntaxToken[]
): BracketMatch | null {
  if (!code || tokens.length === 0) return null;
  if (cursorPos < 0 || cursorPos > code.length) return null;

  let targetPos = -1;
  let target = isActiveBracketAt(code, cursorPos - 1, tokens);
  if (target) {
    targetPos = cursorPos - 1;
  } else {
    target = isActiveBracketAt(code, cursorPos, tokens);
    if (target) {
      targetPos = cursorPos;
    }
  }

  if (!target || targetPos === -1) return null;

  const { tokenIndex, ch } = target;

  if (isOpenBracket(ch)) {
    const stack: string[] = [ch];
    // Scan remaining chars inside the starting token (if multi-char), then subsequent tokens
    for (let t = tokenIndex; t < tokens.length; t += 1) {
      const tok = tokens[t];
      if (isIgnoredTokenType(tok.type)) continue;
      const startOffset = t === tokenIndex ? targetPos - tok.start + 1 : 0;
      for (let i = startOffset; i < tok.text.length; i += 1) {
        const c = tok.text[i];
        if (isOpenBracket(c)) {
          stack.push(c);
        } else if (isCloseBracket(c)) {
          const expectedOpen = CLOSE_TO_OPEN[c];
          if (stack[stack.length - 1] !== expectedOpen) {
            return { pos: targetPos, unmatched: true };
          }
          stack.pop();
          if (stack.length === 0) {
            return { open: targetPos, close: tok.start + i };
          }
        }
      }
    }
    return { pos: targetPos, unmatched: true };
  }

  // Closing bracket: scan backward
  const stack: string[] = [ch];
  for (let t = tokenIndex; t >= 0; t -= 1) {
    const tok = tokens[t];
    if (isIgnoredTokenType(tok.type)) continue;
    const endOffset =
      t === tokenIndex ? targetPos - tok.start - 1 : tok.text.length - 1;
    for (let i = endOffset; i >= 0; i -= 1) {
      const c = tok.text[i];
      if (isCloseBracket(c)) {
        stack.push(c);
      } else if (isOpenBracket(c)) {
        const expectedClose = OPEN_TO_CLOSE[c];
        if (stack[stack.length - 1] !== expectedClose) {
          return { pos: targetPos, unmatched: true };
        }
        stack.pop();
        if (stack.length === 0) {
          return { open: tok.start + i, close: targetPos };
        }
      }
    }
  }

  return { pos: targetPos, unmatched: true };
}

/**
 * Computes a map from character offset -> 0-based nesting depth for every
 * matched bracket pair outside string/comment/escape tokens.
 */
export function getBracketDepthMap(tokens: SyntaxToken[]): Map<number, number> {
  const depthMap = new Map<number, number>();
  const stack: Array<{ ch: string; pos: number; depth: number }> = [];

  for (let t = 0; t < tokens.length; t += 1) {
    const tok = tokens[t];
    if (isIgnoredTokenType(tok.type)) continue;
    for (let i = 0; i < tok.text.length; i += 1) {
      const c = tok.text[i];
      if (isOpenBracket(c)) {
        stack.push({ ch: c, pos: tok.start + i, depth: stack.length });
      } else if (isCloseBracket(c)) {
        const expectedOpen = CLOSE_TO_OPEN[c];
        const top = stack[stack.length - 1];
        if (top && top.ch === expectedOpen) {
          stack.pop();
          depthMap.set(top.pos, top.depth);
          depthMap.set(tok.start + i, top.depth);
        }
      }
    }
  }

  return depthMap;
}
