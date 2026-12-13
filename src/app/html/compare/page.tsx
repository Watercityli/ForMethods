import { WebCompare } from "@/components/web-experience";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Compare HTML Elements",
  description:
    "Compare similar HTML elements, semantic landmarks, and form patterns side-by-side with live rendered previews.",
  path: "/html/compare",
});

export default function Page() {
  return <WebCompare technology="html" />;
}
