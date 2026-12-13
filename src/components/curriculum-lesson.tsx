"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Bookmark, Check, CheckCircle2, Clock } from "lucide-react";
import type { CurriculumLesson, CurriculumTopicLink } from "@/curriculum/types";
import { getLessonPresentation } from "@/curriculum/lesson-presentation";
import { curriculumCopy } from "@/curriculum/i18n";
import type { WebExample } from "@/data/web/types";
import { technologies, technologyRoute } from "@/lib/technologies";
import { searchCopy } from "@/lib/search-i18n";
import { curriculumTopicName } from "@/lib/curriculum-presentation";
import { usePreferences } from "./preferences";
import { CopyButton } from "./copy-button";
import { RuntimePlayground } from "./runtime-playground";
import type { PlaygroundControl } from "./playground-control";
import { LessonParagraphs, LessonReading } from "./lesson-reading";
import { LessonDisclosure } from "./lesson-disclosure";
import { CurriculumPathContext, CurriculumLessonNavigation, type CurriculumNavigationContext } from "./curriculum-navigation";
import { PracticeCheck } from "./practice-check";
import "@/styles/curriculum.css";

const WebLessonPreview = dynamic(() => import("./web-playground").then(module => module.WebPlayground));

function estimateMinutes(lesson: CurriculumLesson): number {
  const words = `${lesson.what.en} ${lesson.why.en} ${lesson.how.en}`.trim().split(/\s+/).length;
  return Math.min(18, Math.max(2, Math.round(words / 110)) + Math.min(4, lesson.examples.length) + (lesson.practice ? 3 : 0));
}

/** Concepts keep their own educational model and use the existing runtime shell. */
export function CurriculumLessonPage({ lesson, context, related, prerequisites = [], categoryTitle }: {
  lesson: CurriculumLesson;
  context: CurriculumNavigationContext;
  related: CurriculumTopicLink[];
  prerequisites?: Pick<CurriculumTopicLink, "id" | "title" | "href">[];
  categoryTitle?: CurriculumLesson["title"];
}) {
  const { locale, t, saved, learned, practiced, ready, toggle, markLearned, markPracticed, visit, storageError } = usePreferences();
  const language = locale === "tr" ? "tr" : "en";
  const copy = curriculumCopy(locale);
  const say = (en: string, tr: string) => language === "tr" ? tr : en;
  const chapterLabel = lesson.category === "foundations" ? say("Foundations", "Temeller") : (categoryTitle ?? context.chapter.title)[language];
  const [selected, setSelected] = useState(0);
  const [practiceActive, setPracticeActive] = useState(false);
  const [code, setCode] = useState(lesson.examples[0].code);
  const [stdin, setStdin] = useState(lesson.examples[0].stdin ?? "");
  const [webDraft, setWebDraft] = useState<WebExample | null>(null);
  const [revision, setRevision] = useState(0);
  const invalidate = () => setRevision(value => value + 1);
  const changeCode = (value: string) => { invalidate(); setCode(value); };
  const changeStdin = (value: string) => { invalidate(); setStdin(value); };
  const changeWeb = (value: WebExample | null) => { invalidate(); setWebDraft(value); };
  const editor = useRef<HTMLElement>(null);
  const control = useRef<PlaygroundControl | null>(null);
  const example = lesson.examples[selected];
  const exampleCanRun = context.topic.executable && example.executable && example.runtime === context.topic.runtime;
  const practiceCanRun = context.topic.executable && Boolean(lesson.practice) && !lesson.practice?.reviewReason;
  const editorCanRun = practiceActive ? practiceCanRun : exampleCanRun;
  const web = lesson.technology === "html" || lesson.technology === "css";
  const presentation = getLessonPresentation(lesson);
  const isLearned = learned.includes(lesson.id);
  const isPracticed = practiced.includes(lesson.id);
  const minutes = estimateMinutes(lesson);

  useEffect(() => { visit(lesson.id); }, [lesson.id, visit]);

  function focusEditor() {
    const applyFocus = () => {
      const box = editor.current?.querySelector("textarea");
      if (!box) return;
      box.focus({ preventScroll: true });
      box.scrollIntoView({ block: "nearest", behavior: "instant" });
    };
    requestAnimationFrame(() => {
      const tab = editor.current?.querySelector<HTMLButtonElement>(`.web-pane-tabs [data-pane="${lesson.technology}"]`);
      if (tab && tab.getAttribute("aria-selected") !== "true") {
        tab.click();
        requestAnimationFrame(applyFocus);
      } else applyFocus();
    });
  }
  function load(index: number) {
    invalidate();
    control.current?.stopActive();
    setPracticeActive(false);
    setSelected(index);
    setCode(lesson.examples[index].code);
    setStdin(lesson.examples[index].stdin ?? "");
    setWebDraft({ html: lesson.examples[index].html ?? "", css: lesson.examples[index].css ?? "" });
    focusEditor();
  }
  function startPractice() {
    if (!lesson.practice) return;
    invalidate();
    control.current?.stopActive();
    setPracticeActive(true);
    setCode(lesson.practice.code);
    setStdin(lesson.practice.stdin ?? "");
    if (web) {
      setWebDraft({
        html: lesson.technology === "html" ? lesson.practice.code : lesson.practice.html ?? example.html ?? "",
        css: lesson.technology === "css" ? lesson.practice.code : "",
      });
    }
    focusEditor();
  }
  return <article className="curriculum-lesson" data-technology={lesson.technology}>
    <nav className="breadcrumbs" aria-label={searchCopy(locale).breadcrumbLabel}>
      <Link href={technologyRoute(lesson.technology, "explore")}>{t.explore}</Link><span>/</span>
      <Link href={`${technologyRoute(lesson.technology, "explore")}?${lesson.technology === "python" ? "type" : "category"}=${lesson.category}`}>{chapterLabel}</Link><span>/</span>
      <span>{lesson.title[language]}</span>
    </nav>
    <CurriculumPathContext context={context} />
    <header className="method-heading">
      <div>
        <p className="eyebrow">{technologies[lesson.technology].label} / {chapterLabel}</p>
        <h1>{lesson.title[language]}</h1>
        <p className="lead">{lesson.summary[language]}</p>
        <div className="lesson-meta-bar">
          <span className="curriculum-chip" data-tone={lesson.difficulty}>{copy.difficultyLabels[lesson.difficulty]}</span>
          <span className="curriculum-chip"><Clock size={12} aria-hidden="true" />{minutes} {copy.minutesShort}</span>
          <span className="curriculum-chip">{copy.lessonPosition(context.position, context.total)}</span>
          {isPracticed && <span className="curriculum-chip" data-tone="practiced"><CheckCircle2 size={12} aria-hidden="true" />{copy.practicedBadge}</span>}
        </div>
      </div>
      <button type="button" className="button secondary save-button" disabled={!ready} aria-pressed={saved.includes(lesson.id)} onClick={() => toggle("saved", lesson.id)}><Bookmark size={16} aria-hidden="true" />{saved.includes(lesson.id) ? say("Saved", "Kaydedildi") : say("Save lesson", "Dersi kaydet")}</button>
    </header>
    {prerequisites.length > 0 && <p className="muted lesson-prerequisites">{say("Before this lesson:", "Bu dersten önce:")} {prerequisites.map((topic, index) => <span key={topic.id}>{index > 0 && " · "}<Link className="text-link" href={topic.href}>{topic.title[language]}</Link></span>)}</p>}
    <section className="section lesson-introduction" aria-labelledby={`${lesson.slug}-idea`}>
      <h2 id={`${lesson.slug}-idea`}>{copy.sectionIdea}</h2>
      <LessonParagraphs lesson={lesson} source={presentation.introduction} language={language} />
    </section>
    <LessonReading lesson={lesson} blocks={presentation.before ?? []} language={language} before supplementary="section" />
    <div className="signature-row" aria-label={say("Syntax reference", "Sözdizimi referansı")}><code>{lesson.syntax}</code><CopyButton value={lesson.syntax} /></div>
    <LessonDisclosure key={lesson.id} language={language}>
      <LessonReading lesson={lesson} blocks={presentation.after} language={language} headingLevel={3} supplementary="section" />
      <section className="gotchas"><h3>{copy.sectionMistakes}</h3><ul>{lesson.commonMistakes.map((mistake, index) => <li key={index}>{mistake[language]}</li>)}</ul></section>
    </LessonDisclosure>
    <div className="practice-layout">
      <div className="lesson-learning-panel">
        <section className="example-panel">
          <div className="lesson-panel-heading"><h2 className="eyebrow">01 / {t.examples}</h2><CopyButton value={example.code} /></div>
          <div className="example-tabs">{lesson.examples.map((item, index) => <button key={item.id} type="button" disabled={!ready} aria-pressed={!practiceActive && selected === index} onClick={() => load(index)}>{item.title[language]}</button>)}</div>
          <div className="code-sample"><pre className="example-code" tabIndex={0} aria-label={example.title[language]}><code>{example.code}</code></pre></div>
          <p>{example.explanation[language]}</p>
          {example.stdin !== undefined && <figure className="example-reference"><figcaption>{say("Sample input (loaded into stdin)", "Örnek girdi (stdin alanına yüklenir)")}</figcaption><pre tabIndex={0}>{example.stdin}</pre></figure>}
          {example.expectedOutput && <figure className="example-reference">
            <figcaption>{say("Reference output", "Referans çıktı")}</figcaption>
            <pre tabIndex={0} aria-label={say("Reference output", "Referans çıktı")}>{example.expectedOutput.value}</pre>
          </figure>}
          {example.expectedBehavior && <>{web && example.executable && <p className="muted">{say("Expected preview", "Beklenen önizleme")}</p>}<p>{example.expectedBehavior[language]}</p></>}
          {exampleCanRun && <div className="lesson-example-actions"><button type="button" className="text-link" onClick={() => load(selected)}>{t.useExample} →</button>
          <Link className="text-link" href={`${context.topic.playgroundHref}&sample=${encodeURIComponent(example.id)}`}>{say("Open this example in Playground", "Bu örneği Kod Alanı’nda aç")} →</Link></div>}
        </section>
        {lesson.practice && <section className="lesson-practice" aria-labelledby={`${lesson.slug}-practice`}>
          <h2 id={`${lesson.slug}-practice`}>{t.practice}</h2>
          <div className="challenge">
            <h3>{lesson.practice.prompt[language]}</h3>
            {lesson.practice.reviewReason && <p className="muted">{lesson.practice.reviewReason[language]}</p>}
            {lesson.practice.expectedOutput && <><p className="muted">{say("Reference output", "Referans çıktı")}</p><pre tabIndex={0} aria-label={say("Practice reference output", "Alıştırmanın referans çıktısı")}>{lesson.practice.expectedOutput}</pre></>}
            {web && lesson.practice.expectedBehavior && <><p className="muted">{say("Expected result", "Beklenen sonuç")}</p><p>{lesson.practice.expectedBehavior[language]}</p></>}
            {practiceCanRun ? <button type="button" className="button primary" disabled={!ready} onClick={startPractice}>{t.loadChallenge} →</button> : <p role="status">{say("Review-required exercise. Complete it in the environment described above; this page does not execute it.", "İnceleme gerektiren alıştırma. Yukarıda belirtilen ortamda tamamlayın; bu sayfa alıştırmayı çalıştırmaz.")}</p>}
            {practiceActive && <PracticeCheck
              key={`${lesson.id}:${revision}`}
              language={language}
              locale={locale}
              expected={lesson.practice.expectedOutput}
              contract={lesson.practice.validation}
              control={control}
              nextHref={context.next?.href}
              isLearned={isLearned}
              onMarkLearned={() => markLearned(lesson.id)}
              onPassed={() => markPracticed(lesson.id)}
              submission={{
                technology: lesson.technology,
                lessonId: lesson.id,
                code,
                stdin,
                html: webDraft?.html ?? (lesson.technology === "html" ? lesson.practice.code : lesson.practice.html ?? example.html ?? ""),
                css: webDraft?.css ?? (lesson.technology === "css" ? lesson.practice.code : ""),
              }}
            />}
            <details><summary>{t.hint}</summary><p>{lesson.practice.hint[language]}</p></details>
            <details><summary>{say("One possible solution", "Olası bir çözüm")}</summary><pre tabIndex={0} aria-label={say("Possible practice solution", "Alıştırmanın olası çözümü")}><code>{lesson.practice.solution}</code></pre><CopyButton value={lesson.practice.solution} /></details>
          </div>
        </section>}
      </div>
      <section ref={editor} className="editor-panel">
        <p className="eyebrow">02 / {editorCanRun ? t.tryIt : say("Read the example", "Örneği inceleyin")}</p>
        {!editorCanRun ? <><p role="status">{say("Read-only example. The current browser runtime does not support running this example.", "Salt okunur örnek. Mevcut tarayıcı çalışma ortamı bu örneği çalıştırmayı desteklemiyor.")}</p><div className="code-sample"><pre className="example-code" tabIndex={0} aria-label={example.title[language]}><code>{example.code}</code></pre></div></>
          : lesson.technology === "html" || lesson.technology === "css" ? <WebLessonPreview technology={lesson.technology} example={{ html: practiceActive ? lesson.technology === "html" ? lesson.practice!.code : lesson.practice!.html ?? example.html ?? "" : example.html ?? "", css: practiceActive ? (lesson.technology === "css" ? lesson.practice!.code : "") : example.css ?? "" }} draft={webDraft} onDraftChange={changeWeb} />
            : <RuntimePlayground language={lesson.technology} control={control} onActivity={invalidate} code={code} onCodeChange={changeCode} stdin={stdin} onStdinChange={changeStdin} defaultStdin={practiceActive ? lesson.practice!.stdin : example.stdin} defaultCode={practiceActive ? lesson.practice!.code : example.code} expectedOutput={practiceActive ? undefined : example.expectedOutput?.value} />}
      </section>
    </div>
    <div className="completion-panel"><button type="button" className="button primary" disabled={!ready} aria-pressed={isLearned} onClick={() => toggle("learned", lesson.id)}><Check size={17} aria-hidden="true" />{isLearned ? t.learned : t.markLearned}</button></div>
    <CurriculumLessonNavigation context={context} />
    {storageError && <p role="status">{t.storageError}</p>}
    {related.length > 0 && <section className="section"><div className="section-heading"><h2>{t.related}</h2></div><div className="actions">{related.map(topic => <Link className="button secondary" key={topic.id} href={topic.href}>{curriculumTopicName(topic, locale)} ↗</Link>)}</div></section>}
  </article>;
}
