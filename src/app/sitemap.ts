import type { MetadataRoute } from "next";
import { METHODS } from "@/data/methods";
import { CPP_ENTRIES } from "@/data/cpp/catalog";
import { JS_ENTRIES } from "@/data/javascript/catalog";
import { CS_ENTRIES } from "@/data/csharp/catalog";
import { webCatalogs } from "@/data/web/catalog";
import { loadCurriculum } from "@/curriculum/registry";
import type { Technology } from "@/lib/technologies";
import { canonicalUrl } from "@/lib/seo";

const LESSON_SOURCES: ReadonlyArray<{ technology: Technology; prefix: string }> = [
  { technology: "python", prefix: "/lessons" },
  { technology: "cpp", prefix: "/cpp/lessons" },
  { technology: "javascript", prefix: "/javascript/lessons" },
  { technology: "csharp", prefix: "/csharp/lessons" },
  { technology: "html", prefix: "/html/lessons" },
  { technology: "css", prefix: "/css/lessons" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: canonicalUrl("/"), lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: canonicalUrl("/learn"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: canonicalUrl("/explore"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: canonicalUrl("/compare"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/playground"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },

    // Language & Web Hubs
    { url: canonicalUrl("/javascript"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: canonicalUrl("/javascript/learn"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/javascript/explore"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/javascript/compare"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/javascript/playground"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },

    { url: canonicalUrl("/cpp"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: canonicalUrl("/cpp/learn"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/cpp/explore"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/cpp/compare"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/cpp/playground"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },

    { url: canonicalUrl("/csharp"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: canonicalUrl("/csharp/learn"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/csharp/explore"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/csharp/compare"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/csharp/playground"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },

    { url: canonicalUrl("/html"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: canonicalUrl("/html/learn"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/html/explore"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/html/compare"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/html/playground"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },

    { url: canonicalUrl("/css"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: canonicalUrl("/css/learn"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/css/explore"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/css/compare"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: canonicalUrl("/css/playground"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },
  ];

  // Reference entries across all 6 technologies (412 routes)
  const pythonRoutes: MetadataRoute.Sitemap = METHODS.map((m) => ({
    url: canonicalUrl(`/methods/${encodeURIComponent(m.category)}/${encodeURIComponent(m.name)}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const cppRoutes: MetadataRoute.Sitemap = CPP_ENTRIES.map((e) => ({
    url: canonicalUrl(`/cpp/${encodeURIComponent(e.category)}/${encodeURIComponent(e.slug)}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const jsRoutes: MetadataRoute.Sitemap = JS_ENTRIES.map((e) => ({
    url: canonicalUrl(`/javascript/${encodeURIComponent(e.category)}/${encodeURIComponent(e.slug)}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const csRoutes: MetadataRoute.Sitemap = CS_ENTRIES.map((e) => ({
    url: canonicalUrl(`/csharp/${encodeURIComponent(e.category)}/${encodeURIComponent(e.slug)}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const htmlRoutes: MetadataRoute.Sitemap = webCatalogs.html.entries.map((e) => ({
    url: canonicalUrl(`/html/${encodeURIComponent(e.category)}/${encodeURIComponent(e.slug)}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const cssRoutes: MetadataRoute.Sitemap = webCatalogs.css.entries.map((e) => ({
    url: canonicalUrl(`/css/${encodeURIComponent(e.category)}/${encodeURIComponent(e.slug)}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // Curriculum lessons across all 6 technologies (524 routes)
  const curricula = await Promise.all(
    LESSON_SOURCES.map(async ({ technology, prefix }) => ({
      prefix,
      curriculum: await loadCurriculum(technology),
    })),
  );

  const lessonRoutes: MetadataRoute.Sitemap = curricula.flatMap(
    ({ prefix, curriculum }) =>
      curriculum.topics
        .filter((topic) => topic.contentSource === "lesson")
        .map((topic) => ({
          url: canonicalUrl(`${prefix}/${encodeURIComponent(topic.slug)}`),
          lastModified: now,
          changeFrequency: "monthly" as const,
          priority: 0.7,
        })),
  );

  return [
    ...staticRoutes,
    ...pythonRoutes,
    ...cppRoutes,
    ...jsRoutes,
    ...csRoutes,
    ...htmlRoutes,
    ...cssRoutes,
    ...lessonRoutes,
  ];
}
