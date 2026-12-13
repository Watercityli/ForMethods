"use client";
import { CurriculumPathContext, CurriculumLessonNavigation, type CurriculumNavigationContext } from "./curriculum-navigation";
import { TechnologyComparisonCode, TechnologyComparisonIndex, TechnologyComparisonSection, TechnologyComparisonSide } from "./technology-compare";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bookmark, Check } from "lucide-react";
import { JS_ENTRIES, type JavascriptEntry } from "@/data/javascript/catalog";
import { javascriptComparisons, javascriptChallenges } from "@/data/javascript/learning";
import { referenceHref, type Bilingual } from "@/lib/reference";
import { searchCopy } from "@/lib/search-i18n";
import { usePreferences } from "./preferences";
import { RuntimePlayground } from "./runtime-playground";
import { CopyButton } from "./copy-button";
import { JavascriptDetailLearning } from "./javascript-detail-learning";
import { JavascriptEntryCard } from "./javascript-entry-card";
import type { InjectedPlaygroundExample } from "@/lib/curriculum-page";

function useText() {
  const preferences = usePreferences();
  const lang = preferences.locale === "tr" ? "tr" : "en";
  return { ...preferences, text: (v: Bilingual) => v[lang], say: (en: string, tr: string) => lang === "tr" ? tr : en };
}
function ContentNotice() {
  const { locale } = usePreferences();
  const notices = {
    de: "JavaScript-Lerninhalte sind auf Englisch und Türkisch verfügbar. Deine Oberflächensprache bleibt erhalten.",
    fr: "Le contenu JavaScript est disponible en anglais et en turc. Votre langue d’interface est conservée.",
    es: "El contenido JavaScript está disponible en inglés y turco. Se conserva el idioma de la interfaz.",
  };
  return locale in notices ? <p className="cpp-notice">{notices[locale as keyof typeof notices]}</p> : null;
}
function Heading({ title, intro }: { title: string; intro: string }) {
  const { say } = useText();
  return <header className="page-heading"><p className="eyebrow"><span className="live-dot" aria-hidden="true" /> JavaScript / ES2024 · {say("STANDARD BUILT-INS", "YERLEŞİK API’LER")}</p><h1>{title}</h1><p>{intro}</p><ContentNotice /></header>;
}

const byId = (id: string) => JS_ENTRIES.find(entry => entry.id === `javascript:${id}`)!;

export function JavascriptCompare() {
  const { text, say, t, saved, learned, toggle } = useText();
  return (
    <div className="technology-compare">
      <Heading
        title={say("Similar names. Different outcomes.", "Benzer adlar. Farklı sonuçlar.")}
        intro={say("Seven common choices. Compare the return values, mutation and failure behavior before opening an example.", "Yedi yaygın tercih. Örneği açmadan önce dönüş değerlerini, değişimi ve hata davranışını karşılaştırın.")}
      />
      <TechnologyComparisonIndex
        label={say("Comparisons", "Karşılaştırmalar")}
        items={javascriptComparisons.map((item, i) => ({ id: "comparison-" + i, title: item.title }))}
      />
      {javascriptComparisons.map((item, i) => (
        <TechnologyComparisonSection
          id={"comparison-" + i}
          title={item.title}
          summary={text(item.rule)}
          key={item.title}
        >
          {[item.left, item.right].map((id) => {
            const entry = byId(id);
            const title = entry.title + "()";
            return (
              <TechnologyComparisonSide
                title={title}
                description={text(entry.summary)}
                key={id}
                actions={
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={say("Save", "Kaydet") + " " + entry.title}
                    aria-pressed={saved.includes(entry.id)}
                    onClick={() => toggle("saved", entry.id)}
                  >
                    <Bookmark size={16} fill={saved.includes(entry.id) ? "currentColor" : "none"} />
                  </button>
                }
              >
                <div className="technology-comparison-meta">
                  <span>{entry.category}</span>
                  <code>{entry.since}</code>
                  {learned.includes(entry.id) && <span className="technology-comparison-learned"><Check size={14} />{say("Learned", "Öğrenildi")}</span>}
                </div>
                <TechnologyComparisonCode code={entry.code} label={title} language="javascript" />
                <div className="technology-comparison-facts">
                  <p><strong>{say("Returns", "Dönüş")}: </strong>{text(entry.returns)}</p>
                  <p><strong>{say("Mutation", "Değişim")}: </strong>{text(entry.mutation)}</p>
                </div>
                <Link className="text-link" href={referenceHref(entry)}>
                  {t.explore} {title} ↗
                </Link>
              </TechnologyComparisonSide>
            );
          })}
        </TechnologyComparisonSection>
      ))}
    </div>
  );
}
function Challenge({ entry }: { entry: JavascriptEntry }) {
  const { say, text } = useText();
  const challenge = javascriptChallenges.find(item => `javascript:${item.entry}` === entry.id);
  if (!challenge) return null;
  return <section className="cpp-section"><p className="eyebrow">{say("YOUR TURN", "SIRA SİZDE")}</p><h2>{text(challenge.title)}</h2><p>{text(challenge.task)}</p><RuntimePlayground language="javascript" defaultCode={challenge.starter} expectedOutput={challenge.output} />
    <details className="cpp-details"><summary>{say("Show a hint", "İpucu göster")}</summary><p>{text(challenge.hint)}</p></details>
    <details className="cpp-details"><summary>{say("Reveal a solution", "Bir çözüm göster")}</summary><pre><code>{challenge.answer}</code></pre><CopyButton value={challenge.answer} /></details>
  </section>;
}
export function JavascriptReference({ entry, context }: { entry: JavascriptEntry; context: CurriculumNavigationContext }) {
  const { say, text, t, locale, learned, saved, toggle, visit } = useText();
  useEffect(() => {
    visit(entry.id);
  }, [entry.id, visit]);
  return (
    <article className="javascript-aligned-detail">
      <nav className="breadcrumbs" aria-label={searchCopy(locale).breadcrumbLabel}>
        <ol>
          <li><Link href="/javascript">JavaScript</Link></li>
          <li><Link href="/javascript/explore">{t.explore}</Link></li>
          <li>
            <Link href={`/javascript/explore?category=${entry.category}`}>
              {entry.category}
            </Link>
          </li>
          <li>
            <Link href={referenceHref(entry)} aria-current="page">
              {entry.name}
            </Link>
          </li>
        </ol>
      </nav>
      <CurriculumPathContext context={context} />
      <header className="method-heading">
        <div>
          <p className="eyebrow">JavaScript / ES2024</p>
          <h1>
            <span>
              {entry.title.slice(0, entry.title.length - entry.name.length)}
            </span>
            <span className="javascript-api-name">
              {entry.name}
              <span>()</span>
            </span>
          </h1>
          <p className="lead">{text(entry.summary)}</p>
          <ContentNotice />
        </div>
        <button
          type="button"
          className="button secondary save-button"
          aria-pressed={saved.includes(entry.id)}
          onClick={() => toggle("saved", entry.id)}
        >
          <Bookmark size={16} aria-hidden="true" />
          {saved.includes(entry.id)
            ? say("Saved", "Kaydedildi")
            : say("Save API", "API’yi kaydet")}
        </button>
      </header>
      <div className="signature-row">
        <code>{entry.signature}</code>
        <CopyButton value={entry.signature} />
      </div>
      <dl className="facts">
        <div>
          <dt>{say("Returns", "Dönüş")}</dt>
          <dd>{text(entry.returns)}</dd>
        </div>
        <div>
          <dt>{t.mutation}</dt>
          <dd>{text(entry.mutation)}</dd>
        </div>
        <div>
          <dt>{say("Available since", "İlk sürüm")}</dt>
          <dd>{entry.since}</dd>
        </div>
      </dl>
      <JavascriptDetailLearning key={entry.id} entry={entry} playgroundHref={context.topic.playgroundHref} />
      <section className="gotchas">
        <h2>{say("Keep in mind", "Aklınızda bulunsun")}</h2>
        <ul>
          <li>{text(entry.gotchas)}</li>
        </ul>
      </section>
      <details className="technical javascript-detail-technical">
        <summary>
          {say("Signature & reference", "İmza ve kaynak")}
          <span>+</span>
        </summary>
        <div>
          <p>
            {say(
              "A reading guide: ? marks an optional argument; callback parameters describe values supplied to your function.",
              "Okuma rehberi: ? isteğe bağlı argümanı belirtir; callback parametreleri fonksiyonunuza verilen değerleri açıklar.",
            )}
          </p>
          <pre>
            <code>{entry.signature}</code>
          </pre>
          <a
            className="text-link"
            href={entry.source}
            target="_blank"
            rel="noopener noreferrer"
          >
            MDN · {entry.title} ↗
          </a>
        </div>
      </details>
      <Challenge entry={entry} />
      <div className="completion-panel">
        <button
          type="button"
          className="button primary"
          aria-pressed={learned.includes(entry.id)}
          onClick={() => toggle("learned", entry.id)}
        >
          <Check size={17} aria-hidden="true" />
          {learned.includes(entry.id)
            ? say("Learned", "Öğrenildi")
            : say("Mark as learned", "Öğrenildi olarak işaretle")}
        </button>
      </div>
      <CurriculumLessonNavigation context={context} />
      <section className="section">
        <div className="section-heading">
          <h2>{say("Keep exploring", "Keşfetmeye devam edin")}</h2>
        </div>
        <div className="method-grid">
          {entry.related.map((id) => (
            <JavascriptEntryCard
              key={id}
              entry={JS_ENTRIES.find((item) => item.id === id)!}
            />
          ))}
        </div>
      </section>
    </article>
  );
}

export function JavascriptPlayground({ initialExample }: { initialExample?: InjectedPlaygroundExample }) {
  const { say, locale } = useText();
  const starters = ["array:map", "object:entries", "set:add", "promise:allSettled"].map(byId);
  const [selectedId, setSelectedId] = useState(initialExample?.topic.id ?? starters[0].id);
  const injected = initialExample && selectedId === initialExample.topic.id;
  const selected = starters.find(item => item.id === selectedId) ?? starters[0];
  return <div className="javascript-page javascript-aligned-playground"><Heading title={say("Think it. Run it.", "Düşünün. Çalıştırın.")} intro={say("A small space for real JavaScript. ES2024 is the catalog target; execution uses your browser’s native engine, not a pinned interpreter.", "Gerçek JavaScript için küçük bir alan. Katalog hedefi ES2024’tür; çalıştırma sabitlenmiş bir yorumlayıcıda değil, tarayıcınızın yerel motorunda yapılır.")} />
    <div className="filter-row" aria-label={say("Examples", "Örnekler")}>{initialExample && <button type="button" aria-pressed={Boolean(injected)} onClick={() => setSelectedId(initialExample.topic.id)}>{initialExample.topic.title[locale === "tr" ? "tr" : "en"]}</button>}{starters.map(entry => <button key={entry.id} type="button" aria-pressed={!injected && selectedId === entry.id} onClick={() => setSelectedId(entry.id)}>{entry.title}()</button>)}</div>
    <RuntimePlayground key={selectedId} language="javascript" defaultCode={injected ? initialExample.example.code : selected.code} defaultStdin={injected ? initialExample.example.stdin : undefined} expectedOutput={injected ? initialExample.example.expectedOutput?.value : undefined} />
    <aside className="cpp-notice"><strong>{say("A disposable learning environment", "Her çalıştırmada temiz ortam")}</strong><p>{say("Every Run starts a fresh Worker. Stop and the five-second timeout terminate it, including infinite loops. Output is a bounded text snapshot, not a live object inspector. Unawaited tasks may be discarded after the main program completes.", "Her çalıştırma yeni Worker ile başlar. Durdur ve beş saniyelik sınır, sonsuz döngüler dâhil Worker’ı sonlandırır. Çıktı sınırlı bir metin görüntüsüdür; canlı nesne inceleyicisi değildir. Ana program bittiğinde await ile beklenmeyen işler atılabilir.")}</p></aside>
  </div>;
}
