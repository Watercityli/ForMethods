import type { CurriculumLesson, LessonReadingBlock, LessonTextRef } from "@/curriculum/types";
import { getLessonParagraphs } from "@/curriculum/lesson-presentation";

/** Code remains text, with lightweight emphasis for literal calls/generics/tags in prose. */
function InlineLessonText({ text }: { text: string }) {
  const tokenPattern = /(`[^`\n]+`|#include\s*<[^<>\n]+>|\b(?:std::)?[A-Za-z_]\w*(?:::[A-Za-z_]\w*)*<[^<>\n]+>|\b(?:std::)?[A-Za-z_]\w*(?:(?:\.|::)[A-Za-z_]\w*)*\([^()\n]*\)|<\/?[a-z][a-z0-9-]*(?:\s+[^<>\n]*)?>)/g;
  const fragments = text.split(tokenPattern);
  return (
    <>
      {fragments.map((fragment, index) => {
        if (index % 2 === 0) return fragment;
        const clean = fragment.startsWith("`") && fragment.endsWith("`") ? fragment.slice(1, -1) : fragment;
        return <code key={index}>{clean}</code>;
      })}
    </>
  );
}

export function LessonParagraphs({ lesson, source, language, steps = false }: {
  lesson: CurriculumLesson;
  source: LessonTextRef;
  language: "en" | "tr";
  steps?: boolean;
}) {
  const paragraphs = getLessonParagraphs(lesson, source, language);
  const content = paragraphs.map((text, index) => steps
    ? <li key={source.paragraphs[index]} data-source-field={source.field} data-source-paragraph={source.paragraphs[index]}><InlineLessonText text={text} /></li>
    : <p key={source.paragraphs[index]} data-source-field={source.field} data-source-paragraph={source.paragraphs[index]}><InlineLessonText text={text} /></p>);
  return steps ? <ol className="lesson-steps">{content}</ol> : <>{content}</>;
}

export function LessonReading({ lesson, blocks, language, before = false, headingLevel = 2, supplementary = "disclosure" }: {
  lesson: CurriculumLesson;
  blocks: LessonReadingBlock[];
  language: "en" | "tr";
  before?: boolean;
  headingLevel?: 2 | 3;
  supplementary?: "disclosure" | "section";
}) {
  if (!blocks.length) return null;
  const Heading = headingLevel === 3 ? "h3" : "h2";
  return <div className={`lesson-reading${before ? " lesson-reading-before" : ""}`}>
    {blocks.map(block => {
      const heading = `${lesson.slug}-${block.id}`;
      const content = <LessonParagraphs lesson={lesson} source={block.source} language={language} steps={block.kind === "steps"} />;
      return block.kind === "details" && supplementary === "disclosure"
        ? <details className="technical lesson-reading-block lesson-deeper" key={block.id}><summary>{block.title[language]}<span aria-hidden="true">+</span></summary><div>{content}</div></details>
        : <section key={block.id} className={`lesson-reading-block${block.kind === "note" ? " lesson-note" : ""}`} aria-labelledby={heading}>
          <Heading id={heading}>{block.title[language]}</Heading>{content}
        </section>;
    })}
  </div>;
}
