import { JAVASCRIPT_LESSONS } from "@/curriculum/lessons/javascript";
import type { PracticeContract } from "../types";
import { expansion } from "../expansion/javascript";

const audited: Record<string, PracticeContract> = {
  ...expansion,
  "javascript:programming:programming": { version: 1, kind: "output", output: { expected: "Open\nClose" } },
  "javascript:functions:functions": { version: 1, kind: "function", name: "square", cases: [{ args: [5], expected: 25 }, { args: [0], expected: 0 }, { args: [-3], expected: 9 }], output: { expected: "25" } },
};

const derived: Record<string, PracticeContract> = {};
for (const lesson of JAVASCRIPT_LESSONS) {
  if (audited[lesson.id] || !lesson.practice || lesson.practice.reviewReason || typeof lesson.practice.expectedOutput !== "string") continue;
  derived[lesson.id] = { version: 1, kind: "output", output: { expected: lesson.practice.expectedOutput } };
}

export const contracts: Record<string, PracticeContract> = {
  ...derived,
  ...audited,
};
