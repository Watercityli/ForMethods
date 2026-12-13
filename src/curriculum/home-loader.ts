import type { Technology } from "@/lib/technologies";
import type { CurriculumHome } from "./types";

// Client fallback for the existing preference-driven root Home. These are
// generated views of registry data, never independent curriculum registrations.
const views = {
  python: () => import("./indexes/home/python.json", { with: { type: "json" } }),
  cpp: () => import("./indexes/home/cpp.json", { with: { type: "json" } }),
  javascript: () => import("./indexes/home/javascript.json", { with: { type: "json" } }),
  csharp: () => import("./indexes/home/csharp.json", { with: { type: "json" } }),
  html: () => import("./indexes/home/html.json", { with: { type: "json" } }),
  css: () => import("./indexes/home/css.json", { with: { type: "json" } }),
};
const loaded = new Map<Technology, Promise<CurriculumHome>>();
export function loadHomeView(technology: Technology): Promise<CurriculumHome> {
  let view = loaded.get(technology);
  if (!view) {
    view = views[technology]().then(module => module.default as CurriculumHome).catch(error => {
      loaded.delete(technology);
      throw error;
    });
    loaded.set(technology, view);
  }
  return view;
}
