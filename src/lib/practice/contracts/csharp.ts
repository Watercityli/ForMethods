import { CSHARP_LESSONS } from "@/curriculum/lessons/csharp";
import type { PracticeContract } from "../types";
import { expansion } from "../expansion/csharp";

const audited: Record<string, PracticeContract> = {
  "csharp:io:parsing-input": { version: 1, kind: "stdin", cases: [
    { input: "0", output: { expected: "True\n0" } },
    { input: "-7\n", output: { expected: "True\n-7" } },
    { input: " 12 \n", output: { expected: "True\n12" } },
    { input: "tea\n", output: { expected: "False\n0" } },
    { input: "\n", output: { expected: "False\n0" } },
    { input: "", output: { expected: "False\n0" } },
    { input: "2147483648\n", output: { expected: "False\n0" } },
  ] },
  ...expansion,
  "csharp:programming:programming": { version: 1, kind: "output", output: { expected: "Open\nClose" } },
  "csharp:methods:parameters-and-return": { version: 1, kind: "function", name: "Square", silentCalls: true, cases: [{ args: [5], expected: 25 }, { args: [0], expected: 0 }, { args: [-3], expected: 9 }], output: { expected: "25" } },
};

const derived: Record<string, PracticeContract> = {};
for (const lesson of CSHARP_LESSONS) {
  if (audited[lesson.id] || !lesson.practice || lesson.practice.reviewReason || typeof lesson.practice.expectedOutput !== "string") continue;
  derived[lesson.id] = { version: 1, kind: "output", output: { expected: lesson.practice.expectedOutput } };
}

export const contracts: Record<string, PracticeContract> = {
  ...derived,
  ...audited,
};
