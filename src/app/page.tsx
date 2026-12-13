import { LanguageHome } from "@/components/language-home";
import { loadHomeCurriculum } from "@/curriculum/registry";
import { buildPageMetadata, DEFAULT_DESCRIPTION } from "@/lib/seo";

export const metadata = buildPageMetadata({
  description: DEFAULT_DESCRIPTION,
  path: "/",
});

export default async function Page() {
  return <LanguageHome curriculum={await loadHomeCurriculum("python")} />;
}
