"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { WebEntry, WebExample } from "@/data/web/types";
import { technologyRoute } from "@/lib/technologies";
import { presentWebExample } from "@/lib/web-source-presentation";
import { usePreferences } from "./preferences";
import { CopyButton } from "./copy-button";
import { WebPlayground } from "./web-playground";

function SourceSample({ source, label }: { source: string; label: string }) {
  return (
    <div className="code-sample">
      <div className="code-sample-heading">
        <span>{label}</span>
        <CopyButton value={source} />
      </div>
      <pre className="example-code" tabIndex={0} aria-label={label}>
        <code>{source}</code>
      </pre>
    </div>
  );
}

export function WebDetailLearning({ entry }: { entry: WebEntry }) {
  const { t, locale } = usePreferences();
  const tr = locale === "tr";
  const say = (en: string, turkish: string) => (tr ? turkish : en);
  const example = useMemo(() => presentWebExample(entry), [entry]);
  const [draft, setDraft] = useState<WebExample | null>(null);
  const editor = useRef<HTMLElement>(null);
  const html = entry.language === "html";
  function load() {
    setDraft(example);
    editor.current
      ?.querySelector<HTMLButtonElement>(
        `[role="tab"][data-pane="${entry.language}"]`,
      )
      ?.click();
    requestAnimationFrame(() => {
      editor.current
        ?.querySelector<HTMLTextAreaElement>(
          '.web-editor[data-active="true"] textarea',
        )
        ?.focus();
    });
  }
  return (
    <div className="practice-layout web-detail-learning">
      <section className="example-panel">
        <p className="eyebrow">01 / {t.examples}</p>
        <h2>{t.outcome}</h2>
        <SourceSample
          source={html ? example.html : example.css}
          label={`${entry.title} / ${html ? "index.html" : "styles.css"}`}
        />
        <p>{entry.summary[tr ? "tr" : "en"]}</p>
        <button type="button" className="text-link" onClick={load}>
          {t.useExample} <span aria-hidden="true">→</span>
        </button>
        {(!html || example.css) && (
          <details className="web-example-context">
            <summary>
              {html
                ? say("Supporting CSS", "Destek CSS")
                : say("Supporting HTML", "Destek HTML")}
            </summary>
            <SourceSample
              source={html ? example.css : example.html}
              label={html ? "styles.css" : "index.html"}
            />
          </details>
        )}
      </section>
      <section ref={editor} className="editor-panel web-reference-playground">
        <p className="eyebrow">02 / {t.tryIt}</p>
        <WebPlayground
          technology={entry.language}
          example={entry}
          draft={draft}
          onDraftChange={setDraft}
        />
        <Link
          className="text-link web-detail-open"
          href={`${technologyRoute(entry.language, "playground")}?example=${encodeURIComponent(entry.id)}`}
        >
          {say("Open this example in Playground", "Bu örneği Kod Alanı’nda aç")}{" "}
          <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}
