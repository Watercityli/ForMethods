import { CurriculumLearning } from "@/components/curriculum-learning";
import { loadLearnCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Learn C++20 & the Standard Library",
  description:
    "Step-by-step guided C++20 curriculum covering syntax, types, control flow, STL containers, algorithms, and memory safety with runnable examples.",
  path: "/cpp/learn",
});

export default async function Page() {
  return <CurriculumLearning curriculum={await loadLearnCurriculum("cpp")} />;
}
