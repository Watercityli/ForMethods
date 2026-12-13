import { bi } from "@/lib/reference";
import type { CurriculumLesson, LessonPresentation, LessonReadingBlock, LessonTextRef } from "./types";

export function getLessonParagraphs(lesson: CurriculumLesson, source: LessonTextRef, locale: "en" | "tr"): string[] {
  const paragraphs = lesson[source.field][locale].split(/\n\s*\n/).map(text => text.trim()).filter(Boolean);
  return source.paragraphs.map(index => paragraphs[index]);
}

/** Existing authored content stays readable without a destructive migration. */
export function getLessonPresentation(lesson: CurriculumLesson): LessonPresentation {
  if (lesson.presentation) return lesson.presentation;
  const indices = (field: LessonTextRef["field"]) => lesson[field].en.split(/\n\s*\n/).filter(text => text.trim()).map((_, index) => index);
  const remaining = indices("what").slice(1);
  return {
    introduction: { field: "what", paragraphs: [0] },
    after: [
      ...(remaining.length ? [{ id: "concept", kind: "explanation" as const, title: bi("Understand the concept", "Kavramı anlayın"), source: { field: "what" as const, paragraphs: remaining } }] : []),
      { id: "purpose", kind: "explanation", title: bi("Why this matters", "Neden önemlidir"), source: { field: "why", paragraphs: indices("why") } },
      { id: "walkthrough", kind: "explanation", title: bi("Walk through the example", "Örneği adım adım inceleyin"), source: { field: "how", paragraphs: indices("how") } },
    ],
  };
}

export function validateLessonPresentation(lesson: CurriculumLesson): { code: "lesson-presentation"; message: string }[] {
  if (!lesson.presentation) return [];
  const issues: { code: "lesson-presentation"; message: string }[] = [];
  const report = (message: string) => issues.push({ code: "lesson-presentation", message: `${lesson.id}: ${message}` });
  const presentation = lesson.presentation;
  const blocks: LessonReadingBlock[] = [...(presentation.before ?? []), ...presentation.after];
  const ids = new Set<string>();
  for (const block of blocks) {
    if (!block.id?.trim() || ids.has(block.id)) report("reading block IDs must be nonempty and unique");
    ids.add(block.id);
    if (!["explanation", "note", "steps", "details"].includes(block.kind)) report(`invalid reading kind ${block.kind}`);
    for (const locale of ["en", "tr"] as const) if (!block.title?.[locale]?.trim()) report(`${block.id}: missing ${locale} heading`);
  }
  const references = [presentation.introduction, ...blocks.map(block => block.source)];
  for (const field of ["what", "why", "how"] as const) {
    const sizes = ["en", "tr"].map(locale => lesson[field][locale as "en" | "tr"].split(/\n\s*\n/).filter(text => text.trim()).length);
    if (sizes[0] !== sizes[1]) report(`${field}: paragraph counts must match between EN/TR`);
    const occurrences = new Map<number, number>();
    for (const ref of references) {
      if (!ref || !["what", "why", "how"].includes(ref.field) || !Array.isArray(ref.paragraphs) || !ref.paragraphs.length) {
        report("reading source requires a valid field and nonempty paragraph indices");
        continue;
      }
      if (ref.field !== field) continue;
      for (const index of ref.paragraphs) {
        if (!Number.isInteger(index) || index < 0 || index >= Math.min(...sizes)) report(`${field}: paragraph ${index} is out of range`);
        occurrences.set(index, (occurrences.get(index) ?? 0) + 1);
      }
    }
    for (let index = 0; index < sizes[0]; index++) if (occurrences.get(index) !== 1) report(`${field}: paragraph ${index} must appear exactly once`);
  }
  return issues;
}
