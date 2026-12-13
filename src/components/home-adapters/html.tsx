import type { HomeConfigFactory } from "../technology-home-model";
import { curriculumHomeEntries, curriculumHomeTopics } from "./curriculum";
import {
  homeContentNotice,
  homeLearningDescription,
  homeText,
} from "./content";

export const htmlHomeConfig: HomeConfigFactory = (t, locale, curriculum) => {
  const { text, say } = homeText(locale);
  const hero = curriculum.home!.demo!;
  const comparison = curriculum.home!.comparison!;
  return {
    technology: "html",
    hero: {
      eyebrow: "ForMethods / HTML · Living Standard",
      title: (
        <>
          {say("Structure the web.", "Web’i yapılandırın.")}
          <br />
          {say("Give content meaning.", "İçeriğe anlam verin.")}
        </>
      ),
      intro: say(
        "Start with your first tag, then build semantic pages and accessible forms. Learn step by step and edit real markup in the live preview.",
        "İlk etiketinizle başlayıp anlamsal sayfalara ve erişilebilir formlara ilerleyin. Adım adım öğrenin, gerçek işaretlemeyi canlı önizlemede düzenleyin.",
      ),
      startLabel: say("Start learning", "Öğrenmeye başla"),
      discoveryLinks: [
        { label: "CSS · Modern CSS", href: "/css" },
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
      label: say("Search HTML lessons and elements", "HTML dersi ve öğesi ara"),
      placeholder: say("What would you like to do?", "Ne yapmak istiyorsunuz?"),
    },
    comparison: {
      title: comparison.title,
      rule: text(comparison.rule),
      href: comparison.href,
    },
    demo: {
      fileName: "index.html",
      lines: hero
        .html!.replace(/><(?=h2|p|footer)/g, ">\n<")
        .replace(/<\/article>/, "\n</article>")
        .split("\n"),
      result: "A small garden · A report on our first harvest.",
    },
  };
};
