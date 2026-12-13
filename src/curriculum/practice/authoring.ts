import { bi } from "@/lib/reference";
import type { CurriculumLesson } from "../types";
export type Practice = NonNullable<CurriculumLesson["practice"]>;
export const exercise = (en: string, tr: string, hintEn: string, hintTr: string, code: string, solution: string, expectedOutput?: string): Practice => ({
  prompt: bi(en, tr), hint: bi(hintEn, hintTr), code, solution, expectedOutput,
});
export const review = (practice: Practice, en: string, tr: string): Practice => ({ ...practice, reviewReason: bi(en, tr) });
/** Detail-only editorial additions. Discovery projections never carry these fields. */
export function applyPractices(lessons: CurriculumLesson[], additions: Record<string, Practice>): CurriculumLesson[] {
  for (const id of Object.keys(additions)) if (!lessons.some(l => l.id === id)) throw Error(`Unknown practice identity: ${id}`);
  return lessons.map(l => additions[l.id] ? { ...l, practice: additions[l.id] } : l);
}
