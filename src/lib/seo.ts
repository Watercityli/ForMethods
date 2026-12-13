import type { Metadata } from "next";

export const SITE_ORIGIN = "https://egun.dev";
export const SITE_URL = "https://egun.dev/formethods";
export const SITE_NAME = "ForMethods";
export const AUTHOR_NAME = "Eren Gün";
export const AUTHOR_URL = "https://egun.dev/";

export const DEFAULT_TITLE = "ForMethods — Programming & Web Technologies Reference";
export const DEFAULT_DESCRIPTION =
  "Learn Python, C++, JavaScript, C#, HTML and CSS with practical examples, guided paths and comparisons. Browser-local runtimes and a sandboxed HTML/CSS live preview. English and Turkish learning content.";

/** Build an absolute canonical URL under the /formethods deployment root. */
export function canonicalUrl(path = "/"): string {
  if (!path || path === "/") return SITE_URL;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized.replace(/\/+$/, "")}`;
}

export interface PageMetadataOptions {
  title?: string;
  description: string;
  path: string;
  type?: "website" | "article";
  ogTitle?: string;
  twitterCard?: "summary" | "summary_large_image";
}

export function buildPageMetadata({
  title,
  description,
  path,
  type = "website",
  ogTitle,
  twitterCard = "summary_large_image",
}: PageMetadataOptions): Metadata {
  const url = canonicalUrl(path);
  const ogImageUrl = canonicalUrl("/opengraph-image");
  const resolvedOgTitle = ogTitle ?? (title ? `${title} — ${SITE_NAME}` : DEFAULT_TITLE);

  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type,
      url,
      siteName: SITE_NAME,
      title: resolvedOgTitle,
      description,
      locale: "en_US",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          type: "image/png",
          alt: resolvedOgTitle,
        },
      ],
    },
    twitter: {
      card: twitterCard,
      title: resolvedOgTitle,
      description,
      images: [ogImageUrl],
    },
  };
}

/** Emit noindex metadata for missing dynamic routes without inheriting a homepage canonical. */
export function buildNotFoundMetadata(title: string): Metadata {
  return {
    title,
    description: "The requested page could not be found on ForMethods.",
    robots: {
      index: false,
      follow: false,
    },
  };
}

const JSON_LD_ESCAPES: Record<string, string> = {
  "<": "\\u003c",
  ">": "\\u003e",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
};

/**
 * Safely serialize JSON-LD for inline <script> tags. HTML-significant
 * characters and JS line terminators are emitted as JSON escapes, so no value
 * can close the script element (`</script>`), open a comment (`<!--`) or
 * break a consumer that evaluates the payload as JavaScript.
 */
export function serializeJsonLd(data: unknown): string {
  return (JSON.stringify(data) ?? "null").replace(
    /[<>&\u2028\u2029]/g,
    (character) => JSON_LD_ESCAPES[character],
  );
}

export function buildTechArticleJsonLd({
  headline,
  description,
  path,
  language,
}: {
  headline: string;
  description: string;
  path: string;
  language: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline,
    description,
    url: canonicalUrl(path),
    inLanguage: ["en", "tr"],
    author: {
      "@type": "Person",
      name: AUTHOR_NAME,
      url: AUTHOR_URL,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    about: {
      "@type": "ComputerLanguage",
      name: language,
    },
  };
}

export function buildLessonJsonLd({
  headline,
  description,
  path,
  language,
  difficulty,
}: {
  headline: string;
  description: string;
  path: string;
  language: string;
  difficulty?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": ["TechArticle", "LearningResource"],
    headline,
    description,
    url: canonicalUrl(path),
    inLanguage: ["en", "tr"],
    ...(difficulty ? { educationalLevel: difficulty } : {}),
    learningResourceType: "Lesson",
    author: {
      "@type": "Person",
      name: AUTHOR_NAME,
      url: AUTHOR_URL,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    about: {
      "@type": "ComputerLanguage",
      name: language,
    },
  };
}

