"use client";
import { CurriculumPathContext, CurriculumLessonNavigation, type CurriculumNavigationContext } from "./curriculum-navigation";
import Link from "next/link";
import { useEffect } from "react";
import { Bookmark, Check } from "lucide-react";
import type { MethodEntry } from "@/data/methods";
import { comparisons } from "@/data/comparisons";
import { usePreferences } from "./preferences";
import { MethodPlayground } from "./method-playground";
import { MethodCard } from "./method-card";
import { CopyButton } from "./copy-button";
import { methodContent } from "@/lib/localized-content";
import type { Locale } from "@/lib/i18n";
import { searchCopy } from "@/lib/search-i18n";
import {
  internalTranslations,
  complexityTranslations,
  translated,
} from "@/lib/locales/content";
export function MethodDetail({
  method,
  related,
  context,
}: {
  method: MethodEntry;
  related: MethodEntry[];
  context: CurriculumNavigationContext;
}) {
  const prefs = usePreferences();
  const { t, locale, learned, saved, toggle } = prefs;
  useEffect(() => {
    prefs.visit(method.id);
  }, [method.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const content = methodContent(method, locale);
  const pairs = comparisons.filter((c) =>
    c.sides.some((s) => s.id === method.id),
  );
  const returns = method.signature.split("->")[1]?.trim();
  return (
    <article>
      <nav className="breadcrumbs" aria-label={searchCopy(locale).breadcrumbLabel}>
        <ol>
          <li><Link href="/">Python</Link></li>
          <li><Link href="/explore">{t.explore}</Link></li>
          <li><Link href={`/explore?type=${method.category}`}>{method.category}</Link></li>
          <li><Link href={`/methods/${method.category}/${method.name}`} aria-current="page">{method.name}</Link></li>
        </ol>
      </nav>
      <CurriculumPathContext context={context} />
      <header className="method-heading">
        <div>
          <p className="eyebrow">{t.python}</p>
          <h1>
            <span>{method.category}.</span>
            {method.name}
            <span>()</span>
          </h1>
          <p className="lead">{content.summary}</p>
        </div>
        <button
          type="button"
          className="button secondary save-button"
          aria-pressed={saved.includes(method.id)}
          onClick={() => toggle("saved", method.id)}
        >
          <Bookmark size={16} aria-hidden="true" />
          {saved.includes(method.id) ? t.unsave : t.save}
        </button>
      </header>
      <div className="signature-row">
        <code>{method.signature}</code>
        <CopyButton value={method.signature} />
      </div>
      <dl className="facts">
        <div>
          <dt>{t.mutation}</dt>
          <dd>
            <span
              className={`behavior-dot ${method.mutates ? "mutable" : ""}`}
            />
            {method.mutates ? t.mutates : t.noMutation}
          </dd>
        </div>
        <div>
          <dt>{t.returns}</dt>
          <dd>{returns === "None" ? t.none : (returns ?? t.outputValue)}</dd>
        </div>
      </dl>
      <MethodPlayground key={method.id} method={method} playgroundHref={context.topic.playgroundHref} />
      <section className="gotchas">
        <h2>{t.mistakes}</h2>
        <ul>
          {content.gotchas.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>
      {pairs.length > 0 && (
        <section className="section">
          <div className="section-heading">
            <h2>{t.compareLink}</h2>
          </div>
          <div className="actions">
            {pairs.map((pair) => (
              <Link
                className="button secondary"
                key={pair.id}
                href={`/compare#${pair.id}`}
              >
                {pair.sides.map((s) => s.title).join(" / ")} ↗
              </Link>
            ))}
          </div>
        </section>
      )}
      <details className="technical">
        <summary>
          {t.details}
          <span>+</span>
        </summary>
        <div>
          <h2>{t.complexity}</h2>
          <p>{t.complexityNote}</p>
          <dl className="facts">
            {[
              [t.average, method.complexity.timeAverage],
              [t.worst, method.complexity.timeWorst],
              [t.space, method.complexity.space],
            ].map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{localComplexity(value, locale)}</dd>
              </div>
            ))}
          </dl>
          {method.cpythonInternals && (
            <>
              <h3>{t.internals}</h3>
              <p>
                {locale === "en"
                  ? method.cpythonInternals
                  : locale === "tr"
                    ? internalTr(method)
                    : translated(internalTranslations[method.category], locale)}
              </p>
              {locale !== "en" && (
                <details>
                  <summary>{t.advancedEnglish}</summary>
                  <p lang="en">{method.cpythonInternals}</p>
                </details>
              )}
            </>
          )}
          {method.pythonVersion && (
            <p>
              {t.version}: Python {method.pythonVersion}
            </p>
          )}
          <a
            className="text-link"
            href={`https://docs.python.org/3.12/library/stdtypes.html#${method.category}.${method.name}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.official} ↗
          </a>
        </div>
      </details>
      <div className="completion-panel">
        <button
          type="button"
          className="button primary"
          aria-pressed={learned.includes(method.id)}
          onClick={() => toggle("learned", method.id)}
        >
          <Check size={17} aria-hidden="true" />
          {learned.includes(method.id) ? t.learned : t.markLearned}
        </button>
        {!context && (
          <Link className="text-link" href="/learn">
            {t.learnAll} →
          </Link>
        )}
      </div>
      <CurriculumLessonNavigation context={context} />
      {prefs.storageError && <p role="status">{t.storageError}</p>}
      {related.length > 0 && (
        <section className="section">
          <div className="section-heading">
            <h2>{t.related}</h2>
          </div>
          <div className="method-grid">
            {related.map((m) => (
              <MethodCard key={m.id} method={m} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
function localComplexity(value: string, locale: Locale) {
  if (locale === "en") return value;
  if (locale !== "tr") {
    for (const [source, translations] of Object.entries(
      complexityTranslations,
    )) {
      value = value.replace(source, translated(translations, locale));
    }
    return value;
  }
  return (
    (
      {
        "Depends on input / output": "Girdi / çıktı boyutuna bağlı",
        "Depends on operands": "İşlenenlere bağlı",
        "Hash-collision dependent": "Hash çakışmalarına bağlı",
        "O(result size)": "O(sonuç boyutu)",
      } as Record<string, string>
    )[value] ??
    value
      .replace("on resize", "yeniden boyutlandırmada")
      .replace("amortized", "amortize")
      .replace("at the end", "sondan silmede")
      .replace("at the front", "baştan silmede")
  );
}
function internalTr(method: MethodEntry) {
  return {
    list: "CPython listeleri nesne referanslarını tutan dinamik dizilerle temsil eder. Ortaya ekleme ve silme, referansların kaydırılmasını gerektirebilir. Elemanların kendileri bu işlem sırasında kopyalanmaz.",
    dict: "CPython sözlükleri anahtarların hash değerleriyle arama yapar ve ekleme sırasını korur. Hash çakışmaları performansı etkileyebilir; görünüm nesneleri sözlüğe bağlı kalır.",
    str: "Python metinleri değiştirilemez Unicode dizileridir. CPython işlem sırasında karakterleri tarayabilir ve sonuç için bellek ayırabilir. Aynı değerin döndürülmesi yeni bir nesne oluşturulduğunu garanti etmez.",
    set: "CPython kümeleri hash tabloları kullanır. Elemanların hashlenebilir olması gerekir; çakışmalar arama maliyetini artırabilir. Kümenin gezinme sırası dil tarafından garanti edilmez.",
    tuple:
      "CPython tuple nesneleri sabit uzunlukta nesne referansları tutar. Arama ve sayma işlemleri eşitlik karşılaştırmaları yapar; içteki nesnelerin kendileri değiştirilebilir olabilir.",
  }[method.category];
}
