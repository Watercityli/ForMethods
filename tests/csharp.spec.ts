import { test, expect, publicPath } from "./fixtures";
import csharpIndex from "../src/curriculum/indexes/csharp.json";
import type { CurriculumData } from "../src/curriculum/types";
const csharpCurriculum = csharpIndex as CurriculumData;
import { searchCurriculum } from "../src/curriculum/selectors";
import { CS_ENTRIES } from "../src/data/csharp/catalog";
import { csharpChallenges } from "../src/data/csharp/learning";
import { writeFile } from "node:fs/promises";

test("C# production Worker executes every example and challenge, with version and cache measurements", async ({ page }, testInfo) => {
  test.setTimeout(240000);
  await page.goto(publicPath("/csharp"));
  const programs = [...CS_ENTRIES.map(entry => ({ id: entry.id, code: entry.code, expected: entry.output })),
    ...csharpChallenges.map(item => ({ id: `challenge:${item.entry}`, code: item.answer, expected: item.output }))];
  const results = await page.evaluate(async ({ programs, url }) => {
    const records = [];
    for (const program of programs) {
      const worker = new Worker(url, { type: "module" });
      const started = performance.now();
      const phases: { phase: string; ms: number }[] = [];
      let ready: { version: string; downloadedBytes: number; cachedBytes: number; ms: number } | undefined;
      try {
        const result = await new Promise<{ stdout: string; stderr: string; diagnostics: string; error: string; compiled: boolean }>((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error(`Timed out: ${program.id}`)), 90000);
          worker.onerror = event => { clearTimeout(timer); reject(new Error(event.message)); };
          worker.onmessage = ({ data }) => {
            if (data.type === "ready") ready = { ...data, ms: Math.round(performance.now() - started) };
            if (data.type === "phase") phases.push({ phase: data.phase, ms: Math.round(performance.now() - started) });
            if (data.type === "failure") { clearTimeout(timer); reject(new Error(data.error)); }
            if (data.type === "result") { clearTimeout(timer); resolve(data.result); }
          };
          worker.postMessage({ type: "run", code: program.code, input: "" });
        });
        records.push({ id: program.id, expected: program.expected, result, ready, phases, totalMs: Math.round(performance.now() - started) });
      } finally { worker.terminate(); }
    }
    return records;
  }, { programs, url: publicPath("/csharp-worker.js") });
  const report = testInfo.outputPath("csharp-examples.json");
  await writeFile(report, JSON.stringify(results, null, 2));
  await testInfo.attach("C# executable examples and timings", { path: report, contentType: "application/json" });
  for (const record of results) {
    expect(record.result.compiled, record.id).toBe(true);
    expect(record.result.error, record.id).toBe("");
    expect(record.result.stderr, record.id).toBe("");
    expect(record.result.diagnostics, record.id).toBe("");
    expect(record.result.stdout.trim(), record.id).toBe(record.expected.trim());
    expect(record.ready?.version).toBe(".NET 10.0.12; Roslyn 5.9.0.0");
  }
  const totalRuntimeBytes = results[0].ready!.downloadedBytes + results[0].ready!.cachedBytes;
  expect(totalRuntimeBytes).toBeGreaterThan(20000000);
  expect(results[1].ready!.downloadedBytes).toBe(0);
  expect(results[1].ready!.cachedBytes).toBe(totalRuntimeBytes);
});

test("C# Run, async, stdout/stderr, stdin, diagnostics, exceptions, Stop, timeout, recovery and Reset", async ({ page }) => {
  test.setTimeout(120000);
  await page.goto(publicPath("/csharp/playground"));
  const sandbox = page.locator(".csharp-sandbox");
  const editor = page.getByRole("textbox", { name: "C# code", exact: true });
  const output = sandbox.locator(".output-content");
  const original = await editor.inputValue();
  const run = async (code: string, status = "success") => {
    await editor.fill(code);
    await sandbox.getByRole("button", { name: "Run code", exact: true }).click();
    await expect(sandbox).toHaveAttribute("data-status", status, { timeout: 45000 });
  };
  await editor.press("Control+Enter");
  await expect(sandbox).toHaveAttribute("data-status", "success", { timeout: 45000 });
  await expect(output).toContainText("2, 4, 6");
  // Current contract: the optional stdin drawer starts closed in live (interactive) mode;
  // opening it and choosing predefined mode exposes the batch stdin textarea and split stdout/stderr panes.
  const drawer = sandbox.locator(".csharp-input");
  await expect(drawer).not.toHaveAttribute("open", "");
  await expect(drawer.locator(".program-input-badge")).toHaveAttribute("data-mode", "interactive");
  await drawer.locator("summary").click();
  await expect(drawer).toHaveAttribute("open", "");
  await expect(drawer.locator("summary")).toContainText("Standard input (stdin)");
  await drawer.locator('.input-mode-btn[data-mode="predefined"]').click();
  await run('Console.Write("hello "); await Task.Delay(50); Console.WriteLine("world"); Console.Error.WriteLine("notice");');
  await expect(output.locator('[data-stream="stdout"]')).toHaveText("hello world");
  await expect(output.getByRole("region", { name: "stderr" })).toContainText("notice");
  await page.getByRole("textbox", { name: "C# standard input", exact: true }).fill("Ada\nEren");
  await run('Console.WriteLine(Console.ReadLine()); Console.WriteLine(Console.ReadLine()); Console.WriteLine(Console.ReadLine() is null);');
  await expect(output.locator('[data-stream="stdout"]')).toHaveText("Ada\nEren\nTrue");
  await run("int value = ;", "error");
  await expect(output.getByRole("region", { name: "Compiler diagnostics" })).toContainText("main.cs(1,13): error CS1525");
  await run('Console.WriteLine("before"); throw new Exception("runtime test");', "error");
  await expect(output).toContainText("before");
  await expect(output.getByRole("region", { name: "Runtime error" })).toContainText("Exception: runtime test");
  await editor.fill("while (true) { }");
  await sandbox.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "running");
  await expect(page.locator("h1")).toBeVisible();
  await sandbox.getByRole("button", { name: "Stop", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "stopped");
  await run('Console.WriteLine("stop recovered");');
  await expect(output).toContainText("stop recovered");
  await run("while (true) { }", "timeout");
  await expect(output).toContainText("Worker was terminated");
  await run('Console.WriteLine("timeout recovered");');
  await expect(output).toContainText("timeout recovered");
  await run('Console.Write(new string(\'x\', 30000));');
  await expect(output).toContainText("Output truncated");
  expect((await output.locator('[data-stream="stdout"]').innerText()).length).toBe(25000);
  await sandbox.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(editor).toHaveValue(original);
  await expect(page.getByRole("textbox", { name: "C# standard input", exact: true })).toHaveValue("");
  await expect(sandbox).toHaveAttribute("data-status", "idle");
  await sandbox.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(sandbox.getByRole("button", { name: "Copied", exact: true })).toBeVisible();
});

test("C# pre-warms in background, execution can be stopped, loading failures recover and cache persists", async ({ page, context, request }) => {
  test.setTimeout(120000);
  const runtimeRequests: string[] = [];
  context.on("request", req => { if (/csharp-worker|csharp-runtime/.test(req.url())) runtimeRequests.push(req.url()); });
  const response = await request.get(publicPath("/csharp-worker.js"));
  expect(response.headers()["content-security-policy"]).toContain("worker-src 'none'");
  await page.goto(publicPath("/csharp/playground"));
  const editor = page.getByRole("textbox", { name: "C# code", exact: true });
  await expect(editor).toBeVisible();
  const sandbox = page.locator(".csharp-sandbox");
  await expect(sandbox).toHaveAttribute("data-runtime-warm", "ready", { timeout: 45000 });
  expect(runtimeRequests.some(url => url.endsWith(".wasm.gz"))).toBe(true);
  const binaries = runtimeRequests.filter(url => url.endsWith(".gz")).length;
  // Direct run on warmed compiler skips loading and persists cached assets across reloads.
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "success", { timeout: 45000 });
  await page.reload();
  await expect(sandbox).toHaveAttribute("data-runtime-warm", "ready", { timeout: 45000 });
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "success", { timeout: 45000 });
  expect(runtimeRequests.filter(url => url.endsWith(".gz"))).toHaveLength(binaries);
  const cached = await page.evaluate(async () => (await (await caches.open("formethods-csharp-v1")).keys()).map(item => item.url));
  expect(cached.length).toBeGreaterThan(100);
  expect(cached.every(url => new URL(url).pathname.startsWith("/formethods/csharp-runtime/v1/"))).toBe(true);
  // Execution can be stopped, and cold offline failures recover once connectivity returns.
  await page.evaluate(async () => { await caches.delete("formethods-csharp-v1"); });
  await editor.fill("while (true) { }");
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "running", { timeout: 45000 });
  // Browser-wide offline mode also reaches native module-Worker fetches.
  // Playwright route interception does not reliably reach those requests.
  await context.setOffline(true);
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "stopped");
  await editor.fill('Console.WriteLine("recovered");');
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "error", { timeout: 45000 });
  await context.setOffline(false);
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "success", { timeout: 45000 });
  await expect(sandbox.locator(".output-content")).toContainText("recovered");
});

test("four-language selector preserves sections and cycles both C languages by keyboard", async ({ page }) => {
  await page.goto(publicPath("/playground"));
  const trigger = page.getByRole("button", { name: /^Technology:/ });
  for (const [name, route] of [["C# .NET 10", "/csharp/playground"], ["Python Python 3.12", "/playground"], ["C# .NET 10", "/csharp/playground"], ["C++ C++20", "/cpp/playground"], ["C# .NET 10", "/csharp/playground"], ["JavaScript ES2024", "/javascript/playground"], ["C# .NET 10", "/csharp/playground"]]) {
    await trigger.click(); await page.getByRole("menuitemradio", { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${publicPath(route)}$`));
  }
  await trigger.click();
  await page.keyboard.press("Home");
  await page.keyboard.press("c");
  await expect(page.getByRole("menuitemradio", { name: "C++ C++20", exact: true })).toBeFocused();
  await page.keyboard.press("c");
  await expect(page.getByRole("menuitemradio", { name: "C# .NET 10", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  for (const section of ["explore", "learn", "compare"]) {
    await page.goto(publicPath(`/javascript/${section}`));
    await trigger.click(); await page.getByRole("menuitemradio", { name: "C# .NET 10", exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/csharp/${section}$`));
    await page.reload(); await expect(trigger).toHaveAccessibleName("Technology: C#");
    await expect(trigger.locator("span")).toHaveText("C#");
  }
  await page.goto(publicPath("/csharp/string/Contains"));
  await trigger.click(); await page.getByRole("menuitemradio", { name: "Python Python 3.12", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${publicPath("/explore")}$`));
});

test("C# discovery, challenges, EN/TR and persistence remain isolated from three existing languages", async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("formethods:v2")) localStorage.setItem("formethods:v2", JSON.stringify({ locale: "en", programmingLanguage: "javascript", learned: ["list-append", "cpp:vector:push_back", "javascript:array:map"], saved: ["list-append", "cpp:vector:push_back", "javascript:array:map"], recent: ["list-append", "cpp:vector:push_back", "javascript:array:map"] }));
  });
  await page.goto(publicPath("/csharp/explore"));
  const search = page.getByRole("textbox", { name: "Search C# APIs", exact: true });
  await expect(page.locator(".cpp-card")).toHaveCount(csharpCurriculum.topics.length);
  await search.fill("list add"); await expect(page.locator(".cpp-card")).toHaveCount(searchCurriculum(csharpCurriculum, "list add").length);
  await search.fill("sözlük"); await expect(page.locator(".cpp-card")).toHaveCount(searchCurriculum(csharpCurriculum, "sözlük").length);
  await search.fill("no-match-xyz"); await expect(page.getByRole("heading", { name: "No matching APIs" })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters", exact: true }).click();
  await page.keyboard.press("Control+k"); await page.getByRole("combobox").fill("dictionary trygetvalue");
  await expect(page.getByRole("option")).toHaveCount(searchCurriculum(csharpCurriculum, "dictionary trygetvalue").length); await expect(page.getByRole("option").first()).toContainText("Dictionary<TKey,TValue>.TryGetValue()");
  await page.keyboard.press("Enter"); await expect(page).toHaveURL(/\/csharp\/dictionary\/TryGetValue$/);
  await expect(page.locator('.primary-nav a[aria-current="page"]')).toHaveAttribute("href", publicPath("/csharp/explore"));
  await page.getByRole("button", { name: "Mark as learned", exact: true }).click();
  await page.getByRole("button", { name: "Save API", exact: true }).click();
  const challenge = page.locator("section").filter({ has: page.getByRole("heading", { name: "Handle a missing score", exact: true }) });
  await expect(challenge.locator(".practice-feedback")).toHaveCount(0);
  await challenge.getByRole("textbox", { name: "C# code", exact: true }).fill(csharpChallenges[2].answer);
  await challenge.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(challenge.locator(".practice-feedback")).toHaveAttribute("data-matches", "true", { timeout: 45000 });
  await page.getByRole("button", { name: "Language", exact: true }).click(); await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  await expect(page.locator(".method-heading")).toContainText("Eksik anahtarda istisna üretmeden değer arar.");
  await page.reload(); await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.getByRole("button", { name: "Öğrenildi", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.goto(publicPath("/csharp"));
  await expect(page.getByRole("heading", { name: "Son görüntülenenler" })).toBeVisible();
  await expect(page.locator(".technology-home .recent-section .method-card-top code")).toHaveText(["Dictionary<TKey,TValue>.TryGetValue()"]);
  await expect(page.locator(".technology-home .resume-saved > span")).toHaveText("1");
  await expect(page.locator(".technology-home .recent-section [aria-label='Kaydedilenler']")).toHaveCount(1);
  await expect(page.locator(".technology-home .saved-section")).toHaveCount(0);
  await page.goto(publicPath("/csharp/learn"));
  await expect(page.locator(".csharp-aligned-learn .learning-section")).toHaveCount(csharpCurriculum.chapters.length);
  await page.getByRole("button", { name: "İlerlemeyi sıfırla", exact: true }).click(); await page.getByRole("button", { name: "İlerlemeyi temizle", exact: true }).click();
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2")!));
  expect(state.learned).toEqual(["list-append", "cpp:vector:push_back", "javascript:array:map"]);
  expect(state.saved).toEqual(["list-append", "cpp:vector:push_back", "javascript:array:map", "csharp:dictionary:TryGetValue"]);
  expect(state.recent).toContain("csharp:dictionary:TryGetValue");
  for (const prefix of ["", "/cpp", "/javascript"]) {
    await page.goto(publicPath(`${prefix}/explore`)); await page.keyboard.press("Control+k"); await page.getByRole("combobox").fill("trygetvalue");
    await expect(page.getByRole("option")).toHaveCount(0); await page.keyboard.press("Escape");
  }
});

test("C# routes, all details and invalid paths preserve language context", async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  for (const route of ["", "/explore", "/learn", "/compare", "/playground", ...CS_ENTRIES.map(entry => `/${entry.category}/${entry.slug}`)]) {
    const response = await page.goto(publicPath(`/csharp${route}`));
    expect(response?.status(), route).toBe(200);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByRole("button", { name: "Technology: C#", exact: true })).toBeVisible();
    const entry = CS_ENTRIES.find(item => route === `/${item.category}/${item.slug}`);
    if (entry) await expect(page.locator("h1")).toHaveText(`${entry.title}${entry.property ? "" : "()"}`);
  }
  for (const route of ["/csharp/does-not-exist", "/csharp/list/nope", "/csharp/list/Add/extra"]) {
    const response = await page.goto(publicPath(route)); expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toHaveText("That API isn’t in the library.");
    await expect(page.locator("main a.primary")).toHaveAttribute("href", publicPath("/csharp/explore"));
    await page.reload(); await expect(page.getByRole("button", { name: "Technology: C#" })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("C# navigation terminates active Workers and localized limits recover", async ({ page }) => {
  await page.addInitScript(() => {
    const NativeWorker = window.Worker, active = new Set<Worker>();
    let terminated = 0;
    Object.defineProperty(window, "activeCsharpWorkers", { get: () => active.size });
    Object.defineProperty(window, "terminatedCsharpWorkers", { get: () => terminated });
    window.Worker = class extends NativeWorker {
      constructor(url: string | URL, options?: WorkerOptions) { super(url, options); if (String(url).includes("csharp-worker.js")) active.add(this); }
      terminate() { if (active.delete(this)) terminated++; super.terminate(); }
    };
  });
  await page.goto(publicPath("/csharp/playground"));
  await page.getByRole("textbox", { name: "C# code", exact: true }).fill("while (true) { }");
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, "activeCsharpWorkers"))).toBeGreaterThanOrEqual(1);
  await page.locator(".primary-nav").getByRole("link", { name: "Explore", exact: true }).click();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, "terminatedCsharpWorkers"))).toBeGreaterThanOrEqual(1);
  await expect.poll(() => page.evaluate(() => Reflect.get(window, "activeCsharpWorkers"))).toBeLessThanOrEqual(1);
  await page.goBack();
  await page.getByRole("button", { name: "Language", exact: true }).click(); await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  const editor = page.getByRole("textbox", { name: "C# kodu", exact: true });
  await editor.fill(" ".repeat(100001)); await page.getByRole("button", { name: "Kodu çalıştır", exact: true }).click();
  await expect(page.locator(".output-content")).toContainText("Kod 100.000 karakter sınırını aşıyor.");
  await editor.fill('await Task.Delay(10); Console.WriteLine("Merhaba");');
  await page.getByRole("button", { name: "Kodu çalıştır", exact: true }).click();
  await expect(page.locator(".csharp-sandbox")).toHaveAttribute("data-status", "success", { timeout: 45000 });
  await expect(page.locator(".output-content .terminal-transcript")).toHaveText("Merhaba");
  await expect.poll(() => page.evaluate(() => Reflect.get(window, "activeCsharpWorkers"))).toBeLessThanOrEqual(1);
});

test("C# EN/TR, dark/light, diagnostics and five widths fit every surface", async ({ page }, testInfo) => {
  test.setTimeout(180000);
  for (const locale of ["en", "tr"]) {
    await page.goto(publicPath("/csharp"));
    if (locale === "tr") { await page.getByRole("button", { name: "Language", exact: true }).click(); await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click(); }
    for (const theme of ["dark", "light"]) {
      if (await page.locator(".theme-toggle").getAttribute("data-theme") !== theme) await page.locator(".theme-toggle").click();
      for (const width of [360, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        for (const route of ["", "/explore", "/learn", "/compare", "/playground", "/dictionary/TryGetValue", "/linq/SingleOrDefault"]) {
          await page.goto(publicPath(`/csharp${route}`));
          await expect(page.locator("html")).toHaveAttribute("lang", locale);
          await expect(page.locator(".theme-toggle")).toHaveAttribute("data-theme", theme);
          await expect(page.locator("h1")).toBeVisible();
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${locale}/${theme}/${width}/${route}`).toBe(true);
        }
        await page.getByRole("button", { name: locale === "tr" ? "Teknoloji: C#" : "Technology: C#", exact: true }).click();
        const menu = page.getByRole("menu", { name: locale === "tr" ? "Teknoloji" : "Technology", exact: true });
        await expect(menu.getByRole("menuitemradio")).toHaveCount(6);
        const box = (await menu.boundingBox())!; expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(width);
        await page.keyboard.press("Escape");
        if ((width === 360 && locale === "tr" && theme === "light") || (width === 1440 && locale === "en" && theme === "dark")) await page.screenshot({ path: testInfo.outputPath(`csharp-${locale}-${theme}-${width}.png`), fullPage: true });
      }
    }
  }
  await page.setViewportSize({ width: 360, height: 900 }); await page.goto(publicPath("/csharp/playground"));
  await page.getByRole("textbox", { name: "C# kodu", exact: true }).fill(`Console.WriteLine(${"VeryLongUnknownIdentifier".repeat(15)});`);
  await page.getByRole("button", { name: "Kodu çalıştır", exact: true }).click();
  await expect(page.locator(".csharp-sandbox")).toHaveAttribute("data-status", "error", { timeout: 45000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
