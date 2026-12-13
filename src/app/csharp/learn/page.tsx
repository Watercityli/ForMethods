import { CurriculumLearning } from "@/components/curriculum-learning";
import { loadLearnCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Learn C# · .NET 10",
  description:
    "Guided zero-to-hero C# and .NET 10 learning path covering fundamentals, collections, LINQ, OOP, and async programming.",
  path: "/csharp/learn",
});

export default async function Page() {
  return (
    <CurriculumLearning curriculum={await loadLearnCurriculum("csharp")} />
  );
}
