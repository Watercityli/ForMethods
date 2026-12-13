"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

/** Local reading state never owns the editor, practice or persisted progress. */
export function LessonDisclosure({ language, defaultOpen = false, children }: {
  language: "en" | "tr";
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(defaultOpen);
  const id = useId();
  const control = useRef<HTMLButtonElement>(null);
  const tr = language === "tr";
  function toggle() {
    const previousTop = control.current?.getBoundingClientRect().top ?? 0;
    setExpanded(!expanded);
    if (expanded) requestAnimationFrame(() => {
      const button = control.current;
      if (!button) return;
      button.focus({ preventScroll: true });
      const header = document.querySelector(".site-header")?.getBoundingClientRect().height ?? 0;
      const target = Math.min(Math.max(previousTop, header + 16), window.innerHeight - button.offsetHeight - 16);
      window.scrollBy({ top: button.getBoundingClientRect().top - target, behavior: "instant" });
    });
  }
  return <div className="lesson-disclosure">
    <h2 className="lesson-disclosure-heading">
      <button ref={control} type="button" id={`${id}-toggle`} className="lesson-explanation-toggle" aria-expanded={expanded} aria-controls={`${id}-content`} onClick={toggle}>
        <span>{expanded ? tr ? "Açıklamayı gizle" : "Hide explanation" : tr ? "Detaylı açıklamayı oku" : "Read detailed explanation"}</span>
        <ChevronDown size={17} aria-hidden="true" />
      </button>
    </h2>
    <div id={`${id}-content`} className="lesson-explanation-content" role="region" aria-label={tr ? "Detaylı açıklama" : "Detailed explanation"} hidden={!expanded}>
      {children}
    </div>
  </div>;
}
