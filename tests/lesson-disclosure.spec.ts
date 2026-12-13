import { test, expect, publicPath } from "./fixtures";
import { PYTHON_LESSONS } from "../src/curriculum/lessons/python";

test("first lesson defines programming, Python and print with readable default-closed explanation", async ({ page }) => {
  await page.goto(publicPath("/lessons/programming"));
  const lesson = PYTHON_LESSONS.find(item => item.slug === "programming")!;
  const toggle = page.locator(".lesson-explanation-toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  for (const index of [0, 2]) {
    const paragraph = page.locator(`.lesson-introduction [data-source-paragraph="${index}"]`);
    await expect(paragraph).toHaveText(lesson.what.en.split("\n\n")[index]);
    await expect(paragraph).toBeVisible();
  }
  await expect(page.locator(".example-panel")).toContainText(lesson.examples[0].explanation.en);
  await expect(page.locator(".lesson-practice, .completion-panel, .lesson-navigation")).toHaveCount(3);
  const flow = await page.locator(".curriculum-lesson").evaluate(article => {
    const selectors = [".lesson-introduction", ".signature-row", ".lesson-disclosure", ".practice-layout", ".completion-panel", ".lesson-navigation"];
    return selectors.map(selector => Array.from(article.children).indexOf(article.querySelector(selector)!));
  });
  expect(flow.every((value, index) => value >= 0 && (!index || value > flow[index - 1]))).toBe(true);
  await expect(page.locator(".practice-layout > .lesson-learning-panel > .lesson-practice")).toHaveCount(1);
  await expect(page.getByRole("region", { name: "Detailed explanation", exact: true })).toHaveCount(0);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("region", { name: "Detailed explanation", exact: true })).toBeVisible();
  await expect(page.locator(".lesson-explanation-content h2, .lesson-explanation-content details")).toHaveCount(0);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("region", { name: "Detailed explanation", exact: true })).toHaveCount(0);
});

test("disclosure has localized keyboard semantics, collapsible content and stable focus at all widths", async ({ page }) => {
  test.setTimeout(180_000);
  for (const width of [390, 768, 1024, 1440]) for (const locale of ["en", "tr"] as const) for (const theme of ["dark", "light"]) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(publicPath("/lessons/typing-and-generics"));
    await page.evaluate(({ locale, theme }) => {
      localStorage.setItem("formethods:v2", JSON.stringify({ locale, programmingLanguage: "python" }));
      localStorage.setItem("theme", theme);
    }, { locale, theme });
    await page.reload();
    const toggle = page.locator(".lesson-explanation-toggle");
    const content = page.locator(".lesson-explanation-content");
    await expect(toggle).toHaveAccessibleName(locale === "en" ? "Read detailed explanation" : "Detaylı açıklamayı oku");
    await expect(toggle).toHaveAttribute("aria-controls", (await content.getAttribute("id"))!);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(content).toHaveAttribute("hidden", "");
    await expect(content).toBeHidden();
    await toggle.focus();
    expect(await toggle.evaluate(node => getComputedStyle(node).outlineWidth)).not.toBe("0px");
    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAccessibleName(locale === "en" ? "Hide explanation" : "Açıklamayı gizle");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(toggle).toBeFocused();
    await expect(content).toBeVisible();
    await expect(content.locator("h3").first()).toBeVisible();
    await page.keyboard.press("Space");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(content).toBeHidden();
    const position = await toggle.boundingBox();
    const headerHeight = await page.locator(".site-header").evaluate(node => node.getBoundingClientRect().height);
    expect(position!.y).toBeGreaterThanOrEqual(headerHeight);
    expect(position!.y + position!.height).toBeLessThanOrEqual(900);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("client navigation and history begin each lesson collapsed without persisted reading state", async ({ page }) => {
  await page.goto(publicPath("/lessons/programming"));
  const timeOrigin = await page.evaluate(() => performance.timeOrigin);
  const toggle = page.locator(".lesson-explanation-toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.locator(".lesson-navigation a").last().click();
  await expect(page).toHaveURL(new RegExp("/lessons/first-program$"));
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(timeOrigin);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.goBack();
  await expect(page).toHaveURL(new RegExp("/lessons/programming$"));
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(timeOrigin);
  const keys = await page.evaluate(() => Object.keys(localStorage));
  expect(keys.some(key => /explanation|disclosure/i.test(key))).toBe(false);
});

test("opening and closing retains custom code, selected example, stdout and independent practice state", async ({ page }) => {
  await page.goto(publicPath("/lessons/programming"));
  const lesson = PYTHON_LESSONS.find(item => item.slug === "programming")!;
  const toggle = page.locator(".lesson-explanation-toggle");
  const editor = page.locator(".editor-panel .editor-source textarea");
  await page.locator(".example-tabs button").nth(1).click();
  await editor.fill('print("My draft")');
  await editor.evaluate(node => { node.setAttribute("data-disclosure-preservation", "same-editor"); });
  await editor.press("Control+Enter");
  await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "success", { timeout: 30_000 });
  await expect(page.locator(".output-content pre").first()).toHaveText("My draft");
  const stored = await page.evaluate(() => localStorage.getItem("formethods:v2"));
  const requests: string[] = [];
  page.on("request", request => { if (/worker\.js|\/pyodide\//.test(request.url())) requests.push(request.url()); });
  await toggle.click();
  await toggle.click();
  await expect(editor).toHaveValue('print("My draft")');
  await expect(editor).toHaveAttribute("data-disclosure-preservation", "same-editor");
  await expect(page.locator(".example-tabs button").nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".output-content pre").first()).toHaveText("My draft");
  expect(await page.evaluate(() => localStorage.getItem("formethods:v2"))).toBe(stored);
  await page.locator(".lesson-practice .button").click();
  const hint = page.locator(".lesson-practice details").first();
  const solution = page.locator(".lesson-practice details").last();
  await hint.locator("summary").click();
  await solution.locator("summary").click();
  await editor.fill(lesson.practice!.solution);
  await toggle.click();
  await toggle.click();
  await expect(hint).toHaveAttribute("open", "");
  await expect(solution).toHaveAttribute("open", "");
  await expect(editor).toHaveValue(lesson.practice!.solution);
  await page.locator(".editor-panel").getByRole("button", { name: "Reset", exact: true }).click();
  await expect(editor).toHaveValue(lesson.practice!.code);
  await expect(page.locator(".save-button, .completion-panel button")).toHaveCount(2);
  await expect(page.locator(".save-button")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".completion-panel button")).toHaveAttribute("aria-pressed", "false");
  expect(requests).toEqual([]);
});

test("long expanded reading collapses to a useful viewport and leaves practice reachable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(publicPath("/lessons/classes-and-instances"));
  const toggle = page.locator(".lesson-explanation-toggle");
  await expect(page.locator(".lesson-disclosure")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".sandbox .program-input > summary")).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const expandedHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.locator(".lesson-explanation-content h3").last().scrollIntoViewIfNeeded();
  // Returning with Shift+Tab/keyboard activation must not strand focus below the removed text.
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeInViewport();
  const compactHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  expect(expandedHeight).toBeGreaterThan(compactHeight + 600);
  await page.locator(".lesson-practice").scrollIntoViewIfNeeded();
  await expect(page.locator(".lesson-practice")).toBeInViewport();
  await page.locator(".completion-panel").scrollIntoViewIfNeeded();
  await expect(page.locator(".completion-panel button")).toBeInViewport();
});

test("legacy method references and the Home category expansion keep their own interaction model", async ({ page }) => {
  await page.goto(publicPath("/methods/list/append"));
  await expect(page.locator("h1")).toContainText("append");
  await expect(page.locator(".lesson-explanation-toggle")).toHaveCount(0);
  await page.goto(publicPath("/"));
  const toggle = page.locator(".home-category-toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".lesson-explanation-toggle")).toHaveCount(0);
});
