import { loadCurriculum, getLearningContext } from "@/curriculum/registry";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { webCatalogs, getWebEntry } from "@/data/web/catalog";
import { WebReference } from "@/components/web-experience";
import {
  buildNotFoundMetadata,
  buildPageMetadata,
  buildTechArticleJsonLd,
  serializeJsonLd,
} from "@/lib/seo";

type Props = { params: Promise<{ category: string; slug: string }> };

export function generateStaticParams() {
  return webCatalogs.html.entries.map(({ category, slug }) => ({
    category,
    slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, slug } = await params;
  const entry = getWebEntry("html", category, slug);
  if (!entry) return buildNotFoundMetadata("Entry not found");
  const tagDisplay = entry.title.startsWith("<")
    ? entry.title
    : `<${entry.title}>`;
  const title = `${tagDisplay} — HTML Reference`;
  const desc =
    entry.summary.en ||
    `HTML element documentation and live interactive preview for ${tagDisplay}.`;
  return buildPageMetadata({
    title,
    ogTitle: title,
    description: desc,
    path: `/html/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`,
    type: "article",
    twitterCard: "summary",
  });
}

export default async function Page({ params }: Props) {
  const { category, slug } = await params;
  const entry = getWebEntry("html", category, slug);
  if (!entry) notFound();
  const curriculum = await loadCurriculum("html");
  const context = getLearningContext(curriculum, entry.id);
  if (!context) notFound();

  const tagDisplay = entry.title.startsWith("<")
    ? entry.title
    : `<${entry.title}>`;
  const jsonLd = buildTechArticleJsonLd({
    headline: `${tagDisplay} HTML Element Reference`,
    description: entry.summary.en,
    path: `/html/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`,
    language: "HTML",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <WebReference entry={entry} context={context} />
    </>
  );
}
