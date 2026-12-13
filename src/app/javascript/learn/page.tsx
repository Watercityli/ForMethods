import { CurriculumLearning } from "@/components/curriculum-learning";
import { loadLearnCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Learn JavaScript · ES2024",
  description:
    "Guided zero-to-hero JavaScript and ES2024 learning path covering variables, control flow, arrays, objects, functions, and async promises.",
  path: "/javascript/learn",
});

export default async function Page() {
  return (
    <CurriculumLearning curriculum={await loadLearnCurriculum("javascript")} />
  );
}
