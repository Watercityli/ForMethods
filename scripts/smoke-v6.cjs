/* eslint-disable @typescript-eslint/no-require-imports -- Real production browser smoke. */
const { chromium, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const origin = process.env.SMOKE_ORIGIN || "http://localhost:3005";
const base = `${origin.replace(/\/$/, "")}/formethods`;
const output = path.resolve(
  ".tools",
  new URL(origin).hostname === "egun.dev"
    ? "v6-public-smoke.json"
    : "v6-local-smoke.json",
);
async function main() {
  const browser = await chromium.launch({ channel: "chrome" });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  const report = {
    origin,
    timestamp: new Date().toISOString(),
    routes: [],
    previews: [],
    execution: [],
    errors: [],
    httpFailures: [],
    escaped: [],
    knownLimitations: [],
  };
  const edge = (url) =>
    new URL(url).hostname === "static.cloudflareinsights.com" ||
    new URL(url).pathname.startsWith("/cdn-cgi/");
  context.on("request", (req) => {
    const url = new URL(req.url());
    if (
      /^https?:$/.test(url.protocol) &&
      !edge(req.url()) &&
      (url.origin !== origin ||
        !(
          url.pathname === "/formethods" ||
          url.pathname.startsWith("/formethods/")
        ))
    )
      report.escaped.push(req.url());
  });
  page.on("pageerror", (error) => report.errors.push(error.message));
  const missing =
    "/csharp-runtime/v1/System.Runtime.Serialization.Formatters.0tva4xapi7.dll.gz";
  let knownDeliveryFailure = false;
  context.on("response", (response) => {
    if (response.status() >= 400 && !edge(response.url()))
      report.httpFailures.push({
        status: response.status(),
        url: response.url(),
      });
  });
  try {
    for (const [prefix, label, detail] of [
      ["", "Python", "/methods/list/append"],
      ["/cpp", "C++", "/vector/push_back"],
      ["/javascript", "JavaScript", "/object/fromEntries"],
      ["/csharp", "C#", "/dictionary/TryGetValue"],
      ["/html", "HTML", "/forms/button"],
      ["/css", "CSS", "/grid/grid-template-columns"],
    ]) {
      // The root home follows the saved preference; use a fresh Python preference.
      if (!prefix)
        await context.addInitScript(() => {
          if (window === window.top) localStorage.removeItem("formethods:v2");
        });
      for (const suffix of [
        "",
        "/explore",
        "/learn",
        "/compare",
        "/playground",
        detail,
      ]) {
        const route = `${prefix}${suffix}`;
        const response = await page.goto(`${base}${route}`);
        expect(response.status()).toBe(200);
        await expect(
          page.getByRole("button", {
            name: `Technology: ${label}`,
            exact: true,
          }),
        ).toBeVisible();
        await expect(page.locator("h1")).toBeVisible();
        report.routes.push({ route, status: response.status() });
      }
    }
    for (const technology of ["html", "css"]) {
      await page.goto(`${base}/${technology}/playground`);
      const html = page.getByRole("textbox", {
        name: "HTML source",
        exact: true,
      });
      const css = page.getByRole("textbox", {
        name: "CSS source",
        exact: true,
      });
      const initialHtml = await html.inputValue(),
        initialCss = await css.inputValue();
      await html.fill(
        '<h1 class="proof">V6 native preview</h1><script>parent.document.body.dataset.previewEscaped="yes"</script><a href="#target">Jump</a><p id="target">Local target</p>',
      );
      await css.fill(".proof { color: rgb(12, 34, 56); padding: 16px; }");
      const frame = page.frameLocator("iframe");
      await expect(frame.locator(".proof")).toHaveText("V6 native preview");
      await expect(frame.locator(".proof")).toHaveCSS(
        "color",
        "rgb(12, 34, 56)",
      );
      await expect(frame.locator(".proof")).toHaveCSS("padding-top", "16px");
      await expect(page.locator("iframe")).toHaveAttribute("sandbox", "");
      expect(
        await page.locator("iframe").evaluate((node) => node.contentDocument),
      ).toBeNull();
      expect(
        await page.locator("body").getAttribute("data-preview-escaped"),
      ).toBeNull();
      await expect(frame.locator("script")).toHaveCount(0);
      await frame.getByRole("link", { name: "Jump", exact: true }).click();
      expect(page.frames()[1].url()).toBe("about:srcdoc#target");
      await expect(frame.locator("#target")).toHaveText("Local target");
      await page.getByRole("button", { name: "Reset", exact: true }).click();
      await expect(html).toHaveValue(initialHtml);
      await expect(css).toHaveValue(initialCss);
      await expect(frame.locator("h1")).toHaveText("Hello, ForMethods");
      report.previews.push({
        technology,
        htmlEdit: true,
        cssEdit: true,
        isolation: true,
        fragmentNavigation: true,
        reset: true,
      });
    }
    const asset = await context.request.get(`${base}${missing}`);
    if (asset.status() !== 200) {
      expect(asset.status()).toBe(404);
      expect(new URL(origin).hostname).toBe("egun.dev");
      knownDeliveryFailure = true;
      report.knownLimitations.push({
        severity: "P1",
        preexisting: true,
        status: asset.status(),
        path: missing,
        consequence:
          "Public C# execution remains blocked; no infrastructure changes authorized.",
      });
    }
    for (const [technology, name, code, selector, expected] of [
      [
        "python",
        "Python source code",
        'print("V6 Python")',
        ".output-content",
        "V6 Python",
      ],
      [
        "javascript",
        "JavaScript code",
        'console.log(await Promise.resolve("V6 JavaScript"));',
        ".output-content",
        "V6 JavaScript",
      ],
      [
        "cpp",
        "C++ code",
        '#include <iostream>\nint main(){ std::cout << "V6 C++"; }',
        ".cpp-stdout",
        "V6 C++",
      ],
      [
        "csharp",
        "C# code",
        'await Task.Delay(20); Console.WriteLine("V6 C#");',
        '[data-stream="stdout"]',
        "V6 C#",
      ],
    ]) {
      if (technology === "csharp" && knownDeliveryFailure) {
        report.execution.push({
          technology,
          blocked: "Preexisting public runtime asset 404",
        });
        continue;
      }
      await page.goto(
        `${base}${technology === "python" ? "" : "/" + technology}/playground`,
      );
      await page.getByRole("textbox", { name, exact: true }).fill(code);
      for (const phase of ["cpp", "csharp"].includes(technology)
        ? ["cold", "warm"]
        : ["run"]) {
        const started = Date.now();
        await page
          .getByRole("button", { name: "Run code", exact: true })
          .click();
        if (["cpp", "csharp"].includes(technology))
          await expect(
            page.locator(
              technology === "cpp" ? ".cpp-runtime-status" : ".csharp-sandbox",
            ),
          ).toHaveAttribute("data-status", "success", { timeout: 120000 });
        await expect(page.locator(selector)).toContainText(expected, {
          timeout: 90000,
        });
        report.execution.push({
          technology,
          phase,
          elapsedMs: Date.now() - started,
          output: await page.locator(selector).innerText(),
        });
      }
    }
    expect(report.errors).toEqual([]);
    expect(report.escaped).toEqual([]);
    expect(report.httpFailures).toEqual([]);
    report.status = knownDeliveryFailure
      ? "V6 passed; preexisting public C# P1 remains"
      : "passed";
  } finally {
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    await browser.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
