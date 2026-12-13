"use client";

import { type ReactNode } from "react";
import type { Technology } from "@/lib/technologies";
import { CopyButton } from "./copy-button";
import { SyntaxCode } from "./code-block";
import { usePreferences } from "./preferences";

export function TechnologyComparisonIndex({
  label,
  items,
}: {
  label: string;
  items: { id: string; title: string }[];
}) {
  return (
    <nav className="comparison-index" aria-label={label}>
      {items.map((item) => (
        <a href={`#${item.id}`} key={item.id}>
          {item.title}
        </a>
      ))}
    </nav>
  );
}

export function TechnologyComparisonSection({
  id,
  title,
  summary,
  children,
}: {
  id: string;
  title: string;
  summary: string;
  children: ReactNode;
}) {
  return (
    <section className="comparison-section" id={id}>
      <h2>{title}</h2>
      <p className="technology-comparison-summary">{summary}</p>
      <div className="comparison-grid">{children}</div>
    </section>
  );
}

export function TechnologyComparisonSide({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { t } = usePreferences();
  return (
    <article>
      <div className="technology-comparison-choice">
        <p className="eyebrow">{t.choose}</p>
        {actions}
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </article>
  );
}

export function TechnologyComparisonCode({
  code,
  label,
  language,
}: {
  code: string;
  label: string;
  language?: Technology;
}) {
  return (
    <div className="code-sample">
      <div className="code-sample-heading">
        <span>{label}</span>
        <CopyButton value={code} />
      </div>
      <pre className="example-code" tabIndex={0} aria-label={label}>
        {language ? (
          <SyntaxCode code={code} language={language} />
        ) : (
          <code>{code}</code>
        )}
      </pre>
    </div>
  );
}
