import { test, expect } from "@playwright/test";
import { loadCurriculum } from "../src/curriculum/registry";
import { publicPath } from "../src/lib/base-path";

test("unified C++ timeline preserves identities, progress and navigation in EN/TR", async ({ page, context, baseURL }, testInfo) => {
  const cpp = await loadCurriculum("cpp");
  const python = await loadCurriculum("python");
  await context.addInitScript(() => {
    if (window !== window.top || localStorage.getItem("formethods:v2")) return;
    localStorage.setItem("formethods:v2", JSON.stringify({
      locale: "en", learned: ["cpp:introduction:programming", "cpp:library:iterators", "cpp:vector:push_back", "cpp:vector:push_back", "list-append"],
      saved: ["cpp:vector:push_back", "list-append"], recent: ["cpp:vector:push_back", "cpp:library:iterators"],
    }));
    localStorage.setItem("theme", "dark");
  });
  const errors: string[] = [], failures: string[] = [], runtimeRequests: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  page.on("response", response => {
    if (response.url().startsWith(baseURL!) && response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
  });
  page.on("request", request => { if (/cpp-runtime\//.test(request.url())) runtimeRequests.push(request.url()); });
  async function go(route: string) {
    const response = await page.goto(`${baseURL}${route}`);
    expect(response?.status()).toBe(200);
    if (process.env.EXPECTED_BUILD_ID) expect(await response!.text()).toContain(process.env.EXPECTED_BUILD_ID);
  }
  const section = (id: string) => page.locator(`.learning-section[data-chapter="cpp:chapter:${id}"]`);
  async function expand(id: string) {
    if (await section(id).getAttribute("open") === null) await section(id).locator("summary").click();
    await expect(section(id)).toHaveAttribute("open", "");
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await go("/cpp/learn");
  await page.locator('.curriculum-track-pill[data-track="all"]').click();
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("max", "217");
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", "3");
  await expect(page.locator(".progress-panel a")).toHaveAttribute("href", publicPath("/cpp/lessons/algorithms"));
  await expect(page.locator(".chapter-number")).toHaveText(cpp.chapters.map((_, index) => String(index + 1).padStart(2, "0")));
  await expect(page.locator(".learning-section summary strong")).toHaveText(cpp.chapters.map(chapter => chapter.title.en));
  await page.screenshot({ path: testInfo.outputPath("learn-beginning-en-dark.png") });

  await expand("memory");
  await expect(page.locator('.learning-step[data-topic-id="cpp:library:iterators"]')).toHaveAttribute("data-complete", "true");
  await expand("1");
  const retained = page.locator('.learning-step[data-topic-id="cpp:vector:push_back"]');
  await expect(retained).toHaveAttribute("data-complete", "true");
  await retained.locator("a").click();
  await expect(page.locator(".save-button")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".curriculum-completion-track")).toHaveAttribute("value", "3");
  await go("/cpp/learn");
  await page.locator('.curriculum-track-pill[data-track="all"]').click();
  await expand("1");
  await page.locator('.learning-step[data-topic-id="cpp:vector:data"] a').click();
  await expect(page).toHaveURL(`${baseURL}/cpp/vector/data`);
  await expect(page.locator(".lesson-navigation a").last()).toHaveAttribute("href", publicPath("/cpp/lessons/standard-algorithms"));
  await page.locator(".lesson-navigation a").last().click();
  await expect(page.locator("h1")).toHaveText(cpp.topics.find(topic => topic.id === "cpp:library:standard-algorithms")!.title.en);
  await expect(page.locator(".lesson-navigation a").first()).toHaveAttribute("href", publicPath("/cpp/vector/data"));
  await page.locator(".completion-panel button").click();
  await expect(page.locator(".curriculum-completion-track")).toHaveAttribute("value", "4");
  await page.locator(".lesson-navigation a").first().click();
  await expect(page).toHaveURL(`${baseURL}/cpp/vector/data`);

  await go("/cpp/learn");
  await page.locator('.curriculum-track-pill[data-track="all"]').click();
  await expand("4");
  await expect(section("4").locator(".learning-step").first()).toHaveAttribute("data-topic-id", "cpp:library:pairs-and-tuples");
  await section("4").scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath("learn-integrated-middle-en-dark.png") });
  await expand("modern");
  await expect(section("modern").locator(".learning-step")).toHaveCount(10);
  await section("modern").locator(".learning-step a").first().click();
  await expect(page).toHaveURL(`${baseURL}/cpp/lessons/function-templates`);
  await go("/cpp/learn");
  await expand("advanced");
  await expect(section("advanced").locator(".learning-step")).toHaveCount(9);
  await section("advanced").locator(".learning-step a").last().click();
  await expect(page).toHaveURL(`${baseURL}/cpp/lessons/project-structure`);
  await expect(page.locator(".lesson-navigation a").last()).toHaveAttribute("href", publicPath("/cpp/learn"));

  await go("/cpp/learn");
  await page.locator('.curriculum-track-pill[data-track="all"]').click();
  await page.locator(".language-trigger").click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  await expect(page.locator(".learning-section summary strong")).toHaveText(cpp.chapters.map(chapter => chapter.title.tr));
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", "4");
  await page.locator(".theme-toggle").click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expand("3");
  await expect(section("3").locator(".learning-step").first()).toHaveAttribute("data-topic-id", "cpp:library:standard-algorithms");
  await section("3").scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("learn-integrated-mobile-tr-light.png") });
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2")!));
  expect(stored.learned).toEqual(expect.arrayContaining(["cpp:vector:push_back", "cpp:library:iterators", "list-append", "cpp:library:standard-algorithms"]));
  expect(stored.saved).toEqual(["cpp:vector:push_back", "list-append"]);
  expect(stored.recent).toEqual(expect.arrayContaining(["cpp:vector:push_back", "cpp:library:iterators", "cpp:library:standard-algorithms"]));

  await go("/learn");
  await page.locator('.curriculum-track-pill[data-track="all"]').click();
  // Python's existing legacy tuple chapter keeps its product translation.
  await expect(page.locator(".learning-section summary strong")).toHaveText(python.chapters.map(chapter =>
    chapter.id === "python:chapter:tuple" ? "Tuple’lar" : chapter.title.tr));
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("max", String(python.topics.length));
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", "1");
  for (const route of ["/javascript", "/csharp", "/html", "/css"]) await go(route);
  expect(runtimeRequests).toEqual([]);
  expect(errors).toEqual([]);
  expect(failures).toEqual([]);
});
