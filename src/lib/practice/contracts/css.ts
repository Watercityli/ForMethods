import { CSS_LESSONS } from "@/curriculum/lessons/css";
import type { PracticeContract } from "../types";
import { expansion } from "../expansion/css";

const audited: Record<string, PracticeContract> = {
  ...expansion,
  "css:foundations:first-rule": { version: 1, kind: "css-heading-color", color: "navy", html: "<h1>Hello, World!</h1>" },
};

const derived: Record<string, PracticeContract> = {};
for (const lesson of CSS_LESSONS) {
  if (audited[lesson.id] || !lesson.practice || lesson.practice.reviewReason || !lesson.practice.previewChecks?.length) continue;
  derived[lesson.id] = { version: 1, kind: "preview-checks", html: lesson.practice.html, checks: lesson.practice.previewChecks };
}

export const contracts: Record<string, PracticeContract> = {
  ...derived,
  ...audited,
};
