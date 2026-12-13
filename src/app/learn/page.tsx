import { CurriculumLearning } from "@/components/curriculum-learning";
import { loadLearnCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Learn Python from the Beginning",
  description:
    "Step-by-step guided lessons to learn Python programming from scratch with hands-on practice and live browser execution.",
  path: "/learn",
});

export default async function Page() {
  return <CurriculumLearning curriculum={await loadLearnCurriculum("python")} />;
}
