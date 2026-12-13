import { LanguageHome } from "@/components/language-home";
import { loadHomeCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "HTML — Web Elements & Document Structure",
  description:
    "Modern HTML reference covering semantic elements, document structure, forms, and accessibility with interactive live preview.",
  path: "/html",
});

export default async function Page() {
  return <LanguageHome curriculum={await loadHomeCurriculum("html")} />;
}
