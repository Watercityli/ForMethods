import { test, expect } from "@playwright/test";

test("SSR editor buffers cannot be edited or run before hydration, across six technologies", async ({ page, baseURL }) => {
  for (const prefix of ["", "/cpp", "/javascript", "/csharp", "/html", "/css"]) {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const matcher = /\/_next\/static\/.*\.js(?:\?|$)/;
    await page.route(matcher, async route => { await gate; await route.continue().catch(() => {}); });
    try {
      await page.goto(baseURL + prefix + "/playground", { waitUntil: "commit" });
      const editor = page.locator(".editor-source textarea").first();
      await expect(editor).toHaveAttribute("readonly", "");
      if (!["/html", "/css"].includes(prefix)) await expect(page.locator(".sandbox-toolbar .button.primary")).toBeDisabled();
      release();
      await expect(editor).toBeEditable();
      await editor.fill(prefix === "/html" ? "<p>kept draft</p>" : prefix === "/css" ? "p { color: navy; }" : "// kept draft");
      await expect(editor).toHaveValue(/kept draft|navy/);
    } finally { release(); await page.unroute(matcher); }
  }
});

test("Python deadline is an execution error, not a user cancellation (held-Worker fault injection)", async ({ page, context, baseURL }) => {
  await page.clock.install();
  await context.addInitScript(() => localStorage.setItem("formethods:v2", JSON.stringify({ locale: "en", programmingLanguage: "python", learned: [], saved: [], recent: [] })));
  // Explicit lifecycle fault injection. Real Pyodide execution is covered by
  // v80-practice; this Worker deliberately never sends a result.
  await context.route("**/python-worker.js", route => route.fulfill({ contentType: "text/javascript", body: 'self.onmessage = ({data}) => self.postMessage({id:data.id,type:"running"});' }));
  await page.goto(baseURL + "/lessons/source-and-execution");
  await page.locator(".lesson-practice .button.primary").click();
  await page.locator(".practice-validation button").first().click();
  await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "running");
  await page.clock.fastForward(5001);
  await expect(page.locator(".practice-validation")).toHaveAttribute("data-practice-status", "execution-error");
  await expect(page.locator(".output-content")).toContainText(/5-second.*limit/);
  await expect(page.getByText("Practice completed!", { exact: true })).toHaveCount(0);
});
