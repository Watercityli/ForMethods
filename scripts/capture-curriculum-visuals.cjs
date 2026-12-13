/* eslint-disable @typescript-eslint/no-require-imports -- Standalone CommonJS Playwright evidence capture. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("@playwright/test");

const base = (process.env.V7_BASE_URL || "http://127.0.0.1:3008/formethods").replace(/\/$/, "");
const directory = path.resolve(__dirname, "..", process.env.V7_VISUAL_OUTPUT || "test-results/v7/visual-middle-widths");
const cases = [
  ["python", "", "/lessons/variables"],
  ["cpp", "/cpp", "/cpp/vector/push_back"],
  ["javascript", "/javascript", "/javascript/lessons/let-const"],
  ["csharp", "/csharp", "/csharp/list/Add"],
  ["html", "/html", "/html/document/html"],
  ["css", "/css", "/css/layout/display"],
];

async function main() {
  fs.mkdirSync(directory, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const manifest = [];
  try {
    for (const [technology, prefix, detail] of cases) {
      for (const [width, theme] of [[768, "light"], [1024, "dark"], ...(["python", "javascript"].includes(technology) ? [[390, "light"], [1440, "dark"]] : [])]) {
        const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: "reduce" });
        try {
          await context.addInitScript(({ technology, theme }) => {
            if (window.top !== window) return;
            localStorage.setItem("formethods:v2", JSON.stringify({ locale: "en", programmingLanguage: technology, learned: [], saved: [], recent: [] }));
            localStorage.setItem("theme", theme);
          }, { technology, theme });
          const page = await context.newPage();
          const routes = width === 390 || width === 1440 ? [["detail", detail]] : [["learn", `${prefix}/learn`], ["explore", `${prefix}/explore`], ["detail", detail]];
          for (const [kind, route] of routes) {
            const response = await page.goto(`${base}${route}`, { waitUntil: "networkidle" });
            assert.equal(response.status(), 200, `${technology}/${route}: HTTP status`);
            await page.locator("h1").waitFor();
            const geometry = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, viewport: innerWidth }));
            assert(geometry.width <= geometry.viewport, `${technology}/${route}/${width}: horizontal overflow`);
            const name = `${technology}-${width}-en-${theme}-${kind}`;
            const filename = path.join(directory, `${name}.png`);
            await page.screenshot({ path: filename, fullPage: kind !== "explore", animations: "disabled" });
            manifest.push({ name, technology, width, locale: "en", theme, kind, route, fullPage: kind !== "explore", path: filename });
            console.log(name);
          }
        } finally {
          await context.close();
        }
      }
    }
    fs.writeFileSync(path.join(directory, "manifest.json"), JSON.stringify({ generated: new Date().toISOString(), base, screenshots: manifest }, null, 2));
    console.log(`Captured ${manifest.length} curriculum visual samples; Explore uses the viewport for legible controls/cards.`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
