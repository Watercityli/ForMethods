import { PYTHON_LESSONS } from "@/curriculum/lessons/python";
import type { PracticeContract } from "../types";
import { expansion } from "../expansion/python";

const audited: Record<string, PracticeContract> = {
  ...expansion,
  "python:io:input": { version: 1, kind: "stdin", cases: [
    { input: "9\n12\n", output: { expected: "21" } },
    { input: "0\n0\n", output: { expected: "0" } },
    { input: "-8\n3\n", output: { expected: "-5" } },
    { input: " 7 \n-7\n", output: { expected: "0" } },
  ] },
  "python:introduction:programming": { version: 1, kind: "output", output: { expected: "Welcome, learner!" } },
  "python:introduction:execution": { version: 1, kind: "output", output: { expected: "Open\nRead\nClose" } },
  "python:introduction:first-program": { version: 1, kind: "python-print-arguments", output: { expected: "Books: 4" } },
  "python:functions:defining": { version: 1, kind: "function", name: "add", cases: [{ args: [2, 3], expected: 5 }, { args: [0, 0], expected: 0 }, { args: [-7, 2], expected: -5 }], output: { expected: "15" } },
};

const derived: Record<string, PracticeContract> = {};
for (const lesson of PYTHON_LESSONS) {
  if (audited[lesson.id] || !lesson.practice || lesson.practice.reviewReason || typeof lesson.practice.expectedOutput !== "string") continue;
  derived[lesson.id] = { version: 1, kind: "output", output: { expected: lesson.practice.expectedOutput } };
}

export const contracts: Record<string, PracticeContract> = {
  ...derived,
  ...audited,
};
