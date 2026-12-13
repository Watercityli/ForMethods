import type { Metadata } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import { Header, Footer } from "@/components/header";
import { Providers } from "@/components/providers";
import { publicPath } from "@/lib/base-path";
import {
  AUTHOR_NAME,
  AUTHOR_URL,
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  SITE_NAME,
  SITE_ORIGIN,
  SITE_URL,
  serializeJsonLd,
} from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  applicationName: SITE_NAME,
  authors: [{ name: AUTHOR_NAME, url: AUTHOR_URL }],
  creator: AUTHOR_NAME,
  title: {
    default: DEFAULT_TITLE,
    template: `%s — ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  icons: {
    icon: [
      {
        url: publicPath("/favicon.ico?v=7.2.1"),
        type: "image/x-icon",
        sizes: "16x16 32x32 48x48",
      },
      {
        url: publicPath("/icon.svg?v=7.2.1"),
        type: "image/svg+xml",
        sizes: "any",
      },
    ],
    apple: [
      {
        url: publicPath("/apple-icon"),
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description:
        "Interactive programming reference and sandbox covering Python, C++, JavaScript, C#, HTML, and CSS.",
      inLanguage: ["en", "tr", "de", "fr", "es"],
      creator: {
        "@type": "Person",
        "@id": `${SITE_ORIGIN}/#person`,
        name: AUTHOR_NAME,
        url: AUTHOR_URL,
      },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geistSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      </head>
      <body>
        <Providers>
          <Header />
          <main id="main" className="site-main">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
