import type { Locale } from "@/lib/i18n";
import type {
  CurriculumData,
  CurriculumTopic,
  CurriculumExploreTopic,
  CurriculumTopicLink,
} from "./types";
import { searchTopics, type SearchableTopic, type SearchSource } from "@/lib/search-engine";
import { normalizeSyntax } from "@/lib/search-normalize";

/** Keep optional absent fields absent in Flight, rather than serializing undefined. */
export function projectFields<T, K extends keyof T>(value: T, keys: readonly K[]): Pick<T, K> {
  return Object.fromEntries(keys.filter((key) => value[key] !== undefined).map((key) => [key, value[key]])) as Pick<T, K>;
}
export function topicLink(topic: CurriculumTopic): CurriculumTopicLink {
  return projectFields(topic, [
    "id",
    "technology",
    "contentSource",
    "name",
    "title",
    "displayPrefix",
    "displaySuffix",
    "href",
  ]);
}

export function getTopic(curriculum: CurriculumData, id: string) {
  return curriculum.topics.find((topic) => topic.id === id);
}
export function getLearningContext(curriculum: CurriculumData, id: string) {
  const index = curriculum.topics.findIndex((topic) => topic.id === id);
  if (index < 0) return undefined;
  const topic = curriculum.topics[index];
  const { id: chapterId, title: chapterTitle } = curriculum.chapters.find(
    (chapter) => chapter.id === topic.chapterId,
  )!;
  return {
    topic: {
      ...topicLink(topic),
      playgroundHref: topic.playgroundHref,
      executable: topic.executable,
      runtime: topic.runtime,
    },
    chapter: { id: chapterId, title: chapterTitle },
    position: index + 1,
    total: curriculum.topics.length,
    topicIds: curriculum.topics.map((item) => item.id),
    previous: index > 0 ? topicLink(curriculum.topics[index - 1]) : undefined,
    next: index + 1 < curriculum.topics.length ? topicLink(curriculum.topics[index + 1]) : undefined,
  };
}
export function topicText(
  topic: Pick<CurriculumTopic, "title" | "summary" | "localized">,
  locale: Locale,
) {
  if (locale === "en" || locale === "tr")
    return { title: topic.title[locale], summary: topic.summary[locale] };
  return topic.localized?.[locale] ?? { title: topic.title.en, summary: topic.summary.en };
}
function normalizeCurriculumSyntaxSearch(value: string) {
  return normalizeSyntax(value);
}
export function normalizeCurriculumSearch(value: string) {
  return normalizeCurriculumSyntaxSearch(value).replace(/[^a-z0-9]+/g, " ").trim();
}

type SearchTopic = CurriculumTopic | CurriculumExploreTopic;

export function prepareSearchTopic<T extends SearchTopic>(
  topic: T,
  technology: CurriculumData["technology"],
) {
  const syntaxSearch = technology === "html" || technology === "css";
  const aliases = "aliases" in topic ? topic.aliases : [];
  const keywords = "keywords" in topic ? topic.keywords : [];
  const signature = "signature" in topic ? topic.signature : undefined;
  const syntaxText = !("aliases" in topic) ? topic.search.text : undefined;
  return {
    topic,
    name: normalizeCurriculumSearch(topic.name),
    full: normalizeCurriculumSearch(`${topic.category} ${topic.name}`),
    haystack: syntaxSearch
      ? syntaxText ??
        normalizeCurriculumSyntaxSearch(
          [
            topic.name,
            topic.title.en,
            topic.title.tr,
            topic.category,
            signature,
            topic.summary.en,
            topic.summary.tr,
            ...aliases,
            ...keywords,
          ].join(" "),
        )
      : topic.search?.text ??
        normalizeCurriculumSearch(
          [
            topic.name,
            topic.title.en,
            topic.title.tr,
            topic.category,
            topic.summary.en,
            topic.summary.tr,
            ...aliases,
            ...keywords,
            ...Object.values(topic.intents ?? {}).flat(),
          ].join(" "),
        ),
    fields: [
      ...(topic.search?.fields ?? []),
      topic.summary.en,
      topic.summary.tr,
      ...aliases,
      ...keywords,
    ].map(normalizeCurriculumSearch),
    localizedFields: Object.fromEntries(
      Object.entries(topic.localized ?? {}).map(([locale, content]) => [
        locale,
        normalizeCurriculumSearch(content.summary),
      ]),
    ),
    intents: Object.values(topic.intents ?? {}).flat().map(normalizeCurriculumSearch),
    localizedIntents: Object.fromEntries(
      Object.entries(topic.intents ?? {}).map(([locale, texts]) => [
        locale,
        texts.map((text) => ({ text, normalized: normalizeCurriculumSearch(text) })),
      ]),
    ),
  };
}

export function searchCurriculum<T extends SearchableTopic>(
  curriculum: SearchSource<T>,
  query: string,
  locale: Locale = "en",
) {
  return searchTopics(curriculum, query, locale);
}
export function getCurriculumTopics(curriculum: CurriculumData) {
  return curriculum.topics;
}
export function getCurriculumCategories(curriculum: CurriculumData) {
  return curriculum.categories;
}
