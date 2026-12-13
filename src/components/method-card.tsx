"use client";
import Link from "next/link";
import { ArrowUpRight, Check, Bookmark } from "lucide-react";
import { getMethodHref, type MethodEntry } from "@/data/methods";
import { usePreferences } from "./preferences";
import { methodContent } from "@/lib/localized-content";
import { SearchHighlight } from "./search-highlight";
export function MethodCard({
  method,
  reason,
  query,
}: {
  method: MethodEntry;
  reason?: string;
  query?: string;
}) {
  const { t, locale, learned, saved } = usePreferences();
  const { summary } = methodContent(method, locale);
  return (
    <Link href={getMethodHref(method)} className="method-card">
      <div className="method-card-top">
        <code>
          <span>{method.category}.</span>
          <SearchHighlight text={method.name} query={query} />
          ()
        </code>
        <span className="card-icons">
          {learned.includes(method.id) && (
            <Check size={14} aria-label={t.learned} />
          )}{" "}
          {saved.includes(method.id) && (
            <Bookmark size={14} aria-label={t.saved} />
          )}
          <ArrowUpRight size={16} />
        </span>
      </div>
      <p>
        <SearchHighlight text={summary} query={query} />
      </p>
      {reason && reason !== summary && (
        <small className="match-reason">
          {t.matched}: <SearchHighlight text={reason} query={query} />
        </small>
      )}
      <div className="method-card-bottom">
        <span className={`behavior-dot ${method.mutates ? "mutable" : ""}`} />
        {method.mutates ? t.mutates : t.noMutation}
      </div>
    </Link>
  );
}
