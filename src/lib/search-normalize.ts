/** Search and highlighting share the same accent-insensitive text normalization. */
export function normalizeSyntax(value: string) {
  return value
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalize(value: string) {
  return normalizeSyntax(value)
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Compact identifier form so `pushback` matches `push_back` and `foreach` matches `forEach`. */
export function compactNormalized(value: string) {
  return normalizeSyntax(value).replace(/[^a-z0-9]+/g, "");
}

/** Split camelCase, PascalCase, snake_case, kebab-case, and scoped symbols into searchable tokens. */
export function splitIdentifierTokens(value: string): string[] {
  const spaced = value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2");
  const base = normalize(spaced).split(" ").filter(Boolean);
  const compact = compactNormalized(value);
  const tokens = new Set<string>(base);
  if (compact && compact.length > 1) tokens.add(compact);
  return [...tokens];
}

export interface FoldedTextMap {
  folded: string;
  /** Maps each index in `folded` back to the character index in original `text`. */
  origIndex: number[];
}

/**
 * Accent-folds text while preserving an exact character-offset mapping back to
 * the original string so highlights wrap exact spans without losing diacritics.
 */
export function foldWithIndexMap(text: string): FoldedTextMap {
  let folded = "";
  const origIndex: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const mapped = ch
      .toLocaleLowerCase("tr")
      .replace(/ı/g, "i")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    for (let j = 0; j < mapped.length; j++) {
      folded += mapped[j];
      origIndex.push(i);
    }
  }
  return { folded, origIndex };
}
