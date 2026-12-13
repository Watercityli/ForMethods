import type { Page } from "@playwright/test";
import { test, expect, publicPath } from "./fixtures";
import { PYTHON_LESSONS } from "../src/curriculum/lessons/python";
import { JAVASCRIPT_LESSONS } from "../src/curriculum/lessons/javascript";

const first = PYTHON_LESSONS.find(lesson => lesson.slug === "programming")!;
const editor = (page: Page) => page.locator(".editor-panel .editor-source textarea");
const practice = (page: Page) => page.locator(".lesson-learning-panel .lesson-practice");

test("integrated learning and single editor keep their hierarchy across six lessons and 96 appearances", async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  page.on("response", response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  for (const width of [390, 768, 1024, 1440]) for (const locale of ["en", "tr"]) for (const theme of ["dark", "light"]) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(publicPath("/lessons/programming"));
    await page.evaluate(({ locale, theme }) => {
      localStorage.setItem("formethods:v2", JSON.stringify({ locale, programmingLanguage: "python" }));
      localStorage.setItem("theme", theme);
    }, { locale, theme });
    for (const slug of ["programming", "source-and-execution", "variables", "conditions", "defining-functions", "typing-and-generics"]) {
      await page.goto(publicPath(`/lessons/${slug}`));
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator(".theme-toggle")).toHaveAttribute("data-theme", theme);
      await expect(page.locator(".practice-layout > .lesson-learning-panel > .example-panel")).toHaveCount(1);
      await expect(practice(page)).toHaveCount(1);
      await expect(page.locator(".practice-layout > .editor-panel .sandbox")).toHaveCount(1);
      await expect(editor(page)).toHaveCount(1);
      await expect(page.locator(".practice-layout .lesson-disclosure")).toHaveCount(0);
      const geometry = await page.locator(".curriculum-lesson").evaluate(article => {
        const box = (selector: string) => article.querySelector(selector)!.getBoundingClientRect();
        const examples = box(".example-panel"), task = box(".lesson-practice"), prompt = box(".lesson-practice h3"), code = box(".editor-panel"), input = box(".editor-panel .editor-source textarea"), docs = box(".lesson-disclosure");
        return { examples: { x: examples.x, y: examples.y, width: examples.width, bottom: examples.bottom }, task: { x: task.x, y: task.y, width: task.width, bottom: task.bottom }, code: { x: code.x, y: code.y, width: code.width }, promptY: prompt.y, inputBottom: input.bottom, docsBottom: docs.bottom, overflow: document.documentElement.scrollWidth > innerWidth };
      });
      expect(geometry.docsBottom).toBeLessThanOrEqual(geometry.examples.y);
      expect(geometry.task.y - geometry.examples.bottom).toBeGreaterThanOrEqual(12);
      expect(geometry.task.y - geometry.examples.bottom).toBeLessThanOrEqual(16);
      expect(geometry.task.width).toBeCloseTo(geometry.examples.width, 0);
      if (width > 900) {
        expect(geometry.task.x).toBeLessThan(geometry.code.x);
        expect(Math.abs(geometry.examples.y - geometry.code.y)).toBeLessThan(2);
        expect(geometry.examples.width / geometry.code.width).toBeCloseTo(2 / 3, 1);
        expect(geometry.inputBottom - geometry.code.y, "The editor remains useful without stretching to match the full lesson").toBeGreaterThanOrEqual(220);
      } else {
        expect(geometry.task.bottom).toBeLessThan(geometry.code.y);
        expect(geometry.code.width).toBeCloseTo(geometry.task.width, 0);
      }
      expect(geometry.overflow).toBe(false);
      await expect(practice(page).getByRole("button")).toHaveClass(/primary/);
      await expect(practice(page).locator("summary")).toHaveCount(2);
    }
  }
  expect(errors).toEqual([]);
});

test("practice, reference output and independent disclosures preserve one draft and actual execution", async ({ page }) => {
  test.setTimeout(120_000);
  for (const locale of ["en", "tr"] as const) {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(publicPath("/lessons/programming"));
    await page.evaluate(locale => {
      localStorage.setItem("formethods:v2", JSON.stringify({ locale, programmingLanguage: "python" }));
      localStorage.setItem("theme", locale === "en" ? "light" : "dark");
    }, locale);
    await page.reload();
    await editor(page).evaluate(node => node.setAttribute("data-workspace-instance", "original"));
    await page.locator(".example-tabs button").nth(1).click();
    await expect(editor(page)).toHaveValue(first.examples[1].code);
    await practice(page).getByRole("button").click();
    await expect(editor(page)).toHaveValue(first.practice!.code);
    await expect(editor(page)).toBeFocused();
    const position = await editor(page).boundingBox();
    expect(position!.y).toBeGreaterThanOrEqual(await page.locator(".site-header").evaluate(node => node.getBoundingClientRect().height));
    expect(position!.y).toBeLessThan(900);
    await editor(page).fill('print("Only actual output")');
    for (const summary of await practice(page).locator("summary").all()) {
      await summary.focus();
      expect(await summary.evaluate(node => getComputedStyle(node).outlineWidth)).not.toBe("0px");
      await page.keyboard.press("Enter");
      await expect(summary.locator("..")).toHaveAttribute("open", "");
      await expect(editor(page)).toHaveValue('print("Only actual output")');
    }
    await expect(practice(page).locator("details").first()).toContainText(first.practice!.hint[locale]);
    await expect(practice(page).locator("details").last().locator("pre")).toHaveText(first.practice!.solution);
    const toggle = page.locator(".lesson-explanation-toggle");
    await toggle.click(); await toggle.click();
    await expect(editor(page)).toHaveValue('print("Only actual output")');
    await expect(editor(page)).toHaveAttribute("data-workspace-instance", "original");
    await editor(page).press("Control+Enter");
    await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "success", { timeout: 30_000 });
    await expect(page.locator(".output-content pre").first()).toHaveText("Only actual output");
    await expect(practice(page).getByLabel(locale === "en" ? "Practice reference output" : "Alıştırmanın referans çıktısı")).toHaveText(first.practice!.expectedOutput!);
    await expect(page.locator(".completion-panel button")).toHaveAttribute("aria-pressed", "false");
    await toggle.click(); await toggle.click();
    await expect(page.locator(".output-content pre").first()).toHaveText("Only actual output");
    await page.locator(".editor-panel").getByRole("button", { name: locale === "en" ? "Reset" : "Sıfırla", exact: true }).click();
    await expect(editor(page)).toHaveValue(first.practice!.code);
    await page.locator(".example-tabs button").first().click();
    await editor(page).fill("# Deliberate change");
    await page.locator(".editor-panel").getByRole("button", { name: locale === "en" ? "Reset" : "Sıfırla", exact: true }).click();
    await expect(editor(page)).toHaveValue(first.examples[0].code);
    await page.locator(".save-button").click(); await page.locator(".completion-panel button").click();
    for (const control of await page.locator(".save-button, .completion-panel button").all()) await expect(control).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".lesson-navigation a").last()).toHaveAttribute("href", publicPath("/lessons/first-program"));
  }
});

test("changing examples during cold preparation cancels the old operation and recovers", async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/pyodide/**", async route => { await gate; await route.continue().catch(() => {}); });
  try {
    await page.goto(publicPath("/lessons/programming"));
    await editor(page).press("Control+Enter");
    await expect(page.locator(".sandbox")).toHaveAttribute("data-status", /loading|running/);
    await page.locator(".example-tabs button").nth(1).click();
    await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "stopped");
    await expect(editor(page)).toHaveValue(first.examples[1].code);
    release(); await page.unroute("**/pyodide/**");
    await editor(page).press("Control+Enter");
    await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "success", { timeout: 30_000 });
    await expect(page.locator(".output-content pre").first()).toHaveText(first.examples[1].expectedOutput!.value);
  } finally { release(); }
});

test("example and practice loads interrupt a running Python program without remounting the editor", async ({ page }) => {
  await page.goto(publicPath("/lessons/programming"));
  await editor(page).evaluate(node => node.setAttribute("data-workspace-instance", "original"));
  for (const target of ["example", "practice"]) {
    await editor(page).fill("while True:\n    pass");
    await editor(page).press("Control+Enter");
    await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "running", { timeout: 30_000 });
    if (target === "example") await page.locator(".example-tabs button").nth(1).click();
    else await practice(page).getByRole("button").click();
    await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "stopped");
    await expect(editor(page)).toHaveAttribute("data-workspace-instance", "original");
    await expect(editor(page)).toHaveValue(target === "example" ? first.examples[1].code : first.practice!.code);
  }
  await editor(page).fill(first.practice!.solution);
  await editor(page).press("Control+Enter");
  await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "success", { timeout: 30_000 });
  await expect(page.locator(".output-content pre").first()).toHaveText(first.practice!.expectedOutput!);
});

test("the shared JavaScript authored adapter keeps the same example, cancellation and Reset contract", async ({ page }) => {
  const lesson = JAVASCRIPT_LESSONS.find(item => !item.practice && item.examples[0].executable) ?? JAVASCRIPT_LESSONS[0];
  await page.goto(publicPath(`/javascript/lessons/${lesson.slug}`));
  await expect(practice(page)).toHaveCount(lesson.practice ? 1 : 0);
  await editor(page).fill("while (true) {}"); await editor(page).press("Control+Enter");
  await expect(page.locator(".javascript-sandbox")).toHaveAttribute("data-status", "running");
  await page.locator(".example-tabs button").nth(1).click();
  await expect(page.locator(".javascript-sandbox")).toHaveAttribute("data-status", "stopped");
  await expect(editor(page)).toHaveValue(lesson.examples[1].code);
  await editor(page).press("Control+Enter");
  await expect(page.locator(".javascript-sandbox")).toHaveAttribute("data-status", "success");
  await expect(page.locator(".output-content pre").first()).toHaveText(lesson.examples[1].expectedOutput!.value);
  await editor(page).fill("// My draft");
  await page.locator(".editor-panel").getByRole("button", { name: "Reset", exact: true }).click();
  await expect(editor(page)).toHaveValue(lesson.examples[1].code);
  await page.locator(".example-tabs button").first().click();
  await expect(editor(page)).toHaveValue(lesson.examples[0].code);
});

test("no-practice and read-only lessons have no empty exercise or misleading reference output", async ({ page }) => {
  const noPractice = PYTHON_LESSONS.find(lesson => !lesson.practice);
  if (noPractice) {
    await page.goto(publicPath(`/lessons/${noPractice.slug}`));
    await expect(page.locator(".lesson-learning-panel")).toHaveCount(1);
    await expect(page.locator(".lesson-practice")).toHaveCount(0);
    await expect(page.locator(".lesson-explanation-toggle")).toHaveAttribute("aria-expanded", "false");
    await expect(editor(page)).toHaveCount(1);
  }
  await page.goto(publicPath("/lessons/packages-and-projects"));
  await expect(page.locator(".lesson-learning-panel")).toHaveCount(1);
  await expect(page.locator(".lesson-explanation-toggle")).toHaveAttribute("aria-expanded", "false");
  await expect(editor(page)).toHaveCount(0);
  await expect(page.locator(".example-reference")).toHaveCount(0);
  await expect(page.locator(".lesson-practice .button.primary")).toHaveCount(0);
  await expect(page.locator(".lesson-practice p[role=status]")).toContainText("Review-required exercise");
  await expect(page.locator(".editor-panel [role=status]")).toContainText("Read-only example");
});
