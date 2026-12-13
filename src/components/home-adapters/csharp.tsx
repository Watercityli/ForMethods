import type { HomeConfigFactory } from "../technology-home-model";
import { curriculumHomeEntries, curriculumHomeTopics } from "./curriculum";
import {
  homeContentNotice,
  homeLearningDescription,
  homeText,
} from "./content";

export const csharpHomeConfig: HomeConfigFactory = (t, locale, curriculum) => {
  const { text, say } = homeText(locale);
  const hero = curriculum.home!.demo!;
  const comparison = curriculum.home!.comparison!;
  return {
    technology: "csharp",
    hero: {
      eyebrow: "ForMethods / C# · .NET 10",
      title: (
        <>
          {say("Clear types.", "Açık türler.")}
          <br />
          {say("Practical patterns.", "Kullanışlı örüntüler.")}
        </>
      ),
      intro: say(
        "Start with your first Console.WriteLine, then build through types, objects, LINQ and async design. Run supported C# 14 examples and learn where a full .NET host is required.",
        "İlk Console.WriteLine ile başlayıp türler, nesneler, LINQ ve asenkron tasarıma ilerleyin. Desteklenen C# 14 örneklerini çalıştırın; tam .NET ortamının nerede gerektiğini öğrenin.",
      ),
      startLabel: say("Start learning", "Öğrenmeye başla"),
      discoveryLinks: [
        { label: "Python 3.12", href: "/" },
        { label: "JavaScript ES2024", href: "/javascript" },
      ],
      notice: homeContentNotice(locale, {
        de: "C#-Lerninhalte sind auf Englisch und Türkisch verfügbar. Deine Oberflächensprache bleibt erhalten.",
        fr: "Le contenu C# est disponible en anglais et en turc. Votre langue d’interface est conservée.",
        es: "El contenido C# está disponible en inglés y turco. Se conserva el idioma de la interfaz.",
      }),
    },
    entryLabel: say("topics", "konu"),
    entries: curriculumHomeEntries(curriculum, locale, t),
    learningIds: curriculum.topics.map((topic) => topic.id),
    topics: curriculumHomeTopics(curriculum, locale),
    learning: {
      title: say("From first output to application design", "İlk çıktıdan uygulama tasarımına"),
      description: homeLearningDescription(locale),
    },
    search: {
      label: say("Search C# lessons and APIs", "C# dersleri ve API ara"),
      placeholder: say("What would you like to do?", "Ne yapmak istiyorsunuz?"),
    },
    comparison: {
      title: comparison.title,
      rule: text(comparison.rule),
      href: comparison.href,
    },
    demo: {
      fileName: "Program.cs",
      lines: [
        <span key="version" className="code-muted">
          {"// .NET 10 · C# 14"}
        </span>,
        hero.code!.split("\n")[0],
        <span key="topic" className="code-muted">
          {"// LINQ · Select"}
        </span>,
        hero.code!.split("\n")[1],
      ],
      result: hero.output!,
    },
  };
};
