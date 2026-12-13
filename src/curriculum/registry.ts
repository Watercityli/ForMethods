import type { Technology } from "@/lib/technologies";
import type { CurriculumData } from "./types";
import { projectHome, projectLearn, projectExplore } from "./projections";

// Route/server callers load one technology. Client consumers receive its small
// summary props and import selectors, never this loader or all detailed catalogs.
const loaders = {
  python: () => import("./indexes/python.json", { with: { type: "json" } }),
  cpp: () => import("./indexes/cpp.json", { with: { type: "json" } }),
  javascript: () => import("./indexes/javascript.json", { with: { type: "json" } }),
  csharp: () => import("./indexes/csharp.json", { with: { type: "json" } }),
  html: () => import("./indexes/html.json", { with: { type: "json" } }),
  css: () => import("./indexes/css.json", { with: { type: "json" } }),
};
const loaded = new Map<Technology, Promise<CurriculumData>>();
export function loadCurriculum(technology: Technology): Promise<CurriculumData> {
  let curriculum = loaded.get(technology);
  if (!curriculum) {
    curriculum = loaders[technology]().then((module) => module.default as CurriculumData);
    loaded.set(technology, curriculum);
  }
  return curriculum;
}
export async function loadHomeCurriculum(technology: Technology) { return projectHome(await loadCurriculum(technology)); }
export async function loadLearnCurriculum(technology: Technology) { return projectLearn(await loadCurriculum(technology)); }
export async function loadExploreCurriculum(technology: Technology) { return projectExplore(await loadCurriculum(technology)); }
export { getTopic, getLearningContext, getCurriculumTopics, getCurriculumCategories, searchCurriculum, topicText } from "./selectors";
export type { CurriculumData, CurriculumTopic, CurriculumCategory, CurriculumChapter } from "./types";
