"use client";
import { CurriculumPathContext, CurriculumLessonNavigation, type CurriculumNavigationContext } from "./curriculum-navigation";
import { TechnologyComparisonCode, TechnologyComparisonIndex, TechnologyComparisonSection, TechnologyComparisonSide } from "./technology-compare";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Bookmark,
  Check,
} from "lucide-react";
import { webCatalogs } from "@/data/web/catalog";
import {
  starterHtml,
  starterCss,
  type WebEntry,
  type WebExample,
} from "@/data/web/types";
import { type WebChallenge } from "@/data/web/learning";
import { referenceHref, type Bilingual } from "@/lib/reference";
import { searchCopy } from "@/lib/search-i18n";
import { technologyRoute, type WebTechnology } from "@/lib/technologies";
import { usePreferences } from "./preferences";
import { WebPlayground } from "./web-playground";
import { WebDetailLearning } from "./web-detail-learning";
import { CopyButton } from "./copy-button";
import type { InjectedPlaygroundExample } from "@/lib/curriculum-page";

function useText() {
  const preferences = usePreferences();
  const lang = preferences.locale === "tr" ? "tr" : "en";
  return {
    ...preferences,
    text: (value: Bilingual) => value[lang],
    say: (en: string, tr: string) => (lang === "tr" ? tr : en),
  };
}
function ContentNotice() {
  const { locale } = usePreferences();
  const notices = {
    de: "HTML/CSS-Lerninhalte sind auf Englisch und Türkisch verfügbar.",
    fr: "Le contenu HTML/CSS est disponible en anglais et en turc.",
    es: "El contenido HTML/CSS está disponible en inglés y en turco.",
  };
  return locale in notices ? (
    <p className="cpp-notice">{notices[locale as keyof typeof notices]}</p>
  ) : null;
}
function Heading({
  technology,
  title,
  intro,
}: {
  technology: WebTechnology;
  title: string;
  intro: string;
}) {
  const { say } = useText();
  return (
    <header className="page-heading">
      <p className="eyebrow">
        <span className="live-dot" aria-hidden="true" />
        {technology.toUpperCase()} /{" "}
        {say("WEB TECHNOLOGIES", "WEB TEKNOLOJİLERİ")}
      </p>
      <h1>{title}</h1>
      <p>{intro}</p>
      <ContentNotice />
    </header>
  );
}

function ExploreCard({ entry }: { entry: WebEntry }) {
  const { text, say, saved, learned, toggle } = useText();
  const category = webCatalogs[entry.language].categories.find(
    (item) => item.id === entry.category,
  )!;
  return (
    <div className="web-explore-item">
      <Link href={referenceHref(entry)} className="method-card web-card">
        <div className="method-card-top">
          <code>{entry.title}</code>
          <span className="card-icons">
            {learned.includes(entry.id) && (
              <Check size={14} aria-label={say("Learned", "Öğrenildi")} />
            )}
            <span className="web-explore-save-slot" aria-hidden="true" />
            <ArrowUpRight size={16} aria-hidden="true" />
          </span>
        </div>
        <p>{text(entry.summary)}</p>
        <div className="method-card-bottom">
          <span className="behavior-dot" aria-hidden="true" />
          {text(category.name)}
        </div>
      </Link>
      <button
        type="button"
        className="icon-button web-explore-save"
        aria-label={`${say("Save", "Kaydet")} ${entry.title}`}
        aria-pressed={saved.includes(entry.id)}
        onClick={() => toggle("saved", entry.id)}
      >
        <Bookmark
          size={14}
          aria-hidden="true"
          fill={saved.includes(entry.id) ? "currentColor" : "none"}
        />
      </button>
    </div>
  );
}

export function WebCompare({ technology }: { technology: WebTechnology }) {
  const { say, text, t } = useText();
  const pairs = webCatalogs[technology].comparisons;
  return (
    <div className="technology-compare">
      <Heading
        technology={technology}
        title={say("Choose with a reason.", "Gerekçeyle seçin.")}
        intro={say(
          "Similar-looking tools solve different problems. Compare the intent, then try either example live.",
          "Benzer görünen araçlar farklı sorunları çözer. Amacı karşılaştırın, sonra iki örnekten birini canlı deneyin.",
        )}
      />
      <TechnologyComparisonIndex
        label={t.compare}
        items={pairs.map((pair, index) => ({ id: "comparison-" + index, title: pair.title }))}
      />
      {pairs.map((pair, index) => (
        <TechnologyComparisonSection
          id={"comparison-" + index}
          title={pair.title}
          summary={text(pair.rule)}
          key={pair.title}
        >
          {["left", "right"].map((side) => {
            const left = side === "left";
            const example = left ? pair.leftExample : pair.rightExample;
            const title = left ? pair.left : pair.right;
            return (
              <TechnologyComparisonSide
                title={title}
                description={text(left ? pair.leftText : pair.rightText)}
                key={side}
              >
                <TechnologyComparisonCode
                  code={technology === "html" ? example.html : example.css}
                  label={title}
                  language={technology}
                />
                <Link
                  className="text-link"
                  href={technologyRoute(technology, "playground") + "?comparison=" + index + "&side=" + side}
                >
                  {say("Try this example", "Bu örneği deneyin")}{" "}
                  <span aria-hidden="true">→</span>
                </Link>
              </TechnologyComparisonSide>
            );
          })}
        </TechnologyComparisonSection>
      ))}
    </div>
  );
}

function Challenge({
  technology,
  challenge,
}: {
  technology: WebTechnology;
  challenge: WebChallenge;
}) {
  const { say, text } = useText();
  const [solution, setSolution] = useState(false);
  return (
    <section className="cpp-challenge web-challenge">
      <p className="eyebrow">{say("PRACTICE", "ALIŞTIRMA")}</p>
      <h2>{text(challenge.title)}</h2>
      <p>{text(challenge.task)}</p>
      <details>
        <summary>{say("A small hint", "Küçük ipucu")}</summary>
        <p>{text(challenge.hint)}</p>
      </details>
      <WebPlayground
        key={solution ? "solution" : "draft"}
        technology={technology}
        example={solution ? challenge.answer : challenge.starter}
      />
      <button className="button" onClick={() => setSolution(!solution)}>
        {say(
          solution ? "Back to starter" : "Load one solution",
          solution ? "Başlangıca dön" : "Bir çözümü yükle",
        )}
      </button>
      <p className="web-challenge-note">
        {say(
          "Compare the live result with the task. This is practice, not an automatic accessibility or visual grading tool.",
          "Canlı sonucu görevle karşılaştırın. Bu alıştırma otomatik erişilebilirlik veya görsel değerlendirme aracı değildir.",
        )}
      </p>
    </section>
  );
}
export function WebReference({ entry, context }: { entry: WebEntry; context: CurriculumNavigationContext }) {
  const { say, text, locale, learned, saved, toggle, visit } = useText();
  useEffect(() => {
    visit(entry.id);
  }, [entry.id, visit]);
  const catalog = webCatalogs[entry.language];
  const challenge = catalog.challenges.find((c) => c.entry === entry.id);
  return (
    <article className="web-page web-reference">
      <nav
        className="breadcrumbs"
        aria-label={searchCopy(locale).breadcrumbLabel}
      >
        <ol>
          <li>
            <Link href={technologyRoute(entry.language)}>
              {entry.language.toUpperCase()}
            </Link>
          </li>
          <li>
            <Link href={technologyRoute(entry.language, "explore")}>
              {say("Explore", "Keşfet")}
            </Link>
          </li>
          <li>
            <Link
              href={`${technologyRoute(entry.language, "explore")}?category=${entry.category}`}
            >
              {text(catalog.categories.find((c) => c.id === entry.category)!.name)}
            </Link>
          </li>
          <li>
            <Link href={referenceHref(entry)} aria-current="page">
              {entry.title}
            </Link>
          </li>
        </ol>
      </nav>
      <CurriculumPathContext context={context} />
      <header className="method-heading">
        <div>
          <p className="eyebrow">
            {entry.language.toUpperCase()} /{" "}
            {say("Web reference", "Web referansı")}
          </p>
          <h1>{entry.title}</h1>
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
          {say(
            saved.includes(entry.id) ? "Saved" : "Save entry",
            saved.includes(entry.id) ? "Kaydedildi" : "Öğeyi kaydet",
          )}
        </button>
      </header>
      <div className="signature-row">
        <code>{entry.syntax}</code>
        <CopyButton value={entry.syntax} />
      </div>
      <dl className="facts">
        <div>
          <dt>{say("Category", "Kategori")}</dt>
          <dd>
            {text(
              catalog.categories.find((c) => c.id === entry.category)!.name,
            )}
          </dd>
        </div>
      </dl>
      <WebDetailLearning key={entry.id} entry={entry} />
      <section className="gotchas">
        <h2>{say("Keep in mind", "Aklınızda bulunsun")}</h2>
        <ul>
          <li>{text(entry.gotchas)}</li>
        </ul>
      </section>
      <section className="technical web-detail-information">
        <h2>{say("How it works", "Nasıl çalışır")}</h2>
        <dl className="facts web-detail-facts">
          {entry.facts.map((fact) => (
            <div key={fact.label.en}>
              <dt>{text(fact.label)}</dt>
              <dd>{text(fact.text)}</dd>
            </div>
          ))}
        </dl>
        <a
          className="text-link"
          href={entry.source}
          target="_blank"
          rel="noopener noreferrer"
        >
          {say("Read the documentation", "Belgeleri okuyun")} ↗
        </a>
      </section>
      {challenge && (
        <Challenge technology={entry.language} challenge={challenge} />
      )}
      <div className="completion-panel">
        <button
          type="button"
          className="button primary"
          aria-pressed={learned.includes(entry.id)}
          onClick={() => toggle("learned", entry.id)}
        >
          <Check size={17} aria-hidden="true" />
          {say(
            learned.includes(entry.id) ? "Learned" : "Mark as learned",
            learned.includes(entry.id)
              ? "Öğrenildi"
              : "Öğrenildi olarak işaretle",
          )}
        </button>
      </div>
      <CurriculumLessonNavigation context={context} />
      <section className="section">
        <div className="section-heading">
          <h2>{say("Keep exploring", "Keşfetmeye devam edin")}</h2>
        </div>
        <div className="method-grid">
          {entry.related.map((id) => (
            <ExploreCard
              key={id}
              entry={catalog.entries.find(
                (e) => e.id === `${entry.language}:${id}`,
              )!}
            />
          ))}
        </div>
      </section>
    </article>
  );
}
export function WebPlaygroundPage({
  technology,
  exampleId,
  comparison,
  side,
  initialExample,
}: {
  technology: WebTechnology;
  exampleId?: string;
  comparison?: string;
  side?: string;
  initialExample?: InjectedPlaygroundExample;
}) {
  const { say } = useText();
  const catalog = webCatalogs[technology];
  const [selected, setSelected] = useState(exampleId ?? "");
  const entry = catalog.entries.find((e) => e.id === selected);
  const authored = initialExample?.topic.id === selected ? initialExample : undefined;
  const comparisonIndex = Number(comparison);
  const pair =
    comparison !== undefined && Number.isInteger(comparisonIndex)
      ? catalog.comparisons[comparisonIndex]
      : undefined;
  const defaultExample: WebExample = {
    html: say(
      starterHtml,
      starterHtml
        .replace("Hello, ForMethods", "Merhaba, ForMethods")
        .replace(
          "Edit the HTML and CSS to see the preview update.",
          "Önizlemenin güncellenmesini görmek için HTML ve CSS’i düzenleyin.",
        )
        .replace("Explore", "Keşfet"),
    ),
    css: starterCss,
  };
  const fixture =
    (authored ? {html:authored.example.html ?? authored.example.code,css:authored.example.css ?? ""} : undefined) ??
    entry ??
    (selected === "" && pair
      ? side === "right"
        ? pair.rightExample
        : pair.leftExample
      : defaultExample);
  const picks =
    technology === "html"
      ? ["semantic:article", "forms:form", "interactive:details"]
      : ["grid:auto-fit", "flex:justify-content", "responsive:at-media"];
  return (
    <div className="cpp-page web-page">
      <Heading
        technology={technology}
        title={say(
          `${technology.toUpperCase()} live playground.`,
          `${technology.toUpperCase()} canlı kod alanı.`,
        )}
        intro={
          technology === "html"
            ? say(
                "Start with structure. CSS is beside it; the preview is your own document.",
                "Yapıyla başlayın. CSS yanınızda; önizleme kendi belgenizdir.",
              )
            : say(
                "Start with a rule. The supporting HTML stays editable, so you can test real layouts.",
                "Kuralla başlayın. Destek HTML’i düzenlenebilir; gerçek yerleşimleri test edebilirsiniz.",
              )
        }
      />
      <div className="filter-row">
        <button
          type="button"
          aria-pressed={!entry && !pair && !authored}
          onClick={() => setSelected("default")}
        >
          {say("Starter card", "Başlangıç kartı")}
        </button>
        {picks.map((id) => {
          const pick = catalog.entries.find(
            (e) => e.id === `${technology}:${id}`,
          )!;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={entry?.id === pick.id}
              onClick={() => setSelected(pick.id)}
            >
              {pick.title}
            </button>
          );
        })}
      </div>
      {exampleId &&
        selected === exampleId &&
        !authored &&
        !catalog.entries.some((e) => e.id === exampleId) && (
          <p className="cpp-notice">
            {say(
              "Example not found. The starter card is ready to edit.",
              "Örnek bulunamadı. Başlangıç kartı düzenlemeye hazır.",
            )}
          </p>
        )}
      <WebPlayground
        key={`${technology}:${selected}:${pair && selected === "" ? `${comparison}:${side}` : ""}`}
        technology={technology}
        example={fixture}
        workspace
      />
      <aside className="cpp-notice">
        <strong>
          {say("A real browser document", "Gerçek tarayıcı belgesi")}
        </strong>
        <p>
          {say(
            "Edits update after 150 ms. There is no compiler download. Browser defaults are preserved and ForMethods styles stay outside. The iframe has no script, same-origin, popup or form permissions.",
            "Düzenlemeler 150 ms sonra güncellenir. Derleyici indirilmez. Tarayıcı varsayılanları korunur ve ForMethods stilleri dışarıda kalır. iframe’in script, aynı kaynak, açılır pencere veya form izni yoktur.",
          )}
        </p>
      </aside>
    </div>
  );
}
