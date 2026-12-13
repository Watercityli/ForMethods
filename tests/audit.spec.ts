import { test, expect, publicPath } from "./fixtures";

test("unknown C++ routes hydrate cleanly and recover into their own catalog", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const route of ["/this-does-not-exist", "/cpp/this-does-not-exist", "/cpp/vector/missing-api", "/cpp/unknown/extra/path", "/methods/list/not-a-method"]) {
    const cpp = route.startsWith("/cpp/");
    expect((await page.goto(publicPath(route)))?.status()).toBe(404);
    await expect(page.locator('.language-trigger')).toBeEnabled();
    await expect(page.locator(".empty-state a.button.primary")).toHaveAttribute("href", publicPath(cpp ? "/cpp/explore" : "/explore"));
    await page.locator('.language-trigger').click();
    await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
    await expect(page.locator("h1")).toContainText(cpp ? "API" : route.startsWith("/methods/") ? "metot" : "sayfa");
    await page.locator(".empty-state a.button.primary").click();
    await expect(page).toHaveURL(new RegExp(cpp ? "/cpp/explore$" : "/explore$"));
    await expect(page.locator(".primary-nav [aria-current='page']")).toHaveText("Keşfet");
  }
  expect(errors).toEqual([]);
});

test("detail navigation stays active and mobile include/copy controls remain separate", async ({ page }) => {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  for (const route of ["/methods/list/append", "/cpp/vector/push_back", "/cpp/unordered_map/operator-subscript"]) {
    await page.goto(publicPath(route));
    await expect(page.locator(".primary-nav [aria-current='page']")).toHaveAttribute("href", publicPath(route.startsWith("/cpp/") ? "/cpp/explore" : "/explore"));
  }
  await page.locator('.language-trigger').click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const copy = page.locator(".cpp-header-line button");
    await copy.click();
    await expect(copy).toHaveAttribute("data-state", "copied");
    const codeBox = (await page.locator(".cpp-header-line code").boundingBox())!;
    const buttonBox = (await copy.boundingBox())!;
    expect(buttonBox.y >= codeBox.y + codeBox.height || buttonBox.x >= codeBox.x + codeBox.width + 10).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
