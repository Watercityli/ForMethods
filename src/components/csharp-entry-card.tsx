"use client";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Check } from "lucide-react";
import type { CsharpEntry } from "@/data/csharp/catalog";
import { referenceHref } from "@/lib/reference";
import { usePreferences } from "./preferences";

export function CsharpEntryCard({ entry }: { entry: CsharpEntry }) {
  const { t, locale, saved, learned, toggle } = usePreferences();
  const tr = locale === "tr";
  const prefix = entry.title.slice(0, entry.title.length - entry.name.length);
  return (
    <article className="cpp-card csharp-entry-item">
      <Link className="method-card" href={referenceHref(entry)}>
        <div className="method-card-top">
          <code>
            <span>{prefix}</span>
            <span className="csharp-api-name">
              {entry.name}
              {!entry.property && "()"}
            </span>
          </code>
          <span className="card-icons">
            {learned.includes(entry.id) && (
              <Check size={14} aria-label={t.learned} />
            )}
            <span className="csharp-entry-save-slot" aria-hidden="true" />
            <ArrowUpRight size={16} aria-hidden="true" />
          </span>
        </div>
        <p>{entry.summary[tr ? "tr" : "en"]}</p>
        <div className="method-card-bottom">
          <code>{entry.since}</code>
        </div>
      </Link>
      <button
        type="button"
        className="icon-button csharp-entry-save"
        aria-label={`${tr ? "Kaydet" : "Save"} ${entry.title}`}
        aria-pressed={saved.includes(entry.id)}
        onClick={() => toggle("saved", entry.id)}
      >
        <Bookmark
          size={16}
          fill={saved.includes(entry.id) ? "currentColor" : "none"}
        />
      </button>
    </article>
  );
}
