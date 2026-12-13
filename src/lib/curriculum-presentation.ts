import type { CurriculumTopicLink } from "@/curriculum/types";
import type { Locale } from "./i18n";

/** Display identity is separate from a topic's educational title and syntax kind. */
export function curriculumTopicName(topic: CurriculumTopicLink, locale: Locale) {
  if (topic.contentSource === "lesson") {
    return topic.title[locale === "tr" ? "tr" : "en"];
  }
  if (topic.technology === "javascript" || topic.technology === "csharp") {
    return `${topic.title.en}${topic.displaySuffix ?? ""}`;
  }
  const prefix = Array.isArray(topic.displayPrefix)
    ? topic.displayPrefix.join("")
    : (topic.displayPrefix ?? "");
  return `${prefix}${topic.name}${topic.displaySuffix ?? ""}`;
}
