"use client";
import { useState } from "react";
import { RuntimePlayground } from "./runtime-playground";
import { usePreferences } from "./preferences";
import type { InjectedPlaygroundExample } from "@/lib/curriculum-page";

const snippets = {
  list: 'ideas = ["learn", "try"]\nideas.append("build")\nprint(ideas)',
  dict: 'profile = {"name": "Ada"}\nprint(profile.get("city", "Unknown"))\nprint(profile)',
  str: 'text = "  Python is fun  "\nprint(text.strip().split())',
  set: "a = {1, 2, 3}\nb = {2, 3, 4}\nprint(sorted(a.intersection(b)))",
  tuple: "point = (10, 20, 10)\nprint(point.count(10))",
};
export function PlaygroundPage({ initialExample }: { initialExample?: InjectedPlaygroundExample }) {
  const { t, locale } = usePreferences();
  const [selected, setSelected] = useState(initialExample?.topic.id ?? "list");
  const injected = initialExample && selected === initialExample.topic.id;
  return (
    <>
      <header className="page-heading">
        <p className="eyebrow">{t.playground}</p>
        <h1>{t.playgroundTitle}</h1>
        <p>{t.playgroundIntro}</p>
      </header>
      <div className="filter-row">
        {initialExample && <button aria-pressed={Boolean(injected)} onClick={() => setSelected(initialExample.topic.id)}>{initialExample.topic.title[locale === "tr" ? "tr" : "en"]}</button>}
        {(Object.keys(snippets) as (keyof typeof snippets)[]).map((key) => (
          <button
            key={key}
            aria-pressed={selected === key}
            onClick={() => setSelected(key)}
          >
            {key}
          </button>
        ))}
      </div>
      <RuntimePlayground
        language="python"
        key={selected}
        defaultCode={injected ? initialExample.example.code : snippets[selected as keyof typeof snippets]}
        defaultStdin={injected ? initialExample.example.stdin : undefined}
        expectedOutput={injected ? initialExample.example.expectedOutput?.value : undefined}
      />
    </>
  );
}
