import type { Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { test, expect, publicPath } from "./fixtures";
import { PYTHON_LESSONS } from "../src/curriculum/lessons/python";
import { JAVASCRIPT_LESSONS } from "../src/curriculum/lessons/javascript";
import { loadCurriculum } from "../src/curriculum/registry";
import { getLearningContext } from "../src/curriculum/selectors";
import { getLessonPresentation, getLessonParagraphs } from "../src/curriculum/lesson-presentation";
import type { CurriculumLesson } from "../src/curriculum/types";
import { messages } from "../src/lib/i18n";

const failures = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  failures.set(page, errors);
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  page.on("response", response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
});
test.afterEach(async ({ page }) => {
  expect(failures.get(page), "Lessons must not introduce failed requests, console or hydration errors").toEqual([]);
});

async function appearance(page: Page, locale: "en" | "tr", theme: "dark" | "light", technology = "python") {
  await page.evaluate(({ locale, theme, technology }) => {
    const previous = JSON.parse(localStorage.getItem("formethods:v2") || "{}");
    localStorage.setItem("formethods:v2", JSON.stringify({ ...previous, locale, programmingLanguage: technology }));
    localStorage.setItem("theme", theme);
  }, { locale, theme, technology });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(page.locator(".theme-toggle")).toHaveAttribute("data-theme", theme);
}

async function assertProse(page: Page, lesson: CurriculumLesson, locale: "en" | "tr") {
  const article = page.locator(".curriculum-lesson");
  const presentation = getLessonPresentation(lesson);
  const expanded = await article.locator(".lesson-explanation-toggle").getAttribute("aria-expanded") === "true";
  const essential = [presentation.introduction, ...(presentation.before ?? []).map(block => block.source)];
  for (const field of ["what", "why", "how"] as const) {
    for (const [index, original] of lesson[field][locale].split("\n\n").entries()) {
      const paragraph = article.locator(`[data-source-field=${field}][data-source-paragraph="${index}"]`);
      await expect(paragraph, `${lesson.id}/${locale}/${field}/${index}: one complete paragraph`).toHaveCount(1);
      await expect(paragraph).toHaveText(original);
      const visible = expanded || essential.some(ref => ref.field === field && ref.paragraphs.includes(index));
      if (visible) await expect(paragraph).toBeVisible();
      else await expect(paragraph).toBeHidden();
    }
  }
  for (const block of [...(presentation.before ?? []), ...presentation.after]) {
    await expect(article.getByRole("heading", { name: block.title[locale], exact: true, includeHidden: true })).toHaveCount(1);
  }
}

test("all 47 authored presentations retain every EN/TR source paragraph and reject invalid references", async () => {
  const result = execFileSync(process.execPath, [path.resolve("scripts/validate-lesson-presentation.cjs")], { encoding: "utf8" });
  expect(result).toContain("PASS: 56 Python authored presentations");
  expect(result).toContain("11 invalid editorial fixtures rejected");
  const curriculum = await loadCurriculum("python");
  expect(curriculum.topics).toHaveLength(144);
  expect(curriculum.topics.filter(topic => topic.contentSource === "legacy")).toHaveLength(88);
  expect(curriculum.topics.filter(topic => topic.contentSource === "lesson").map(topic => topic.id).sort()).toEqual(PYTHON_LESSONS.map(lesson => lesson.id).sort());
  for (const topic of curriculum.topics) {
    expect(topic).not.toHaveProperty("presentation");
    expect(topic).not.toHaveProperty("what");
    expect(topic).not.toHaveProperty("how");
  }
});

test("all 47 authored routes render complete localized reading, examples and unchanged navigation", async ({ page }) => {
  test.setTimeout(360_000);
  const curriculum = await loadCurriculum("python");
  for (const locale of ["en", "tr"] as const) {
    await page.goto(publicPath("/lessons/programming"));
    await appearance(page, locale, locale === "en" ? "dark" : "light");
    for (const lesson of PYTHON_LESSONS) {
      const topic = curriculum.topics.find(topic => topic.id === lesson.id)!;
      const response = await page.goto(publicPath(topic.href));
      expect(response?.status(), `${lesson.id}: published route`).toBe(200);
      const article = page.locator(".curriculum-lesson");
      await expect(article.locator("h1")).toHaveText(lesson.title[locale]);
      await expect(article.locator(".lesson-introduction")).toBeVisible();
      const toggle = article.locator(".lesson-explanation-toggle");
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await assertProse(page, lesson, locale);
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await assertProse(page, lesson, locale);
      await expect(article.locator(".gotchas li")).toHaveText(lesson.commonMistakes.map(mistake => mistake[locale]));
      for (const mistake of await article.locator(".gotchas li").all()) await expect(mistake).toBeVisible();
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(article.locator(".example-panel .example-tabs button")).toHaveText(lesson.examples.map(example => example.title[locale]));
      const context = getLearningContext(curriculum, lesson.id)!;
      await expect(article.locator(".lesson-navigation a").first()).toHaveAttribute("href", publicPath(context.previous?.href ?? "/learn"));
      await expect(article.locator(".lesson-navigation a").last()).toHaveAttribute("href", publicPath(context.next?.href ?? "/learn"));
      if (lesson.examples[0].expectedOutput) {
        const outputReference = article.locator(".example-reference").last();
        await expect(outputReference).toContainText(locale === "en" ? "Reference output" : "Referans çıktı");
        await expect(outputReference).toContainText(lesson.examples[0].expectedOutput.value);
      }
      if (lesson.practice) {
        await expect(article.locator(".practice-layout > .lesson-learning-panel > .lesson-practice h3")).toHaveText(lesson.practice.prompt[locale]);
        await expect(article.locator(".lesson-practice")).toHaveCount(1);
      } else await expect(article.locator(".lesson-practice")).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${lesson.id}/${locale}: no horizontal page overflow`).toBe(true);
    }
  }
});

test("legacy JavaScript authors remain fully readable through the shared compatibility adapter", async ({ page }) => {
  test.setTimeout(300_000);
  const curriculum = await loadCurriculum("javascript");
  for (const locale of ["en", "tr"] as const) {
    await page.goto(publicPath(curriculum.topics.find(topic => topic.id === JAVASCRIPT_LESSONS[0].id)!.href));
    await appearance(page, locale, locale === "en" ? "dark" : "light", "javascript");
    for (const lesson of JAVASCRIPT_LESSONS) {
      const topic = curriculum.topics.find(topic => topic.id === lesson.id)!;
      await page.goto(publicPath(topic.href));
      await assertProse(page, lesson, locale);
      await page.locator(".lesson-explanation-toggle").click();
      await assertProse(page, lesson, locale);
      await page.locator(".lesson-explanation-toggle").click();
      await expect(page.locator(".curriculum-lesson h1")).toHaveText(lesson.title[locale]);
      if (lesson.examples[0].executable) {
        await expect(page.locator(".editor-panel .editor-source textarea")).toHaveValue(lesson.examples[0].code);
        if (lesson.examples[0].expectedOutput) {
          await expect(page.locator(".example-reference").last()).toContainText(locale === "en" ? "Reference output" : "Referans çıktı");
        }
      } else {
        await expect(page.locator(".editor-panel .example-code")).toHaveText(lesson.examples[0].code);
      }
    }
  }
});

const representativeIds = [
  "python:introduction:programming",
  "python:foundations:printing",
  "python:foundations:variables",
  "python:conditions:conditions",
  "python:functions:defining",
  "python:oop:classes",
];
for (const id of representativeIds) {
  test(`${id}: calm reading and 40/60 examples survive both locales, themes and four widths`, async ({ page }, testInfo) => {
    test.setTimeout(240_000);
    const curriculum = await loadCurriculum("python");
    const topic = curriculum.topics.find(topic => topic.id === id)!;
    const authored = PYTHON_LESSONS.find(lesson => lesson.id === id)!;
    for (const width of [390, 768, 1024, 1440]) {
      for (const locale of ["en", "tr"] as const) {
        for (const theme of ["dark", "light"] as const) {
          await page.setViewportSize({ width, height: 900 });
          await page.emulateMedia({ reducedMotion: "reduce" });
          await page.goto(publicPath(topic.href));
          await appearance(page, locale, theme);
          const article = page.locator(".curriculum-lesson");
          const setting = `${id}/${width}/${locale}/${theme}`;
          await assertProse(page, authored, locale);
          await expect(article.locator("h1")).toHaveCount(1);
          await expect(article.locator(".lesson-introduction")).toContainText(getLessonParagraphs(authored, getLessonPresentation(authored).introduction, locale)[0]);
          await expect(article.locator(".example-panel .lesson-panel-heading > .eyebrow")).toHaveText(`01 / ${messages[locale].examples}`);
          await expect(article.locator(".editor-panel > .eyebrow")).toHaveText(`02 / ${messages[locale].tryIt}`);
          const reading = await article.locator(".lesson-introduction").boundingBox();
          expect(reading?.width, setting).toBeLessThanOrEqual(760);
          const example = (await article.locator(".example-panel").boundingBox())!;
          const editor = (await article.locator(".editor-panel").boundingBox())!;
          if (width > 900) {
            expect(Math.abs(example.y - editor.y), setting).toBeLessThan(2);
            expect(example.width / editor.width, setting).toBeGreaterThan(0.60);
            expect(example.width / editor.width, setting).toBeLessThan(0.74);
          } else {
            expect(Math.abs(example.x - editor.x), setting).toBeLessThan(2);
            expect(Math.abs(example.width - editor.width), setting).toBeLessThan(2);
            expect(example.y, `${setting}: example must precede experimentation`).toBeLessThan(editor.y);
          }
          const copy = article.locator(".example-panel .lesson-panel-heading .copy-control");
          await copy.focus();
          await expect(copy).toBeFocused();
          expect(await copy.evaluate(node => getComputedStyle(node).outlineWidth), setting).not.toBe("0px");
          const toggle = article.locator(".lesson-explanation-toggle");
          await expect(toggle).toHaveAttribute("aria-expanded", "false");
          await expect(article.locator(".lesson-explanation-content")).toBeHidden();
          await expect(article.locator(".lesson-practice, .completion-panel").last()).toBeVisible();
          await toggle.focus();
          await page.keyboard.press("Enter");
          await expect(toggle).toHaveAttribute("aria-expanded", "true");
          await expect(article.locator(".lesson-explanation-content")).toBeVisible();
          await expect(article.locator(".lesson-explanation-content details")).toHaveCount(0);
          await page.keyboard.press("Space");
          await expect(toggle).toHaveAttribute("aria-expanded", "false");
          await expect(toggle).toBeFocused();
          await assertProse(page, authored, locale);
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), setting).toBe(true);
          if (locale === "tr" && theme === "dark" && [390, 1440].includes(width)) {
            await testInfo.attach(`${id.replaceAll(":", "-")}-${width}-${locale}-${theme}`, { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });
          }
        }
      }
    }
  });
}

test("copy, example loading, Reset, practice, favorites and completion remain one keyboard workflow", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(publicPath("/lessons/programming"));
  const lesson = PYTHON_LESSONS.find(lesson => lesson.id === "python:introduction:programming")!;
  const article = page.locator(".curriculum-lesson");
  const editor = article.locator(".editor-panel .editor-source textarea");
  const copy = article.locator(".example-panel .lesson-panel-heading .copy-control");
  await copy.focus();
  await page.keyboard.press("Enter");
  await expect(copy).toHaveAttribute("data-state", "copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(lesson.examples[0].code);
  await article.locator(".example-tabs button").nth(1).focus();
  await page.keyboard.press("Enter");
  await expect(editor).toHaveValue(lesson.examples[1].code);
  await expect(editor).toBeFocused();
  await editor.fill('print("Temporary edit")');
  await article.locator(".editor-panel").getByRole("button", { name: "Reset", exact: true }).click();
  await expect(editor).toHaveValue(lesson.examples[1].code);
  await article.locator(".lesson-practice").getByRole("button", { name: new RegExp(messages.en.loadChallenge) }).focus();
  await page.keyboard.press("Enter");
  await expect(editor).toHaveValue(lesson.practice!.code);
  await expect(editor).toBeFocused();
  await editor.fill(lesson.practice!.solution);
  await editor.press("Control+Enter");
  await expect(article.locator(".sandbox")).toHaveAttribute("data-status", "success", { timeout: 30_000 });
  await expect(article.locator(".output-content pre").first()).toHaveText(lesson.practice!.expectedOutput!);
  await article.locator(".lesson-practice").getByRole("button", { name: "Check solution", exact: true }).click();
  await expect(article.locator(".practice-validation")).toHaveAttribute("data-practice-status", "passed", { timeout: 30_000 });
  await article.locator(".save-button").focus();
  await page.keyboard.press("Space");
  await article.locator(".completion-panel button").focus();
  await page.keyboard.press("Enter");
  await page.reload();
  await expect(article.locator(".save-button")).toHaveAttribute("aria-pressed", "true");
  await expect(article.locator(".completion-panel button")).toHaveAttribute("aria-pressed", "true");
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2")!));
  expect(state.saved).toContain(lesson.id);
  expect(state.learned).toContain(lesson.id);
  expect(state.recent[0]).toBe(lesson.id);
  await article.locator(".lesson-navigation a").last().focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp("/lessons/first-program$"));
});

test("published supplementary explanations share one accessible EN/TR disclosure while the essential sequence stays visible", async ({ page }) => {
  const curriculum = await loadCurriculum("python");
  const lessons = PYTHON_LESSONS.filter(lesson => [...(lesson.presentation?.before ?? []), ...(lesson.presentation?.after ?? [])].some(block => block.kind === "details"));
  expect(lessons.length).toBeGreaterThan(0);
  for (const locale of ["en", "tr"] as const) {
    await page.goto(publicPath("/lessons/programming"));
    await appearance(page, locale, locale === "en" ? "dark" : "light");
    for (const lesson of lessons) {
      await page.goto(publicPath(curriculum.topics.find(topic => topic.id === lesson.id)!.href));
      const toggle = page.locator(".lesson-explanation-toggle");
      await expect(toggle).toHaveCount(1);
      await expect(toggle).toHaveAccessibleName(locale === "en" ? "Read detailed explanation" : "Detaylı açıklamayı oku");
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await toggle.focus();
      expect(await toggle.evaluate(node => getComputedStyle(node).outlineWidth)).not.toBe("0px");
      await page.keyboard.press("Enter");
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await expect(page.locator(".lesson-explanation-content details")).toHaveCount(0);
      for (const block of [...(lesson.presentation?.before ?? []), ...(lesson.presentation?.after ?? [])].filter(block => block.kind === "details")) {
        const section = page.locator(".lesson-reading-block").filter({ has: page.getByRole("heading", { name: block.title[locale], exact: true, level: 3 }) });
        await expect(section.locator("[data-source-field]")).toHaveText(getLessonParagraphs(lesson, block.source, locale));
        for (const paragraph of await section.locator("[data-source-field]").all()) await expect(paragraph).toBeVisible();
        await expect(page.locator(".lesson-introduction [data-source-field]").first()).toBeVisible();
        await expect(page.locator(".practice-layout .editor-panel .editor-source textarea")).toHaveCount(1);
      }
      await page.keyboard.press("Space");
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(toggle).toBeFocused();
    }
  }
});

test("unsupported host lesson preserves reference behavior without executable controls or runtime loading", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", request => { if (/\/pyodide\/|\/python-worker\.js/.test(request.url())) requests.push(request.url()); });
  await page.goto(publicPath("/lessons/packages-and-projects"));
  for (const locale of ["en", "tr"] as const) {
    await appearance(page, locale, "light");
    const article = page.locator(".curriculum-lesson");
    const authored = PYTHON_LESSONS.find(lesson => lesson.id === "python:modules:packages-and-projects")!;
    await assertProse(page, authored, locale);
    await expect(article.locator("textarea, .sandbox, .lesson-practice .button.primary, .example-reference pre")).toHaveCount(0);
    await expect(article.locator(".editor-panel [role=status]")).toContainText(locale === "en" ? "Read-only example" : "Salt okunur örnek");
    await expect(article.getByRole("link", { name: /Playground|Kod Alanı/ })).toHaveCount(0);
  }
  expect(requests).toEqual([]);
});
