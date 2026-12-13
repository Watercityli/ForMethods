import { notFound } from "next/navigation";
import { buildNotFoundMetadata } from "@/lib/seo";

export const metadata = buildNotFoundMetadata("Page not found");

export default function UnknownJavascriptPage() {
  notFound();
}
