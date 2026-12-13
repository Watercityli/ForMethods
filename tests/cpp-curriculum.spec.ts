import { test, expect, publicPath } from "./fixtures";
import { CPP_LESSONS } from "../src/curriculum/lessons/cpp";
import { CPP_ENTRIES } from "../src/data/cpp/catalog";
import { loadCurriculum } from "../src/curriculum/registry";
import { getTopicDetail } from "../src/curriculum/detail-loaders";
import { getLessonPage, getPlaygroundExample } from "../src/lib/curriculum-page";
import { writeFile } from "node:fs/promises";

test("C++ authored identities, detail projections, explicit limitations and legacy reference routes", async () => {
  const data = await loadCurriculum("cpp");
  expect(data.topics).toHaveLength(CPP_LESSONS.length + 121);
  expect(new Set(data.chapters.flatMap(chapter => chapter.topicIds)).size).toBe(data.topics.length);
  for (const lesson of CPP_LESSONS) {
    const detail = await getTopicDetail(lesson.id);
    expect(detail?.lesson).toBe(lesson);
    const page = await getLessonPage("cpp", lesson.slug);
    expect(page?.context.topicIds).toHaveLength(data.topics.length);
    expect(page?.prerequisites.map(item => item.id)).toEqual(lesson.prerequisites);
    expect(page?.context.topic).not.toHaveProperty("search");
    const first = lesson.examples[0];
    expect((await getPlaygroundExample("cpp", lesson.id))?.example.stdin).toBe(first.stdin);
    if (!first.executable) expect(await getPlaygroundExample("cpp", lesson.id)).toBeUndefined();
  }
  for (const original of CPP_ENTRIES) {
    const topic = data.topics.find(topic => topic.id === original.id)!;
    expect(topic.href).toBe(`/cpp/${original.category}/${original.slug}`);
    expect((await getTopicDetail(original.id))?.examples[0].code).toBe(original.code);
  }
});

test("all runnable C++ authored examples and practice solutions execute in the pinned real browser compiler", async ({ page }, testInfo) => {
  test.setTimeout(600000);
  await page.goto(publicPath("/cpp"));
  const programs = CPP_LESSONS.flatMap(lesson => [
    ...lesson.examples.filter(example => example.executable).map(example => ({ id: `${lesson.id}/${example.id}`, code: example.code, stdin: example.stdin ?? "", expected: example.expectedOutput!.value })),
    ...(lesson.practice && lesson.examples.some(example => example.executable) && !lesson.practice.reviewReason
      ? [{ id: `${lesson.id}/practice`, code: lesson.practice.solution, stdin: lesson.practice.stdin ?? "", expected: lesson.practice.expectedOutput }]
      : []),
  ]);
  const results = await page.evaluate(async ({ programs, workerUrl }) => {
    const worker = new Worker(workerUrl);
    const rows = [];
    try {
      for (const [id, program] of programs.entries()) {
        const result = await new Promise<{ status: string; stdout: string; diagnostics?: string }>((resolve, reject) => {
          const timer = setTimeout(() => reject(Error(`${program.id}: compiler timeout`)), 60000);
          worker.onerror = event => { clearTimeout(timer); reject(Error(event.message)); };
          worker.onmessage = ({ data }) => {
            if (data.id === id && data.type === "result") { clearTimeout(timer); resolve(data); }
          };
          worker.postMessage({ id, code: program.code, stdin: program.stdin });
        });
        rows.push({ ...result, id: program.id, expected: program.expected });
      }
    } finally { worker.terminate(); }
    return rows;
  }, { programs, workerUrl: publicPath("/cpp-worker.js") });
  const report = testInfo.outputPath("cpp-authored-execution.json");
  await writeFile(report, JSON.stringify(results, null, 2));
  await testInfo.attach("real-compiler-results", { path: report, contentType: "application/json" });
  for (const result of results) {
    expect(result.status, `${result.id}: ${result.diagnostics}`).toBe("success");
    expect(result.stdout.replace(/\r\n/g, "\n"), result.id).toBe(result.expected);
  }
});

test("C++ beginner-to-modern reading, stdin/practice/reset, progress, discovery and EN/TR responsive themes", async ({ page, context }, testInfo) => {
  test.setTimeout(180000);
  await context.addInitScript(() => {
    if (window !== window.top) return;
    if (localStorage.getItem("formethods:v2")) return;
    localStorage.setItem("formethods:v2", JSON.stringify({ locale: "en", programmingLanguage: "cpp", learned: ["cpp:vector:push_back", "list-append"], saved: ["cpp:vector:push_back"], recent: ["cpp:vector:push_back"] }));
    localStorage.setItem("theme", "dark");
  });
  const errors: string[] = [], bad: string[] = [], runtimeRequests: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  page.on("response", response => { if (response.status() >= 400) bad.push(`${response.status()} ${response.url()}`); });
  page.on("request", request => { if (/cpp-runtime\//.test(request.url())) runtimeRequests.push(request.url()); });
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const slug of ["programming", "first-program", "cout-values", "cin-numbers", "conditions", "for-loops", "functions", "arrays", "strings", "classes", "concepts-and-requires"]) {
    const lesson = CPP_LESSONS.find(lesson => lesson.slug === slug)!;
    expect((await page.goto(publicPath(`/cpp/lessons/${slug}`)))?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText(lesson.title.en);
    await expect(page.locator(".practice-layout .cpp-editor")).toBeVisible();
    await expect(page.locator(".lesson-disclosure")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    if (slug === "first-program") await page.screenshot({ path: testInfo.outputPath("beginner-desktop-dark-en.png"), fullPage: true });
  }
  expect(runtimeRequests.length, "Compiler pre-warms in background").toBeGreaterThan(0);
  await page.goto(publicPath("/cpp/lessons/cin-numbers"));
  await expect(page.locator("progress.curriculum-completion-track")).toHaveAttribute("value", "1");
  await expect(page.locator("progress.curriculum-completion-track")).toHaveAttribute("max", String(CPP_LESSONS.length + 121));
  const run = page.getByRole("button", { name: "Run code", exact: true });
  const status = page.locator(".cpp-runtime-status");
  await expect(page.locator(".cpp-input")).not.toHaveAttribute("open", "");
  await page.locator(".cpp-input > summary").click();
  await page.locator('.input-mode-btn[data-mode="predefined"]').click();
  await expect(page.locator(".cpp-input textarea")).toHaveValue("8\n");
  await run.click();
  await expect(status).toHaveAttribute("data-status", "success", { timeout: 60000 });
  await expect(page.locator(".cpp-stdout")).toHaveText("16");
  await page.locator('.input-mode-btn[data-mode="interactive"]').click();
  await run.click();
  await expect(status).toHaveAttribute("data-status", "waiting", { timeout: 60000 });
  await page.locator(".terminal-input textarea").fill("21");
  await page.locator(".terminal-input textarea").press("Enter");
  await expect(status).toHaveAttribute("data-status", "success", { timeout: 60000 });
  await expect(page.locator('.terminal-transcript [data-terminal-stream="stdout"]')).toHaveText("42");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.locator(".terminal-input:visible")).toHaveCount(0);
  await page.locator('.input-mode-btn[data-mode="predefined"]').click();
  await expect(page.locator(".cpp-input textarea")).toHaveValue("8\n");
  await page.getByRole("button", { name: /^Try the challenge/ }).click();
  await expect(page.locator(".cpp-input")).toHaveAttribute("open", "");
  await run.click();
  await expect(page.locator(".cpp-stdout")).toHaveText("0"); // Actual starter, never the reference answer.
  await page.locator(".completion-panel button").click();
  await expect(page.locator("progress.curriculum-completion-track")).toHaveAttribute("value", "2");
  await page.getByRole("button", { name: "Save lesson", exact: true }).click();
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2")!));
  expect(state.learned).toEqual(expect.arrayContaining(["list-append", "cpp:vector:push_back", "cpp:io:cin-numbers"]));
  expect(state.saved).toEqual(expect.arrayContaining(["cpp:vector:push_back", "cpp:io:cin-numbers"]));
  expect(state.recent).toContain("cpp:io:cin-numbers");
  await page.reload();
  await expect(page.locator(".completion-panel button")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".lesson-navigation a").last()).toHaveAttribute("href", publicPath("/cpp/lessons/words-and-lines"));
  await page.goto(publicPath("/cpp/explore"));
  const search = page.getByRole("textbox", { name: "Search C++ topics" });
  await search.fill("cin");
  await page.getByRole("link", { name: /Read numbers with cin/ }).first().click();
  await expect(page.locator("h1")).toHaveText("Read numbers with cin");
  await page.locator(".language-trigger").click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await page.locator(".theme-toggle").click();
  await expect(page.locator(".theme-toggle")).toHaveAttribute("data-theme", "light");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("h1")).toHaveText("cin ile sayı okuyun");
  await expect(page.getByRole("button", { name: "Kodu çalıştır", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("stdin-mobile-light-tr.png"), fullPage: true });
  await page.goto(publicPath("/cpp/learn"));
  await expect(page.getByRole("link", { name: /Program nedir/ }).first()).toBeVisible();
  await page.goto(publicPath("/cpp/lessons/exceptions"));
  await expect(page.getByRole("button", { name: "Kodu çalıştır", exact: true })).toHaveCount(0);
  await expect(page.locator(".editor-panel [role=status]")).toContainText("Salt okunur");
  await page.goto(publicPath("/cpp/vector/push_back"));
  await expect(page.locator("h1")).toContainText("push_back");
  expect(errors).toEqual([]);
  expect(bad).toEqual([]);
});
