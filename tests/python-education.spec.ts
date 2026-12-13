import type { Page } from "@playwright/test";
import { test, expect, publicPath } from "./fixtures";
import { loadCurriculum } from "../src/curriculum/registry";
import { getTopicDetail } from "../src/curriculum/detail-loaders";
import { getLearningContext, searchCurriculum } from "../src/curriculum/selectors";
import { messages } from "../src/lib/i18n";
import compatibility from "../src/curriculum/legacy-compatibility.json";

const browserErrors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  browserErrors.set(page, errors);
  page.on("pageerror", error => errors.push(error.message));
});
test.afterEach(async ({ page }) => {
  expect(browserErrors.get(page), "Python education must not introduce browser or hydration errors").toEqual([]);
});

const initialPath = [
  "python:introduction:programming",
  "python:introduction:first-program",
  "python:introduction:execution",
  "python:syntax:comments",
  "python:foundations:variables",
  "python:foundations:basic-types",
  "python:types:arithmetic",
  "python:types:conversions",
  "python:io:input",
  "python:foundations:printing",
];

test("absolute beginners encounter source, print, syntax and values before collection methods", async () => {
  const curriculum = await loadCurriculum("python");
  expect(curriculum.topics.slice(0, initialPath.length).map(topic => topic.id)).toEqual(initialPath);
  const positions = new Map(curriculum.topics.map((topic, index) => [topic.id, index]));
  for (const topic of curriculum.topics) {
    for (const prerequisite of topic.prerequisites) expect(positions.get(prerequisite), `${prerequisite} before ${topic.id}`).toBeLessThan(positions.get(topic.id)!);
  }
  for (const [category, lessonId, legacyId] of [
    ["list", "python:list:list-basics", "list-append"],
    ["dict", "python:dict:dictionary-basics", "dict-get"],
    ["str", "python:str:string-basics", "str-split"],
    ["set", "python:set:set-basics", "set-add"],
    ["tuple", "python:tuple:tuple-basics", "tuple-count"],
  ]) {
    const categoryTopics = curriculum.topics.filter(topic => topic.category === category);
    expect(categoryTopics[0]?.id).toBe(lessonId);
    expect(positions.get(lessonId)).toBeLessThan(positions.get(legacyId)!);
  }
  const first = await getTopicDetail(initialPath[0]);
  expect(first?.examples[0].code).toBe('print("Hello, World!")');
  expect(first?.examples[0].expectedOutput?.value).toBe("Hello, World!");
  for (const id of initialPath) {
    const detail = await getTopicDetail(id);
    expect(detail?.lesson, id).toBeDefined();
    for (const language of ["en", "tr"] as const) {
      expect(detail!.lesson!.what[language].length).toBeGreaterThan(150);
      expect(detail!.lesson!.why[language].length).toBeGreaterThan(150);
      expect(detail!.lesson!.how[language].length).toBeGreaterThan(150);
      expect(detail!.lesson!.commonMistakes.length).toBeGreaterThanOrEqual(2);
      expect(searchCurriculum(curriculum, detail!.lesson!.title[language], language).some(hit => hit.topic.id === id)).toBe(true);
    }
  }
});

test("a new learner starts at Hello World, runs it and advances through the introductory chapter", async ({ page }) => {
  const curriculum = await loadCurriculum("python");
  const first = curriculum.topics[0];
  await page.goto(publicPath("/learn"));
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", "0");
  await expect(page.locator(".learning-step[data-current=true]")).toHaveAttribute("data-topic-id", first.id);
  const resume = page.locator(".progress-panel .button.primary");
  await expect(resume).toHaveAttribute("href", publicPath(first.href));
  await resume.focus();
  await page.keyboard.press("Enter");
  const lesson = page.locator(".curriculum-lesson");
  await expect(lesson.locator("h1")).toHaveText(first.title.en);
  const editor = lesson.locator(".editor-panel .editor-source textarea");
  await expect(editor).toHaveValue('print("Hello, World!")');
  await lesson.locator(".editor-panel").getByRole("button", { name: "Run code", exact: true }).click();
  await expect(lesson.locator(".sandbox")).toHaveAttribute("data-status", "success", { timeout: 30_000 });
  await expect(lesson.locator(".output-content pre").first()).toHaveText("Hello, World!");
  await lesson.locator(".completion-panel button").click();
  await expect(lesson.locator(".completion-panel button")).toHaveAttribute("aria-pressed", "true");
  const context = getLearningContext(curriculum, first.id)!;
  await expect(lesson.locator(".lesson-navigation a").last()).toHaveAttribute("href", publicPath(context.next!.href));
  await lesson.locator(".lesson-navigation a").last().click();
  await expect(page.locator(".curriculum-lesson h1")).toHaveText(context.next!.title.en);
  await expect(page.locator(".curriculum-lesson .lesson-reading").last()).toContainText('print("Hello")');
  await expect(page.locator(".curriculum-lesson .lesson-reading").last()).toContainText("NameError");
  const syntax = page.locator(".curriculum-lesson .signature-row code");
  expect(await syntax.evaluate(node => getComputedStyle(node).whiteSpace)).toBe("pre-wrap");
  expect(await syntax.textContent()).toContain("\n");
  await page.goto(publicPath("/learn"));
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", "1");
  await expect(page.locator(".progress-panel .button.primary")).toHaveAttribute("href", publicPath(context.next!.href));
});

test("practice loads with focus, resets its own draft and checks a real solution in EN/TR", async ({ page }) => {
  const curriculum = await loadCurriculum("python");
  const topic = curriculum.topics.find(item => item.id === "python:introduction:programming")!;
  const detail = await getTopicDetail(topic.id);
  const practice = detail!.lesson!.practice!;
  for (const locale of ["en", "tr"] as const) {
    await page.goto(publicPath(topic.href));
    await page.evaluate(({ locale }) => {
      const previous = JSON.parse(localStorage.getItem("formethods:v2") || "{}");
      localStorage.setItem("formethods:v2", JSON.stringify({ ...previous, locale, programmingLanguage: "python" }));
      localStorage.setItem("theme", locale === "en" ? "dark" : "light");
    }, { locale });
    await page.reload();
    await page.setViewportSize({ width: locale === "en" ? 390 : 1440, height: 900 });
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    const lesson = page.locator(".curriculum-lesson");
    const challenge = lesson.locator(".challenge");
    const editor = lesson.locator(".editor-panel .editor-source textarea");
    await expect(challenge.locator("h3")).toHaveText(practice.prompt[locale]);
    await challenge.getByRole("button", { name: new RegExp(messages[locale].loadChallenge) }).focus();
    await page.keyboard.press("Enter");
    await expect(editor).toHaveValue(practice.code);
    await expect(editor).toBeFocused();
    await editor.fill('print("Changed draft")');
    await lesson.locator(".editor-panel").getByRole("button", { name: messages[locale].reset, exact: true }).click();
    await expect(editor).toHaveValue(practice.code);
    await expect(lesson.locator(".sandbox")).toHaveAttribute("data-status", "idle");
    const solution = challenge.locator("details").filter({ hasText: locale === "en" ? "One possible solution" : "Olası bir çözüm" });
    await solution.locator("summary").click();
    await expect(solution.locator("pre code")).toHaveText(practice.solution);
    await editor.fill(practice.solution);
    await editor.press("Control+Enter");
    await expect(lesson.locator(".sandbox")).toHaveAttribute("data-status", "success", { timeout: 30_000 });
    await expect(lesson.locator(".output-content pre").first()).toHaveText(practice.expectedOutput!);
    await challenge.getByRole("button", { name: locale === "en" ? "Check solution" : "Çözümü kontrol et", exact: true }).click();
    await expect(challenge.locator(".practice-validation")).toHaveAttribute("data-practice-status", "passed", { timeout: 30_000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("unsupported input stays read-only and cannot be injected into the browser runtime", async ({ page }) => {
  const curriculum = await loadCurriculum("python");
  const topic = curriculum.topics.find(item => item.id === "python:modules:packages-and-projects")!;
  const detail = await getTopicDetail(topic.id);
  const runtimeRequests: string[] = [];
  page.on("request", request => {
    if (/\/pyodide\/|\/python-worker\.js/.test(request.url())) runtimeRequests.push(request.url());
  });
  for (const locale of ["en", "tr"] as const) {
    await page.goto(publicPath(topic.href));
    await page.evaluate(locale => localStorage.setItem("formethods:v2", JSON.stringify({ locale, programmingLanguage: "python", learned: [], saved: [], recent: [] })), locale);
    await page.reload();
    const lesson = page.locator(".curriculum-lesson");
    await expect(lesson.locator(".editor-panel [role=status]")).toContainText(locale === "en" ? "Read-only example" : "Salt okunur örnek");
    for (const example of detail!.examples) {
      expect(example.executable).toBe(false);
      expect(example.expectedOutput).toBeUndefined();
      await lesson.locator(".example-tabs").getByRole("button", { name: example.title[locale], exact: true }).click();
      await expect(lesson.locator(".editor-panel .example-code")).toHaveText(example.code);
      await expect(lesson.locator(".example-panel")).toContainText(example.expectedBehavior![locale]);
      await expect(lesson.locator("textarea")).toHaveCount(0);
      await expect(lesson.locator(".sandbox")).toHaveCount(0);
      await expect(lesson.locator(".editor-panel button")).toHaveCount(0);
      await expect(lesson.getByRole("link", { name: /Playground|Kod Alanı/ })).toHaveCount(0);
      await expect(lesson.locator(".challenge .button.primary")).toHaveCount(0);
      await expect(lesson.locator(".challenge > p[role=status]")).toContainText(locale === "en" ? "Review-required exercise" : "İnceleme gerektiren alıştırma");
    }
    await page.goto(`${publicPath("/playground")}?example=${encodeURIComponent(topic.id)}&sample=${encodeURIComponent(detail!.examples[0].id)}`);
    await expect(page.locator(".sandbox .editor-source textarea")).not.toHaveValue(detail!.examples[0].code);
    await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "idle");
  }
  expect(runtimeRequests).toEqual([]);
});

test("the previous 91-topic state preserves progress, favorites and history while the new chapter completes", async ({ page }) => {
  const curriculum = await loadCurriculum("python");
  const previousIds = [...compatibility.python.map(entry => entry.id), "python:foundations:variables", "python:foundations:basic-types", "python:foundations:printing"];
  expect(new Set(previousIds).size).toBe(91);
  const other = "javascript:array:map", future = "python:future:preserved";
  const state = {
    locale: "en", programmingLanguage: "python",
    learned: [...previousIds, other, future], saved: [...previousIds, other, future],
    recent: ["list-append", "python:foundations:variables", other, "dict-get", "str-split", "set-add"],
  };
  await page.addInitScript(state => {
    if (!localStorage.getItem("formethods:v2")) localStorage.setItem("formethods:v2", JSON.stringify(state));
  }, state);
  await page.goto(publicPath("/learn"));
  await page.locator('.curriculum-track-pill[data-track="all"]').click();
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", "91");
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("max", String(curriculum.topics.length));
  await expect(page.locator(".progress-panel .button.primary")).toHaveAttribute("href", publicPath(curriculum.topics[0].href));
  const completedLegacy = await page.locator(".learning-step[data-complete=true]").evaluateAll(nodes => nodes.map(node => node.getAttribute("data-topic-id")));
  expect(completedLegacy.sort()).toEqual([...previousIds].sort());
  const firstChapter = curriculum.chapters[0];
  for (const id of firstChapter.topicIds) {
    const completion = page.locator(`.learning-step[data-topic-id=${JSON.stringify(id)}] .completion`);
    await completion.focus();
    await page.keyboard.press("Space");
    await expect(completion).toHaveAttribute("aria-pressed", "true");
  }
  await expect(page.locator(`.learning-section[data-chapter=${JSON.stringify(firstChapter.id)}] summary code`)).toHaveText(`${firstChapter.topicIds.length}/${firstChapter.topicIds.length}`);
  await page.reload();
  await page.locator('.curriculum-track-pill[data-track="all"]').click();
  const next = curriculum.topics.find(topic => ![...previousIds, ...firstChapter.topicIds].includes(topic.id))!;
  await expect(page.locator(".progress-panel .button.primary")).toHaveAttribute("href", publicPath(next.href));
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", String(91 + firstChapter.topicIds.length));
  let persisted = await page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2")!));
  expect(persisted.learned).toEqual(expect.arrayContaining(state.learned));
  expect(persisted.saved).toEqual(state.saved);
  expect(persisted.recent).toEqual(state.recent);
  await page.goto(publicPath("/explore?saved=1"));
  await expect(page.locator(".method-grid .method-card")).toHaveCount(91);
  await page.goto(publicPath(curriculum.topics[0].href));
  await page.locator(".curriculum-lesson .save-button").click();
  await page.reload();
  await expect(page.locator(".curriculum-lesson .save-button")).toHaveAttribute("aria-pressed", "true");
  persisted = await page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2")!));
  expect(persisted.saved).toEqual(expect.arrayContaining([...state.saved, curriculum.topics[0].id]));
  expect(persisted.recent[0]).toBe(curriculum.topics[0].id);
  expect(persisted.recent.slice(1)).toEqual(state.recent.slice(0, 5));
  await page.goto(publicPath("/"));
  await expect(page.locator(".resume-next")).toHaveAttribute("href", publicPath(next.href));
  await expect(page.locator(`.recent-section a[href=${JSON.stringify(publicPath(curriculum.topics[0].href))}]`)).toHaveCount(1);
});

test("legacy completed-methods storage and all 88 original URLs remain usable", async ({ page, request }) => {
  test.setTimeout(180_000);
  const curriculum = await loadCurriculum("python");
  expect(compatibility.python).toHaveLength(88);
  for (let start = 0; start < compatibility.python.length; start += 4) {
    await Promise.all(compatibility.python.slice(start, start + 4).map(async entry => {
      const topic = curriculum.topics.find(item => item.id === entry.id);
      expect(topic?.href, entry.id).toBe(entry.href);
      expect(topic?.contentSource).toBe("legacy");
      expect(await getTopicDetail(entry.id)).toBeDefined();
      const response = await request.get(publicPath(entry.href));
      expect(response.status(), entry.href).toBe(200);
    }));
  }
  const completed = compatibility.python.map(entry => entry.id);
  await page.addInitScript(completed => {
    if (!localStorage.getItem("formethods:v2")) localStorage.setItem("formethods:completed-methods", JSON.stringify(completed));
  }, completed);
  await page.goto(publicPath("/learn"));
  await page.locator('.curriculum-track-pill[data-track="all"]').click();
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", "88");
  await expect(page.locator(".progress-panel .button.primary")).toHaveAttribute("href", publicPath(curriculum.topics[0].href));
  for (const id of ["list-append", "dict-get", "str-split", "set-add", "tuple-count"]) {
    const topic = curriculum.topics.find(item => item.id === id)!;
    await page.goto(publicPath(topic.href));
    await expect(page.locator(".completion-panel button")).toHaveAttribute("aria-pressed", "true");
  }
  const migrated = await page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2")!));
  expect(migrated.learned).toEqual(completed);
  await page.goto(publicPath("/learn"));
  await page.locator('.curriculum-track-pill[data-track="all"]').click();
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", "88");
});
