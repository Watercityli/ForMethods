import type { ReactNode } from "react";
import {
  foldWithIndexMap,
  normalize,
  normalizeSyntax,
  splitIdentifierTokens,
} from "@/lib/search-normalize";

/**
 * Render text as React nodes, never HTML. Preserves accents and original casing,
 * while highlighting exact matched spans (including snake_case, camelCase, and
 * code syntax like `<button>`, `:hover`, `@media`, `operator[]`).
 */
export function SearchHighlight({
  text,
  query = "",
}: {
  text: string;
  query?: string;
}) {
  const rawTrimmed = query.trim();
  if (!text || !rawTrimmed) return <>{text}</>;

  const syntaxTerm = normalizeSyntax(rawTrimmed);
  const wordTokens = [
    ...new Set([
      ...normalize(rawTrimmed).split(" ").filter((t) => t.length >= 2),
      ...splitIdentifierTokens(rawTrimmed).filter((t) => t.length >= 2),
    ]),
  ].sort((a, b) => b.length - a.length);

  const terms: string[] = [];
  if (/[<>:@[\]#]/.test(syntaxTerm) && syntaxTerm.length >= 2) {
    terms.push(syntaxTerm);
  }
  for (const tok of wordTokens) {
    if (!terms.includes(tok)) terms.push(tok);
  }
  if (!terms.length) return <>{text}</>;

  const { folded, origIndex } = foldWithIndexMap(text);
  if (!folded) return <>{text}</>;

  const intervals: [number, number][] = [];

  for (const term of terms) {
    let from = 0;
    while (from < folded.length) {
      const idx = folded.indexOf(term, from);
      if (idx === -1) break;
      const endFolded = idx + term.length - 1;
      const startOrig = origIndex[idx];
      const endOrig = (origIndex[endFolded] ?? text.length - 1) + 1;
      // Avoid noisy 2-char matches buried deep inside unrelated long words unless at word start
      const isWordStart =
        idx === 0 || !/[a-z0-9]/.test(folded[idx - 1]);
      if (term.length >= 3 || isWordStart) {
        intervals.push([startOrig, endOrig]);
      }
      from = idx + 1;
    }
  }

  if (!intervals.length) return <>{text}</>;

  intervals.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged: [number, number][] = [];
  for (const interval of intervals) {
    const last = merged[merged.length - 1];
    if (!last || interval[0] > last[1]) {
      merged.push([interval[0], interval[1]]);
    } else if (interval[1] > last[1]) {
      last[1] = interval[1];
    }
  }

  const nodes: ReactNode[] = [];
  let cursor = 0;
  merged.forEach(([start, end], i) => {
    if (start > cursor) {
      nodes.push(text.slice(cursor, start));
    }
    nodes.push(
      <mark className="search-match" key={i}>
        {text.slice(start, end)}
      </mark>,
    );
    cursor = end;
  });
  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return <>{nodes}</>;
}
