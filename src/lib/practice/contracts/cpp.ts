import { CPP_LESSONS } from "@/curriculum/lessons/cpp";
import type { PracticeContract } from "../types";
import { expansion } from "../expansion/cpp";

const audited: Record<string, PracticeContract> = {
  "cpp:control:do-while": { version: 1, kind: "stdin", cases: [
    { input: "1 6 -2\n0\n", output: { expected: "4" } },
    { input: "7\n1 0 0\n1 -8 3\n0\n", output: { expected: "Unknown\n0\n-5" } },
    { input: "", output: { expected: "" } },
    { input: "1 9", output: { expected: "" } },
    { input: "0\n1 2 3", output: { expected: "" } },
  ] },
  ...expansion,
  "cpp:introduction:programming": { version: 1, kind: "output", output: { expected: "Welcome!\n", policy: { lineEndings: "lf", finalNewline: "exact" } } },
  "cpp:io:cin-numbers": { version: 1, kind: "stdin", cases: [{ input: "9 12\n", output: { expected: "21" } }, { input: "0 0\n", output: { expected: "0" } }, { input: "-8 3\n", output: { expected: "-5" } }] },
};

const derived: Record<string, PracticeContract> = {};
for (const lesson of CPP_LESSONS) {
  if (audited[lesson.id] || !lesson.practice || lesson.practice.reviewReason || typeof lesson.practice.expectedOutput !== "string") continue;
  derived[lesson.id] = { version: 1, kind: "output", output: { expected: lesson.practice.expectedOutput } };
}

export const contracts: Record<string, PracticeContract> = {
  ...derived,
  ...audited,
};
