import type { HomeConfigFactory } from "../technology-home-model";
import { curriculumHomeEntries, curriculumHomeTopics } from "./curriculum";
import {
  homeContentNotice,
  homeLearningDescription,
  homeText,
} from "./content";

export const cppHomeConfig: HomeConfigFactory = (t, locale, curriculum) => {
  const { text, say } = homeText(locale);
  const comparison = curriculum.home!.comparison!;
  return {
    technology: "cpp",
    hero: {
      eyebrow: "ForMethods / C++ · C++20",
      title: (
        <>
          {say("Small APIs.", "Küçük API’ler.")}
          <br />
          {say("A bigger toolkit.", "Daha güçlü bir temel.")}
        </>
      ),
      intro: say(
        "Learn C++20 from your first program to ownership, templates and modern library tools. Build understanding with original lessons and runnable examples.",
        "İlk programdan sahipliğe, şablonlara ve modern kütüphane araçlarına C++20 öğrenin. Özgün dersler ve çalıştırılabilir örneklerle anlayışınızı geliştirin.",
      ),
      startLabel: say("Start learning C++", "C++ öğrenmeye başla"),
      discoveryLinks: [
        { label: "Python 3.12", href: "/" },
        { label: "JavaScript ES2024", href: "/javascript" },
      ],
      notice: homeContentNotice(locale, {
        de: "C++-Lerninhalte sind derzeit auf Englisch und Türkisch verfügbar. Die Oberfläche behält deine Sprachauswahl.",
        fr: "Le contenu pédagogique C++ est disponible en anglais et en turc. Votre langue d’interface est conservée.",
        es: "El contenido educativo de C++ está disponible en inglés y turco. Se conserva el idioma de la interfaz.",
      }),
    },
    entryLabel: say("topics", "konu"),
    entries: curriculumHomeEntries(curriculum, locale, t),
    learningIds: curriculum.topics.map((topic) => topic.id),
    topics: curriculumHomeTopics(curriculum, locale),
    learning: {
      title: say(
        "Build your C++ understanding",
        "C++ temelinizi oluşturun",
      ),
      description: homeLearningDescription(locale),
    },
    search: {
      label: say("Search C++ topics", "C++ konusu ara"),
      placeholder: say("What would you like to do?", "Ne yapmak istiyorsunuz?"),
    },
    comparison: {
      title: comparison.title,
      rule: text(comparison.rule),
      href: comparison.href,
    },
    demo: {
      fileName: "main.cpp",
      lines: [
        <span key="ns" className="code-muted">
          {"using namespace std;"}
        </span>,
        <span key="values">
          vector&lt;<b>int</b>&gt; ideas = {"{"}3, 1, 2{"}"};
        </span>,
        <span key="append">
          ideas.<b>push_back</b>(4);
        </span>,
        <span key="sort">
          <b>sort</b>(ideas.begin(), ideas.end());
        </span>,
      ],
      result: "1 → 2 → 3 → 4",
    },
  };
};
