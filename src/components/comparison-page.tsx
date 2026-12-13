"use client";
import Link from "next/link";
import { RuntimePlayground } from "./runtime-playground";
import { comparisons } from "@/data/comparisons";
import { usePreferences } from "./preferences";
import { CodeBlock } from "./code-block";
import { getMethodById, getMethodHref } from "@/data/methods";
import { comparisonTranslations, translated } from "@/lib/locales/content";

export function ComparisonPage() {
  const { t, locale } = usePreferences();
  return (
    <>
      <header className="page-heading">
        <p className="eyebrow">{t.compare}</p>
        <h1>{t.compareTitle}</h1>
        <p>{t.compareIntro}</p>
      </header>
      <nav className="comparison-index" aria-label={t.compare}>
        {comparisons.map((c) => (
          <a key={c.id} href={`#${c.id}`}>
            {c.sides.map((s) => s.title).join(" / ")}
          </a>
        ))}
      </nav>
      {comparisons.map((c) => (
        <section className="comparison-section" id={c.id} key={c.id}>
          <h2>{c.sides.map((s) => s.title).join(" / ")}</h2>
          <div className="comparison-grid">
            {c.sides.map((side, index) => (
              <article key={side.title}>
                <p className="eyebrow">{t.choose}</p>
                <h3>{side.title}</h3>
                <p>
                  {locale === "en" || locale === "tr"
                    ? side[locale]
                    : translated(comparisonTranslations[c.id][index], locale)}
                </p>
                <CodeBlock code={side.code} label={side.title} />
                {side.id && (
                  <Link
                    className="text-link"
                    href={getMethodHref(getMethodById(side.id)!)}
                  >
                    {t.explore} {side.title} ↗
                  </Link>
                )}
              </article>
            ))}
          </div>
          <details className="compare-run">
            <summary>{t.tryIt} ↓</summary>
            <RuntimePlayground
              language="python"
              defaultCode={c.sides
                .map(
                  (s, i) => `print("--- ${i + 1}: ${s.title} ---")\n${s.code}`,
                )
                .join("\n\n")}
            />
          </details>
        </section>
      ))}
    </>
  );
}
