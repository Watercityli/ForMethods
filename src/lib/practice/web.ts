import { parseWebDocument, previewDocument } from "@/lib/web-preview";
import type { PracticeContract, PracticeResult, PracticeSubmission } from "./types";
const failed = (en: string, tr: string): PracticeResult => ({ status: "failed", message: { en, tr } });
const limited = (): PracticeResult => ({ status: "unsupported", message: { en: "This check cannot verify the live layout inside the isolated preview. Review the preview and requirements manually.", tr: "Bu kontrol, yalıtılmış önizlemenin canlı yerleşimini doğrulayamıyor. Önizlemeyi ve koşulları elle inceleyin." } });
const text = (value: string) => value.replace(/\s+/g, " ").trim();
/** Detached browser DOM only: never insert learner HTML/CSS in the application. */
export function evaluateWebPractice(submission: PracticeSubmission, contract: PracticeContract): PracticeResult {
  if (contract.kind === "html-dom") {
    if (!contract.checks.length || contract.checks.length > 30) return limited();
    const raw = parseWebDocument(submission.html);
    if (submission.css.trim() || raw.querySelector("style,link[rel=stylesheet],[style],[hidden],[aria-hidden],[inert],[popover],dialog:not([open]),details:not([open]),svg,math,datalist,template,noscript,select,textarea,iframe,object,embed")) return limited();
    const ids = Array.from(raw.querySelectorAll("[id]")).map(n => n.id);
    if (new Set(ids).size !== ids.length) return failed("Each id must identify one element.", "Her id tek bir öğeyi tanımlamalı.");
    for (const check of contract.checks) {
      const nodes = Array.from(raw.querySelectorAll(check.selector));
      if (nodes.length !== (check.count ?? 1) || nodes.some(node => node.namespaceURI !== "http://www.w3.org/1999/xhtml" ||
        (check.text !== undefined && !(Array.isArray(check.text) ? check.text : [check.text]).includes(text(node.textContent ?? ""))) ||
        Object.entries(check.attributes ?? {}).some(([name, value]) => ["charset","lang","dir","type"].includes(name)
          ? node.getAttribute(name)?.toLowerCase() !== value.toLowerCase() : node.getAttribute(name) !== value) ||
        (check.after !== undefined && !((raw.querySelector(check.after)?.compareDocumentPosition(node) ?? 0) & Node.DOCUMENT_POSITION_FOLLOWING)) ||
        (check.withinSectionOf !== undefined && !(() => {
          const owner = raw.querySelector(check.withinSectionOf)?.closest("section");
          return owner && owner.contains(node) && node.closest("section") !== owner;
        })()) ||
        (check.absentAttributes ?? []).some(name => node.hasAttribute(name)))) {
        return failed(`Check the required element: ${check.selector}. Review its text, attributes and position.`, `Gerekli öğeyi inceleyin: ${check.selector}. Metnini, niteliklerini ve konumunu kontrol edin.`);
      }
    }
    return { status: "passed", message: { en: "The specified document structure passed. This is not a full accessibility or interaction audit.", tr: "Belirtilen belge yapısı doğrulandı. Bu, tam erişilebilirlik veya etkileşim incelemesi değildir." } };
  }
  if (contract.kind === "preview-checks") return evaluatePreviewChecks(submission, contract);
  if (contract.kind === "css-declarations") return declarations(submission, contract);
  const doc = parseWebDocument(previewDocument(submission.html, submission.css));
  if (contract.kind === "html-label") {
    const nodes = Array.from(doc.querySelectorAll("[id]")).filter(n => n.id === contract.id);
    const input = nodes[0];
    if (nodes.length !== 1 || !(input instanceof HTMLInputElement) || input.type !== "text" || input.name !== contract.name) return failed("Use one text input with id city and name homeCity.", "id değeri city, name değeri homeCity olan tek bir metin alanı kullanın.");
    if (!Array.from(input.labels ?? []).some(label => label.control === input && text(label.textContent ?? "") === contract.text)) return failed("The City label must be associated with its input.", "City etiketi, girdi alanıyla ilişkilendirilmeli.");
    // Semantic association is proven. Visibility/layout isn't: don't certify
    // a submission that can hide or replace the required semantic content.
    if (submission.css.trim() || parseWebDocument(submission.html).querySelector("style,[style],[hidden],[aria-hidden]")) return limited();
    return { status: "passed" };
  }
  if (contract.kind !== "css-heading-color") return limited();
  // This audited task-specific checker is deliberately not a generic color or
  // cascade validator. Future contracts must extend its supported scope first.
  if (contract.color !== "navy") return limited();
  const original = parseWebDocument(contract.html);
  const raw = parseWebDocument(submission.html);
  if (!raw.body.isEqualNode(original.body) || raw.querySelector("style,link,[style]")) return failed("Keep the supplied HTML unchanged.", "Verilen HTML'yi değiştirmeyin.");
  const heading = raw.querySelector("h1")!;
  // An intentionally closed CSSOM subset: one applicable absolute color rule,
  // fixed unstyled markup, no at-rules, inheritance, variables or competing
  // cascade. It proves the declaration, NOT a read of the opaque live frame.
  const sheet = new CSSStyleSheet();
  try { sheet.replaceSync(submission.css); } catch { return limited(); }
  const colors: string[] = [];
  if (sheet.cssRules.length > 100) return limited();
  for (const rule of Array.from(sheet.cssRules)) {
    if (!(rule instanceof CSSStyleRule)) return limited();
    if (rule.style.getPropertyPriority("color")) return limited();
    try {
      if (heading.matches(rule.selectorText) && rule.style.color) colors.push(rule.style.color);
    } catch { return limited(); }
  }
  if (!colors.length) return failed("Apply a navy color rule to the supplied heading.", "Verilen başlığa lacivert renk kuralı uygulayın.");
  if (colors.length !== 1) return limited();
  const value = colors[0];
  if (!/^(?:navy|#[\da-f]{3,8}|rgba?\([^)]*\)|hsla?\([^)]*\))$/i.test(value)) {
    if (["red", "black", "seagreen", "green", "blue", "white"].includes(value)) return failed("The heading color must be navy.", "Başlığın rengi lacivert olmalı.");
    return limited();
  }
  const canvas = document.createElement("canvas").getContext("2d");
  if (!canvas) return limited();
  canvas.fillStyle = value;
  return canvas.fillStyle === "#000080" ? { status: "passed", message: { en: "The heading's color declaration passed. Live layout is not inspected.", tr: "Başlığın renk bildirimi doğrulandı. Canlı yerleşim incelenmedi." } } : failed("The heading color must be navy.", "Başlığın rengi lacivert olmalı.");
}

/** Closed declaration checks on immutable, unstyled markup. No live-frame access. */
function declarations(submission: PracticeSubmission, contract: Extract<PracticeContract, {kind: "css-declarations"}>): PracticeResult {
  const raw = parseWebDocument(submission.html), original = parseWebDocument(contract.html);
  if (!raw.documentElement.isEqualNode(original.documentElement) || raw.querySelector("style,link,[style]")) return failed("Keep the supplied HTML unchanged.", "Verilen HTML'yi değiştirmeyin.");
  if (!contract.targets.length || contract.targets.length > 10) return limited();
  const targets = contract.targets.flatMap(t => {
    const style = document.createElement("span").style;
    for (const [name,value] of Object.entries(t.properties)) style.setProperty(name,value);
    const properties = Object.fromEntries(Array.from(style).map(name => [name,style.getPropertyValue(name)]));
    return Array.from(raw.querySelectorAll(t.selector)).map(node => ({node,properties}));
  });
  if (!targets.length) return limited();
  const sheet = new CSSStyleSheet();
  try { sheet.replaceSync(submission.css); } catch { return limited(); }
  if (sheet.cssRules.length > 100) return limited();
  const seen = targets.map(() => new Map<string, string>());
  for (const rule of Array.from(sheet.cssRules)) {
    if (!(rule instanceof CSSStyleRule)) return limited();
    const matches = targets.map((t, i) => {
      try { return t.node.matches(rule.selectorText) ? i : -1; } catch { return -2; }
    });
    if (matches.includes(-2)) return limited();
    const hit = matches.filter(i => i >= 0);
    if (!hit.length) continue;
    for (const property of Array.from(rule.style)) for (const i of hit) {
      if (!(property in targets[i].properties)) continue;
      if (seen[i].has(property) || rule.style.getPropertyPriority(property)) return limited();
      seen[i].set(property, rule.style.getPropertyValue(property));
    }
  }
  const context = document.createElement("canvas").getContext("2d");
  const canonicalColor = (value: string): string | undefined => {
    if (!context || !/^(?:[a-z]+|#[\da-f]{3,8}|rgba?\([^)]*\)|hsla?\([^)]*\))$/i.test(value) || ["currentcolor","inherit","initial","unset","revert"].includes(value.toLowerCase()) || !CSS.supports("color", value)) return undefined;
    context.fillStyle = value; return context.fillStyle;
  };
  for (const [i, target] of targets.entries()) for (const [property, expected] of Object.entries(target.properties)) {
    const actual = seen[i].get(property);
    if (actual === undefined) return failed(`Add the required ${property} declaration.`, `Gerekli ${property} bildirimini ekleyin.`);
    const expectedStyle = document.createElement("span").style; expectedStyle.setProperty(property, expected);
    if ((property === "color" || property.endsWith("-color")) && !["currentcolor","initial","inherit","unset","revert"].includes(expected)) {
      const color = canonicalColor(actual); if (!color) return limited();
      if (color !== canonicalColor(expected)) return failed(`Check ${property}.`, `${property} değerini kontrol edin.`);
    } else if (actual !== expectedStyle.getPropertyValue(property)) return failed(`Check ${property}.`, `${property} değerini kontrol edin.`);
  }
  return { status: "passed", message: { en: "The specified declarations passed on the supplied HTML. Live geometry, responsive behavior and accessibility were not inspected.", tr: "Verilen HTML üzerindeki belirtilen bildirimler doğrulandı. Canlı boyutlar, duyarlı davranış ve erişilebilirlik incelenmedi." } };
}

function normalizeColor(value: string): string | undefined {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx || !CSS.supports("color", value)) return undefined;
  ctx.fillStyle = value;
  return ctx.fillStyle;
}

function evaluatePreviewChecks(submission: PracticeSubmission, contract: Extract<PracticeContract, { kind: "preview-checks" }>): PracticeResult {
  if (!contract.checks.length) return limited();
  if (submission.technology === "html") {
    const raw = parseWebDocument(submission.html);
    for (const check of contract.checks) {
      let nodes: Element[];
      try { nodes = Array.from(raw.querySelectorAll(check.selector)); } catch { return limited(); }
      if (check.count !== undefined ? nodes.length !== check.count : nodes.length === 0) {
        return failed(`Check the required element: ${check.selector}.`, `Gerekli öğeyi kontrol edin: ${check.selector}.`);
      }
      if (check.count === 0) continue;
      if (check.text !== undefined && !nodes.some(node => text(node.textContent ?? "") === text(check.text!))) {
        return failed(`Expected text "${check.text}" inside ${check.selector}.`, `${check.selector} içinde "${check.text}" metni bekleniyor.`);
      }
      if (check.attribute !== undefined) {
        const { name, value } = check.attribute;
        const fragment = name === "href" && value.startsWith("about:srcdoc#") ? value.slice("about:srcdoc".length) : undefined;
        const caseInsensitive = ["charset", "lang", "dir", "type"].includes(name.toLowerCase());
        const ok = nodes.some(node => {
          const actual = node.getAttribute(name);
          if (actual === null) return false;
          if (fragment && (actual === fragment || actual === value)) return true;
          return caseInsensitive ? actual.toLowerCase() === value.toLowerCase() : actual === value;
        });
        if (!ok) {
          return failed(`Check attribute ${name}="${fragment ?? value}" on ${check.selector}.`, `${check.selector} üzerinde ${name}="${fragment ?? value}" niteliğini kontrol edin.`);
        }
      }
      if (check.visible === false && !nodes.some(node => node.hasAttribute("hidden") || node.getAttribute("aria-hidden") === "true")) {
        return failed(`Expected ${check.selector} to remain hidden.`, `${check.selector} öğesinin gizli kalması bekleniyor.`);
      }
    }
    return { status: "passed", message: { en: "All document structure checks passed.", tr: "Tüm belge yapısı kontrolleri geçti." } };
  }

  // CSS preview-checks: verify matching selectors & declared properties in detached CSSOM.
  const htmlSource = submission.html.trim() || contract.html || "";
  const raw = parseWebDocument(htmlSource);
  if (raw.querySelector("style")) return failed("Write your styles in the CSS editor, not inside HTML.", "Stilleri HTML içine değil CSS editörüne yazın.");
  const sheet = new CSSStyleSheet();
  try { sheet.replaceSync(submission.css); } catch {
    return failed("Check your CSS syntax for missing braces or semicolons.", "Eksik süslü parantez veya noktalı virgül için CSS sözdiziminizi kontrol edin.");
  }
  const styleRules = Array.from(sheet.cssRules).filter((r): r is CSSStyleRule => r instanceof CSSStyleRule);
  for (const check of contract.checks) {
    let nodes: Element[];
    try { nodes = Array.from(raw.querySelectorAll(check.selector)); } catch { return limited(); }
    if (!nodes.length) continue;
    if (!check.computed) continue;
    for (const [prop, expected] of Object.entries(check.computed)) {
      const cssProp = prop.replace(/[A-Z]/g, m => `-${m.toLowerCase()}`);
      let declared: string | undefined;
      for (const rule of styleRules) {
        try {
          if (nodes.some(node => node.matches(rule.selectorText))) {
            const val = rule.style.getPropertyValue(cssProp).trim();
            if (val) declared = val;
          }
        } catch { /* ignore unsupported selector */ }
      }
      if (declared === undefined) {
        return failed(`Add a ${cssProp} declaration matching ${check.selector}.`, `${check.selector} için ${cssProp} bildirimi ekleyin.`);
      }
      if (typeof expected === "string") {
        if (declared.toLowerCase() === expected.toLowerCase()) continue;
        if (cssProp.includes("color")) {
          const cActual = normalizeColor(declared);
          const cExpected = normalizeColor(expected);
          if (cActual && cExpected && cActual === cExpected) continue;
        }
        const probe = document.createElement("span").style;
        probe.setProperty(cssProp, expected);
        if (probe.getPropertyValue(cssProp) && declared === probe.getPropertyValue(cssProp)) continue;
        return failed(`Check the ${cssProp} value on ${check.selector}.`, `${check.selector} üzerindeki ${cssProp} değerini kontrol edin.`);
      } else if ("includes" in expected) {
        if (!declared.toLowerCase().includes(expected.includes.toLowerCase())) {
          return failed(`Expected ${cssProp} on ${check.selector} to include "${expected.includes}".`, `${check.selector} üzerindeki ${cssProp} değerinin "${expected.includes}" içermesi bekleniyor.`);
        }
      }
    }
  }
  return { status: "passed", message: { en: "Your CSS rules matched the exercise requirements.", tr: "CSS kurallarınız alıştırma gereksinimleriyle eşleşti." } };
}
