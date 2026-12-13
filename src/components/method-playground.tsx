"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { RuntimePlayground } from "./runtime-playground";
import type { MethodEntry } from "@/data/methods";
import { challenges } from "@/data/challenges";
import { usePreferences } from "./preferences";
import { CodeBlock } from "./code-block";
import { exampleContent } from "@/lib/localized-content";
import { challengeTranslations, translated } from "@/lib/locales/content";
import type { PlaygroundControl } from "./playground-control";
const PracticeCheck = dynamic(() => import("./practice-check").then(module => module.PracticeCheck));

export function MethodPlayground({ method, playgroundHref }: { method: MethodEntry; playgroundHref: string }) {
  const { t, locale } = usePreferences();
  const [code, setCode] = useState(
    method.examples?.[0]?.code ?? method.defaultCode,
  );
  const [selected, setSelected] = useState(0);
  const [revision, setRevision] = useState(0);
  const invalidate = () => setRevision(value => value + 1);
  const control = useRef<PlaygroundControl | null>(null);
  const editor = useRef<HTMLDivElement>(null);
  const challenge = challenges[method.id];
  const examples = method.examples?.length
    ? method.examples
    : [{ code: method.defaultCode, label: t.examples }];
  const localizedExamples = examples.map((example) =>
    method.examples?.length
      ? exampleContent(method, example, locale)
      : { label: t.examples, explanation: t.exampleNote },
  );
  function load(value: string, index: number) {
    control.current?.stopActive();
    invalidate();
    setCode(value);
    setSelected(index);
    editor.current?.querySelector("textarea")?.focus();
  }
  return (
    <div className="practice-layout">
      <section className="example-panel">
        <p className="eyebrow">01 / {t.examples}</p>
        <h2>{t.outcome}</h2>
        <div className="example-tabs">
          {examples.map((example, i) => (
            <button
              aria-pressed={selected === i}
              key={i}
              onClick={() => load(example.code, i)}
            >
              {localizedExamples[i].label}
            </button>
          ))}
        </div>
        <CodeBlock
          code={examples[Math.max(0, selected)].code}
          label={localizedExamples[Math.max(0, selected)].label}
        />
        <p>{localizedExamples[Math.max(0, selected)].explanation}</p>
        <button
          className="text-link"
          onClick={() =>
            load(examples[Math.max(0, selected)].code, Math.max(0, selected))
          }
        >
          {t.useExample} →
        </button>
        {challenge && (
          <div className="challenge">
            <p className="eyebrow">{t.practice}</p>
            <h3>
              {locale === "en" || locale === "tr"
                ? challenge[locale]
                : translated(challengeTranslations[method.id], locale)}
            </h3>
            <p className="muted">{t.expected}</p>
            <pre>{challenge.expected}</pre>
            <button
              className="button secondary"
              onClick={() => load(challenge.code, -1)}
            >
              {t.loadChallenge} →
            </button>
            {selected === -1 && <PracticeCheck key={`${method.id}:${revision}`} language={locale === "tr" ? "tr" : "en"} control={control} expected={challenge.expected} submission={{ technology: "python", lessonId: method.id, code, stdin: "", html: "", css: "" }} />}
            <details>
              <summary>{t.hint}</summary>
              <code>{challenge.hint}</code>
            </details>
          </div>
        )}
      </section>
      <section ref={editor} className="editor-panel">
        <p className="eyebrow">02 / {t.tryIt}</p>
        <RuntimePlayground
          language="python"
          defaultCode={
            selected === -1 && challenge
              ? challenge.code
              : examples[Math.max(0, selected)].code
          }
          code={code}
          control={control}
          onActivity={invalidate}
          onCodeChange={value => { invalidate(); setCode(value); }}
          expectedOutput={selected === -1 ? challenge?.expected : undefined}
        />
        <Link className="text-link" href={`${playgroundHref}&sample=example-${Math.max(0, selected)}`}>{t.playground} →</Link>
      </section>
    </div>
  );
}
