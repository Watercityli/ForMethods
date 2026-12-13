import type { Page } from "@playwright/test";
import { test, expect, publicPath } from "./fixtures";
import { webCatalogs } from "../src/data/web/catalog";
import htmlIndex from "../src/curriculum/indexes/html.json";
import cssIndex from "../src/curriculum/indexes/css.json";
import type { CurriculumData } from "../src/curriculum/types";

const technologies = ["html", "css"] as const;
const webCurricula = {
  html: htmlIndex as CurriculumData,
  css: cssIndex as CurriculumData,
} as const;

async function selectLocale(page: Page, locale: "en" | "tr") {
  if ((await page.locator("html").getAttribute("lang")) !== locale) {
    await page.locator(".language-trigger").click();
    await page
      .getByRole("menuitemradio", {
        name: locale === "tr" ? "TR Türkçe" : "EN English",
      })
      .click();
  }
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
}

async function selectTheme(page: Page, theme: "dark" | "light") {
  const toggle = page.locator(".theme-toggle");
  if ((await toggle.getAttribute("data-theme")) !== theme) await toggle.click();
  await expect(toggle).toHaveAttribute("data-theme", theme);
  await expect(page.locator(".theme-changing")).toHaveCount(0);
}

async function explorePresentation(page: Page) {
  // Wait for the existing theme/hover color transition before comparing tokens.
  const ink = await page.evaluate(
    () => getComputedStyle(document.documentElement).color,
  );
  await expect(page.locator(".method-card-top code").first()).toHaveCSS(
    "color",
    ink,
  );
  return page.evaluate(() => {
    const style = (selector: string, properties: string[]) => {
      const value = getComputedStyle(document.querySelector(selector)!);
      return Object.fromEntries(
        properties.map((property) => [
          property,
          value.getPropertyValue(property),
        ]),
      );
    };
    return {
      header: style(".page-heading", ["padding"]),
      heading: style(".page-heading h1", [
        "font-size",
        "line-height",
        "margin",
      ]),
      search: style(".home-search", [
        "padding",
        "border-color",
        "border-radius",
        "background-color",
      ]),
      input: style(".home-search input", ["font-size", "padding", "color"]),
      filter: style(".filter-row button", [
        "padding",
        "font-size",
        "border-radius",
        "border-color",
        "background-color",
      ]),
      results: style(".result-bar", ["font-size", "color", "margin", "gap"]),
      grid: style(".method-grid", ["gap", "grid-template-columns"]),
      card: style(".method-card", [
        "padding",
        "border-radius",
        "border-color",
        "background-color",
        "min-height",
      ]),
      title: style(".method-card-top code", [
        "font-size",
        "font-family",
        "color",
      ]),
      summary: style(".method-card > p", ["font-size", "line-height", "color"]),
      metadata: style(".method-card-bottom", ["font-size", "color"]),
    };
  });
}

test("Web Explore preserves every category, composed search filters and empty reset", async ({
  page,
}) => {
  for (const technology of technologies) {
    const curriculum = webCurricula[technology];
    const route = publicPath(`/${technology}/explore`);
    await page.goto(route);
    const explore = page.locator(".web-explore");
    const cards = explore.locator(".web-card");
    const all = explore.getByRole("button", {
      name: "All topics",
      exact: true,
    });
    await expect(cards).toHaveCount(curriculum.topics.length);
    await expect(explore.locator(".filter-row button")).toHaveCount(
      curriculum.categories.length + 2,
    );
    await expect(all).toHaveAttribute("aria-pressed", "true");
    for (const category of curriculum.categories) {
      await explore
        .getByRole("button", { name: category.title.en, exact: true })
        .click();
      const expected = curriculum.topics.filter(
        (entry) => entry.category === category.id,
      );
      await expect(cards).toHaveCount(expected.length);
      expect(
        await cards.evaluateAll((links) =>
          links.map((link) => link.getAttribute("href")).sort(),
        ),
      ).toEqual(expected.map((entry) => publicPath(entry.href)).sort());
      await expect(explore.getByRole("status")).toHaveText(
        `${expected.length} entries`,
      );
      await expect(page).toHaveURL(
        new RegExp(`${route}\\?category=${category.id}$`),
      );
    }
    const category = technology === "html" ? "forms" : "grid";
    const categoryName = curriculum.categories.find(
      (item) => item.id === category,
    )!.title.en;
    await explore
      .getByRole("button", { name: categoryName, exact: true })
      .click();
    const search = explore.getByRole("textbox", {
      name: `Search ${technology.toUpperCase()}`,
      exact: true,
    });
    await search.fill(technology === "html" ? "düğme" : "ızgara");
    await expect(cards).toHaveCount(2);
    await expect(cards.first().locator(".method-card-bottom")).toContainText(
      categoryName,
    );
    await search.fill("unmatched-v6.4-query");
    await expect(cards).toHaveCount(0);
    await expect(
      explore.getByRole("heading", {
        name: "No matching entries",
        exact: true,
      }),
    ).toBeVisible();
    await explore.getByRole("button", { name: "Saved", exact: true }).click();
    await expect(cards).toHaveCount(0);
    await expect(
      explore.getByRole("heading", {
        name: "Your own quick reference",
        exact: true,
      }),
    ).toBeVisible();
    await explore
      .getByRole("button", { name: "Clear filters", exact: true })
      .click();
    await expect(search).toHaveValue("");
    await expect(all).toHaveAttribute("aria-pressed", "true");
    await expect(
      explore.getByRole("button", { name: "Saved", exact: true }),
    ).toHaveAttribute("aria-pressed", "false");
    await expect(cards).toHaveCount(curriculum.topics.length);
    await expect(explore.locator(".empty-state")).not.toBeVisible();

    await page.goto(`${route}?category=${category}`);
    await page.reload();
    await expect(
      explore.getByRole("button", { name: categoryName, exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(cards).toHaveCount(
      curriculum.topics.filter((entry) => entry.category === category).length,
    );
    await page.goto(`${route}?category=missing-category`);
    await expect(all).toHaveAttribute("aria-pressed", "true");
    await expect(cards).toHaveCount(curriculum.topics.length);
  }
});

test("Web Explore keeps native keyboard navigation, separate saving and scoped learned indicators", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (window === window.top && !localStorage.getItem("formethods:v2"))
      localStorage.setItem(
        "formethods:v2",
        JSON.stringify({
          locale: "en",
          programmingLanguage: "python",
          saved: ["list-append"],
          learned: ["list-append", "html:forms:button", "css:grid:grid"],
          recent: [],
        }),
      );
  });
  for (const technology of technologies) {
    const category = technology === "html" ? "forms" : "grid";
    const slug = technology === "html" ? "button" : "grid";
    const entry = webCatalogs[technology].entries.find(
      (item) => item.category === category && item.slug === slug,
    )!;
    const exploreRoute = `${publicPath(`/${technology}/explore`)}?category=${category}`;
    const detailRoute = publicPath(`/${technology}/${category}/${slug}`);
    await page.goto(exploreRoute);
    const explore = page.locator(".web-explore");
    const card = explore.locator(`.web-card[href="${detailRoute}"]`);
    const item = card.locator("..");
    const save = item.getByRole("button", {
      name: `Save ${entry.title}`,
      exact: true,
    });
    await expect(
      card.locator('.card-icons [aria-label="Learned"]'),
    ).toBeVisible();
    await expect(card.locator("button")).toHaveCount(0);
    await expect(save).toHaveAttribute("aria-pressed", "false");

    // A real Tab moves from the detail link into its separate save utility.
    await card.focus();
    await page.keyboard.press("Tab");
    await expect(save).toBeFocused();
    await page.keyboard.press("Space");
    await expect(save).toHaveAttribute("aria-pressed", "true");
    await expect(page).toHaveURL(
      new RegExp(`${exploreRoute.replace("?", "\\?")}$`),
    );
    await page.keyboard.press("Shift+Tab");
    await expect(card).toBeFocused();
    await expect(card).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`${detailRoute}$`));
    await expect(
      page.getByRole("button", {
        name: `Technology: ${technology.toUpperCase()}`,
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.locator(".primary-nav [aria-current='page']"),
    ).toHaveAttribute("href", publicPath(`/${technology}/explore`));
    await page.goBack();
    await expect(save).toHaveAttribute("aria-pressed", "true");
    await expect(
      explore.getByRole("button", {
        name: webCatalogs[technology].categories.find(
          (item) => item.id === category,
        )!.name.en,
        exact: true,
      }),
    ).toHaveAttribute("aria-pressed", "true");
    await page.goForward();
    await expect(page).toHaveURL(new RegExp(`${detailRoute}$`));
    await page.goBack();
    await explore.getByRole("button", { name: "Saved", exact: true }).click();
    await expect(explore.locator(".web-card")).toHaveCount(1);
    await expect(card).toBeVisible();
    await save.click();
    await expect(explore.locator(".empty-state")).toBeVisible();
    await explore
      .getByRole("button", { name: "Clear filters", exact: true })
      .click();
    await expect(save).toHaveAttribute("aria-pressed", "false");
    const state = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("formethods:v2")!),
    );
    expect(state.saved).toEqual(["list-append"]);
    expect(state.learned).toEqual([
      "list-append",
      "html:forms:button",
      "css:grid:grid",
    ]);
    expect(state.recent).toContain(entry.id);
  }
});

test("Web Explore shares Python controls, cards and grids across EN/TR, themes and responsive widths", async ({
  page,
}) => {
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const locale of ["en", "tr"] as const)
    for (const theme of ["dark", "light"] as const)
      for (const width of [390, 1024, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.goto(publicPath("/explore"));
        await selectLocale(page, locale);
        await selectTheme(page, theme);
        await page.mouse.move(0, 0);
        const python = await explorePresentation(page);
        const pythonWidth = (await page.locator(".method-grid").boundingBox())!
          .width;
        for (const technology of technologies) {
          await page.goto(publicPath(`/${technology}/explore`));
          const explore = page.locator(".web-explore");
          await expect(page.locator("html")).toHaveAttribute("lang", locale);
          await expect(page.locator(".theme-toggle")).toHaveAttribute(
            "data-theme",
            theme,
          );
          await page.mouse.move(0, 0);
          expect(
            await explorePresentation(page),
            `${technology}/${locale}/${theme}/${width}`,
          ).toEqual(python);
          expect(
            Math.abs(
              (await explore.locator(".method-grid").boundingBox())!.width -
                pythonWidth,
            ),
          ).toBeLessThan(1);
          const columns =
            python.grid["grid-template-columns"].split(" ").length;
          expect(columns).toBe(width === 390 ? 1 : 3);
          for (const category of webCurricula[technology].categories)
            await expect(
              explore.getByRole("button", {
                name: category.title[locale],
                exact: true,
              }),
            ).toBeVisible();
          await expect(
            explore.locator(".web-card").first().locator(".method-card-bottom"),
          ).toContainText(webCurricula[technology].categories[0].title[locale]);
          await expect(
            explore.locator(".web-card").first().locator("p"),
          ).toHaveText(webCurricula[technology].topics[0].summary[locale]);
          const search = explore.getByRole("textbox", {
            name:
              locale === "tr"
                ? `${technology.toUpperCase()} ara`
                : `Search ${technology.toUpperCase()}`,
            exact: true,
          });
          await expect(search).toHaveAttribute(
            "placeholder",
            locale === "tr"
              ? "Ne kurmak istiyorsunuz?"
              : "What would you like to build?",
          );
          await search.focus();
          await page.keyboard.press("Tab");
          await explore.locator(".filter-row button").first().focus();
          await expect(
            explore.locator(".filter-row button").first(),
          ).toBeFocused();
          await expect(explore.locator(".filter-row button").first()).toHaveCSS(
            "outline-style",
            "solid",
          );
          for (const card of await explore.locator(".web-card").all()) {
            const box = (await card.boundingBox())!;
            expect(box.x).toBeGreaterThanOrEqual(0);
            expect(box.x + box.width).toBeLessThanOrEqual(width);
          }
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          ).toBe(true);
          await search.fill("no-match-v6.4");
          await expect(
            explore.getByRole("heading", {
              name: locale === "tr" ? "Eşleşen öğe yok" : "No matching entries",
              exact: true,
            }),
          ).toBeVisible();
          await explore
            .getByRole("button", {
              name: locale === "tr" ? "Filtreleri temizle" : "Clear filters",
              exact: true,
            })
            .click();
          await expect(explore.locator(".web-card")).toHaveCount(
            webCurricula[technology].topics.length,
          );
        }
      }
  expect(errors).toEqual([]);
});
