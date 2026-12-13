import { test, expect, publicPath } from "./fixtures";
import { messages } from "../src/lib/i18n";

for (const [locale, menuName, summary, query] of [
  [
    "de",
    "DE Deutsch",
    "Fügt ein einzelnes Objekt am Listenende an.",
    "Text aufteilen",
  ],
  [
    "fr",
    "FR Français",
    "Ajoute un seul objet à la fin de la liste.",
    "découper du texte",
  ],
  [
    "es",
    "ES Español",
    "Añade un solo objeto al final de la lista.",
    "dividir texto",
  ],
] as const) {
  test(`${locale}: translated content, search, code preservation and saved locale`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const t = messages[locale];
    await page.goto(publicPath("/methods/list/append"));
    await page
      .getByRole("textbox", { name: "Python source code" })
      .fill('print("locale preserved")');
    await page
      .getByRole("button", { name: "Save method", exact: true })
      .click();
    await page.getByRole("button", { name: "Language", exact: true }).click();
    await expect(page.getByRole("menuitemradio")).toHaveCount(5);
    await expect(page.locator(".language-popover .language-flag")).toHaveCount(
      5,
    );
    await page.getByRole("menuitemradio", { name: menuName }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page).toHaveURL(/\/methods\/list\/append$/);
    await expect(page.locator(".method-heading .lead")).toContainText(summary);
    await expect(page.getByRole("textbox", { name: t.source })).toHaveValue(
      'print("locale preserved")',
    );
    await expect(
      page.getByRole("button", { name: t.unsave, exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: t.run, exact: true }).click();
    await expect(page.locator(".sandbox")).toHaveAttribute(
      "data-status",
      "success",
    );
    await expect(page.locator(".output-content")).toContainText(
      "locale preserved",
    );
    await page.reload();
    await expect(
      page.getByRole("button", { name: t.language, exact: true }),
    ).toContainText(locale.toUpperCase());
    await expect(page.locator(".example-tabs")).not.toContainText("Add a task");
    await expect(page.locator(".challenge h3")).not.toContainText(
      'Add "build"',
    );
    await page.goto(publicPath("/explore?type=str"));
    const search = page.getByRole("textbox", { name: t.searchLabel });
    await search.fill(query);
    await expect(page.locator(".method-card").first()).toContainText(
      "str.split()",
    );
    await page.getByRole("button", { name: t.language, exact: true }).click();
    await page.getByRole("menuitemradio", { name: "EN English" }).click();
    await expect(page).toHaveURL(/type=str&q=/);
    await expect(page.locator(".method-card").first()).toContainText(
      "str.split()",
    );
    expect(errors).toEqual([]);
  });

  test(`${locale}: both themes and responsive translated pages`, async ({
    page,
  }) => {
    const t = messages[locale];
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(publicPath("/"));
    await page.getByRole("button", { name: "Language", exact: true }).click();
    await page.getByRole("menuitemradio", { name: menuName }).click();
    for (const theme of ["light", "dark"]) {
      for (const width of [360, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 950 });
        for (const route of [
          "/",
          "/explore",
          "/learn",
          "/compare",
          "/playground",
          "/methods/list/append",
          "/methods/set/symmetric_difference_update",
        ]) {
          await page.goto(publicPath(route));
          await expect(page.locator("html")).toHaveAttribute("lang", locale);
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
            `${locale} ${theme} ${width} ${route}`,
          ).toBe(width);
        }
        if (width === 360 || width === 1440) {
          await page.goto(publicPath("/"));
          await page
            .getByRole("button", { name: t.language, exact: true })
            .click();
          await expect(
            page.locator(".language-trigger .language-flag"),
          ).toBeVisible();
          await page.screenshot({
            path: `test-results/locales-${locale}-${theme}-${width}.png`,
            animations: "disabled",
          });
          await page.keyboard.press("Escape");
        }
      }
      if (theme === "light")
        await page.getByRole("button", { name: t.theme, exact: true }).click();
    }
    expect(errors).toEqual([]);
  });
}
