"use client";
import type { InjectedPlaygroundExample } from "@/lib/curriculum-page";
import { CurriculumPathContext, CurriculumLessonNavigation, type CurriculumNavigationContext } from "./curriculum-navigation";
import { TechnologyComparisonCode, TechnologyComparisonIndex, TechnologyComparisonSection, TechnologyComparisonSide } from "./technology-compare";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bookmark, Check } from "lucide-react";
import { CS_ENTRIES, type CsharpEntry } from "@/data/csharp/catalog";
import { csharpComparisons, csharpChallenges } from "@/data/csharp/learning";
import { referenceHref, type Bilingual } from "@/lib/reference";
import { searchCopy } from "@/lib/search-i18n";
import { usePreferences } from "./preferences";
import { RuntimePlayground } from "./runtime-playground";
import { CopyButton } from "./copy-button";
import { CsharpDetailLearning } from "./csharp-detail-learning";
import { CsharpEntryCard } from "./csharp-entry-card";

function useText() {
  const preferences = usePreferences();
  const lang = preferences.locale === "tr" ? "tr" : "en";
  return { ...preferences, text: (v: Bilingual) => v[lang], say: (en: string, tr: string) => lang === "tr" ? tr : en };
}
function ContentNotice() {
  const { locale } = usePreferences();
  const notices = {
    de: "C#-Lerninhalte sind auf Englisch und Türkisch verfügbar. Deine Oberflächensprache bleibt erhalten.",
    fr: "Le contenu C# est disponible en anglais et en turc. Votre langue d’interface est conservée.",
    es: "El contenido C# está disponible en inglés y turco. Se conserva el idioma de la interfaz.",
  };
  return locale in notices ? <p className="cpp-notice">{notices[locale as keyof typeof notices]}</p> : null;
}
function Heading({ title, intro }: { title: string; intro: string }) {
  const { say } = useText();
  return <header className="page-heading"><p className="eyebrow"><span className="live-dot" aria-hidden="true" /> C# / .NET 10 · {say("C# 14 · STANDARD LIBRARY", "C# 14 · STANDART KÜTÜPHANE")}</p><h1>{title}</h1><p>{intro}</p><ContentNotice /></header>;
}

const byId = (id: string) => CS_ENTRIES.find(entry => entry.id === `csharp:${id}`)!;
export function CsharpCompare() {
  const { text, say, t, saved, learned, toggle } = useText();
  return (
    <div className="technology-compare">
      <Heading
        title={say("Similar names. Different outcomes.", "Benzer adlar. Farklı sonuçlar.")}
        intro={say("Eight practical choices. Compare the return values, mutation and failure behavior before opening an example.", "Sekiz kullanışlı tercih. Örneği açmadan önce dönüş değerlerini, değişimi ve hata davranışını karşılaştırın.")}
      />
      <TechnologyComparisonIndex
        label={say("Comparisons", "Karşılaştırmalar")}
        items={csharpComparisons.map((item, i) => ({ id: "comparison-" + i, title: item.title }))}
      />
      {csharpComparisons.map((item, i) => (
        <TechnologyComparisonSection
          id={"comparison-" + i}
          title={item.title}
          summary={text(item.rule)}
          key={item.title}
        >
          {[item.left, item.right].map((id) => {
            const entry = byId(id);
            const title = entry.title + (entry.property ? "" : "()");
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
                <TechnologyComparisonCode code={entry.code} label={title} language="csharp" />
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
function Challenge({ entry }: { entry: CsharpEntry }) {
  const { say, text } = useText();
  const challenge = csharpChallenges.find(item => `csharp:${item.entry}` === entry.id);
  if (!challenge) return null;
  return <section className="cpp-section"><p className="eyebrow">{say("YOUR TURN", "SIRA SİZDE")}</p><h2>{text(challenge.title)}</h2><p>{text(challenge.task)}</p><RuntimePlayground language="csharp" defaultCode={challenge.starter} expectedOutput={challenge.output} />
    <details className="cpp-details"><summary>{say("Show a hint", "İpucu göster")}</summary><p>{text(challenge.hint)}</p></details>
    <details className="cpp-details"><summary>{say("Reveal a solution", "Bir çözüm göster")}</summary><pre><code>{challenge.answer}</code></pre><CopyButton value={challenge.answer} /></details>
  </section>;
}
export function CsharpReference({ entry, context }: { entry: CsharpEntry; context: CurriculumNavigationContext }) {
  const { say, text, t, locale, learned, saved, toggle, visit } = useText();
  useEffect(() => {
    visit(entry.id);
  }, [entry.id, visit]);
  return (
    <article className="csharp-aligned-detail">
      <nav className="breadcrumbs" aria-label={searchCopy(locale).breadcrumbLabel}>
        <ol>
          <li><Link href="/csharp">C#</Link></li>
          <li><Link href="/csharp/explore">{t.explore}</Link></li>
          <li>
            <Link href={`/csharp/explore?category=${entry.category}`}>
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
          <p className="eyebrow">C# / .NET 10 · C# 14</p>
          <h1>
            <span>
              {entry.title.slice(0, entry.title.length - entry.name.length)}
            </span>
            <span className="csharp-api-name">
              {entry.name}
              {!entry.property && <span>()</span>}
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
          <dt>{say("Verified on", "Doğrulanan sürüm")}</dt>
          <dd>{entry.since}</dd>
        </div>
      </dl>
      <CsharpDetailLearning key={entry.id} entry={entry} playgroundHref={context.topic.playgroundHref} />
      <section className="gotchas">
        <h2>{say("Keep in mind", "Aklınızda bulunsun")}</h2>
        <ul>
          <li>{text(entry.gotchas)}</li>
        </ul>
      </section>
      <details className="technical csharp-detail-technical">
        <summary>
          {say("Signature & reference", "İmza ve kaynak")}
          <span>+</span>
        </summary>
        <div>
          <p>
            {say(
              "Signatures show a representative overload. T denotes a generic type; ? describes nullable types, and out/ref parameters communicate values by reference.",
              "İmzalar temsili bir aşırı yüklemeyi gösterir. T genel türü, ? null olabilen türleri belirtir; out/ref parametreleri değerleri referansla iletir.",
            )}
          </p>
          <pre>
            <code>{entry.signature}</code>
          </pre>
          <dl className="csharp-facts">
            {([
              ["Exceptions", "İstisnalar", entry.exceptions],
              ["Nullability", "Null davranışı", entry.nullability],
              ["Complexity", "Karmaşıklık", entry.complexity],
            ] as [string, string, Bilingual][]).map(([en, tr, value]) => (
              <div key={en}><dt>{say(en, tr)}</dt><dd>{text(value)}</dd></div>
            ))}
          </dl>
          <a
            className="text-link"
            href={entry.source}
            target="_blank"
            rel="noopener noreferrer"
          >
            Microsoft Learn · {entry.title} ↗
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
            <CsharpEntryCard
              key={id}
              entry={CS_ENTRIES.find((item) => item.id === id)!}
            />
          ))}
        </div>
      </section>
    </article>
  );
}
export function CsharpPlayground({ initialExample }: { initialExample?: InjectedPlaygroundExample }) {
  const { say, locale } = useText();
  const starters = ["linq:Select", "list:Add", "dictionary:TryGetValue", "task:WhenAll"].map(byId);
  const [selectedId, setSelectedId] = useState(initialExample?.topic.id ?? starters[0].id);
  const injected = initialExample && selectedId === initialExample.topic.id;
  const selected = starters.find(item => item.id === selectedId) ?? starters[0];
  return <div className="csharp-page csharp-aligned-playground"><Heading title={say("Think it. Run it.", "Düşünün. Çalıştırın.")} intro={say("Compile and run real C# 14 on self-hosted .NET 10.0.12 and Roslyn, entirely in your browser. Common System, Collections.Generic, Linq and Threading.Tasks namespaces are imported for you.", "Gerçek C# 14 kodunu, kendi sunucumuzdaki .NET 10.0.12 ve Roslyn ile tamamen tarayıcınızda derleyip çalıştırın. System, Collections.Generic, Linq ve Threading.Tasks ad alanları sizin için eklenir.")} />
    <div className="filter-row" aria-label={say("Examples", "Örnekler")}>{initialExample && <button type="button" aria-pressed={Boolean(injected)} onClick={() => setSelectedId(initialExample.topic.id)}>{initialExample.topic.title[locale === "tr" ? "tr" : "en"]}</button>}{starters.map(entry => <button key={entry.id} type="button" aria-pressed={!injected && selectedId === entry.id} onClick={() => setSelectedId(entry.id)}>{entry.title}{entry.property ? "" : "()"}</button>)}</div>
    <RuntimePlayground key={selectedId} language="csharp" defaultCode={injected ? initialExample.example.code : selected.code} defaultStdin={injected ? initialExample.example.stdin : undefined} expectedOutput={injected ? initialExample.example.expectedOutput?.value : undefined} />
    <aside className="cpp-notice"><strong>{say("A local browser sandbox", "Yerel tarayıcı çalışma alanı")}</strong><p>{say("Roslyn stays warm in a local Worker across runs; Stop and the five-second execution timeout terminate runaway code immediately. Console.ReadLine() works live in the inline terminal or with optional predefined stdin. Timers and top-level await work; no NuGet packages, DOM, network access, native libraries or host files.", "Roslyn çalıştırmalar arasında yerel bir Worker içinde sıcak kalır; Durdur ve beş saniyelik çalıştırma sınırı sonsuz döngüleri anında sonlandırır. Console.ReadLine() satır içi terminalde canlı olarak veya isteğe bağlı hazır stdin ile çalışır. Zamanlayıcılar ve üst düzey await çalışır; NuGet, DOM, ağ erişimi, yerel kütüphaneler ve cihaz dosyaları yoktur.")}</p></aside>
  </div>;
}
