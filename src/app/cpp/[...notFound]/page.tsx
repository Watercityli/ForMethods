import { notFound } from "next/navigation";
import { buildNotFoundMetadata } from "@/lib/seo";

export const metadata = buildNotFoundMetadata("Page not found");

// Render unmatched C++ URLs with their actual route context. The global static
// 404 is rendered in Python context, which mismatches the C++ client header.
export default function UnknownCppPage() {
  notFound();
}
