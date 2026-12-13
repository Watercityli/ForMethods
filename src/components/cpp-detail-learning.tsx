"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import type { ReferenceEntry } from "@/lib/reference";
import { usePreferences } from "./preferences";
import { CopyButton } from "./copy-button";
import { RuntimePlayground } from "./runtime-playground";

export function CppDetailLearning({ entry, playgroundHref }: { entry: ReferenceEntry; playgroundHref: string }) {
  const { t, locale } = usePreferences();
  const [code, setCode] = useState(entry.code);
  const editor = useRef<HTMLElement>(null);
  function load() {
    setCode(entry.code);
    requestAnimationFrame(() =>
      editor.current?.querySelector("textarea")?.focus(),
    );
  }
  return (
    <div className="practice-layout cpp-detail-learning">
      <section className="example-panel">
        <p className="eyebrow">01 / {t.examples}</p>
        <h2>{t.outcome}</h2>
        <div className="code-sample">
          <div className="code-sample-heading">
            <span>
              {entry.name}
              {entry.kind !== "operator" && "()"} / main.cpp
            </span>
            <CopyButton value={entry.code} />
          </div>
          <pre className="example-code" tabIndex={0} aria-label="main.cpp">
            <code>{entry.code}</code>
          </pre>
        </div>
        <p>{entry.usage[locale === "tr" ? "tr" : "en"]}</p>
        <button type="button" className="text-link" onClick={load}>
          {t.useExample} <span aria-hidden="true">→</span>
        </button>
      </section>
      <section ref={editor} className="editor-panel">
        <p className="eyebrow">02 / {t.tryIt}</p>
        <RuntimePlayground
          language="cpp"
          defaultCode={entry.code}
          code={code}
          onCodeChange={setCode}
          expectedOutput={entry.output}
        />
        <Link className="text-link" href={playgroundHref}>{t.playground} →</Link>
      </section>
    </div>
  );
}
