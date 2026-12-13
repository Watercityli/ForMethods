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
  return webCatalogs.css.entries.map(({ category, slug }) => ({
    category,
    slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, slug } = await params;
  const entry = getWebEntry("css", category, slug);
  if (!entry) return buildNotFoundMetadata("Entry not found");
  const title = `${entry.title} — CSS Reference`;
  const desc =
    entry.summary.en ||
    `CSS property reference, syntax, and live browser preview for ${entry.title}.`;
  return buildPageMetadata({
    title,
    ogTitle: title,
    description: desc,
    path: `/css/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`,
    type: "article",
    twitterCard: "summary",
  });
}

export default async function Page({ params }: Props) {
  const { category, slug } = await params;
  const entry = getWebEntry("css", category, slug);
  if (!entry) notFound();
  const curriculum = await loadCurriculum("css");
  const context = getLearningContext(curriculum, entry.id);
  if (!context) notFound();

  const jsonLd = buildTechArticleJsonLd({
    headline: `${entry.title} CSS Property Reference`,
    description: entry.summary.en,
    path: `/css/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`,
    language: "CSS",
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
