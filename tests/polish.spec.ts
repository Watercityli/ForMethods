import { test, expect, publicPath } from "./fixtures";

test("language menu focus, dismissal, selection, persistence and theme keyboard control", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(publicPath("/methods/list/append"));
  const trigger = page.getByRole("button", { name: "Language", exact: true });
  await expect(trigger).toBeEnabled();
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  await expect(
    page.getByRole("menuitemradio", { name: "EN English" }),
  ).toBeFocused();
  await page.keyboard.press("End");
  await expect(
    page.getByRole("menuitemradio", { name: "ES Español" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();
  await page.getByRole("heading", { level: 1 }).click();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Switch theme" }),
  ).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/list\/append/);
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Dil", exact: true }),
  ).toContainText("TR");
  const theme = page.getByRole("button", { name: "Temayı değiştir" });
  await theme.focus();
  await page.keyboard.press("Space");
  await expect(theme).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("button", { name: "Dil", exact: true }).click();
  await page.screenshot({
    path: "test-results/premium-language-dark.png",
    animations: "disabled",
  });
  expect(errors).toEqual([]);
});

test("responsive surfaces in both languages and themes at five widths", async ({
  page,
}) => {
  for (const locale of ["en", "tr"]) {
    await page.goto(publicPath("/"));
    if (locale === "tr") {
      await page.getByRole("button", { name: "Language", exact: true }).click();
      await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
    }
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 950 });
      for (const route of [
        "/",
        "/explore",
        "/learn",
        "/methods/list/append",
        "/methods/set/symmetric_difference_update",
        "/compare",
        "/playground",
      ]) {
        await page.goto(publicPath(route));
        expect(
          await page.evaluate(() => ({
            width: innerWidth,
            scroll: document.documentElement.scrollWidth,
          })),
          `${locale} ${width} ${route}`,
        ).toEqual({ width, scroll: width });
      }
      if (width === 390 || width === 1440) {
        await page.goto(publicPath("/"));
        await page.screenshot({
          path: `test-results/premium-home-${locale}-${width}.png`,
          animations: "disabled",
          fullPage: true,
        });
      }
    }
    await page
      .getByRole("button", {
        name: locale === "en" ? "Switch theme" : "Temayı değiştir",
      })
      .click();
  }
});

test("reduced motion, search keyboard results and challenge feedback", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(publicPath("/"));
  expect(
    await page
      .locator(".hero-copy")
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
  await page.goto(publicPath("/explore"));
  const search = page.getByRole("textbox", { name: "Find a Python topic" });
  await search.fill("append");
  await search.press("ArrowDown");
  await expect(page.locator(".method-card").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(search).toBeFocused();
  await search.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/list\/append/);
  await page
    .getByRole("button", { name: "Try the challenge →", exact: true })
    .click();
  const editor = page.getByRole("textbox", { name: "Python source code" });
  await editor.fill('print("try again")');
  await editor.press("Control+Enter");
  await expect(page.locator(".practice-feedback")).toHaveAttribute(
    "data-matches",
    "false",
  );
  await editor.fill('print(["study", "exercise", "build"])');
  await editor.press("Control+Enter");
  await expect(page.locator(".practice-feedback")).toHaveAttribute(
    "data-matches",
    "true",
  );
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.locator(".practice-feedback")).toHaveCount(0);
  await expect(page.locator(".run-state")).toContainText("Ready to run");
  await editor.focus();
  await editor.press("Tab");
  await expect(editor).not.toBeFocused();
});
