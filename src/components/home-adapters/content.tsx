import type { Locale } from "@/lib/i18n";
import type { Bilingual } from "@/lib/reference";

export function homeText(locale: Locale) {
  const language = locale === "tr" ? "tr" : "en";
  return {
    text: (value: Bilingual) => value[language],
    say: (en: string, tr: string) => (language === "tr" ? tr : en),
  };
}

export function homeContentNotice(
  locale: Locale,
  notices: Record<"de" | "fr" | "es", string>,
) {
  return locale in notices ? (
    <p className="cpp-notice">{notices[locale as keyof typeof notices]}</p>
  ) : null;
}

export function homeLearningDescription(locale: Locale) {
  return homeText(locale).say(
    "One useful idea at a time. Choose a topic to begin.",
    "Her adımda kullanışlı bir fikir. Başlamak için bir konu seçin.",
  );
}
