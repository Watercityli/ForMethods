import type { Locale } from "./i18n";
import type {
  CurriculumData,
  CurriculumExploreTopic,
  CurriculumHomeTopic,
  CurriculumTopic,
} from "@/curriculum/types";
import type { Technology } from "./technologies";
import {
  compactNormalized,
  normalize,
  normalizeSyntax,
  splitIdentifierTokens,
} from "./search-normalize";
import { getCuratedIntents } from "./search-intents";

export type SearchableTopic =
  | CurriculumTopic
  | CurriculumExploreTopic
  | CurriculumHomeTopic;

export type SearchSource<T extends SearchableTopic> = {
  technology: Technology;
  topics: T[];
};

export interface TopicSearchHit<T extends SearchableTopic = SearchableTopic> {
  topic: T;
  score: number;
  reason: string;
  fuzzy?: boolean;
  matchedTerm?: string;
}

export interface DidYouMeanSuggestion<T extends SearchableTopic = SearchableTopic> {
  term: string;
  label: string;
  topic: T;
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "to",
  "of",
  "in",
  "with",
  "for",
  "on",
  "bir",
  "ve",
  "ile",
  "de",
  "da",
]);

const SYNTAX_CHAR_RE = /[<>:@[\]#+()%]|--/;

interface PreparedEntry<T extends SearchableTopic = SearchableTopic> {
  topic: T;
  name: string;
  nameSyntax: string;
  nameCompact: string;
  nameTokens: string[];
  full: string;
  fullCompact: string;
  category: string;
  titleEn: string;
  titleTr: string;
  titleWords: Set<string>;
  haystack: string;
  syntaxHaystack: string;
  haystackWords: Set<string>;
  fields: string[];
  localizedFields: Partial<Record<Locale, string>>;
  intents: { normalized: string; syntax: string; text: string; locale: Locale | "any" }[];
  localizedIntents: Partial<Record<Locale, { text: string; normalized: string }[]>>;
  fuzzyTerms: { raw: string; norm: string; compact: string }[];
}

function localizedTopicText(
  topic: Pick<CurriculumTopic, "title" | "summary" | "localized">,
  locale: Locale,
) {
  if (locale === "en" || locale === "tr") {
    return { title: topic.title[locale], summary: topic.summary[locale] };
  }
  return topic.localized?.[locale] ?? { title: topic.title.en, summary: topic.summary.en };
}

function addWords(target: Set<string>, text: string) {
  for (const token of text.split(/\s+/)) {
    if (token) target.add(token);
  }
}

function buildPreparedEntry<T extends SearchableTopic>(
  topic: T,
  technology: Technology,
): PreparedEntry<T> {
  const aliases = "aliases" in topic && Array.isArray(topic.aliases) ? topic.aliases : [];
  const keywords = "keywords" in topic && Array.isArray(topic.keywords) ? topic.keywords : [];
  const signature = "signature" in topic && typeof topic.signature === "string" ? topic.signature : "";
  const searchBlob = "search" in topic && topic.search ? topic.search : undefined;
  const topicIntents = "intents" in topic && topic.intents ? topic.intents : undefined;

  const name = normalize(topic.name);
  const nameSyntax = normalizeSyntax(topic.name);
  const nameCompact = compactNormalized(topic.name);
  const nameTokens = splitIdentifierTokens(topic.name);
  const category = normalize(topic.category);
  const full = normalize(`${topic.category} ${topic.name}`);
  const fullCompact = compactNormalized(`${topic.category}${topic.name}`);

  const titleEn = normalize(topic.title.en);
  const titleTr = normalize(topic.title.tr);
  const titleWords = new Set<string>();
  addWords(titleWords, name);
  addWords(titleWords, titleEn);
  addWords(titleWords, titleTr);
  for (const t of nameTokens) titleWords.add(t);
  for (const t of splitIdentifierTokens(topic.title.en)) titleWords.add(t);

  const curated = getCuratedIntents(topic.id);
  const localizedIntents: Partial<Record<Locale, { text: string; normalized: string }[]>> = {};
  const allIntents: PreparedEntry["intents"] = [];

  const pushIntent = (locale: Locale | "any", raw: string) => {
    const normalized = normalize(raw);
    const syntax = normalizeSyntax(raw);
    if (!normalized && !syntax) return;
    allIntents.push({ normalized, syntax, text: raw, locale });
    if (locale !== "any") {
      const bucket = (localizedIntents[locale] ??= []);
      if (!bucket.some((item) => item.normalized === normalized)) {
        bucket.push({ text: raw, normalized });
      }
    }
  };

  if (topicIntents) {
    for (const [loc, texts] of Object.entries(topicIntents)) {
      if (!texts) continue;
      for (const text of texts) pushIntent(loc as Locale, text);
    }
  }
  if (curated) {
    for (const text of curated.en) pushIntent("en", text);
    for (const text of curated.tr) pushIntent("tr", text);
  }

  const extraIntentWords = allIntents.map((item) => item.normalized).join(" ");
  const extraSyntaxIntents = allIntents.map((item) => item.syntax).join(" ");

  const isWeb = technology === "html" || technology === "css";
  const isProjected = !("aliases" in topic);
  const existingSearchText = isWeb
    ? isProjected
      ? (searchBlob?.text ?? "")
      : ""
    : (searchBlob?.text ?? "");
  const rawBasePieces = [
    topic.name,
    topic.title.en,
    topic.title.tr,
    topic.category,
    ...(isWeb ? [signature] : []),
    topic.summary.en,
    topic.summary.tr,
    ...aliases,
    ...keywords,
  ].join(" ");
  const syntaxHaystack = isWeb
    ? normalizeSyntax(
        [existingSearchText || rawBasePieces, extraSyntaxIntents].join(" "),
      )
    : normalizeSyntax(
        [
          topic.name,
          topic.title.en,
          topic.title.tr,
          topic.category,
          topic.summary.en,
          topic.summary.tr,
          extraSyntaxIntents,
        ].join(" "),
      );

  const localizedSummaries = topic.localized
    ? Object.values(topic.localized).map((c) => c?.summary ?? "")
    : [];

  const baseSearchText = existingSearchText || rawBasePieces;

  const haystack = normalize(
    [
      baseSearchText,
      nameTokens.join(" "),
      ...localizedSummaries,
      extraIntentWords,
    ].join(" "),
  );

  const haystackWords = new Set<string>();
  addWords(haystackWords, haystack);
  for (const token of nameTokens) haystackWords.add(token);

  const fields = [
    ...(searchBlob?.fields ?? []),
    topic.summary.en,
    topic.summary.tr,
    ...aliases,
    ...keywords,
  ]
    .filter(Boolean)
    .map(normalize)
    .filter(Boolean);

  const localizedFields: Partial<Record<Locale, string>> = {};
  if (topic.localized) {
    for (const [loc, content] of Object.entries(topic.localized)) {
      if (content?.summary) localizedFields[loc as Locale] = normalize(content.summary);
    }
  }

  // Candidate terms for typo-tolerant fuzzy matching (identifiers, category, key title words, intents)
  const fuzzyMap = new Map<string, { raw: string; norm: string; compact: string }>();
  const registerFuzzy = (raw: string) => {
    const norm = normalize(raw);
    const compact = compactNormalized(raw);
    if (norm.length < 3 || norm.length > 32) return;
    if (!fuzzyMap.has(norm)) fuzzyMap.set(norm, { raw, norm, compact });
  };
  registerFuzzy(topic.name);
  if (topic.contentSource === "legacy") {
    registerFuzzy(topic.category);
  }
  for (const tok of nameTokens) {
    if (tok.length >= 3) registerFuzzy(tok);
  }
  for (const word of titleWords) {
    if (word.length >= 4 && !STOP_WORDS.has(word)) registerFuzzy(word);
  }
  for (const intent of allIntents) {
    for (const part of intent.normalized.split(" ")) {
      if (part.length >= 4 && !STOP_WORDS.has(part)) registerFuzzy(part);
    }
  }

  return {
    topic,
    name,
    nameSyntax,
    nameCompact,
    nameTokens,
    full,
    fullCompact,
    category,
    titleEn,
    titleTr,
    titleWords,
    haystack,
    syntaxHaystack,
    haystackWords,
    fields,
    localizedFields,
    intents: allIntents,
    localizedIntents,
    fuzzyTerms: [...fuzzyMap.values()],
  };
}

interface PreparedIndex<T extends SearchableTopic = SearchableTopic> {
  entries: PreparedEntry<T>[];
  /** Deduplicated fuzzy vocabulary mapping each unique term to the entries containing it. */
  fuzzyVocab: { raw: string; norm: string; compact: string; entries: PreparedEntry<T>[] }[];
}

const preparedCache = new WeakMap<object, PreparedIndex>();

function getPreparedIndex<T extends SearchableTopic>(source: SearchSource<T>): PreparedIndex<T> {
  let cached = preparedCache.get(source);
  if (!cached) {
    const entries = source.topics.map((topic) => buildPreparedEntry(topic, source.technology));
    const vocabMap = new Map<
      string,
      { raw: string; norm: string; compact: string; entries: PreparedEntry<T>[] }
    >();
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      for (let j = 0; j < entry.fuzzyTerms.length; j++) {
        const term = entry.fuzzyTerms[j];
        let bucket = vocabMap.get(term.norm);
        if (!bucket) {
          bucket = { raw: term.raw, norm: term.norm, compact: term.compact, entries: [] };
          vocabMap.set(term.norm, bucket);
        }
        bucket.entries.push(entry);
      }
    }
    cached = { entries, fuzzyVocab: [...vocabMap.values()] };
    preparedCache.set(source, cached);
  }
  return cached as PreparedIndex<T>;
}

// Module-level scratch buffers avoid per-call Int32Array allocations during fuzzy search.
let scratchPrevPrev = new Int32Array(64);
let scratchPrev = new Int32Array(64);
let scratchCurr = new Int32Array(64);

function ensureScratch(len: number) {
  if (scratchPrev.length < len) {
    const size = Math.max(len, scratchPrev.length * 2);
    scratchPrevPrev = new Int32Array(size);
    scratchPrev = new Int32Array(size);
    scratchCurr = new Int32Array(size);
  }
}

/**
 * Optimal String Alignment (Damerau-Levenshtein) distance with early-exit max threshold.
 * Handles substitutions, insertions, deletions, and adjacent transpositions (`apend`, `srot`, `fiter`, `buton`).
 */
export function damerauLevenshtein(a: string, b: string, maxDist: number): number {
  const al = a.length;
  const bl = b.length;
  if (Math.abs(al - bl) > maxDist) return maxDist + 1;
  if (a === b) return 0;
  if (al === 0) return bl;
  if (bl === 0) return al;

  ensureScratch(bl + 1);
  let prevPrev = scratchPrevPrev;
  let prev = scratchPrev;
  let curr = scratchCurr;

  for (let j = 0; j <= bl; j++) prev[j] = j;

  for (let i = 1; i <= al; i++) {
    curr[0] = i;
    let rowMin = i;
    const ac = a.charCodeAt(i - 1);
    for (let j = 1; j <= bl; j++) {
      const bc = b.charCodeAt(j - 1);
      const cost = ac === bc ? 0 : 1;
      let val = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost,
      );
      if (
        i > 1 &&
        j > 1 &&
        ac === b.charCodeAt(j - 2) &&
        a.charCodeAt(i - 2) === bc
      ) {
        val = Math.min(val, prevPrev[j - 2] + 1);
      }
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    const tmp = prevPrev;
    prevPrev = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[bl];
}

function hasWholeWord(wordSet: Set<string>, token: string): boolean {
  return wordSet.has(token);
}

function hasWordPrefix(wordSet: Set<string>, token: string): boolean {
  if (token.length < 2) return false;
  for (const w of wordSet) {
    if (w.startsWith(token)) return true;
  }
  return false;
}

function hasExactTokenInText(haystack: string, token: string): boolean {
  let idx = haystack.indexOf(token);
  while (idx !== -1) {
    const startOk = idx === 0 || haystack.charCodeAt(idx - 1) === 32;
    const endPos = idx + token.length;
    const endOk = endPos === haystack.length || haystack.charCodeAt(endPos) === 32;
    if (startOk && endOk) return true;
    idx = haystack.indexOf(token, idx + 1);
  }
  return false;
}

function pickLocalizedReason(
  entry: PreparedEntry,
  locale: Locale,
  matcher: (normalized: string) => boolean,
  fallbackSummary: string,
): string {
  const preferred = entry.localizedIntents[locale];
  if (preferred?.length) {
    const exact = preferred.find((item) => matcher(item.normalized));
    if (exact) return exact.text;
    return preferred[0].text;
  }
  const fallbackLang: Locale = locale === "tr" ? "tr" : "en";
  const secondary = entry.localizedIntents[fallbackLang];
  if (secondary?.length) {
    const exact = secondary.find((item) => matcher(item.normalized));
    if (exact) return exact.text;
    return secondary[0].text;
  }
  return fallbackSummary;
}

function evaluateEntry<T extends SearchableTopic>(
  entry: PreparedEntry<T>,
  qSyntax: string,
  qNorm: string,
  qCompact: string,
  tokens: string[],
  syntaxQuery: boolean,
  locale: Locale,
): TopicSearchHit<T> | null {
  const { topic } = entry;
  // Fast-reject: every searchable word (name, title, category, alias, field, intent) is in `haystack`.
  if (!syntaxQuery && tokens.length > 0) {
    for (let i = 0; i < tokens.length; i++) {
      if (!entry.haystack.includes(tokens[i])) return null;
    }
  } else if (syntaxQuery && !entry.syntaxHaystack.includes(qSyntax)) {
    if (tokens.length === 0) return null;
    for (let i = 0; i < tokens.length; i++) {
      if (!entry.haystack.includes(tokens[i])) return null;
    }
  }

  const localized = localizedTopicText(topic, locale);
  const isReference = topic.contentSource === "legacy";
  const refBonus = isReference ? 20 : 0;

  // Empty query returns everything in canonical order
  if (!qSyntax) {
    return { topic, score: 1, reason: localized.summary };
  }

  // 1. Exact syntax / exact identifier / exact category+name match (1000–1060)
  if (syntaxQuery && entry.nameSyntax === qSyntax) {
    return { topic, score: 1050 + refBonus, reason: localized.summary };
  }
  if (
    qNorm &&
    (entry.name === qNorm ||
      entry.full === qNorm ||
      (qCompact.length >= 2 &&
        (entry.nameCompact === qCompact || entry.fullCompact === qCompact)))
  ) {
    return { topic, score: 1000 + refBonus, reason: localized.summary };
  }

  // Single-character non-syntax query guard: prevent `"a"` matching all 144 topics!
  if (!syntaxQuery && qNorm.length === 1) {
    if (entry.name === qNorm || entry.titleWords.has(qNorm)) {
      return { topic, score: 500 + refBonus, reason: localized.summary };
    }
    return null;
  }

  // Intent matching
  const matchesIntentExact = (item: PreparedEntry["intents"][number]) =>
    (syntaxQuery && item.syntax === qSyntax) ||
    (qNorm.length >= 2 && item.normalized === qNorm);
  const matchesIntentPhrase = (item: PreparedEntry["intents"][number]) =>
    (syntaxQuery && item.syntax.includes(qSyntax)) ||
    (qNorm.length >= 2 &&
      (item.normalized.includes(qNorm) ||
        (tokens.length > 1 &&
          tokens.every((t) =>
            t.length === 1
              ? hasExactTokenInText(item.normalized, t)
              : item.normalized.includes(t),
          ))));

  const exactIntent = entry.intents.find(matchesIntentExact);
  if (exactIntent) {
    const reason = pickLocalizedReason(
      entry,
      locale,
      (norm) => norm === qNorm || norm.includes(qNorm),
      localized.summary,
    );
    return { topic, score: 860 + refBonus, reason };
  }

  // 2. Prefix / camelCase / snake_case boundary match on identifier name (750–820)
  if (
    qNorm.length >= 2 &&
    (entry.name.startsWith(qNorm) ||
      entry.full.startsWith(qNorm) ||
      (qCompact.length >= 2 && entry.nameCompact.startsWith(qCompact)) ||
      entry.nameTokens.includes(qNorm))
  ) {
    const bonus = entry.name.startsWith(qNorm) ? 30 : 0;
    return { topic, score: 750 + bonus + refBonus, reason: localized.summary };
  }

  // 3. Curated bilingual intent / synonym match (650–700)
  const partialIntent = entry.intents.find(matchesIntentPhrase);
  if (partialIntent) {
    const reason = pickLocalizedReason(
      entry,
      locale,
      (norm) =>
        norm.includes(qNorm) ||
        (tokens.length > 1 && tokens.every((t) => norm.includes(t))),
      localized.summary,
    );
    return { topic, score: 660 + refBonus, reason };
  }

  // 4. Exact syntax substring match (`<button>`, `@media`, `:hover`, `operator[]`, `display: grid`)
  if (syntaxQuery && entry.syntaxHaystack.includes(qSyntax)) {
    const inName = entry.nameSyntax.includes(qSyntax) ? 120 : 0;
    return { topic, score: 500 + inName + refBonus, reason: localized.summary };
  }

  // 5. Word-boundary title / alias match (450–560)
  if (tokens.length > 0) {
    const allTitleExactWords = tokens.every((t) => hasWholeWord(entry.titleWords, t));
    if (allTitleExactWords) {
      return { topic, score: 520 + refBonus, reason: localized.summary };
    }
    const allTitlePrefix = tokens.every(
      (t) => hasWholeWord(entry.titleWords, t) || hasWordPrefix(entry.titleWords, t),
    );
    if (allTitlePrefix) {
      return { topic, score: 460 + refBonus, reason: localized.summary };
    }
    // Category exact match (e.g. searching "vector", "linq", "grid", "list", "dict")
    if (entry.category === qNorm) {
      return { topic, score: 420 + refBonus, reason: localized.summary };
    }
  }

  // 6. Field (summary / keywords / signature) match (250–340)
  if (qNorm.length >= 2) {
    const matchField = (field: string) =>
      qNorm.includes(" ") || qNorm.length <= 3
        ? hasExactTokenInText(field, qNorm) ||
          field.startsWith(`${qNorm}`) ||
          field.includes(` ${qNorm}`)
        : field.includes(qNorm);
    const fieldHit =
      entry.fields.some(matchField) ||
      Boolean(
        entry.localizedFields[locale] &&
          matchField(entry.localizedFields[locale]!),
      );
    if (fieldHit) {
      const wholeWordBoost = tokens.every((t) => hasWholeWord(entry.haystackWords, t))
        ? 60
        : tokens.every((t) => hasWordPrefix(entry.haystackWords, t))
          ? 30
          : 0;
      return { topic, score: 250 + wholeWordBoost + (isReference ? 10 : 0), reason: localized.summary };
    }
  }

  // 7. All-token haystack match (120–210)
  if (tokens.length > 0 && tokens.every((t) => entry.haystack.includes(t))) {
    const exactWordCount = tokens.filter((t) => hasWholeWord(entry.haystackWords, t)).length;
    const prefixWordCount = tokens.filter((t) => hasWordPrefix(entry.haystackWords, t)).length;
    // Penalize pure mid-word coincidences like `"cin"` inside `"slicing"` when there's no word boundary
    const boundaryScore = exactWordCount * 35 + prefixWordCount * 15;
    return {
      topic,
      score: 120 + Math.min(boundaryScore, 90),
      reason: localized.summary,
    };
  }

  return null;
}

export function searchTopics<T extends SearchableTopic>(
  source: SearchSource<T>,
  query: string,
  locale: Locale = "en",
): TopicSearchHit<T>[] {
  const qSyntax = normalizeSyntax(query);
  const { entries, fuzzyVocab } = getPreparedIndex(source);

  // Fast path for empty query
  if (!qSyntax) {
    return entries.map((entry) => ({
      topic: entry.topic,
      score: 1,
      reason: localizedTopicText(entry.topic, locale).summary,
    }));
  }

  const qNorm = normalize(query);
  const qCompact = compactNormalized(query);
  const rawTokens = qNorm.split(" ").filter(Boolean);
  const nonStop = rawTokens.filter((token) => !STOP_WORDS.has(token));
  // Keep original tokens when the query consists only of stop-words (e.g. "a" or "for")
  const tokens = nonStop.length > 0 ? nonStop : rawTokens;
  const syntaxQuery = SYNTAX_CHAR_RE.test(query);

  // Pass 1: Fast exact / prefix / intent / syntax / word-boundary / token scoring
  const hits: TopicSearchHit<T>[] = [];
  for (let i = 0; i < entries.length; i++) {
    const hit = evaluateEntry(
      entries[i],
      qSyntax,
      qNorm,
      qCompact,
      tokens,
      syntaxQuery,
      locale,
    );
    if (hit) hits.push(hit);
  }

  // Pass 2: Inverted-vocabulary Damerau-Levenshtein fuzzy fallback ONLY when Pass 1 has < 3 hits
  if (
    hits.length < 3 &&
    tokens.length > 0 &&
    tokens.length <= 3 &&
    tokens.every((t) => t.length >= 3)
  ) {
    const hitIds = hits.length > 0 ? new Set(hits.map((h) => h.topic.id)) : null;
    // Match against deduplicated vocabulary once (O(uniqueTerms) instead of O(topics * terms))
    const candidateEntries = new Map<
      PreparedEntry<T>,
      { matchedTokens: number; bestDist: number; matchedTerm: string }
    >();

    for (let tIdx = 0; tIdx < tokens.length; tIdx++) {
      const token = tokens[tIdx];
      const maxDist = token.length <= 5 ? 1 : 2;
      const seenForToken = new Set<PreparedEntry<T>>();

      for (let vIdx = 0; vIdx < fuzzyVocab.length; vIdx++) {
        const cand = fuzzyVocab[vIdx];
        if (
          Math.abs(token.length - cand.norm.length) > maxDist &&
          Math.abs(token.length - cand.compact.length) > maxDist
        ) {
          continue;
        }
        const d1 = damerauLevenshtein(token, cand.norm, maxDist);
        const d2 =
          cand.compact !== cand.norm
            ? damerauLevenshtein(token, cand.compact, maxDist)
            : maxDist + 1;
        const d = Math.min(d1, d2);
        if (d > maxDist) continue;

        for (let eIdx = 0; eIdx < cand.entries.length; eIdx++) {
          const entry = cand.entries[eIdx];
          if (hitIds?.has(entry.topic.id)) continue;
          const prev = candidateEntries.get(entry);
          if (!seenForToken.has(entry)) {
            seenForToken.add(entry);
            if (!prev) {
              if (tIdx === 0) {
                candidateEntries.set(entry, {
                  matchedTokens: 1,
                  bestDist: d,
                  matchedTerm: cand.raw,
                });
              }
            } else {
              prev.matchedTokens++;
              if (d < prev.bestDist) {
                prev.bestDist = d;
                prev.matchedTerm = cand.raw;
              }
            }
          } else if (prev && d < prev.bestDist) {
            prev.bestDist = d;
            prev.matchedTerm = cand.raw;
          }
        }
      }
    }

    for (const [entry, info] of candidateEntries) {
      if (info.matchedTokens < tokens.length) continue;
      const localized = localizedTopicText(entry.topic, locale);
      const compactMax = qCompact.length <= 5 ? 1 : 2;
      const exactNameBonus =
        entry.nameCompact &&
        damerauLevenshtein(qCompact, entry.nameCompact, compactMax) <= compactMax
          ? 15
          : 0;
      const score = Math.max(60, 90 - info.bestDist * 12 + exactNameBonus);
      hits.push({
        topic: entry.topic,
        score,
        reason: localized.summary,
        fuzzy: true,
        matchedTerm: info.matchedTerm,
      });
    }
  }

  return hits.sort((left, right) => {
    if (right.score !== left.score) return right.score - left.score;
    const leftOrder = "order" in left.topic ? left.topic.order : 0;
    const rightOrder = "order" in right.topic ? right.topic.order : 0;
    if (leftOrder !== rightOrder) return leftOrder - rightOrder;
    return left.topic.id.localeCompare(right.topic.id);
  });
}

/** Suggests spelling corrections ("Did you mean…") when a query yields zero or fuzzy-only results. */
export function getDidYouMean<T extends SearchableTopic>(
  source: SearchSource<T>,
  query: string,
  locale: Locale = "en",
  limit = 3,
): DidYouMeanSuggestion<T>[] {
  const qNorm = normalize(query);
  const qCompact = compactNormalized(query);
  if (qNorm.length < 3) return [];

  const maxDist = qCompact.length <= 5 ? 2 : 3;
  const { fuzzyVocab } = getPreparedIndex(source);
  const scored: { dist: number; term: string; label: string; topic: T }[] = [];

  for (let i = 0; i < fuzzyVocab.length; i++) {
    const cand = fuzzyVocab[i];
    if (
      Math.abs(qNorm.length - cand.norm.length) > maxDist &&
      Math.abs(qCompact.length - cand.compact.length) > maxDist
    ) {
      continue;
    }
    const d = Math.min(
      damerauLevenshtein(qNorm, cand.norm, maxDist),
      damerauLevenshtein(qCompact, cand.compact, maxDist),
    );
    if (d > 0 && d <= maxDist) {
      const firstEntry = cand.entries[0];
      const label =
        firstEntry.topic.contentSource === "lesson"
          ? localizedTopicText(firstEntry.topic, locale).title
          : cand.raw;
      scored.push({ dist: d, term: cand.raw, label, topic: firstEntry.topic });
    }
  }

  return scored
    .sort((a, b) => a.dist - b.dist || a.term.length - b.term.length)
    .slice(0, limit)
    .map(({ term, label, topic }) => ({ term, label, topic }));
}

export function searchAllTechnologies(
  curricula: readonly CurriculumData[],
  query: string,
  locale: Locale = "en",
): TopicSearchHit<CurriculumTopic>[] {
  const combined: TopicSearchHit<CurriculumTopic>[] = [];
  for (const curriculum of curricula) {
    const hits = searchTopics(curriculum, query, locale);
    combined.push(...hits);
  }
  return combined.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.topic.order - b.topic.order || a.topic.id.localeCompare(b.topic.id);
  });
}
