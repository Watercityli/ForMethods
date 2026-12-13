import type { Locator, Page } from "@playwright/test";
import { test, expect, publicPath } from "./fixtures";
import { comparisons } from "../src/data/comparisons";
import { getMethodById, getMethodHref } from "../src/data/methods";
import { CPP_ENTRIES } from "../src/data/cpp/catalog";
import { cppComparisons } from "../src/data/cpp/learning";
import { JS_ENTRIES } from "../src/data/javascript/catalog";
import { javascriptComparisons } from "../src/data/javascript/learning";
import { CS_ENTRIES } from "../src/data/csharp/catalog";
import { csharpComparisons } from "../src/data/csharp/learning";
import { webCatalogs } from "../src/data/web/catalog";
import { referenceHref, type Bilingual } from "../src/lib/reference";
import {
  technologies,
  technologyRoute,
  type Technology,
} from "../src/lib/technologies";
import { messages } from "../src/lib/i18n";
import { presentWebExample } from "../src/lib/web-source-presentation";

type Side = {
  title: string;
  text: Bilingual;
  code: string;
  href?: string;
  entryId?: string;
  returns?: Bilingual;
  mutation?: Bilingual;
  example?: { html: string; css: string };
};
type CompareCase = {
  technology: Technology;
  pairs: { id: string; title: string; rule?: Bilingual; sides: Side[] }[];
};
const cases: CompareCase[] = [
  {
    technology: "python",
    pairs: comparisons.map((pair) => ({
      id: pair.id,
      title: pair.sides.map((side) => side.title).join(" / "),
      sides: pair.sides.map((side) => ({
        title: side.title,
        text: { en: side.en, tr: side.tr },
        code: side.code,
        href: side.id ? getMethodHref(getMethodById(side.id)!) : undefined,
      })),
    })),
  },
  {
    technology: "cpp",
    pairs: cppComparisons.map((pair) => ({
      id: pair.id,
      title: pair.title,
      rule: pair.decision,
      sides: [pair.left, pair.right].map((id) => {
        const entry = CPP_ENTRIES.find((item) => item.id === id)!;
        return {
          title: entry.name + (entry.kind === "operator" ? "" : "()"),
          text: entry.summary,
          code: entry.code,
          href: referenceHref(entry),
          entryId: entry.id,
        };
      }),
    })),
  },
  ...(["javascript", "csharp"] as const).map((technology): CompareCase => ({
    technology,
    pairs: (technology === "javascript"
      ? javascriptComparisons
      : csharpComparisons
    ).map((pair, index) => ({
      id: `comparison-${index}`,
      title: pair.title,
      rule: pair.rule,
      sides: [pair.left, pair.right].map((id) => {
        const entry = (
          technology === "javascript" ? JS_ENTRIES : CS_ENTRIES
        ).find((item) => item.id === `${technology}:${id}`)!;
        return {
          title:
            entry.title + ("property" in entry && entry.property ? "" : "()"),
          text: entry.summary,
          code: entry.code,
          href: referenceHref(entry),
          entryId: entry.id,
          returns: entry.returns,
          mutation: entry.mutation,
        };
      }),
    })),
  })),
  ...(["html", "css"] as const).map((technology): CompareCase => ({
    technology,
    pairs: webCatalogs[technology].comparisons.map((pair, index) => ({
      id: `comparison-${index}`,
      title: pair.title,
      rule: pair.rule,
      sides: (["left", "right"] as const).map((side) => ({
        title: pair[side],
        text: side === "left" ? pair.leftText : pair.rightText,
        code:
          technology === "html"
            ? pair[`${side}Example`].html
            : pair[`${side}Example`].css,
        href: `${technologyRoute(technology, "playground")}?comparison=${index}&side=${side}`,
        example: pair[`${side}Example`],
      })),
    })),
  })),
];
const initial = {
  locale: "en",
  programmingLanguage: "python",
  learned: ["list-append"],
  saved: ["list-append"],
  recent: ["list-pop"],
};
test.beforeEach(async ({ page }) => {
  await page.addInitScript((state) => {
    if (!localStorage.getItem("formethods:v2"))
      localStorage.setItem("formethods:v2", JSON.stringify(state));
  }, initial);
});
async function openCompare(page: Page, item: CompareCase) {
  expect(
    (
      await page.goto(publicPath(technologyRoute(item.technology, "compare")))
    )?.status(),
  ).toBe(200);
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page.locator(".comparison-section")).toHaveCount(
    item.pairs.length,
  );
}
async function locale(page: Page, value: "en" | "tr") {
  if ((await page.locator("html").getAttribute("lang")) !== value) {
    await page.locator(".language-trigger").click();
    await page
      .getByRole("menuitemradio", {
        name: value === "tr" ? "TR Türkçe" : "EN English",
      })
      .click();
  }
  await expect(page.locator("html")).toHaveAttribute("lang", value);
}
async function keyboardFocus(page: Page, target: Locator) {
  await page.keyboard.press("Tab");
  await target.focus();
  await expect(target).toBeFocused();
  expect(await target.evaluate((node) => node.matches(":focus-visible"))).toBe(
    true,
  );
  expect(
    await target.evaluate((node) => getComputedStyle(node).outlineStyle),
  ).not.toBe("none");
}

test("all existing comparisons retain localized content, exact source, native anchors and reference/example destinations", async ({
  page,
  context,
}) => {
  test.setTimeout(240000);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const errors: string[] = [];
  const runtimeRequests: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (
      /\/(?:pyodide|cpp-runtime|csharp-runtime)\/|(?:cpp|javascript|csharp)-worker\.js/.test(
        request.url(),
      )
    )
      runtimeRequests.push(request.url());
  });
  for (const item of cases) {
    await openCompare(page, item);
    for (const language of ["en", "tr"] as const) {
      await locale(page, language);
      await expect(page.locator(".comparison-index a")).toHaveCount(
        item.pairs.length,
      );
      for (const pair of item.pairs) {
        const section = page.locator(`.comparison-section[id="${pair.id}"]`);
        const anchor = page.locator(`.comparison-index a[href="#${pair.id}"]`);
        await expect(anchor).toHaveText(pair.title);
        await expect(section.locator(":scope > h2")).toHaveText(pair.title);
        if (pair.rule) await expect(section).toContainText(pair.rule[language]);
        await expect(section.locator(".comparison-grid > article")).toHaveCount(
          2,
        );
        for (const [index, side] of pair.sides.entries()) {
          const pane = section.locator(".comparison-grid > article").nth(index);
          await expect(pane.locator("h3")).toHaveText(side.title);
          await expect(pane).toContainText(side.text[language]);
          expect(await pane.locator(".example-code code").textContent()).toBe(
            side.code,
          );
          if (side.returns)
            await expect(pane).toContainText(side.returns[language]);
          if (side.mutation)
            await expect(pane).toContainText(side.mutation[language]);
          if (side.href)
            await expect(
              pane.locator(`a[href="${publicPath(side.href)}"]`).last(),
            ).toBeVisible();
        }
      }
      // Native keyboard anchors must select the correct section, including a refresh/deep link.
      const pair = item.pairs.at(-1)!;
      const anchor = page.locator(`.comparison-index a[href="#${pair.id}"]`);
      await keyboardFocus(page, anchor);
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL((url) => url.hash === `#${pair.id}`);
      await expect(page.locator(`#${pair.id} > h2`)).toBeInViewport();
      await page.reload();
      await expect(page.locator(`#${pair.id} > h2`)).toBeInViewport();
      // Clipboard gets plain source verbatim, including markup and C++/C# punctuation.
      for (const [index, side] of item.pairs[0].sides.entries()) {
        const pane = page
          .locator(".comparison-section")
          .first()
          .locator(".comparison-grid > article")
          .nth(index);
        await pane
          .getByRole("button", { name: messages[language].copy, exact: true })
          .click();
        // Windows clipboard APIs normalize line endings; all source characters remain exact.
        expect(
          (await page.evaluate(() => navigator.clipboard.readText())).replace(
            /\r\n/g,
            "\n",
          ),
        ).toBe(side.code.replace(/\r\n/g, "\n"));
      }
    }
  }
  expect(errors).toEqual([]);
  expect(
    runtimeRequests,
    "Reading Compare should not initialize runtimes",
  ).toEqual([]);
});

test("Compare utilities preserve preference scope and each side opens the existing reference or exact live example", async ({
  page,
}) => {
  test.setTimeout(180000);
  for (const item of cases) {
    await openCompare(page, item);
    await locale(page, "en");
    const before = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("formethods:v2")!),
    );
    const first = item.pairs[0];
    const sides = page
      .locator(".comparison-section")
      .first()
      .locator(".comparison-grid > article");
    if (first.sides[0].entryId) {
      const id = first.sides[0].entryId;
      const save = sides.first().getByRole("button", { name: /^Save / });
      await keyboardFocus(page, save);
      await page.keyboard.press("Enter");
      await expect(save).toHaveAttribute("aria-pressed", "true");
      await page.reload();
      await expect(
        sides.first().getByRole("button", { name: /^Save / }),
      ).toHaveAttribute("aria-pressed", "true");
      const stored = await page.evaluate(() =>
        JSON.parse(localStorage.getItem("formethods:v2")!),
      );
      expect(stored.saved).toEqual([...before.saved, id]);
      expect(stored.learned).toEqual(before.learned);
      expect(stored.recent).toEqual(before.recent);
      await sides
        .first()
        .getByRole("button", { name: /^Save / })
        .click();
      expect(
        await page.evaluate(
          () => JSON.parse(localStorage.getItem("formethods:v2")!).saved,
        ),
      ).toEqual(before.saved);
    }
    for (const [index, side] of first.sides.entries()) {
      if (!side.href) continue;
      await openCompare(page, item);
      const link = sides
        .nth(index)
        .locator(`a[href="${publicPath(side.href)}"]`)
        .last();
      await keyboardFocus(page, link);
      await page.keyboard.press("Enter");
      const destination = new URL(publicPath(side.href), "http://test.local");
      await expect(page).toHaveURL(
        (url) =>
          url.pathname === destination.pathname &&
          url.search === destination.search,
      );
      await expect(page.locator("main h1")).toBeVisible();
      if (side.example) {
        // The existing Playground formats authored fixtures once on opening.
        const fixture = presentWebExample(side.example);
        await expect(
          page.locator('textarea[aria-label="HTML source"]'),
        ).toHaveValue(fixture.html);
        await expect(
          page.locator('textarea[aria-label="CSS source"]'),
        ).toHaveValue(fixture.css);
        await expect(
          page.locator(".web-preview iframe, iframe.web-preview").first(),
        ).toHaveAttribute("sandbox", "");
      }
    }
  }
  // The section stays Compare while switching technology; no independent page family.
  for (const language of ["en", "tr"] as const) {
    await openCompare(page, cases[0]);
    await locale(page, language);
    for (const item of [...cases.slice(1), cases[0]]) {
      const technology = technologies[item.technology];
      await page.locator(".programming-trigger").click();
      await page
        .getByRole("menuitemradio", {
          name: `${technology.label} ${technology.standard}`,
          exact: true,
        })
        .click();
      await expect(page).toHaveURL(
        (url) =>
          url.pathname ===
          publicPath(technologyRoute(item.technology, "compare")),
      );
      await expect(page.locator(".comparison-section")).toHaveCount(
        item.pairs.length,
      );
      await expect(page.locator("html")).toHaveAttribute("lang", language);
    }
  }
});

const fields = {
  main: ["width", "padding"],
  ".page-heading": ["padding", "margin"],
  ".page-heading h1": [
    "font-size",
    "font-weight",
    "line-height",
    "letter-spacing",
    "margin",
  ],
  ".comparison-index": ["display", "gap", "flex-wrap", "margin"],
  ".comparison-index a": [
    "font-size",
    "padding",
    "border-radius",
    "border-color",
    "background-color",
    "color",
  ],
  ".comparison-section": ["padding-top", "scroll-margin-top"],
  ".comparison-section > h2": ["font-size", "line-height", "margin-bottom"],
  ".comparison-grid": [
    "display",
    "width",
    "grid-template-columns",
    "gap",
    "border",
    "border-radius",
    "background-color",
  ],
  ".comparison-grid > article": [
    "padding",
    "border-radius",
    "border",
    "background-color",
  ],
  ".comparison-grid h3": ["font-size", "font-family", "margin"],
  ".code-sample": ["border", "border-radius", "margin", "background-color"],
  ".code-sample-heading": [
    "display",
    "padding",
    "font-size",
    "border-bottom",
    "background-color",
    "gap",
  ],
  ".code-sample .example-code": [
    "padding",
    "font-size",
    "line-height",
    "border",
    "margin",
    "background-color",
  ],
};
async function shellStyles(page: Page) {
  return page.evaluate(
    (selectors) =>
      Object.fromEntries(
        Object.entries(selectors).map(([selector, properties]) => {
          const target = document.querySelector(selector);
          if (!target)
            throw new Error(`Missing comparison element: ${selector}`);
          const style = getComputedStyle(target);
          return [
            selector,
            Object.fromEntries(
              properties.map((property) => [
                property,
                style.getPropertyValue(property),
              ]),
            ),
          ];
        }),
      ),
    fields,
  );
}

test("96 Compare settings share Python surfaces, typography, responsive columns and keyboard focus in EN/TR and dark/light", async ({
  page,
}) => {
  test.setTimeout(300000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const language of ["en", "tr"] as const) {
      for (const theme of ["dark", "light"] as const) {
        await openCompare(page, cases[0]);
        await locale(page, language);
        if (
          (await page.locator(".theme-toggle").getAttribute("data-theme")) !==
          theme
        )
          await page.locator(".theme-toggle").click();
        await expect(page.locator(".theme-changing")).toHaveCount(0);
        await page.evaluate(() => document.fonts.ready);
        await page.mouse.move(0, 0);
        const canonical = await shellStyles(page);
        for (const item of cases) {
          await openCompare(page, item);
          await page.mouse.move(0, 0);
          await expect(page.locator("html")).toHaveAttribute("lang", language);
          await expect(page.locator(".theme-toggle")).toHaveAttribute(
            "data-theme",
            theme,
          );
          expect(
            await shellStyles(page),
            `${item.technology}/${width}/${language}/${theme}`,
          ).toEqual(canonical);
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          ).toBe(true);
          for (const grid of await page.locator(".comparison-grid").all()) {
            const [left, right] = await grid.locator(":scope > article").all();
            const a = (await left.boundingBox())!;
            const b = (await right.boundingBox())!;
            if (width === 390) {
              expect(a.x).toBe(b.x);
              expect(Math.abs(a.width - b.width)).toBeLessThan(1);
              expect(b.y).toBeGreaterThan(a.y);
              expect(Math.abs(b.y - (a.y + a.height))).toBeLessThan(1);
            } else {
              expect(a.y).toBe(b.y);
              expect(Math.abs(a.width - b.width)).toBeLessThan(1);
              expect(b.x).toBeGreaterThan(a.x);
            }
          }
          await keyboardFocus(
            page,
            page.locator(".comparison-index a").first(),
          );
          await keyboardFocus(
            page,
            page.locator(".code-sample button").first(),
          );
          await keyboardFocus(page, page.locator(".example-code").first());
        }
      }
    }
  }
});
