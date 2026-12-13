import { test, expect, publicPath } from "./fixtures";
import { basePath } from "../src/lib/base-path";

test("production base path covers document assets, native search, workers and compiler manifest", async ({ page, request, baseURL }) => {
  await page.goto(publicPath("/"));
  const origin = new URL(baseURL!).origin;
  const assets = await page.locator('script[src], link[rel="stylesheet"], link[rel="icon"]').evaluateAll(nodes =>
    nodes.map(node => node.getAttribute("src") || node.getAttribute("href")!),
  );
  expect(assets.length).toBeGreaterThan(0);
  for (const asset of assets) {
    const url = new URL(asset, origin);
    expect(url.origin).toBe(origin);
    expect(url.pathname.startsWith(`${basePath}/`), asset).toBe(true);
    expect((await request.get(url.href)).ok(), asset).toBe(true);
  }
  for (const worker of ["/cpp-worker.js", "/python-worker.js"]) {
    const response = await request.get(publicPath(worker));
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("javascript");
  }
  const manifestPath = publicPath("/cpp-runtime/v0.3.0/runtime-manifest.v1.json");
  const response = await request.get(manifestPath);
  expect(response.headers()["cache-control"]).toContain("immutable");
  const manifest = await response.json();
  for (const key of ["clang", "lld", "memfs", "sysroot"]) {
    const asset = new URL(manifest.compiler[key].asset, origin + manifestPath);
    expect(asset.pathname.startsWith(`${basePath}/cpp-runtime/`)).toBe(true);
    const result = await request.head(asset.href);
    expect(result.status()).toBe(200);
    expect(result.headers()["cache-control"]).toContain("immutable");
  }
  const form = page.locator(".home-search");
  await expect(form).toHaveAttribute("action", publicPath("/explore"));
  await form.locator("input").fill("append");
  await form.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(new RegExp(`${basePath}/explore\\?q=append$`));
  await expect(page.locator(".method-card").first()).toContainText("append");
});
