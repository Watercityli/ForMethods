import { HTML_ENTRIES, HTML_CATEGORIES, searchHtml } from "./html";
import { CSS_ENTRIES, CSS_CATEGORIES, searchCss } from "./css";
import {
  htmlPath,
  cssPath,
  htmlComparisons,
  cssComparisons,
  htmlChallenges,
  cssChallenges,
} from "./learning";
import type { WebTechnology } from "@/lib/technologies";
export const webCatalogs = {
  html: {
    entries: HTML_ENTRIES,
    categories: HTML_CATEGORIES,
    path: htmlPath,
    comparisons: htmlComparisons,
    challenges: htmlChallenges,
    search: searchHtml,
  },
  css: {
    entries: CSS_ENTRIES,
    categories: CSS_CATEGORIES,
    path: cssPath,
    comparisons: cssComparisons,
    challenges: cssChallenges,
    search: searchCss,
  },
};
export const getWebEntry = (
  technology: WebTechnology,
  category: string,
  slug: string,
) =>
  webCatalogs[technology].entries.find(
    (e) => e.category === category && e.slug === slug,
  );
