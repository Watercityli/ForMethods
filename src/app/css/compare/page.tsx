import { WebCompare } from "@/components/web-experience";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Compare CSS Properties & Layouts",
  description:
    "Compare similar CSS layout models, positioning rules, and sizing units side-by-side with live interactive previews.",
  path: "/css/compare",
});

export default function Page() {
  return <WebCompare technology="css" />;
}
