import type { HomeConfigFactory } from "../technology-home-model";
import { curriculumHomeEntries, curriculumHomeTopics } from "./curriculum";
import {
  homeContentNotice,
  homeLearningDescription,
  homeText,
} from "./content";

export const cssHomeConfig: HomeConfigFactory = (t, locale, curriculum) => {
  const { text, say } = homeText(locale);
  const comparison = curriculum.home!.comparison!;
  return {
    technology: "css",
    hero: {
      eyebrow: "ForMethods / CSS · Modern CSS",
      title: (
        <>
          {say("Layout with intent.", "Amaç taşıyan yerleşim.")}
          <br />
          {say("Make space work.", "Alanı iyi kullanın.")}
        </>
      ),
      intro: say(
        "Start with your first CSS rule, then learn the cascade, responsive layout and modern interfaces. Change styles and observe the real preview.",
        "İlk CSS kuralınızla başlayıp kaskadı, duyarlı yerleşimi ve modern arayüzleri öğrenin. Stili değiştirip gerçek önizlemeyi gözleyin.",
      ),
      startLabel: say("Start learning", "Öğrenmeye başla"),
      discoveryLinks: [
        { label: "HTML · Living Standard", href: "/html" },
        { label: "JavaScript ES2024", href: "/javascript" },
      ],
      notice: homeContentNotice(locale, {
        de: "HTML/CSS-Lerninhalte sind auf Englisch und Türkisch verfügbar.",
        fr: "Le contenu HTML/CSS est disponible en anglais et en turc.",
        es: "El contenido HTML/CSS está disponible en inglés y en turco.",
      }),
    },
    entryLabel: say("topics", "konu"),
    entries: curriculumHomeEntries(curriculum, locale, t),
    learningIds: curriculum.topics.map((topic) => topic.id),
    topics: curriculumHomeTopics(curriculum, locale),
    learning: {
      title: say(
        "Small concepts. Real pages.",
        "Küçük kavramlar. Gerçek sayfalar.",
      ),
      description: homeLearningDescription(locale),
    },
    search: {
      label: say("Search CSS topics", "CSS konusu ara"),
      placeholder: say("What would you like to do?", "Ne yapmak istiyorsunuz?"),
    },
    comparison: {
      title: comparison.title,
      rule: text(comparison.rule),
      href: comparison.href,
    },
    demo: {
      fileName: "styles.css",
      lines: [
        ".demo { display: grid;",
        "  grid-template-columns:",
        "    repeat(3, minmax(0, 1fr));",
        "  gap: .5rem; }",
      ],
      result: say(
        "Three equal columns · .5rem gap",
        "Üç eşit sütun · .5rem aralık",
      ),
    },
  };
};
