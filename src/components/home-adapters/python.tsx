import { typeInfo } from "../home";
import type { HomeConfigFactory } from "../technology-home-model";
import { curriculumHomeEntries, curriculumHomeTopics } from "./curriculum";

export const pythonHomeConfig: HomeConfigFactory = (t, locale, curriculum) => ({
  technology: "python",
  hero: {
    eyebrow: t.eyebrow,
    title: t.headline,
    intro: t.intro,
    startLabel:
      locale === "en"
        ? "Start learning"
        : locale === "tr"
          ? "Öğrenmeye başlayın"
          : t.learn,
    discoveryLinks: [
      { label: "C++20", href: "/cpp" },
      { label: "JavaScript", href: "/javascript" },
    ],
  },
  entryLabel: {
    en: "topics",
    tr: "konu",
    de: "Themen",
    fr: "thèmes",
    es: "temas",
  }[locale],
  entries: curriculumHomeEntries(curriculum, locale, t),
  learningIds: curriculum.topics.map((topic) => topic.id),
  topics: curriculumHomeTopics(curriculum, locale).map((topic) => {
    const legacy = typeInfo.find((item) => item.id === topic.id);
    return legacy
      ? {
          ...topic,
          title: t[legacy.title],
          summary: t[legacy.desc],
          symbol: legacy.symbol,
        }
      : topic;
  }),
  learning: { title: t.fundamentals, description: t.foundations },
  search: { label: t.searchLabel, placeholder: t.search },
  comparison: {
    title: t.compareHome,
    rule: t.compareHomeBody,
    href: "/compare#append-extend",
  },
  demo: {
    fileName: "first_steps.py",
    lines: [
      <span key="comment" className="code-muted">
        # {t.footer}
      </span>,
      <>
        ideas = [<em>&quot;learn&quot;</em>, <em>&quot;try&quot;</em>]
      </>,
      <>
        ideas.<b>append</b>(<em>&quot;build&quot;</em>)
      </>,
      <>
        <b>print</b>(ideas)
      </>,
    ],
    result: "['learn', 'try', 'build']",
  },
});
