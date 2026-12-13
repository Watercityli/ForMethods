"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowRight, CircleCheck, CircleAlert, LoaderCircle } from "lucide-react";
import { practiceContract } from "@/lib/practice/contracts";
import type { PracticeContract, PracticeResult, PracticeSubmission } from "@/lib/practice/types";
import type { Locale } from "@/lib/i18n";
import { curriculumCopy } from "@/curriculum/i18n";
import type { PlaygroundControl } from "./playground-control";
import "@/styles/curriculum.css";

/** Remounted for each editor revision/exercise. Calls onPassed to persist practice completion. */
export function PracticeCheck({
  submission,
  expected,
  contract,
  control,
  language,
  locale,
  nextHref,
  isLearned = false,
  onMarkLearned,
  onPassed,
}: {
  submission: PracticeSubmission;
  expected?: string;
  contract?: PracticeContract;
  control: RefObject<PlaygroundControl | null>;
  language: "en" | "tr";
  locale?: Locale;
  nextHref?: string;
  isLearned?: boolean;
  onMarkLearned?: () => void;
  onPassed?: () => void;
}) {
  const [result, setResult] = useState<PracticeResult>({ status: "not-attempted" });
  const active = useRef<AbortController | null>(null);
  const copy = curriculumCopy(locale ?? language);
  const say = (en: string, tr: string) => (language === "tr" ? tr : en);
  useEffect(() => () => active.current?.abort(), []);
  async function check() {
    active.current?.abort();
    const attempt = new AbortController();
    active.current = attempt;
    setResult({ status: "running" });
    try {
      const [{ evaluatePractice }, rules] = await Promise.all([
        import("@/lib/practice/evaluate"),
        practiceContract(submission.technology, submission.lessonId, expected, contract),
      ]);
      if (attempt.signal.aborted) return;
      const checked = await evaluatePractice(
        submission,
        rules,
        (source, input, signal, suffix) =>
          control.current
            ? control.current.execute(source, input, signal, suffix)
            : Promise.resolve({ status: "error", stdout: "" }),
        attempt.signal,
      );
      if (active.current === attempt && !attempt.signal.aborted) {
        setResult(checked);
        if (checked.status === "passed") onPassed?.();
      }
    } catch {
      if (active.current === attempt && !attempt.signal.aborted) {
        setResult({
          status: "unsupported",
          message: {
            en: "The check could not load. Try again; your source is preserved.",
            tr: "Kontrol yüklenemedi. Yeniden deneyin; kodunuz korundu.",
          },
        });
      }
    }
  }
  const busy = result.status === "running";
  return (
    <div className="practice-validation" data-practice-status={result.status}>
      <div className="actions">
        <button type="button" className="button secondary" disabled={busy} onClick={check}>
          {busy && <LoaderCircle size={15} className="spin" aria-hidden="true" />}
          {say("Check solution", "Çözümü kontrol et")}
        </button>
        {busy && (
          <button
            type="button"
            className="small-button"
            onClick={() => {
              active.current?.abort();
              setResult({ status: "cancelled" });
            }}
          >
            {say("Cancel check", "Kontrolü iptal et")}
          </button>
        )}
      </div>
      <div role="status" aria-live="polite" aria-atomic="true" className="practice-result">
        {result.status === "running" && (
          <p>{say("Checking this attempt…", "Bu deneme kontrol ediliyor…")}</p>
        )}
        {result.status === "passed" && (
          <>
            <strong>
              <CircleCheck size={17} aria-hidden="true" />
              {copy.practicePassedTitle}
            </strong>
            <p>
              {result.message
                ? result.message[language]
                : say(
                    "Your solution passed the required checks.",
                    "Çözümün gerekli kontrollerden başarıyla geçti.",
                  )}
            </p>
            <div className="practice-next-actions">
              {nextHref ? (
                <Link
                  className="button primary"
                  href={nextHref}
                  onClick={() => {
                    if (!isLearned) onMarkLearned?.();
                  }}
                >
                  {isLearned ? copy.practiceNextCta : copy.practiceMarkAndNextCta}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              ) : (
                <span>{copy.practiceCompletedTrack}</span>
              )}
            </div>
          </>
        )}
        {result.status === "cancelled" && (
          <p>
            {say(
              "Check cancelled. Run a new check when ready.",
              "Kontrol iptal edildi. Hazır olduğunuzda yeniden kontrol edin.",
            )}
          </p>
        )}
        {result.status === "failed" && (
          <strong>
            <CircleAlert size={16} aria-hidden="true" />
            {copy.practiceFailedTitle}
          </strong>
        )}
        {result.status === "execution-error" && (
          <strong>
            <CircleAlert size={16} aria-hidden="true" />
            {copy.practiceErrorTitle}
          </strong>
        )}
        {result.status === "unsupported" && (
          <strong>
            <CircleAlert size={16} aria-hidden="true" />
            {copy.practiceUnsupportedTitle}
          </strong>
        )}
        {result.status !== "passed" && result.message && <p>{result.message[language]}</p>}
        {result.expected !== undefined && (
          <div className="practice-comparison">
            <div className="practice-diff-box">
              <span>{copy.practiceExpectedLabel}</span>
              <pre>{result.expected}</pre>
            </div>
            <div className="practice-diff-box">
              <span>{copy.practiceActualLabel}</span>
              <pre>{result.actual ?? ""}</pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
