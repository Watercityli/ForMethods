import { loadCurriculum, getLearningContext } from "@/curriculum/registry";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { METHODS, getMethodByRoute, getRelatedMethods } from "@/data/methods";
import { MethodDetail } from "@/components/method-detail";
import {
  buildNotFoundMetadata,
  buildPageMetadata,
  buildTechArticleJsonLd,
  serializeJsonLd,
} from "@/lib/seo";

interface PageProps {
  params: Promise<{ category: string; methodName: string }>;
}

export function generateStaticParams() {
  return METHODS.map((m) => ({ category: m.category, methodName: m.name }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const p = await params;
  const m = getMethodByRoute(p.category, p.methodName);
  if (!m) return buildNotFoundMetadata("Method not found");
  const title = `${m.category}.${m.name}() — Python Reference`;
  const desc =
    m.summary ||
    `Interactive reference and executable code examples for Python ${m.category}.${m.name}().`;
  return buildPageMetadata({
    title,
    ogTitle: title,
    description: desc,
    path: `/methods/${encodeURIComponent(m.category)}/${encodeURIComponent(m.name)}`,
    type: "article",
    twitterCard: "summary",
  });
}

export default async function Page({ params }: PageProps) {
  const p = await params;
  const m = getMethodByRoute(p.category, p.methodName);
  if (!m) notFound();
  const curriculum = await loadCurriculum("python");
  const context = getLearningContext(curriculum, m.id);
  if (!context) notFound();

  const jsonLd = buildTechArticleJsonLd({
    headline: `${m.category}.${m.name}() Python Method Reference`,
    description: m.summary,
    path: `/methods/${encodeURIComponent(m.category)}/${encodeURIComponent(m.name)}`,
    language: "Python",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <MethodDetail
        method={m}
        related={getRelatedMethods(m)}
        context={context}
      />
    </>
  );
}
