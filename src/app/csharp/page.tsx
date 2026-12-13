import { LanguageHome } from "@/components/language-home";
import { loadHomeCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "C# — Modern .NET 10 Reference",
  description:
    "Modern C# reference covering LINQ, collections, tasks, strings, and async programming with in-browser WebAssembly execution.",
  path: "/csharp",
});

export default async function Page() {
  return <LanguageHome curriculum={await loadHomeCurriculum("csharp")} />;
}
