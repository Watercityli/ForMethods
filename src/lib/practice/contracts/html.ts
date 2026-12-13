import { HTML_LESSONS } from "@/curriculum/lessons/html";
import type { PracticeContract } from "../types";
import { expansion } from "../expansion/html";

const audited: Record<string, PracticeContract> = {
  ...expansion,
  "html:forms:labels-names-values": { version: 1, kind: "html-label", id: "city", name: "homeCity", text: "City" },
};

const derived: Record<string, PracticeContract> = {};
for (const lesson of HTML_LESSONS) {
  if (audited[lesson.id] || !lesson.practice || lesson.practice.reviewReason || !lesson.practice.previewChecks?.length) continue;
  derived[lesson.id] = { version: 1, kind: "preview-checks", html: lesson.practice.html, checks: lesson.practice.previewChecks };
}

export const contracts: Record<string, PracticeContract> = {
  ...derived,
  ...audited,
};
