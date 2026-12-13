import type { CurriculumHome } from "@/curriculum/types";
import type { Locale } from "@/lib/i18n";
import { technologyRoute } from "@/lib/technologies";
import { curriculumTopicName } from "@/lib/curriculum-presentation";
import type {
  HomeEntry,
  HomeMessages,
  HomeTopic,
} from "../technology-home-model";

export function curriculumHomeEntries(
  curriculum: CurriculumHome,
  locale: Locale,
  t: HomeMessages,
): HomeEntry[] {
  const language = locale === "tr" ? "tr" : "en";
  return curriculum.topics.map((topic) => ({
    id: topic.id,
    category: topic.category,
    ...(topic.technology === "python" && topic.contentSource === "legacy"
      ? {
          prefix: topic.displayPrefix,
          title: topic.name,
          suffix: topic.displaySuffix,
        }
      : { title: curriculumTopicName(topic, locale) }),
    href: topic.href,
    summary:
      topic.localized?.[locale as Exclude<Locale, "en" | "tr">]?.summary ??
      topic.summary[language],
    meta:
      topic.meta?.[language] ??
      (topic.technology === "python" && typeof topic.mutates === "boolean"
        ? topic.mutates
          ? t.mutates
          : t.noMutation
        : (topic.header ?? topic.since ?? t.fundamentals)),
    mutates: topic.mutates,
    contentSource: topic.contentSource,
  }));
}

export function curriculumHomeTopics(
  curriculum: CurriculumHome,
  locale: Locale,
): HomeTopic[] {
  const language = locale === "tr" ? "tr" : "en";
  const filterKey = curriculum.technology === "python" ? "type" : "category";
  const countsByCategory = new Map<string, { lesson: number; legacy: number }>();
  for (const topic of curriculum.topics) {
    const bucket = countsByCategory.get(topic.category) ?? { lesson: 0, legacy: 0 };
    if (topic.contentSource === "lesson") bucket.lesson++;
    else bucket.legacy++;
    countsByCategory.set(topic.category, bucket);
  }
  return curriculum.categories.map((category) => {
    const counts = countsByCategory.get(category.id);
    const kind: "foundations" | "reference" =
      counts && counts.legacy > counts.lesson ? "reference" : "foundations";
    return {
      id: category.id,
      title: category.title[language],
      summary: category.summary[language],
      symbol: category.symbol ?? "{ }",
      href: `${technologyRoute(curriculum.technology, "explore")}?${filterKey}=${encodeURIComponent(category.id)}`,
      kind,
    };
  });
}
