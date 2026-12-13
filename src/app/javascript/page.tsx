import { LanguageHome } from "@/components/language-home";
import { loadHomeCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "JavaScript — Modern ES2024 Reference",
  description:
    "Modern JavaScript reference covering arrays, objects, functions, and async patterns with runnable in-browser Web Worker execution.",
  path: "/javascript",
});

export default async function Page() {
  return (
    <LanguageHome curriculum={await loadHomeCurriculum("javascript")} />
  );
}
