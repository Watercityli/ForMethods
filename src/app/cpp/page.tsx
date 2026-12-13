import { LanguageHome } from "@/components/language-home";
import { loadHomeCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "C++20 Standard Library Reference",
  description:
    "Modern C++20 reference covering STL containers, algorithms, vectors, strings, and memory management with Clang-Wasm in-browser execution.",
  path: "/cpp",
});

export default async function Page() {
  return <LanguageHome curriculum={await loadHomeCurriculum("cpp")} />;
}
