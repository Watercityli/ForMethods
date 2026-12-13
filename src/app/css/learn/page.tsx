import { CurriculumLearning } from "@/components/curriculum-learning";
import { loadLearnCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Learn CSS",
  description:
    "Step-by-step guided CSS curriculum covering selectors, the box model, flexbox, CSS grid, typography, and responsive design.",
  path: "/css/learn",
});

export default async function Page() {
  return <CurriculumLearning curriculum={await loadLearnCurriculum("css")} />;
}
