import type { Locale } from "./i18n";
import { technologies, type Technology } from "./technologies";
import { getDidYouMean, searchAllTechnologies } from "./search-engine";
import type { CurriculumTopic } from "@/curriculum/types";

export type ReferenceSearchHit = {
  id: string;
  language: Technology;
  title: string;
  summary: string;
  href: string;
  contentSource?: "lesson" | "legacy";
  category?: string;
  signature?: string;
  mutates?: boolean;
  fuzzy?: boolean;
  matchedTerm?: string;
  score?: number;
};

function formatTopicHit(
  topic: CurriculumTopic,
  reason: string,
  query: string,
  locale: Locale,
  extra?: { fuzzy?: boolean; matchedTerm?: string; score?: number },
): ReferenceSearchHit {
  const lang = locale === "tr" ? "tr" : "en";
  const prefix = Array.isArray(topic.displayPrefix)
    ? topic.displayPrefix.join("")
    : (topic.displayPrefix ?? "");
  const title =
    topic.contentSource === "lesson"
      ? (topic.localized?.[locale as Exclude<Locale, "en" | "tr">]?.title ?? topic.title[lang])
      : `${prefix}${topic.name}${topic.displaySuffix ?? ""}`;
  const defaultSummary =
    topic.localized?.[locale as Exclude<Locale, "en" | "tr">]?.summary ?? topic.summary[lang];
  const rawSig = topic.signature?.split("\n")[0]?.trim();
  return {
    id: topic.id,
    language: topic.technology,
    title,
    summary: query ? reason : defaultSummary,
    href: topic.href,
    contentSource: topic.contentSource,
    category: topic.category,
    signature: rawSig,
    mutates: topic.mutates,
    fuzzy: extra?.fuzzy,
    matchedTerm: extra?.matchedTerm,
    score: extra?.score,
  };
}

/** Load only the current technology's summary index when search is actually opened. */
export async function loadReferenceSearch(
  technology: Technology,
  query: string,
  locale: Locale,
): Promise<ReferenceSearchHit[]> {
  const [{ loadCurriculum }, { searchCurriculum }] = await Promise.all([
    import("@/curriculum/registry"),
    import("@/curriculum/selectors"),
  ]);
  const curriculum = await loadCurriculum(technology);
  return searchCurriculum(curriculum, query, locale).map(
    ({ topic, reason, fuzzy, matchedTerm, score }) =>
      formatTopicHit(topic, reason, query, locale, { fuzzy, matchedTerm, score }),
  );
}

/** Load and search across all 6 technologies in parallel for global Command Palette mode. */
export async function loadAllReferenceSearch(
  query: string,
  locale: Locale,
): Promise<ReferenceSearchHit[]> {
  const { loadCurriculum } = await import("@/curriculum/registry");
  const allTechs = Object.keys(technologies) as Technology[];
  const curricula = await Promise.all(allTechs.map((tech) => loadCurriculum(tech)));
  if (!query.trim()) {
    return curricula.flatMap((c) =>
      c.topics
        .slice(0, 5)
        .map((topic) => formatTopicHit(topic, "", "", locale, { score: 1 })),
    );
  }
  return searchAllTechnologies(curricula, query, locale).map(
    ({ topic, reason, fuzzy, matchedTerm, score }) =>
      formatTopicHit(topic, reason, query, locale, { fuzzy, matchedTerm, score }),
  );
}

/** Typo recovery suggestions for Command Palette empty states. */
export async function loadReferenceSuggestions(
  technology: Technology,
  query: string,
  locale: Locale,
): Promise<{ term: string; label: string; href: string }[]> {
  if (query.trim().length < 3) return [];
  const { loadCurriculum } = await import("@/curriculum/registry");
  const curriculum = await loadCurriculum(technology);
  return getDidYouMean(curriculum, query, locale, 3).map(({ term, label, topic }) => ({
    term,
    label,
    href: topic.href,
  }));
}
