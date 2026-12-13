import type { MetadataRoute } from "next";
import { publicPath } from "@/lib/base-path";
import { DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Programming & Web Reference`,
    short_name: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    start_url: publicPath("/"),
    scope: publicPath("/"),
    display: "standalone",
    background_color: "#f8f8f4",
    theme_color: "#355b42",
    icons: [
      {
        src: publicPath("/favicon.ico"),
        sizes: "16x16 32x32 48x48",
        type: "image/x-icon",
      },
      {
        src: publicPath("/icon.svg"),
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: publicPath("/apple-icon"),
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}

