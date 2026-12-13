import type { HomeConfigFactory } from "../technology-home-model";
import { curriculumHomeEntries, curriculumHomeTopics } from "./curriculum";
import {
  homeContentNotice,
  homeLearningDescription,
  homeText,
} from "./content";

export const javascriptHomeConfig: HomeConfigFactory = (
  t,
  locale,
  curriculum,
) => {
  const { text, say } = homeText(locale);
  const comparison = curriculum.home!.comparison!;
  return {
    technology: "javascript",
    hero: {
      eyebrow: "ForMethods / JavaScript · ES2024",
      title: (
        <>
          {say("Small expressions.", "Küçük ifadeler.")}
          <br />
          {say("Useful possibilities.", "Kullanışlı olasılıklar.")}
        </>
      ),
      intro: say(
        "Start with your first console message and progress through modern JavaScript. Run language examples here; browser and Node.js lessons explain their required environment.",
        "İlk konsol iletinizden modern JavaScript’e ilerleyin. Dil örneklerini burada çalıştırın; tarayıcı ve Node.js derslerinde gereken ortamı öğrenin.",
      ),
      startLabel: say("Start learning", "Öğrenmeye başla"),
      discoveryLinks: [
        { label: "Python 3.12", href: "/" },
        { label: "C++20", href: "/cpp" },
      ],
      notice: homeContentNotice(locale, {
        de: "JavaScript-Lerninhalte sind auf Englisch und Türkisch verfügbar. Deine Oberflächensprache bleibt erhalten.",
        fr: "Le contenu JavaScript est disponible en anglais et en turc. Votre langue d’interface est conservée.",
        es: "El contenido JavaScript está disponible en inglés y turco. Se conserva el idioma de la interfaz.",
      }),
    },
    entryLabel: say("topics", "konu"),
    entries: curriculumHomeEntries(curriculum, locale, t),
    learningIds: curriculum.topics.map((topic) => topic.id),
    topics: curriculumHomeTopics(curriculum, locale),
    learning: {
      title: say("A toolkit for everyday code", "Günlük kod için araçlar"),
      description: homeLearningDescription(locale),
    },
    search: {
      label: say("Search JavaScript topics", "JavaScript konusu ara"),
      placeholder: say("What would you like to do?", "Ne yapmak istiyorsunuz?"),
    },
    comparison: {
      title: comparison.title,
      rule: text(comparison.rule),
      href: comparison.href,
    },
    demo: {
      fileName: "experiment.js",
      lines: [
        <span key="comment" className="code-muted">
          {"// JavaScript · ES2024"}
        </span>,
        <span key="values">
          <b>const</b> ideas = [1, 2, 3];
        </span>,
        <span key="map">
          <b>const</b> doubled = ideas.<b>map</b>(n =&gt; n * 2);
        </span>,
        <span key="output">
          console.<b>log</b>(doubled);
        </span>,
      ],
      result: "[2, 4, 6]",
    },
  };
};
