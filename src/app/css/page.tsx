import { LanguageHome } from "@/components/language-home";
import { loadHomeCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "CSS — Properties, Selectors & Layout",
  description:
    "Modern CSS reference covering flexbox, grid, selectors, transitions, and layout properties with sandboxed live preview.",
  path: "/css",
});

export default async function Page() {
  return <LanguageHome curriculum={await loadHomeCurriculum("css")} />;
}
