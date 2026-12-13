import type { Locale } from "./i18n";
import type { MethodEntry, MethodExample } from "@/data/methods/types";
import { methodTranslations } from "./locales/methods";
import {
  exampleNames,
  exampleDetails,
  intentTranslations,
  translated,
} from "./locales/content";

export function methodContent(method: MethodEntry, locale: Locale) {
  if (locale === "en") return method;
  if (locale === "tr") return method.tr!;
  const [summary, note] = methodTranslations[method.id][locale];
  return { summary, description: summary, gotchas: [note] };
}

export function exampleContent(
  method: MethodEntry,
  example: MethodExample,
  locale: Locale,
) {
  if (locale === "en")
    return {
      label: example.label,
      explanation: example.explanation ?? method.description,
    };
  if (locale === "tr")
    return (
      example.tr ?? {
        label: example.label,
        explanation: method.tr!.description,
      }
    );
  const details = exampleDetails[example.label];
  return {
    label: translated(exampleNames[example.label], locale),
    explanation: details
      ? translated(details, locale)
      : methodTranslations[method.id][locale][1],
  };
}

export function intentText(
  intent: { id: string; en: string; tr: string },
  locale: Locale,
) {
  return locale === "en" || locale === "tr"
    ? intent[locale]
    : translated(intentTranslations[intent.id], locale);
}
