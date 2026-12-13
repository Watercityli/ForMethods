/* eslint-disable @typescript-eslint/no-require-imports -- Standalone CommonJS browser measurement tool. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");
const { chromium } = require("@playwright/test");

const root = path.resolve(__dirname, "..");
const base = (process.env.V7_BASE_URL || "http://127.0.0.1:3008/formethods").replace(/\/$/, "");
const output = path.resolve(root, process.env.V7_PERF_OUTPUT || "test-results/v7/performance-after.json");
const buildDirectory = process.env.V7_BUILD_DIR ? path.resolve(process.env.V7_BUILD_DIR) : null;
const enforceBudgets = process.env.V7_PERF_ENFORCE_BUDGETS === "1";
const cases = [
  ["python", "", "/methods/list/append", "append"],
  ["cpp", "/cpp", "/cpp/vector/push_back", "push_back"],
  ["javascript", "/javascript", "/javascript/array/map", "map"],
  ["csharp", "/csharp", "/csharp/list/Add", "Add"],
  ["html", "/html", "/html/document/html", "html"],
  ["css", "/css", "/css/layout/display", "display"],
];
const budgets = {
  initialJsDecodedBytes: { home: 650000, learn: 650000, explore: 700000, detail: 850000 },
  totalJsDecodedBytes: 1000000,
  htmlBytes: 600000,
  usedHeapBytes: 25000000,
  exploreInputMedianMs: 100,
};

function persist(report) {
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, JSON.stringify(report, null, 2));
}

function checkBudgets(report) {
  for (const page of report.pages) {
    const label = `${page.technology}/${page.kind}`;
    assert.equal(page.status, 200, `${label}: HTTP status`);
    assert.equal(page.errors.length, 0, `${label}: browser errors`);
    assert.equal(page.badResponses.length, 0, `${label}: failed asset requests`);
    assert.equal(page.runtimeRequests.length, 0, `${label}: runtime must remain lazy before Run`);
    assert(page.initialJsDecodedBytes <= budgets.initialJsDecodedBytes[page.kind], `${label}: initial JavaScript budget`);
    assert(page.jsDecodedBytes <= budgets.totalJsDecodedBytes, `${label}: JavaScript including automatic prefetch budget`);
    assert(page.htmlBytes <= budgets.htmlBytes, `${label}: HTML budget`);
    if (page.usedHeapBytes !== null) assert(page.usedHeapBytes <= budgets.usedHeapBytes, `${label}: observed heap budget`);
    if (page.search) assert(page.search.medianMs <= budgets.exploreInputMedianMs, `${label}: Explore interaction budget`);
  }
}

async function main() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const report = {
    generated: new Date().toISOString(),
    base,
    buildId: buildDirectory ? fs.readFileSync(path.join(buildDirectory, ".next", "BUILD_ID"), "utf8").trim() : null,
    buildDirectory,
    methodology: "Fresh Chrome browser context for each of 24 routes; 1440×1000, English/dark, empty topic preferences; no Run. Decoded JavaScript response bytes include automatic Next Link prefetch, separated using initial HTML script[src] URLs; nomodule polyfills excluded. Five Explore fill-to-two-animation-frame observations, not pure search CPU or paint timings. Heap is a single Chrome performance.memory observation, not retained heap after GC. Run without competing build/test processes for comparable timing observations.",
    budgets,
    budgetsEnforced: enforceBudgets,
    pages: [],
  };
  try {
    for (const [technology, prefix, detail, query] of cases) {
      for (const [kind, route] of [["home", prefix || "/"], ["learn", `${prefix}/learn`], ["explore", `${prefix}/explore`], ["detail", detail]]) {
        const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
        try {
          await context.addInitScript((technology) => {
            if (window.top !== window) return;
            localStorage.setItem("formethods:v2", JSON.stringify({ locale: "en", programmingLanguage: technology, learned: [], saved: [], recent: [] }));
            localStorage.setItem("theme", "dark");
          }, technology);
          const page = await context.newPage();
          const errors = [], badResponses = [], runtimeRequests = [], js = new Map(), bodyPromises = [];
          page.on("pageerror", (error) => errors.push(error.message));
          page.on("request", (request) => {
            if (/worker\.js|\.wasm|pyodide|cpp-runtime|csharp-runtime/.test(request.url())) runtimeRequests.push(request.url());
          });
          page.on("response", (response) => {
            if (response.status() >= 400) badResponses.push({ url: response.url(), status: response.status() });
            if (/\/_next\/.*\.js(?:\?|$)/.test(response.url())) {
              bodyPromises.push(response.body().then((body) => js.set(response.url(), body.length)).catch((error) => errors.push(`JavaScript response body: ${error.message}`)));
            }
          });
          const started = performance.now();
          const response = await page.goto(`${base}${route === "/" ? "" : route}`, { waitUntil: "networkidle", timeout: 60000 });
          assert(response, `${technology}/${kind}: missing main response`);
          await page.locator("h1").waitFor();
          await Promise.all(bodyPromises);
          const html = await response.text();
          const initialPaths = new Set([...html.matchAll(/<script\b([^>]*?)\bsrc=["']([^"']+)["']([^>]*)>/gi)]
            .filter((match) => !/\bnomodule\b/i.test(`${match[1]} ${match[3]}`))
            .map((match) => new URL(match[2].replaceAll("&amp;", "&"), base).pathname));
          const jsFiles = [...js].map(([url, bytes]) => ({ path: new URL(url).pathname, bytes }));
          const initialJsFiles = jsFiles.filter((file) => initialPaths.has(file.path));
          const prefetchedJsFiles = jsFiles.filter((file) => !initialPaths.has(file.path));
          const metrics = await page.evaluate(() => {
            const navigation = performance.getEntriesByType("navigation")[0];
            const resources = performance.getEntriesByType("resource");
            return {
              navigationDurationMs: navigation.duration,
              domContentLoadedMs: navigation.domContentLoadedEventEnd,
              resourceTransferredBytes: resources.reduce((sum, item) => sum + item.transferSize, 0),
              resourceDecodedBytes: resources.reduce((sum, item) => sum + item.decodedBodySize, 0),
              usedHeapBytes: performance.memory?.usedJSHeapSize ?? null,
              totalHeapBytes: performance.memory?.totalJSHeapSize ?? null,
              domElements: document.querySelectorAll("*").length,
              timelineRows: document.querySelectorAll(".path-step,.cpp-path-entry,.learning-step,.path-lesson,.cpp-path-section .cpp-card").length,
              visibleCards: document.querySelectorAll(".method-card").length,
              title: document.querySelector("h1")?.textContent,
            };
          });
          let search = null;
          if (kind === "explore") {
            const input = page.locator(".home-search input");
            const latenciesMs = [];
            for (let trial = 0; trial < 5; trial++) {
              await input.fill("");
              const start = performance.now();
              await input.fill(query);
              await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
              latenciesMs.push(performance.now() - start);
            }
            search = { query, latenciesMs, medianMs: latenciesMs.slice().sort((a, b) => a - b)[2], results: await page.locator(".method-card").count() };
          }
          report.pages.push({
            technology, kind, route, status: response.status(), htmlBytes: Buffer.byteLength(html),
            jsDecodedBytes: jsFiles.reduce((sum, item) => sum + item.bytes, 0), jsFiles,
            initialJsFiles, prefetchedJsFiles,
            initialJsDecodedBytes: initialJsFiles.reduce((sum, item) => sum + item.bytes, 0),
            prefetchedJsDecodedBytes: prefetchedJsFiles.reduce((sum, item) => sum + item.bytes, 0),
            readyWallMs: performance.now() - started, ...metrics, search, runtimeRequests, badResponses, errors,
          });
          persist(report);
          const result = report.pages.at(-1);
          console.log(`${technology}/${kind}: initial JS ${result.initialJsDecodedBytes}, prefetched ${result.prefetchedJsDecodedBytes}, HTML ${result.htmlBytes}, heap ${result.usedHeapBytes}, Explore ${search?.medianMs.toFixed(2) ?? "-"}ms`);
        } finally {
          await context.close();
        }
      }
    }
    if (enforceBudgets) checkBudgets(report);
    report.budgetResult = enforceBudgets ? "passed" : "not-enforced";
    persist(report);
  } finally {
    await browser.close();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
