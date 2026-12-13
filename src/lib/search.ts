import { METHODS } from "@/data/methods/index";
import type { MethodEntry } from "@/data/methods/types";
import { intents } from "@/data/discovery";
import type { Locale } from "./i18n";
import { locales } from "./i18n";
import { methodContent, intentText } from "./localized-content";
import { compactNormalized, normalize } from "./search-normalize";
import { damerauLevenshtein } from "./search-engine";
import { getCuratedIntents } from "./search-intents";
export { normalize } from "./search-normalize";

const stops = new Set([
  "a",
  "an",
  "the",
  "to",
  "of",
  "in",
  "with",
  "bir",
  "ve",
]);

export function getMethodSearchText(m: MethodEntry) {
  const curated = getCuratedIntents(m.id);
  return [
    m.category,
    m.name,
    m.summary,
    m.description,
    m.tr?.summary,
    ...["de", "fr", "es"].map(
      (locale) => methodContent(m, locale as Locale).summary,
    ),
    ...(m.aliases ?? []),
    ...(m.keywords ?? []),
    ...(curated ? [...curated.en, ...curated.tr] : []),
    ...intents
      .filter((i) => i.id === m.id)
      .flatMap((i) => locales.map((locale) => intentText(i, locale))),
  ].join(" ");
}

export function searchResults(query: string, locale: Locale = "en") {
  const q = normalize(query);
  const qCompact = compactNormalized(query);
  const rawTokens = q.split(" ").filter(Boolean);
  const nonStop = rawTokens.filter((t) => !stops.has(t));
  const tokens = nonStop.length > 0 ? nonStop : rawTokens;

  return METHODS.map((method) => {
    const name = normalize(method.name);
    const nameCompact = compactNormalized(method.name);
    const full = normalize(`${method.category} ${method.name}`);
    const fullCompact = compactNormalized(`${method.category}${method.name}`);
    const intent = intents.find(
      (i) =>
        i.id === method.id &&
        locales
          .map((language) => intentText(i, language))
          .some(
            (text) =>
              (q.length >= 2 && normalize(text).includes(q)) ||
              (tokens.length > 1 &&
                tokens.every((token) => normalize(text).includes(token))),
          ),
    );
    const curated = getCuratedIntents(method.id);
    const curatedHit =
      curated &&
      q.length >= 2 &&
      [...curated.en, ...curated.tr].find(
        (text) =>
          normalize(text).includes(q) ||
          (tokens.length > 1 &&
            tokens.every((token) => normalize(text).includes(token))),
      );
    const fields = [
      method.summary,
      method.tr?.summary ?? "",
      methodContent(method, locale).summary,
      ...(method.aliases ?? []),
      ...(method.keywords ?? []),
    ];
    const field =
      q.length >= 2 ? fields.find((text) => normalize(text).includes(q)) : undefined;
    const haystack = normalize(getMethodSearchText(method));
    const matches =
      q.length >= 2
        ? tokens.filter((token) => haystack.includes(token)).length
        : 0;
    const fuzzy =
      qCompact.length >= 3 &&
      damerauLevenshtein(qCompact, nameCompact, qCompact.length <= 5 ? 1 : 2) <=
        (qCompact.length <= 5 ? 1 : 2);

    const score = !q
      ? 1
      : name === q ||
          full === q ||
          (qCompact.length >= 2 && (nameCompact === qCompact || fullCompact === qCompact))
        ? 1000
        : intent || curatedHit
          ? 800
          : q.length >= 2 && name.startsWith(q)
            ? 500
            : field
              ? 200
              : tokens.length && matches === tokens.length
                ? 100
                : fuzzy
                  ? 75
                  : 0;
    return {
      method,
      score,
      reason: intent
        ? intentText(intent, locale)
        : curatedHit
          ? curatedHit
          : methodContent(method, locale).summary,
    };
  })
    .filter((r) => r.score > 0)
    .sort(
      (a, b) => b.score - a.score || a.method.id.localeCompare(b.method.id),
    );
}

export function searchMethods(query: string) {
  return searchResults(query).map((result) => result.method);
}
