"use client";
import type { InjectedPlaygroundExample } from "@/lib/curriculum-page";
import { CurriculumPathContext, CurriculumLessonNavigation, type CurriculumNavigationContext } from "./curriculum-navigation";
import { TechnologyComparisonCode, TechnologyComparisonIndex, TechnologyComparisonSection, TechnologyComparisonSide } from "./technology-compare";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bookmark, Check } from "lucide-react";
import { CPP_ENTRIES } from "@/data/cpp/catalog";
import { cppChallenges, cppComparisons } from "@/data/cpp/learning";
import {
  type Bilingual,
  type ReferenceEntry,
  referenceHref,
} from "@/lib/reference";
import { searchCopy } from "@/lib/search-i18n";
import { usePreferences } from "./preferences";
import { RuntimePlayground } from "./runtime-playground";
import { CopyButton } from "./copy-button";
import { CppDetailLearning } from "./cpp-detail-learning";
import { CppEntryCard } from "./cpp-entry-card";

function useCppText() {
  const preferences = usePreferences();
  const lang = preferences.locale === "tr" ? "tr" : "en";
  return {
    ...preferences,
    lang,
    text: (value: Bilingual) => value[lang],
    say: (en: string, tr: string) => (lang === "tr" ? tr : en),
  };
}
function ContentNotice() {
  const { locale } = usePreferences();
  const notices = {
    de: "C++-Lerninhalte sind derzeit auf Englisch und Türkisch verfügbar. Die Oberfläche behält deine Sprachauswahl.",
    fr: "Le contenu pédagogique C++ est disponible en anglais et en turc. Votre langue d’interface est conservée.",
    es: "El contenido educativo de C++ está disponible en inglés y turco. Se conserva el idioma de la interfaz.",
  };
  return locale in notices ? (
    <p className="cpp-notice">{notices[locale as keyof typeof notices]}</p>
  ) : null;
}
function CppHeading({ title, intro }: { title: string; intro: string }) {
  const { say } = useCppText();
  return (
    <header className="page-heading">
      <p className="eyebrow">
        <span className="live-dot" aria-hidden="true" /> C++20 /{" "}
        {say("STANDARD LIBRARY", "STANDART KÜTÜPHANE")}
      </p>
      <h1>{title}</h1>
      <p>{intro}</p>
      <ContentNotice />
    </header>
  );
}


export function CppCompare() {
  const { text, say, t, saved, learned, toggle } = useCppText();
  return (
    <div className="technology-compare">
      <CppHeading
        title={say(
          "Similar tools. Different choices.",
          "Benzer araçlar. Farklı tercihler.",
        )}
        intro={say(
          "Seven decisions you will make often. Understand the trade-off, then open the example.",
          "Sık vereceğiniz yedi karar. Farkları kavrayın, ardından örneği açın.",
        )}
      />
      <TechnologyComparisonIndex
        label={t.compare}
        items={cppComparisons.map(({ id, title }) => ({ id, title }))}
      />
      {cppComparisons.map((item) => (
        <TechnologyComparisonSection
          id={item.id}
          title={item.title}
          summary={text(item.decision)}
          key={item.id}
        >
          {[item.left, item.right].map((id) => {
            const entry = CPP_ENTRIES.find((e) => e.id === id)!;
            const title = entry.name + (entry.kind !== "operator" ? "()" : "");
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
                  <span>{entry.category === "algorithms" ? say("Algorithm", "Algoritma") : "std::" + entry.category}</span>
                  <code>{entry.header}</code>
                  {learned.includes(entry.id) && <span className="technology-comparison-learned"><Check size={14} />{say("Learned", "Öğrenildi")}</span>}
                </div>
                <TechnologyComparisonCode code={entry.code} label={title} language="cpp" />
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
function Challenge({ entry }: { entry: ReferenceEntry }) {
  const challenge = cppChallenges.find((c) => c.entry === entry.id);
  const { text, say } = useCppText();
  if (!challenge) return null;
  const source = (answer: string) =>
    `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    ${challenge.setup}\n    ${answer.replaceAll("\n", "\n    ")}\n    ${challenge.print}\n}\n`;
  return (
    <section className="cpp-section">
      <p className="eyebrow">{say("Your turn", "Sıra sizde")}</p>
      <h2>{say("One small challenge", "Küçük bir alıştırma")}</h2>
      <p>{text(challenge.task)}</p>
      <RuntimePlayground
        language="cpp"
        defaultCode={source("// TODO")}
        expectedOutput={challenge.output}
      />
      <details className="cpp-details">
        <summary>{say("Hint", "İpucu")}</summary>
        <p>{text(challenge.hint)}</p>
      </details>
      <details className="cpp-details">
        <summary>{say("Reveal a solution", "Bir çözüm göster")}</summary>
        <pre>
          <code>{source(challenge.answer)}</code>
        </pre>
        <CopyButton value={source(challenge.answer)} />
      </details>
    </section>
  );
}
export function CppReference({ entry, context }: { entry: ReferenceEntry; context: CurriculumNavigationContext }) {
  const { text, say, t, locale, saved, learned, toggle, visit } = useCppText();
  useEffect(() => {
    visit(entry.id);
  }, [entry.id, visit]);
  return (
    <article className="cpp-aligned-detail">
      <nav className="breadcrumbs" aria-label={searchCopy(locale).breadcrumbLabel}>
        <ol>
          <li><Link href="/cpp">C++20</Link></li>
          <li><Link href="/cpp/explore">{t.explore}</Link></li>
          <li>
            <Link href={`/cpp/explore?category=${entry.category}`}>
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
          <p className="eyebrow">
            {entry.kind === "algorithm"
              ? say("Standard algorithm", "Standart algoritma")
              : entry.kind === "operator"
                ? say("Operator", "Operatör")
                : say("Member function", "Üye fonksiyon")}{" "}
            · {entry.since}
          </p>
          <h1>
            <span>
              {entry.title.slice(0, entry.title.length - entry.name.length)}
            </span>
            <span className="cpp-api-name">
              {entry.name}
              {entry.kind !== "operator" && <span>()</span>}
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
          <dt>{say("Header", "Başlık dosyası (Header)")}</dt>
          <dd className="cpp-header-line cpp-header-fact">
            <code>{`#include ${entry.header}`}</code>
            <CopyButton value={`#include ${entry.header}`} />
          </dd>
        </div>
        <div>
          <dt>{t.mutation}</dt>
          <dd>
            <span
              className={`behavior-dot ${entry.mutates ? "mutable" : ""}`}
            />
            {entry.mutates ? t.mutates : t.noMutation}
          </dd>
        </div>
      </dl>
      <CppDetailLearning key={entry.id} entry={entry} playgroundHref={context.topic.playgroundHref} />
      <section className="gotchas">
        <h2>{say("Keep in mind", "Aklınızda bulunsun")}</h2>
        <ul>
          <li>{text(entry.gotchas)}</li>
        </ul>
      </section>
      <details className="technical cpp-detail-technical">
        <summary>
          {say(
            "Signature, complexity & iterator validity",
            "İmza, karmaşıklık ve iterator geçerliliği",
          )}
          <span>+</span>
        </summary>
        <div>
          <p>
            {say(
              "A common overload, simplified for reading. The source lists all overloads, const variants and type requirements.",
              "Okunabilirlik için sadeleştirilmiş yaygın bir overload. Kaynakta tüm overload’lar, const sürümler ve tür koşulları yer alır.",
            )}
          </p>
          <pre>
            <code>{entry.signature}</code>
          </pre>
          <h3>{say("Complexity", "Karmaşıklık")}</h3>
          <p>{text(entry.complexity)}</p>
          <h3>
            {say(
              "Iterator / reference validity",
              "Iterator / reference geçerliliği",
            )}
          </h3>
          <p>{text(entry.invalidation)}</p>
          <a
            className="text-link"
            href={entry.source}
            target="_blank"
            rel="noopener noreferrer"
          >
            {say(
              "C++20 standard draft (N4861)",
              "C++20 standart taslağı (N4861)",
            )}{" "}
            ↗
          </a>
        </div>
      </details>
      <Challenge entry={entry} />
      {entry.id === "cpp:vector:push_back" && (
        <aside className="cpp-notice">
          <strong>
            {say("Coming from Python?", "Python’dan mı geliyorsunuz?")}
          </strong>
          <p>
            <Link className="text-link" href="/methods/list/append">
              list.append()
            </Link>{" "}
            {say(
              "is a related idea: append one item. A vector has a single element type and may invalidate references when it grows; these APIs are not interchangeable.",
              "benzer bir fikir sunar: sona bir eleman eklemek. Vector tek eleman türü taşır ve büyümede reference değerlerini geçersiz kılabilir; bu API’ler birbirinin aynısı değildir.",
            )}
          </p>
        </aside>
      )}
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
            <CppEntryCard
              key={id}
              entry={CPP_ENTRIES.find((e) => e.id === id)!}
            />
          ))}
        </div>
      </section>
    </article>
  );
}

export function CppPlayground({ initialExample }: { initialExample?: InjectedPlaygroundExample }) {
  const { say, locale } = useCppText();
  const starters = [
    "cpp:vector:push_back",
    "cpp:string:append",
    "cpp:algorithms:sort",
    "cpp:map:find",
  ];
  const [selected, setSelected] = useState(initialExample?.topic.id ?? starters[0]);
  const injected = initialExample && selected === initialExample.topic.id;
  const entry = CPP_ENTRIES.find((e) => e.id === selected) ?? CPP_ENTRIES.find((e) => e.id === starters[0])!;
  return (
    <div className="cpp-page">
      <CppHeading
        title={say(
          "Make the example your own.",
          "Örneğe kendi fikrinizi katın.",
        )}
        intro={say(
          "Edit, compile and run C++20 examples in your browser. Your code stays on your device.",
          "C++20 örneklerini tarayıcıda düzenleyin, derleyin ve çalıştırın. Kodunuz cihazınızda kalır.",
        )}
      />
      <div className="filter-row">
        {initialExample && <button type="button" aria-pressed={Boolean(injected)} onClick={() => setSelected(initialExample.topic.id)}>{initialExample.topic.title[locale === "tr" ? "tr" : "en"]}</button>}
        {starters.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={selected === id}
            onClick={() => setSelected(id)}
          >
            {CPP_ENTRIES.find((e) => e.id === id)!.category}
          </button>
        ))}
      </div>
      <RuntimePlayground
        key={selected}
        language="cpp"
        defaultCode={injected ? initialExample.example.code : entry.code}
        defaultStdin={injected ? initialExample.example.stdin : undefined}
        expectedOutput={injected ? initialExample.example.expectedOutput?.value : entry.output}
      />
    </div>
  );
}
