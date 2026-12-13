import { test, expect, publicPath } from "./fixtures";
import { fillWebSource, showWebPreview } from "./web-source";

test("security headers and isolated worker CSPs are strictly enforced", async ({
  request,
}) => {
  for (const route of ["/", "/html/playground", "/javascript/playground"]) {
    const res = await request.get(publicPath(route));
    expect(res.status()).toBe(200);
    const headers = res.headers();
    expect(headers["x-powered-by"]).toBeUndefined();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["cross-origin-opener-policy"]).toBe("same-origin");
    expect(headers["cross-origin-resource-policy"]).toBe("same-origin");
    expect(headers["x-dns-prefetch-control"]).toBe("off");
    const csp = headers["content-security-policy"] ?? "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'self'");
    expect(csp).not.toContain("'unsafe-eval'");
  }

  const jsWorker = await request.get(publicPath("/javascript-worker.js"));
  expect(jsWorker.status()).toBe(200);
  const jsCsp = jsWorker.headers()["content-security-policy"] ?? "";
  expect(jsCsp).toContain("default-src 'none'");
  expect(jsCsp).toContain("connect-src 'none'");
  expect(jsCsp).toContain("worker-src 'none'");
  expect(jsCsp).toContain("child-src 'none'");
  expect(jsCsp).not.toContain("default-src 'self'");

  const cppWorker = await request.get(publicPath("/cpp-worker.js"));
  expect(cppWorker.status()).toBe(200);
  const cppCsp = cppWorker.headers()["content-security-policy"] ?? "";
  expect(cppCsp).toContain("default-src 'none'");
  expect(cppCsp).toContain("'wasm-unsafe-eval'");
  expect(cppCsp).not.toContain("'unsafe-eval'");
  expect(cppCsp).toContain("worker-src 'none'");
  expect(cppCsp).toContain("child-src 'none'");

  for (const workerPath of ["/python-worker.js", "/csharp-worker.js"]) {
    const res = await request.get(publicPath(workerPath));
    expect(res.status()).toBe(200);
    const csp = res.headers()["content-security-policy"] ?? "";
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("worker-src 'none'");
    expect(csp).toContain("child-src 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toContain("default-src 'self'");
  }
});

test("JSON-LD scripts escape HTML-significant characters across dynamic pages", async ({
  request,
}) => {
  for (const route of ["/", "/html/forms/button", "/cpp/vector/push_back"]) {
    const res = await request.get(publicPath(route));
    expect(res.status()).toBe(200);
    const html = await res.text();
    const matches = Array.from(
      html.matchAll(
        /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi,
      ),
    );
    expect(matches.length).toBeGreaterThan(0);
    for (const match of matches) {
      const rawJson = match[1];
      expect(rawJson).not.toContain("<");
      expect(rawJson).not.toContain(">");
      expect(() => JSON.parse(rawJson)).not.toThrow();
    }
  }
});

test("JavaScript worker blocks prototype-chain escapes and console.clear flooding", async ({
  page,
}) => {
  await page.goto(publicPath("/javascript/playground"));
  const sandbox = page.locator(".javascript-sandbox");
  const editor = page.getByRole("textbox", {
    name: "JavaScript code",
    exact: true,
  });

  await editor.fill(
    `const seen = [];
for (let p = self; p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
  for (const k of ["postMessage", "fetch", "caches", "indexedDB", "navigator", "importScripts", "XMLHttpRequest", "WebSocket", "Worker"]) {
    if (typeof p[k] !== "undefined") seen.push(k);
  }
}
console.log(seen.length === 0 ? "LOCKED" : seen.join(","));`,
  );
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "success");
  await expect(sandbox.locator(".output-content .terminal-transcript")).toHaveText(
    "LOCKED",
  );

  await editor.fill("for (let i = 0; i < 200; i++) console.clear();");
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox.locator(".output-content")).toContainText(
    "Output truncated",
  );
});

test("HTML/CSS preview blocks DOM clobbering, MathML mXSS, and CSS parser desyncs without external requests", async ({
  page,
  context,
}) => {
  const blockedHits: string[] = [];
  await context.route("**/__sec-probe*", (route) => {
    blockedHits.push(route.request().url());
    return route.abort();
  });
  context.on("request", (req) => {
    if (req.url().includes("sec-probe.invalid")) blockedHits.push(req.url());
  });

  await page.goto(publicPath("/html/playground"));
  await fillWebSource(
    page,
    "html",
    '<form action="https://sec-probe.invalid/steal" onclick="parent.document.body.dataset.pwn=1"><input name="attributes"><input name="tagName"><p>Safe form</p></form><math><mtext><table><mglyph><style><!--</style><img src="https://sec-probe.invalid/mxss.png" onerror="parent.document.body.dataset.pwn=1">--></style></mglyph></table></mtext></math><svg xmlns="http://www.w3.org/2000/svg"><rect fill="url(https://sec-probe.invalid/svg.svg#g)"/></svg>',
  );
  await fillWebSource(
    page,
    "css",
    'p { content: "unclosed\n; background: url("/formethods/__sec-probe-nl"); } p { background: url(data:image/png,"x); background: url("/formethods/__sec-probe-q"); } p { background: image-set(var(--u) 1x); color: rgb(1, 2, 3); } \\',
  );
  await showWebPreview(page);

  const frame = page.frameLocator(".web-preview");
  await expect(frame.getByText("Safe form")).toBeVisible();
  await expect(frame.locator("math, mglyph, script")).toHaveCount(0);
  await expect(frame.locator("form")).not.toHaveAttribute("action", /.*/);
  await expect(frame.locator("form")).not.toHaveAttribute("onclick", /.*/);
  expect(await page.evaluate(() => document.body.dataset.pwn)).toBeUndefined();
  expect(blockedHits).toEqual([]);
});
