import { CurriculumLearning } from "@/components/curriculum-learning";
import { loadLearnCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Learn HTML",
  description:
    "Step-by-step guided HTML curriculum covering document structure, semantic elements, links, media, tables, forms, and accessibility.",
  path: "/html/learn",
});

export default async function Page() {
  return <CurriculumLearning curriculum={await loadLearnCurriculum("html")} />;
}
