import { test, expect, publicPath } from "./fixtures";
import { JS_ENTRIES } from "../src/data/javascript/catalog";
import { javascriptChallenges } from "../src/data/javascript/learning";
import { writeFile } from "node:fs/promises";
import { loadCurriculum } from "../src/curriculum/registry";

test("JavaScript Worker executes every catalog example and challenge solution", async ({ page }, testInfo) => {
  await page.goto(publicPath("/javascript"));
  const programs = [...JS_ENTRIES.map(entry => ({ id: entry.id, code: entry.code, output: entry.output })),
    ...javascriptChallenges.map(challenge => ({ id: `${challenge.entry}:challenge`, code: challenge.answer, output: challenge.output }))];
  const results = await page.evaluate(async ({ programs, url }) => {
    const results = [];
    for (const program of programs) {
      const worker = new Worker(url);
      try {
        const result = await new Promise<{ stdout: string; stderr: string; error: string }>((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error(program.id)), 5000);
          worker.onerror = event => { clearTimeout(timer); reject(new Error(event.message)); };
          worker.onmessage = ({ data }) => { if (data.token === program.id && data.type === "done") { clearTimeout(timer); resolve(data); } };
          worker.postMessage({ token: program.id, code: program.code });
        });
        results.push({ id: program.id, expected: program.output, ...result });
      } finally { worker.terminate(); }
    }
    return results;
  }, { programs, url: publicPath("/javascript-worker.js") });
  const report = testInfo.outputPath("javascript-examples.json");
  await writeFile(report, JSON.stringify(results, null, 2));
  await testInfo.attach("JavaScript executable examples", { path: report, contentType: "application/json" });
  for (const result of results) {
    expect(result.error, result.id).toBe("");
    expect(result.stderr, result.id).toBe("");
    expect(result.stdout.trim(), result.id).toBe(result.expected.trim());
  }
});

test("JavaScript Run, async, console serialization, errors, Stop, timeout, recovery and Reset", async ({ page, context }) => {
  const requests: string[] = [];
  context.on("request", request => requests.push(request.url()));
  await page.goto(publicPath("/javascript/playground"));
  const sandbox = page.locator(".javascript-sandbox");
  const editor = page.getByRole("textbox", { name: "JavaScript code", exact: true });
  const output = sandbox.locator(".output-content");
  const original = await editor.inputValue();
  async function run(code: string, status = "success") {
    await editor.fill(code);
    await page.getByRole("button", { name: "Run code", exact: true }).click();
    await expect(sandbox).toHaveAttribute("data-status", status);
  }
  await editor.press("Control+Enter");
  await expect(output).toContainText("[20, 40, 60]");
  await run('await new Promise(resolve => setTimeout(resolve, 20)); console.log(await Promise.resolve(42));');
  await expect(output).toContainText("42");
  await run('const a = { n: 1 }; a.self = a; console.log(a, 4n, undefined, null, true, function hello(){}, new Error("oops")); console.warn("warning"); console.error("notice");');
  for (const text of ["[Circular]", "4n", "undefined", "null", "true", "[Function: hello]", "Error: oops", "warning", "notice"]) await expect(output).toContainText(text);
  await run('const a = {}; Object.defineProperty(a, "bad", { enumerable: true, get(){throw new Error("getter");} }); console.log(a);');
  await expect(output).toContainText("[Unserializable]");
  await run('for(let i=0;i<100;i++) console.log("x".repeat(2000));');
  await expect(output).toContainText("Output truncated");
  expect((await output.locator("pre").innerText()).length).toBeLessThanOrEqual(50000);
  for (const [code, error] of [['throw new Error("broken")', "Error: broken"], ['throw "";', 'Uncaught thrown value: ""'], ["const = ;", "SyntaxError"], ['Promise.reject(new Error("rejected"));', "Error: rejected"], ['await new Promise(() => { setTimeout(() => { throw new Error("timer"); }, 0); });', "Error: timer"]]) {
    await run(code, "error"); await expect(output).toContainText(error);
  }
  await editor.fill("while(true) {}");
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "running");
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "stopped");
  await run("while(true) {}", "timeout");
  await expect(output).toContainText("5-second limit");
  await run('globalThis.marker = 1; console.log("ok");');
  await run('console.log(typeof marker);');
  await expect(output.locator(".terminal-transcript")).toHaveText("undefined");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(editor).toHaveValue(original);
  await expect(sandbox).toHaveAttribute("data-status", "idle");
  await page.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(page.getByRole("button", { name: "Copied", exact: true })).toBeVisible();
  expect(requests.some(url => url.endsWith("/formethods/javascript-worker.js"))).toBe(true);
  expect(requests.filter(url => /pyodide|cpp-runtime|cpp-worker/.test(url))).toEqual([]);
});

test("JavaScript Worker boundaries, CSP and recoverable loading failure", async ({ page, request }) => {
  const response = await request.get(publicPath("/javascript-worker.js"));
  expect(response.status()).toBe(200);
  expect(response.headers()["content-security-policy"]).toContain("connect-src 'none'");
  expect(response.headers()["content-security-policy"]).toContain("worker-src 'none'");
  await page.goto(publicPath("/javascript/playground"));
  const sandbox = page.locator(".javascript-sandbox");
  const editor = page.getByRole("textbox", { name: "JavaScript code" });
  await editor.fill('console.log(typeof document, typeof window, typeof localStorage, typeof indexedDB, typeof caches, typeof fetch, typeof WebSocket, typeof Worker, typeof navigator);');
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "success");
  await expect(sandbox.locator(".output-content .terminal-transcript")).toHaveText("undefined undefined undefined undefined undefined undefined undefined undefined undefined");
  await editor.fill('document.body.innerHTML = "";');
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "error");
  await expect(page.locator("h1")).toHaveText("Think it. Run it.");
  await editor.fill('await fetch("/formethods/js-network-probe");');
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "error");
  await expect(sandbox.locator(".output-content")).toContainText("fetch is not a function");
  await editor.fill(`try { await import(${JSON.stringify(publicPath("/js-network-probe.js"))}); } catch { console.log("import blocked"); }`);
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "success");
  await expect(sandbox.locator(".output-content .terminal-transcript")).toHaveText("import blocked");
  await page.route("**/javascript-worker.js", route => route.abort());
  await page.reload();
  await editor.fill('console.log("recovered");');
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "error");
  await page.unroute("**/javascript-worker.js");
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "success");
  await expect(sandbox.locator(".output-content .terminal-transcript")).toHaveText("recovered");
});

test("three-language selector preserves sections, keyboard navigation and selected language", async ({ page }) => {
  await page.goto(publicPath("/playground"));
  const trigger = page.getByRole("button", { name: /^Technology:/ });
  for (const [name, route] of [["JavaScript ES2024", "/javascript/playground"], ["Python Python 3.12", "/playground"], ["C++ C++20", "/cpp/playground"], ["JavaScript ES2024", "/javascript/playground"], ["C++ C++20", "/cpp/playground"], ["JavaScript ES2024", "/javascript/playground"]]) {
    await trigger.click();
    await page.getByRole("menuitemradio", { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${publicPath(route)}$`));
  }
  await trigger.click();
  await page.keyboard.press("Home");
  await expect(page.getByRole("menuitemradio", { name: "Python Python 3.12", exact: true })).toBeFocused();
  await page.keyboard.press("j");
  await expect(page.getByRole("menuitemradio", { name: "JavaScript ES2024", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await page.goto(publicPath("/"));
  await expect(page.locator(".home-resume-banner-cta")).toBeVisible();
  await page.locator(".home-resume-banner-cta").click();
  await expect(page).toHaveURL(new RegExp(`${publicPath("/javascript")}$`));
  await expect(page.locator("h1")).toContainText("Small expressions.");
  await page.reload();
  await expect(trigger.locator(":scope > span")).toHaveText("JavaScript");
  await trigger.click();
  await page.getByRole("menuitemradio", { name: "C++ C++20", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${publicPath("/cpp")}$`));
});

test("JavaScript discovery, detail routes, localized content, challenge and scoped persistence", async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("formethods:v2")) localStorage.setItem("formethods:v2", JSON.stringify({ locale: "en", programmingLanguage: "cpp", learned: ["list-append", "cpp:vector:push_back"], saved: ["list-append", "cpp:vector:push_back"], recent: ["list-append", "cpp:vector:push_back"] }));
  });
  await page.goto(publicPath("/javascript/explore"));
  const search = page.getByRole("textbox", { name: "Search JavaScript topics" });
  await expect(page.locator(".cpp-card")).toHaveCount((await loadCurriculum("javascript")).topics.length);
  await search.fill("object entries");
  await expect(page.locator(".cpp-card")).toHaveCount(3);
  await search.fill("zz-no-match");
  await expect(page.getByRole("heading", { name: "No matching topics" })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("promise all");
  await expect(page.getByRole("option")).toHaveCount(8);
  await page.keyboard.press("Escape");
  await page.goto(publicPath("/javascript/array/reduce"));
  await expect(page.locator('.primary-nav a[aria-current="page"]')).toHaveAttribute("href", publicPath("/javascript/explore"));
  await page.getByRole("button", { name: "Mark as learned", exact: true }).click();
  await page.getByRole("button", { name: "Save API", exact: true }).click();
  const challenge = page.locator("section").filter({ has: page.getByRole("heading", { name: "Total the passing scores", exact: true }) });
  await challenge.getByRole("textbox", { name: "JavaScript code", exact: true }).fill(javascriptChallenges[0].answer);
  await challenge.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(challenge.locator(".practice-feedback")).toHaveAttribute("data-matches", "true");
  await page.getByRole("button", { name: "Language", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  await expect(page.locator(".method-heading")).toContainText("Elemanları tek bir sonuçta birleştirir.");
  await expect(page.getByRole("heading", { name: "Geçen puanları topla" })).toBeVisible();
  await page.locator(".theme-toggle").click();
  const theme = await page.locator(".theme-toggle").getAttribute("data-theme");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.locator(".theme-toggle")).toHaveAttribute("data-theme", theme!);
  await expect(page.getByRole("button", { name: "Öğrenildi", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Kaydedildi", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.goto(publicPath("/javascript"));
  await expect(page.getByRole("heading", { name: "Son görüntülenenler" })).toBeVisible();
  await expect(page.locator(".technology-home .recent-section .method-card-top code")).toHaveText(["Array.reduce()"]);
  await expect(page.locator(".technology-home .resume-saved > span")).toHaveText("1");
  await expect(page.locator(".technology-home .recent-section [aria-label='Kaydedilenler']")).toHaveCount(1);
  await expect(page.locator(".technology-home .saved-section")).toHaveCount(0);
  await page.goto(publicPath("/javascript/learn"));
  await page.getByRole("button", { name: "İlerlemeyi sıfırla", exact: true }).click();
  await page.getByRole("button", { name: "İlerlemeyi temizle", exact: true }).click();
  let state = await page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2")!));
  expect(state.learned).toEqual(["list-append", "cpp:vector:push_back"]);
  expect(state.saved).toContain("javascript:array:reduce");
  expect(state.recent).toContain("javascript:array:reduce");
  await page.goto(publicPath("/javascript/array/reduce"));
  await page.getByRole("button", { name: "Öğrenildi olarak işaretle", exact: true }).click();
  await page.goto(publicPath("/learn"));
  await page.getByRole("button", { name: "İlerlemeyi sıfırla", exact: true }).click();
  await page.getByRole("button", { name: "İlerlemeyi temizle", exact: true }).click();
  state = await page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2")!));
  expect(state.learned).toEqual(["cpp:vector:push_back", "javascript:array:reduce"]);
  await page.goto(publicPath("/cpp/learn"));
  await page.getByRole("button", { name: "İlerlemeyi sıfırla", exact: true }).click();
  await page.getByRole("button", { name: "İlerlemeyi temizle", exact: true }).click();
  state = await page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2")!));
  expect(state.learned).toEqual(["javascript:array:reduce"]);
  expect(state.saved).toEqual(["list-append", "cpp:vector:push_back", "javascript:array:reduce"]);
});

test("JavaScript routes, all details, malformed URLs and refresh stay in language context", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const route of ["", "/explore", "/learn", "/compare", "/playground", ...JS_ENTRIES.map(entry => `/${entry.category}/${entry.slug}`)]) {
    const response = await page.goto(publicPath(`/javascript${route}`));
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByRole("button", { name: "Technology: JavaScript", exact: true })).toBeVisible();
  }
  for (const route of ["/javascript/does-not-exist", "/javascript/array/nope", "/javascript/array/map/extra"]) {
    const response = await page.goto(publicPath(route));
    expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toHaveText("That API isn’t in the library.");
    await expect(page.locator("main a.primary")).toHaveAttribute("href", publicPath("/javascript/explore"));
    await page.reload();
    await expect(page.getByRole("button", { name: "Technology: JavaScript" })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("JavaScript navigation disposes active workers and localized limits recover", async ({ page }) => {
  await page.addInitScript(() => {
    const NativeWorker = window.Worker;
    const active = new Set<Worker>();
    let terminated = 0;
    Object.defineProperty(window, "activeJavascriptWorkers", { get: () => active.size });
    Object.defineProperty(window, "terminatedJavascriptWorkers", { get: () => terminated });
    window.Worker = class extends NativeWorker {
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options);
        if (String(url).includes("javascript-worker.js")) active.add(this);
      }
      terminate() { if (active.delete(this)) terminated++; super.terminate(); }
    };
  });
  await page.goto(publicPath("/javascript/playground"));
  await page.getByRole("textbox", { name: "JavaScript code" }).fill("while(true) {}");
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, "activeJavascriptWorkers"))).toBeGreaterThanOrEqual(1);
  await page.locator(".primary-nav").getByRole("link", { name: "Explore", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${publicPath("/javascript/explore")}$`));
  await expect.poll(() => page.evaluate(() => Reflect.get(window, "terminatedJavascriptWorkers"))).toBeGreaterThanOrEqual(1);
  await expect.poll(() => page.evaluate(() => Reflect.get(window, "activeJavascriptWorkers"))).toBeLessThanOrEqual(1);
  await page.goBack();
  await expect(page.getByRole("textbox", { name: "JavaScript code" })).toBeVisible();
  await page.goForward();
  await expect(page.locator(".cpp-card")).toHaveCount((await loadCurriculum("javascript")).topics.length);
  await page.goBack();
  await page.getByRole("button", { name: "Language", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  const editor = page.getByRole("textbox", { name: "JavaScript kodu" });
  await editor.fill(" ".repeat(100001));
  await page.getByRole("button", { name: "Kodu çalıştır", exact: true }).click();
  await expect(page.locator(".output-content")).toHaveText("Kod 100.000 karakter sınırını aşıyor.");
  await expect(page.locator(".run-state")).toHaveText("JavaScript hatası");
  await page.route("**/javascript-worker.js", route => route.abort());
  await page.reload();
  await editor.fill('console.log("Merhaba");');
  await page.getByRole("button", { name: "Kodu çalıştır", exact: true }).click();
  await expect(page.locator(".output-content")).toHaveText("JavaScript çalıştırıcısı yüklenemedi. Yeniden deneyin.");
  await page.unroute("**/javascript-worker.js");
  await page.getByRole("button", { name: "Kodu çalıştır", exact: true }).click();
  await expect(page.locator(".output-content .terminal-transcript")).toHaveText("Merhaba");
  await expect.poll(() => page.evaluate(() => Reflect.get(window, "activeJavascriptWorkers"))).toBeLessThanOrEqual(1);
});

test("JavaScript EN/TR, dark/light and five viewport widths across all surfaces", async ({ page }, testInfo) => {
  test.setTimeout(180000);
  for (const locale of ["en", "tr"]) {
    await page.goto(publicPath("/javascript"));
    if (locale === "tr") {
      await page.getByRole("button", { name: "Language", exact: true }).click();
      await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
    }
    for (const theme of ["dark", "light"]) {
      if (await page.locator(".theme-toggle").getAttribute("data-theme") !== theme) await page.locator(".theme-toggle").click();
      for (const width of [360, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        for (const route of ["", "/explore", "/learn", "/compare", "/playground", "/object/fromEntries", "/promise/allSettled"]) {
          await page.goto(publicPath(`/javascript${route}`));
          await expect(page.locator("html")).toHaveAttribute("lang", locale);
          await expect(page.locator(".theme-toggle")).toHaveAttribute("data-theme", theme);
          await expect(page.locator("h1")).toBeVisible();
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${locale}/${theme}/${width}/${route}`).toBe(true);
        }
        const trigger = page.locator(".programming-trigger");
        await trigger.click();
        const menu = page.getByRole("menu");
        await expect(menu.getByRole("menuitemradio")).toHaveCount(6);
        const box = (await menu.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        await page.screenshot({ path: testInfo.outputPath(`javascript-${locale}-${theme}-${width}.png`), fullPage: true, animations: "disabled" });
        await page.keyboard.press("Escape");
      }
    }
  }
});
