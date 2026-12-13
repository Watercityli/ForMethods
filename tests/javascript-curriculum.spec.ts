import { test, expect } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { JAVASCRIPT_LESSONS } from "../src/curriculum/lessons/javascript";
import { loadCurriculum } from "../src/curriculum/registry";
import { publicPath } from "../src/lib/base-path";

test("all authored JavaScript examples and practice solutions execute in real isolated Workers", async ({ page }, testInfo) => {
  await page.goto(publicPath("/javascript/playground"));
  const programs = JAVASCRIPT_LESSONS.flatMap(lesson => [
    ...lesson.examples.filter(example => example.executable).map(example => ({ id: `${lesson.id}/${example.id}`, code: example.code, output: example.expectedOutput!.value })),
    ...(lesson.practice && !lesson.practice.reviewReason ? [{ id: `${lesson.id}/practice`, code: lesson.practice.solution, output: lesson.practice.expectedOutput! }] : []),
  ]);
  expect(programs).toHaveLength(236);
  const results = await page.evaluate(async ({ programs, url }) => {
    const results: { id: string; expected: string; stdout: string; stderr: string; error: string }[] = [];
    for (const program of programs) {
      const worker = new Worker(url);
      try {
        const result = await new Promise<{ stdout: string; stderr: string; error: string }>((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error(`Timeout: ${program.id}`)), 5000);
          worker.onerror = event => { clearTimeout(timeout); reject(new Error(event.message)); };
          worker.onmessage = ({ data }) => { if (data.type === "done" && data.token === program.id) { clearTimeout(timeout); resolve(data); } };
          worker.postMessage({ token: program.id, code: program.code });
        });
        results.push({ id: program.id, expected: program.output, ...result });
      } finally { worker.terminate(); }
    }
    return results;
  }, { programs, url: publicPath("/javascript-worker.js") });
  const report = testInfo.outputPath("authored-worker-results.json");
  await writeFile(report, JSON.stringify(results, null, 2));
  await testInfo.attach("Actual Chromium Worker corpus", { path: report, contentType: "application/json" });
  for (const result of results) {
    expect(result.error, result.id).toBe(""); expect(result.stderr, result.id).toBe("");
    expect(result.stdout.replace(/\n$/, ""), result.id).toBe(result.expected);
  }
});

test("unified JavaScript Learn, Explore, legacy progress and shared Python/C++ timelines", async ({ page, context, baseURL }, testInfo) => {
  const js = await loadCurriculum("javascript");
  await context.addInitScript(() => {
    if (window !== window.top || localStorage.getItem("formethods:v2")) return;
    localStorage.setItem("formethods:v2", JSON.stringify({ locale: "en", programmingLanguage: "javascript", learned: ["javascript:array:map", "javascript:array:map", "javascript:foundations:let-const", "list-append", "cpp:vector:push_back"], saved: ["javascript:array:map", "list-append"], recent: ["javascript:array:map", "javascript:foundations:let-const"] }));
    localStorage.setItem("theme", "dark");
  });
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  page.on("response", response => { if (response.url().startsWith(baseURL!) && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  async function go(route: string) {
    const response = await page.goto(baseURL + route); expect(response?.status()).toBe(200);
    if (process.env.EXPECTED_BUILD_ID) expect(await response!.text()).toContain(process.env.EXPECTED_BUILD_ID);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await go("/javascript");
  await expect(page.locator("h1")).toBeVisible();
  await go("/javascript/learn");
  await page.locator('.curriculum-track-pill[data-track="all"]').click();
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("max", "133");
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", "2");
  await expect(page.locator(".progress-panel a")).toHaveAttribute("href", publicPath("/javascript/lessons/programming"));
  await expect(page.locator(".chapter-number")).toHaveText(js.chapters.map((_, index) => String(index + 1).padStart(2, "0")));
  await expect(page.locator(".learning-section summary strong")).toHaveText(js.chapters.map(chapter => chapter.title.en));
  expect(await page.locator(".learning-step").evaluateAll(nodes => nodes.map(node => node.getAttribute("data-topic-id")))).toEqual(js.topics.map(topic => topic.id));
  await page.screenshot({ path: testInfo.outputPath("learn-en-dark.png") });
  await go("/javascript/array/map");
  await expect(page.locator(".save-button")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".curriculum-completion-track")).toHaveAttribute("value", "2");
  await go("/javascript/lessons/let-const");
  await expect(page.locator(".completion-panel button")).toHaveAttribute("aria-pressed", "true");
  await go("/javascript/lessons/functions");
  await page.locator(".save-button").click(); await page.locator(".completion-panel button").click();
  await expect(page.locator(".curriculum-completion-track")).toHaveAttribute("value", "3");
  const topic = js.topics.find(topic => topic.slug === "functions")!;
  const position = js.topics.indexOf(topic);
  await expect(page.locator(".lesson-navigation a").first()).toHaveAttribute("href", publicPath(js.topics[position - 1].href));
  await expect(page.locator(".lesson-navigation a").last()).toHaveAttribute("href", publicPath(js.topics[position + 1].href));
  await page.reload();
  await expect(page.locator(".completion-panel button")).toHaveAttribute("aria-pressed", "true");
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2")!));
  expect(saved.learned).toEqual(expect.arrayContaining(["javascript:array:map", "javascript:foundations:let-const", topic.id, "list-append", "cpp:vector:push_back"]));
  expect(saved.saved).toEqual(expect.arrayContaining(["javascript:array:map", "list-append", topic.id])); expect(saved.recent[0]).toBe(topic.id);
  await go("/javascript/explore");
  await expect(page.locator(".method-grid .method-card")).toHaveCount(133);
  await page.locator(".filter-row").getByRole("button", { name: "Browser platform", exact: true }).click();
  await expect(page.locator(".method-grid .method-card")).toHaveCount(9);
  await go("/javascript/explore?q=closure");
  await expect(page.locator(`.method-card[href="${publicPath("/javascript/lessons/closures")}"]`)).toBeVisible();
  await page.locator(".language-trigger").click(); await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  await page.locator(".theme-toggle").click(); await page.setViewportSize({ width: 390, height: 844 });
  await go("/javascript/learn");
  await page.locator('.curriculum-track-pill[data-track="all"]').click();
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.locator(".theme-toggle")).toHaveAttribute("data-theme", "light");
  await expect(page.locator(".learning-section summary strong")).toHaveText(js.chapters.map(chapter => chapter.title.tr));
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", "3");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("learn-tr-light-mobile.png") });
  for (const [route, technology, total] of [["/learn", "python", 144], ["/cpp/learn", "cpp", 217]] as const) {
    const curriculum = await loadCurriculum(technology); await go(route);
    await page.locator('.curriculum-track-pill[data-track="all"]').click();
    await expect(page.locator(".learning-step")).toHaveCount(total);
    expect(await page.locator(".learning-step").evaluateAll(nodes => nodes.map(node => node.getAttribute("data-topic-id")))).toEqual(curriculum.topics.map(topic => topic.id));
    await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", "1");
  }
  expect(errors).toEqual([]);
});

test("representative bilingual JavaScript lessons preserve the shared practice workspace and honest hosts", async ({ page, context, baseURL }, testInfo) => {
  test.setTimeout(180_000);
  await context.addInitScript(() => {
    if (!localStorage.getItem("formethods:v2")) {
      localStorage.setItem("formethods:v2", JSON.stringify({ locale: "en", programmingLanguage: "javascript" })); localStorage.setItem("theme", "dark");
    }
  });
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  page.on("response", response => { if (response.url().startsWith(baseURL!) && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  const slugs = ["programming", "first-output", "let-const", "equality-and-identity", "conditions", "for-loops", "functions", "array-basics", "object-basics", "closures", "async-await", "dom-selection-and-content", "esm-exports-imports", "proxy-and-reflect", "project-architecture"];
  for (const locale of ["en", "tr"] as const) {
    await page.setViewportSize(locale === "en" ? { width: 1440, height: 900 } : { width: 390, height: 844 });
    if (locale === "tr") { await page.locator(".language-trigger").click(); await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click(); await page.locator(".theme-toggle").click(); }
    for (const slug of slugs) {
      const lesson = JAVASCRIPT_LESSONS.find(lesson => lesson.slug === slug)!;
      const response = await page.goto(baseURL + `/javascript/lessons/${slug}`); expect(response?.status()).toBe(200);
      await expect(page.locator(".curriculum-lesson h1")).toHaveText(lesson.title[locale]);
      await expect(page.locator(".lesson-disclosure")).not.toHaveAttribute("open", "");
      await expect(page.locator(".example-tabs button")).toHaveCount(2);
      const runnable = lesson.examples[0].executable;
      await expect(page.locator(".editor-panel .editor-source textarea")).toHaveCount(runnable ? 1 : 0);
      if (runnable) {
        const editor = page.locator(".editor-panel .editor-source textarea");
        await expect(editor).toHaveValue(lesson.examples[0].code);
        await page.locator(".example-tabs button").nth(1).click(); await expect(editor).toHaveValue(lesson.examples[1].code);
        if (lesson.practice) {
          const practice = page.locator(".lesson-practice"); await practice.getByRole("button").first().click();
          await expect(editor).toHaveValue(lesson.practice.code); await expect(editor).toBeFocused();
          await practice.locator("details summary").first().click(); await expect(practice.locator("details").first()).toHaveAttribute("open", "");
          await practice.locator("details summary").last().click(); await expect(practice.locator("details pre")).toHaveText(lesson.practice.solution);
        }
        if (["first-output", "async-await", "proxy-and-reflect"].includes(slug)) {
          await editor.fill(lesson.examples[0].code); await page.locator(".editor-panel .sandbox-toolbar").getByRole("button", { name: locale === "en" ? "Run code" : "Kodu çalıştır", exact: true }).click();
          await expect(page.locator(".javascript-sandbox")).toHaveAttribute("data-status", "success");
          await expect(page.locator(".output-content")).toContainText(lesson.examples[0].expectedOutput!.value);
        }
      } else {
        await expect(page.locator(".editor-panel [role=status]")).toContainText(locale === "en" ? "Read-only" : "Salt okunur");
        await expect(page.locator(".editor-panel button")).toHaveCount(0);
        await expect(page.locator(".example-panel")).toContainText(lesson.examples[0].expectedBehavior![locale]);
      }
      const geometry = await page.locator(".practice-layout").evaluate(layout => {
        const left = layout.querySelector(".lesson-learning-panel")!.getBoundingClientRect(), right = layout.querySelector(".editor-panel")!.getBoundingClientRect();
        return { ratio: left.width / right.width, stacked: left.bottom <= right.top, overflow: document.documentElement.scrollWidth > innerWidth + 1 };
      });
      expect(geometry.overflow).toBe(false);
      if (locale === "en") expect(geometry.ratio).toBeCloseTo(2 / 3, 1); else expect(geometry.stacked).toBe(true);
      if (["first-output", "esm-exports-imports", "proxy-and-reflect"].includes(slug)) {
        await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); window.scrollTo(0, 0); });
        await page.screenshot({ path: testInfo.outputPath(`${slug}-${locale}.png`), fullPage: true });
      }
    }
  }
  expect(errors).toEqual([]);
});
