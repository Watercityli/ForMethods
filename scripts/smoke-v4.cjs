/* eslint-disable @typescript-eslint/no-require-imports -- Production browser smoke test. */
const { chromium, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const origin = process.env.SMOKE_ORIGIN || "http://localhost:3005";
const base = `${origin.replace(/\/$/, "")}/formethods`;

async function main() {
  const browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const errors = [], requests = [], failures = [], results = [];
  page.on("pageerror", error => errors.push(error.message));
  context.on("request", request => requests.push(request.url()));
  context.on("response", response => { if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`); });
  const outputDirectory = path.resolve("test-results/v4-smoke");
  fs.mkdirSync(outputDirectory, { recursive: true });
  // Verify hydration through an observable interaction before editing SSR textareas.
  async function ready(language) {
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2") || "null")?.programmingLanguage), { timeout: 15000 }).toBe(language);
    await page.locator(".programming-trigger").click();
    await expect(page.getByRole("menu")).toBeVisible();
    await page.keyboard.press("Escape");
  }
  try {
    for (const [route, language] of [["", "Python"], ["/cpp", "C++"], ["/javascript", "JavaScript"]]) {
      const response = await page.goto(`${base}${route}`);
      expect(response.status()).toBe(200);
      await expect(page.getByRole("button", { name: `Technology: ${language}`, exact: true })).toBeVisible();
      results.push({ route, status: response.status() });
    }
    await page.goto(`${base}/playground`);
    await ready("python");
    await page.getByRole("textbox", { name: "Python source code", exact: true }).fill('print("V4 Python")');
    await page.getByRole("button", { name: "Run code", exact: true }).click();
    await expect(page.locator(".output-content")).toContainText("V4 Python", { timeout: 90000 });
    results.push({ language: "python", output: await page.locator(".output-content").innerText() });
    console.log("Python execution passed");

    await page.goto(`${base}/cpp/playground`);
    await ready("cpp");
    await page.getByRole("textbox", { name: "C++ code", exact: true }).fill('#include <iostream>\nint main(){std::cout << "V4 C++";}');
    for (const run of ["cold", "warm"]) {
      const start = Date.now();
      await page.getByRole("button", { name: "Run code", exact: true }).click();
      await expect(page.locator(".cpp-runtime-status")).toHaveAttribute("data-status", "success", { timeout: 120000 });
      await expect(page.locator(".cpp-stdout")).toHaveText("V4 C++");
      results.push({ language: "cpp", run, elapsedMs: Date.now() - start, output: await page.locator(".cpp-stdout").innerText() });
      console.log(`C++ ${run} execution passed`);
    }

    for (const route of ["/javascript/explore", "/javascript/learn", "/javascript/compare", "/javascript/object/fromEntries"]) {
      const response = await page.goto(`${base}${route}`);
      expect(response.status()).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
      results.push({ route, status: response.status() });
    }
    await page.goto(`${base}/javascript/playground`);
    await ready("javascript");
    await page.getByRole("textbox", { name: "JavaScript code", exact: true }).fill('console.log(await Promise.resolve("V4 JavaScript"));\nconsole.log([3, 1, 2].sort((a, b) => a - b));');
    await page.getByRole("button", { name: "Run code", exact: true }).click();
    await expect(page.locator(".javascript-sandbox")).toHaveAttribute("data-status", "success");
    await expect(page.locator(".output-content")).toContainText("V4 JavaScript\n[1, 2, 3]");
    results.push({ language: "javascript", output: await page.locator(".output-content").innerText() });
    const worker = await context.request.get(`${base}/javascript-worker.js`);
    expect(worker.status()).toBe(200);
    expect(worker.headers()["content-security-policy"]).toContain("connect-src 'none'");
    await page.screenshot({ path: path.join(outputDirectory, "playground.png"), fullPage: true, animations: "disabled" });

    const edge = url => new URL(url).hostname === "static.cloudflareinsights.com" || new URL(url).pathname.startsWith("/cdn-cgi/");
    const escaped = requests.filter(url => /^https?:/.test(url) && !url.startsWith(base + "/") && url !== base && !edge(url));
    const report = { origin, timestamp: new Date().toISOString(), results, errors, failures: failures.filter(item => !edge(item.slice(item.indexOf(" ") + 1))), escaped, workerCsp: worker.headers()["content-security-policy"], edgeRequests: requests.filter(edge), workerRequests: [...new Set(requests.filter(url => /(?:python|cpp|javascript)-worker\.js/.test(url)))] };
    fs.writeFileSync(path.join(outputDirectory, "report.json"), JSON.stringify(report, null, 2));
    expect(report.errors).toEqual([]);
    expect(report.failures).toEqual([]);
    expect(report.escaped).toEqual([]);
    console.log(JSON.stringify(report, null, 2));
  } catch (error) {
    await page.screenshot({ path: path.join(outputDirectory, "failure.png"), fullPage: true });
    console.error(JSON.stringify({ results, errors, failures, url: page.url(), workers: requests.filter(url => url.includes("worker.js")) }, null, 2));
    throw error;
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
