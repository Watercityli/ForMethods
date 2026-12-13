"use client";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Check } from "lucide-react";
import { referenceHref, type ReferenceEntry } from "@/lib/reference";
import { usePreferences } from "./preferences";

export function CppEntryCard({ entry }: { entry: ReferenceEntry }) {
  const { t, locale, saved, learned, toggle } = usePreferences();
  const tr = locale === "tr";
  const prefix =
    entry.category === "algorithms" ? "std::" : `std::${entry.category}::`;
  return (
    <article className="cpp-card cpp-entry-item">
      <Link className="method-card" href={referenceHref(entry)}>
        <div className="method-card-top">
          <code>
            <span>{prefix}</span>
            <span className="cpp-api-name">
              {entry.name}
              {entry.kind !== "operator" && "()"}
            </span>
          </code>
          <span className="card-icons">
            {learned.includes(entry.id) && (
              <Check size={14} aria-label={t.learned} />
            )}
            <span className="cpp-entry-save-slot" aria-hidden="true" />
            <ArrowUpRight size={16} aria-hidden="true" />
          </span>
        </div>
        <p>{entry.summary[tr ? "tr" : "en"]}</p>
        <div className="method-card-bottom">
          <code>{entry.header}</code>
        </div>
      </Link>
      <button
        type="button"
        className="icon-button cpp-entry-save"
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
