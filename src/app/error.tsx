"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePreferences } from "@/components/preferences";
import { useTechnology } from "@/components/programming-context";
import { technologyRoute } from "@/lib/technologies";

export default function ErrorBoundary({
  error,
  retry,
  reset,
}: {
  error: Error & { digest?: string };
  retry?: () => void;
  reset?: () => void;
}) {
  const { t } = usePreferences();
  const language = useTechnology();

  useEffect(() => {
    console.error(error);
  }, [error]);

  const recover = retry ?? reset ?? (() => window.location.reload());

  return (
    <div className="empty-state error-boundary" role="alert">
      <p className="eyebrow">500</p>
      <h1>{t.errorTitle}</h1>
      <p>{t.errorDescription}</p>
      {error.digest && (
        <p className="error-digest">
          <code>{error.digest}</code>
        </p>
      )}
      <div className="actions">
        <button type="button" className="button primary" onClick={() => recover()}>
          {t.errorRetry}
        </button>
        <Link
          className="button secondary"
          href={technologyRoute(language.id, "explore")}
        >
          {t.back} →
        </Link>
        <Link className="button secondary" href={technologyRoute(language.id)}>
          {t.home}
        </Link>
      </div>
    </div>
  );
}

