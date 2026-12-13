"use client";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Check } from "lucide-react";
import type { JavascriptEntry } from "@/data/javascript/catalog";
import { referenceHref } from "@/lib/reference";
import { usePreferences } from "./preferences";

export function JavascriptEntryCard({ entry }: { entry: JavascriptEntry }) {
  const { t, locale, saved, learned, toggle } = usePreferences();
  const tr = locale === "tr";
  const prefix = entry.title.slice(0, entry.title.length - entry.name.length);
  return (
    <article className="cpp-card javascript-entry-item">
      <Link className="method-card" href={referenceHref(entry)}>
        <div className="method-card-top">
          <code>
            <span>{prefix}</span>
            <span className="javascript-api-name">{entry.name}()</span>
          </code>
          <span className="card-icons">
            {learned.includes(entry.id) && (
              <Check size={14} aria-label={t.learned} />
            )}
            <span className="javascript-entry-save-slot" aria-hidden="true" />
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
        className="icon-button javascript-entry-save"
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
