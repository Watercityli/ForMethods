import { test, expect, type BrowserContext, type Page } from "@playwright/test";
import python from "../src/curriculum/indexes/python.json";
import cpp from "../src/curriculum/indexes/cpp.json";
import javascript from "../src/curriculum/indexes/javascript.json";
import csharp from "../src/curriculum/indexes/csharp.json";
import html from "../src/curriculum/indexes/html.json";
import css from "../src/curriculum/indexes/css.json";
const indexes = { python, cpp, javascript, csharp, html, css };
async function seed(context: BrowserContext, locale = "en", theme = "dark", learned: string[] = []) {
  await context.addInitScript(({ locale, theme, learned }) => {
    if (window !== window.top || localStorage.getItem("formethods:v2")) return;
    localStorage.setItem("theme", theme);
    localStorage.setItem("formethods:v2", JSON.stringify({ locale, programmingLanguage: "python", learned, saved: ["list-append"], recent: [] }));
  }, { locale, theme, learned });
}
const editor = (page: Page) => page.locator(".editor-source textarea").first();
const output = (page: Page) => page.locator(".output-content");
async function run(page: Page, code: string) {
  await editor(page).fill(code);
  await page.locator(".sandbox-toolbar .button.primary").click();
}
async function finished(page: Page, status = "success") {
  await expect(page.locator(".sandbox")).toHaveAttribute("data-status", status, { timeout: 120000 });
}
test("Python predefined stdin: consecutive lines, empty/Unicode, EOF, conversions and raw output", async ({ page, context, baseURL }) => {
  await seed(context); await page.goto(baseURL + "/playground");
  await expect(page.locator(".program-input")).not.toHaveAttribute("open", "");
  await page.locator(".program-input > summary").click();
  await page.locator('.input-mode-btn[data-mode="predefined"]').click();
  const input = page.getByRole("textbox", { name: "Program input", exact: true });
  await input.fill("\nÇağrı Güneş\n");
  await run(page, 'a=input("First: ")\nb=input("Second: ")\nprint(repr(a), b, end="")'); await finished(page);
  await expect(output(page).locator('[data-stream="stdout"]')).toHaveText("First: Second: '' Çağrı Güneş");
  await input.fill("-8\n3\n"); await run(page, "print(int(input()) + int(input()))"); await finished(page); await expect(output(page)).toContainText("-5");
  await input.fill("tea\n"); await run(page, 'int(input("Number: "))'); await finished(page, "error"); await expect(output(page)).toContainText("ValueError");
  await input.fill(""); await run(page, 'try:\n    input("Name: ")\nexcept EOFError:\n    print("EOF")'); await finished(page); await expect(output(page)).toContainText("Name: EOF");
  await run(page, 'import sys\nsys.stdout.write("A\\r\\nB ")\nsys.stderr.write("err")'); await finished(page);
  expect(await output(page).locator('[data-stream="stdout"]').textContent()).toBe("A\r\nB ");
  await expect(output(page).locator('[data-stream="stderr"]')).toHaveText("err");
});
for (const config of [{ locale: "en", theme: "dark", width: 1440 }, { locale: "tr", theme: "light", width: 390 }]) {
  test(`Python real paused input: ${config.locale}/${config.theme}/${config.width}, EOF, Stop, Reset and recovery`, async ({ page, context, baseURL }) => {
    await seed(context, config.locale, config.theme); await page.setViewportSize({ width: config.width, height: 900 });
    const errors: string[] = []; page.on("pageerror", e => errors.push(e.message)); page.on("response", r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    await page.goto(baseURL + "/playground"); await expect(page.locator(".program-input")).not.toHaveAttribute("open", "");
    await run(page, 'print("before", end="")\na=input("Name: ")\nb=input("Again: ")\nprint("after", a, repr(b))');
    await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "waiting");
    await expect(output(page)).toContainText("beforeName: "); await expect(output(page)).not.toContainText("after");
    await expect(page.locator(".run-state")).toContainText(config.locale === "tr" ? "Girdi bekleniyor" : "Waiting for input");
    await page.locator(".terminal-input textarea").fill("Çağrı Güneş"); await page.locator(".terminal-input textarea").press("Enter");
    await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "waiting"); await expect(output(page)).toContainText("Again: ");
    await expect(page.locator(".terminal-input textarea")).toBeFocused();
    await page.locator(".terminal-input textarea").press("Enter"); await finished(page);
    await expect(output(page)).toContainText("after Çağrı Güneş ''");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await run(page, 'try:\n    input("EOF? ")\nexcept EOFError:\n    print("ended")'); await expect(page.locator(".terminal-input")).toBeVisible();
    await page.locator(".terminal-input button").last().click(); await finished(page); await expect(output(page)).toContainText("ended");
    await run(page, 'input("Stop here: ")\nprint("stale success")'); await expect(page.locator(".terminal-input")).toBeVisible();
    await page.locator(".sandbox-toolbar .stop").click(); await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "stopped");
    await page.locator(".sandbox-toolbar .small-button").last().click(); await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "idle");
    await expect(output(page)).not.toContainText("Stop here:"); await expect(page.locator(".terminal-input")).not.toBeVisible();
    await run(page, 'print(float(input("Number: ")) * 2)'); await expect(page.locator(".terminal-input")).toBeVisible();
    await page.locator(".terminal-input textarea").fill("2.5"); await page.locator(".terminal-input textarea").press("Enter"); await finished(page); await expect(output(page)).toContainText("5.0");
    await expect(output(page)).not.toContainText("stale success"); expect(errors).toEqual([]);
    await test.info().attach('terminal', {body:await page.screenshot({fullPage:true}),contentType:'image/png'});
  });
}
test("Python waiting is separate from the unchanged computation allowance and remains bounded", async ({ page, context, baseURL }) => {
  await seed(context); await page.clock.install(); await page.goto(baseURL + "/playground");
  await run(page, 'input("Wait: ")'); await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "waiting");
  await page.clock.fastForward(61000); await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "waiting");
  await page.clock.fastForward(240000); await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "error");
  await expect(output(page)).toContainText("5-minute total input waiting limit"); await expect(page.locator(".terminal-input")).not.toBeVisible();
});
test("Python non-JSPI fallback still supports 1-by-1 live input and predefined stdin", async ({ page, context, baseURL }) => {
  await seed(context); await context.addInitScript(() => Object.defineProperty(WebAssembly, "Suspending", { value: undefined, configurable: true }));
  await page.goto(baseURL + "/playground"); await expect(page.locator(".program-input")).not.toHaveAttribute("open", "");
  await page.locator(".program-input > summary").click();
  await expect(page.locator('.input-mode-btn[data-mode="interactive"]')).toBeEnabled();
  await expect(page.locator('.input-mode-btn[data-mode="interactive"]')).toHaveAttribute("aria-pressed", "true");
  await run(page, 'a = int(input("A: "))\nb = int(input("B: "))\nprint(a + b)');
  await expect(page.locator(".terminal-input")).toBeVisible();
  await page.locator(".terminal-input textarea").fill("10"); await page.locator(".terminal-input textarea").press("Enter");
  await expect(page.locator(".terminal-transcript")).toContainText("B: ");
  await page.locator(".terminal-input textarea").fill("15"); await page.locator(".terminal-input textarea").press("Enter");
  await finished(page); await expect(output(page)).toContainText("25");
  await page.locator('.input-mode-btn[data-mode="predefined"]').click();
  await page.getByRole("textbox", { name: "Program input", exact: true }).fill("Ada\n");
  await run(page, 'print(input())'); await finished(page); await expect(output(page)).toContainText("Ada");
});
test("Python input example carries its exact stdin to Playground and Reset", async ({ page, context, baseURL }) => {
  await seed(context); await page.goto(baseURL + "/lessons/input");
  await page.getByRole("link", { name: /^Open this example in Playground/ }).click();
  await expect(page).toHaveURL(/\/playground\?/);
  await expect(page.locator(".page-heading h1")).toBeVisible();
  await expect(editor(page)).toBeEditable();
  await expect(editor(page)).toHaveValue('learner_name = input("Your name: ")\nprint("Hello,", learner_name)');
  await expect(page.locator(".program-input")).not.toHaveAttribute("open", "");
  await page.locator(".program-input > summary").click();
  await page.locator('.input-mode-btn[data-mode="predefined"]').click();
  const input=page.getByRole("textbox", { name: "Program input", exact: true });
  await expect(input).toHaveValue("Ada\n"); await page.locator(".sandbox-toolbar .button.primary").click(); await finished(page);
  await expect(output(page)).toContainText("Your name: Hello, Ada"); await input.fill("Çağrı\n"); await page.locator(".sandbox-toolbar .small-button").last().click();
  await expect(input).toHaveValue("Ada\n"); await expect(output(page)).not.toContainText("Hello, Ada");
});
for (const tech of Object.keys(indexes) as (keyof typeof indexes)[]) test(`Progress bar uses distinct published ${tech} completion across early/late lessons`, async ({ browser, baseURL }) => {
  const data = indexes[tech], authored = data.topics.filter(t => t.contentSource === "lesson");
  for (const count of [0, 3, data.topics.length]) {
    const selected = data.topics.slice(0, count).map(t => t.id), context = await browser.newContext();
    await seed(context, count === 3 ? "tr" : "en", count === 3 ? "light" : "dark", [...selected, ...selected, "retired:topic", ...(tech === "python" ? [cpp.topics[0].id] : [python.topics[0].id])]);
    const page = await context.newPage();
    for (const topic of [authored[0], authored.at(-1)!]) {
      await page.goto(baseURL + topic.href, { waitUntil: "domcontentloaded" });
      const progress = page.locator(".curriculum-completion-track"); await expect(progress).toHaveAttribute("value", String(count)); await expect(progress).toHaveAttribute("max", String(data.topics.length));
      const label = await page.locator(".curriculum-completion-label").innerText(); expect(label).toContain(String(Math.round(count / data.topics.length * 100)));
      expect(await progress.evaluate((el: HTMLProgressElement) => el.position)).toBeCloseTo(count / data.topics.length, 6);
    } await context.close();
  }
});
for (const locale of ["en", "tr"]) test(`Turkish-first language menu preserves selection and order in ${locale}`, async ({ page, context, baseURL }) => {
  await seed(context, locale); await page.goto(baseURL!); await page.locator(".language-trigger").click();
  const items = page.getByRole("menuitemradio"); await expect(items.locator("[lang]")).toHaveText(["Türkçe", "English", "Deutsch", "Français", "Español"]);
  await expect(items.filter({ has: page.locator(`[lang="${locale}"]`) })).toHaveAttribute("aria-checked", "true");
  await items.nth(0).click(); await expect(page.locator(".language-trigger")).toContainText("TR"); await page.reload(); await expect(page.locator(".language-trigger")).toContainText("TR");
});
