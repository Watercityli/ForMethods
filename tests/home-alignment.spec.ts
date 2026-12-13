import type { Locator, Page } from "@playwright/test";
import { test, expect, publicPath } from "./fixtures";
import pythonCurriculum from "../src/curriculum/indexes/python.json";
import cppCurriculum from "../src/curriculum/indexes/cpp.json";
import javascriptCurriculum from "../src/curriculum/indexes/javascript.json";
import csharpCurriculum from "../src/curriculum/indexes/csharp.json";
import htmlCurriculum from "../src/curriculum/indexes/html.json";
import cssCurriculum from "../src/curriculum/indexes/css.json";
import type { CurriculumData } from "../src/curriculum/types";
import { technologies, type Technology } from "../src/lib/technologies";
import { messages } from "../src/lib/i18n";

type Entry = { id: string; category: string; query: string; href: string };
type HomeCase = {
  id: Technology;
  home: string;
  entries: Entry[];
  categories: string[];
  pathIds: string[];
};
const curricula = [
  pythonCurriculum,
  cppCurriculum,
  javascriptCurriculum,
  csharpCurriculum,
  htmlCurriculum,
  cssCurriculum,
] as CurriculumData[];
const homes: HomeCase[] = curricula.map((curriculum) => ({
  id: curriculum.technology,
  home: curriculum.technology === "python" ? "/" : `/${curriculum.technology}`,
  entries: curriculum.topics.map((topic) => ({
    id: topic.id,
    category: topic.category,
    query: topic.name,
    href: topic.href,
  })),
  categories: curriculum.categories.map((category) => category.id),
  pathIds: curriculum.topics.map((topic) => topic.id),
}));
const empty = {
  locale: "en",
  programmingLanguage: "python",
  learned: [] as string[],
  saved: [] as string[],
  recent: [] as string[],
};
type State = typeof empty;
const entryById = (home: HomeCase, id: string) =>
  home.entries.find((entry) => entry.id === id)!;
const route = (home: HomeCase, destination: string) =>
  `${home.id === "python" ? "" : home.home}/${destination}`;
const progressIds = (home: HomeCase) => [...new Set(home.pathIds)];
const completed = (home: HomeCase, ids: string[]) =>
  progressIds(home).filter((id) => ids.includes(id)).length;
const categoryHref = (home: HomeCase, category: string) =>
  `${route(home, "explore")}?${home.id === "python" ? "type" : "category"}=${category}`;

test.beforeEach(async ({ page }) => {
  await page.addInitScript((initial) => {
    if (!localStorage.getItem("formethods:v2"))
      localStorage.setItem("formethods:v2", JSON.stringify(initial));
  }, empty);
});

async function seed(page: Page, state: Partial<State> = {}) {
  if (page.url() === "about:blank") await page.goto(publicPath("/"));
  await page.evaluate(
    (next) => localStorage.setItem("formethods:v2", JSON.stringify(next)),
    { ...empty, ...state },
  );
}

async function openHome(page: Page, home: HomeCase, state?: Partial<State>) {
  if (state) await seed(page, state);
  await page.goto(publicPath(home.home));
  const root = page.locator(".home-page");
  await expect(root.locator(".hero-copy h1")).toBeVisible();
  await expect(root).toHaveAttribute("data-technology", home.id);
  return root;
}

async function follow(
  page: Page,
  link: Locator,
  expectedPath: string,
  keyboard = false,
) {
  await expect(link).toHaveAttribute("href", publicPath(expectedPath));
  if (keyboard) {
    await link.focus();
    await page.keyboard.press("Enter");
  } else await link.click();
  const expected = new URL(publicPath(expectedPath), "http://test.local");
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === expected.pathname &&
      url.search === expected.search &&
      url.hash === expected.hash,
  );
  await expect(page.locator("main h1").first()).toBeVisible();
  await expect(page.locator("main")).not.toContainText(
    "This page could not be found",
  );
}

async function assertProgress(
  root: Locator,
  home: HomeCase,
  learned: string[],
) {
  await expandCategories(root);
  await expect(root.locator(".resume-progress progress")).toHaveAttribute(
    "value",
    String(completed(home, learned)),
  );
  await expect(root.locator(".resume-progress progress")).toHaveAttribute(
    "max",
    String(progressIds(home).length),
  );
  for (const category of home.categories) {
    const card = root.locator(
      `.type-card[href="${publicPath(categoryHref(home, category))}"]`,
    );
    const ids = progressIds(home).filter(
      (id) => entryById(home, id).category === category,
    );
    const count = ids.filter((id) => learned.includes(id)).length;
    if (count) {
      await expect(card.locator(".type-progress progress")).toHaveAttribute(
        "value",
        String(count),
      );
      await expect(card.locator(".type-progress progress")).toHaveAttribute(
        "max",
        String(ids.length),
      );
    } else await expect(card.locator(".type-progress")).toHaveCount(0);
  }
}

async function expandCategories(root: Locator) {
  const toggle = root.locator('.home-category-toggle[aria-expanded="false"]');
  if (await toggle.count()) await toggle.click();
}

test("all six homes expose working learning, Explore, Playground, search and keyboard topic links", async ({
  page,
}) => {
  test.setTimeout(240000);
  for (const home of homes) {
    let root = await openHome(page, home, {});
    const first = entryById(home, home.pathIds[0]);
    await expect(root.locator(".hero-caption")).toContainText(
      String(home.entries.length),
    );
    await expect(root.locator(".hero-caption")).toContainText(
      technologies[home.id].standard,
    );
    await expect(root.locator(".home-resume")).toHaveCount(0);
    await expect(root.locator(".hero .actions > a")).toHaveCount(2);
    await expect(root.locator(".hero .primary")).toHaveAccessibleName(
      "Start from zero",
    );
    await follow(page, root.locator(".hero .primary"), first.href, true);
    root = await openHome(page, home, {});
    await follow(
      page,
      root.locator(".hero .actions > .hero-search-cta"),
      route(home, "explore"),
    );
    await expect(page.locator(".method-card")).toHaveCount(home.entries.length);
    root = await openHome(page, home);
    await follow(
      page,
      root.locator(".code-cta"),
      route(home, "playground"),
      true,
    );
    await expect(
      page
        .locator(
          home.id === "python"
            ? ".sandbox"
            : home.id === "cpp"
              ? ".cpp-editor"
              : home.id === "javascript"
                ? ".javascript-sandbox"
                : home.id === "csharp"
                  ? ".csharp-sandbox"
                  : ".web-playground",
        )
        .first(),
    ).toBeVisible();
    root = await openHome(page, home);
    await follow(
      page,
      root.locator(".section-heading .text-link").first(),
      route(home, "learn"),
    );
    root = await openHome(page, home);
    const comparisonPath = (await root
      .locator(".compare-banner a")
      .getAttribute("href"))!;
    await root.locator(".compare-banner a").click();
    await expect(page).toHaveURL(
      (url) => `${url.pathname}${url.hash}` === comparisonPath,
    );
    await expect(page.locator("main h1")).toBeVisible();
    root = await openHome(page, home);
    await expandCategories(root);
    await expect(root.locator(".type-card")).toHaveCount(
      home.categories.length,
    );
    for (const category of home.categories) {
      const card = root.locator(
        `.type-card[href="${publicPath(categoryHref(home, category))}"]`,
      );
      await expect(card.locator(".type-count")).toContainText(
        String(
          home.entries.filter((entry) => entry.category === category).length,
        ),
      );
      await expect(card.locator("button")).toHaveCount(0);
    }
    const category = home.categories[0];
    await follow(
      page,
      root.locator(".type-card").first(),
      categoryHref(home, category),
      true,
    );
    await expect(page.locator(".method-card")).toHaveCount(
      home.entries.filter((entry) => entry.category === category).length,
    );
    root = await openHome(page, home);
    await expect(root.locator("form.home-search")).toHaveAttribute(
      "action",
      publicPath(route(home, "explore")),
    );
    const input = root.locator(".home-search input");
    await input.fill(first.query);
    await input.press("Enter");
    await expect(page).toHaveURL(
      (url) =>
        url.pathname === publicPath(route(home, "explore")) &&
        url.searchParams.get("q") === first.query,
    );
    await expect(page.locator(".home-search input")).toHaveValue(first.query);
    await expect(
      page.locator(`.method-card[href="${publicPath(first.href)}"]`),
    ).toBeVisible();
    await expect(page.locator(".method-card")).not.toHaveCount(
      home.entries.length,
    );
  }
});

test("home progress stays scoped for fresh, mixed, legacy reference and completed full curricula", async ({
  page,
}) => {
  test.setTimeout(180000);
  for (const home of homes) {
    const first = entryById(home, home.pathIds[0]);
    const foreign = homes.find((candidate) => candidate.id !== home.id)!
      .pathIds[0];
    let root = await openHome(page, home, {
      learned: [foreign, "unknown-entry"],
      saved: [foreign],
    });
    await expect(root.locator(".home-resume")).toHaveCount(0);
    await expect(root.locator(".hero .primary")).toHaveAttribute(
      "href",
      publicPath(first.href),
    );
    const learned = [first.id, first.id, foreign, "unknown-entry"];
    const ownSaved = entryById(home, home.pathIds[1]);
    root = await openHome(page, home, {
      learned,
      saved: [foreign, ownSaved.id],
    });
    await assertProgress(root, home, learned);
    await expect(root.locator(".hero .primary")).toContainText(
      messages.en.continue,
    );
    await expect(root.locator(".hero .primary")).toHaveAttribute(
      "href",
      publicPath(ownSaved.href),
    );
    await expect(root.locator(".resume-next")).toHaveAttribute(
      "href",
      publicPath(ownSaved.href),
    );
    await expect(root.locator(".resume-saved > span")).toHaveText("1");
    const allLearned = [...new Set(home.pathIds), foreign];
    root = await openHome(page, home, { learned: allLearned });
    await assertProgress(root, home, allLearned);
    await expect(root.locator(".hero .primary")).toContainText(
      messages.en.browse,
    );
    await expect(root.locator(".hero .primary")).toHaveAttribute(
      "href",
      publicPath(route(home, "learn")),
    );
    await expect(root.locator(".resume-next")).toHaveCount(0);
    await expect(root.locator(".resume-finished")).toContainText(
      messages.en.allDone,
    );
    // Former reference-only entries now belong to Learn and count once.
    const reference =
      home.id === "python"
        ? home.entries.find((entry) => entry.id === "str-casefold")
        : home.id === "cpp"
          ? home.entries.find((entry) => entry.category === "unordered_set")
          : undefined;
    if (reference) {
      root = await openHome(page, home, { learned: [reference.id, foreign] });
      await expect(root.locator(".hero .primary")).toHaveAttribute(
        "href",
        publicPath(first.href),
      );
      await assertProgress(root, home, [reference.id, foreign]);
      await expect(root.locator(".home-resume progress")).toHaveAttribute(
        "value",
        "1",
      );
    }
    if (home.id === "css") {
      // Every published CSS topic now occurs exactly once in Learn.
      const repeated = home.pathIds.filter(
        (id, index) => home.pathIds.indexOf(id) !== index,
      );
      expect(repeated).toHaveLength(0);
      expect(home.pathIds).toHaveLength(home.entries.length);
      const beforeRepeat = home.pathIds.slice(
        0,
        Math.floor(home.pathIds.length / 2),
      );
      root = await openHome(page, home, {
        learned: [...new Set(beforeRepeat)],
      });
      const nextId = home.pathIds.find((id) => !beforeRepeat.includes(id))!;
      await expect(root.locator(".hero .primary")).toHaveAttribute(
        "href",
        publicPath(entryById(home, nextId).href),
      );
      await assertProgress(root, home, beforeRepeat);
    }
  }
});

test("recent home cards keep native navigation and passive saved indicators; detail saving preserves preference isolation", async ({
  page,
}) => {
  test.setTimeout(180000);
  for (const home of homes) {
    const first = entryById(home, home.pathIds[0]);
    const second = entryById(home, home.pathIds[1]);
    const foreign = homes.find((candidate) => candidate.id !== home.id)!
      .pathIds[0];
    const original = {
      learned: [foreign],
      saved: [foreign, first.id],
      recent: [second.id, foreign, "unknown-entry"],
    };
    let root = await openHome(page, home, original);
    const recent = root.locator(".recent-section .method-card");
    await expect(recent).toHaveCount(1);
    await expect(recent).toHaveAttribute("href", publicPath(second.href));
    await expect(recent.locator("button")).toHaveCount(0);
    await expect(root.locator(".resume-saved > span")).toHaveText("1");
    await assertProgress(root, home, original.learned);
    const storedBefore = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("formethods:v2")!),
    );
    expect(storedBefore.learned).toEqual(original.learned);
    expect(storedBefore.saved).toEqual(original.saved);
    expect(storedBefore.recent).toEqual(original.recent);
    await expect(root.locator(".saved-section")).toHaveCount(0);
    await expect(root.locator(".recent-section button")).toHaveCount(0);
    expect(await recent.evaluate((node) => node.parentElement!.className)).toBe(
      "method-grid",
    );
    await follow(page, recent, second.href, true);
    const save = page.getByRole("button", {
      name: /^(?:Save (?:method|API|entry|topic|lesson)|Remove saved method|Remove saved lesson|Saved)$/,
    });
    await expect(save).toHaveAttribute("aria-pressed", "false");
    await save.focus();
    await page.keyboard.press("Space");
    await expect(save).toHaveAttribute("aria-pressed", "true");
    const expectedSaved = [...original.saved, second.id];
    await page.goBack();
    root = page.locator(".home-page");
    await expect(root.locator(".resume-saved > span")).toHaveText("2");
    await expect(recent.locator('[aria-label="Saved"]')).toHaveCount(1);
    await page.reload();
    await expect(root.locator(".saved-section")).toHaveCount(0);
    await expect(recent.locator('[aria-label="Saved"]')).toHaveCount(1);
    const storedAfter = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("formethods:v2")!),
    );
    expect(storedAfter.learned).toEqual(original.learned);
    expect(storedAfter.saved).toEqual(expectedSaved);
    expect(storedAfter.recent).toEqual(original.recent);
    await follow(page, recent, second.href, true);
    await page.goBack();
    root = page.locator(".home-page");
    await expect(root.locator(".resume-saved")).toBeVisible();
    await follow(
      page,
      root.locator(".resume-saved"),
      `${route(home, "explore")}?saved=1`,
      true,
    );
    await expect(page.locator(".method-card")).toHaveCount(2);
    await expect(
      page.locator(`.method-card[href="${publicPath(first.href)}"]`),
    ).toBeVisible();
    await expect(
      page.locator('.filter-row button[aria-pressed="true"]').last(),
    ).toContainText(messages.en.saved);
    // Combined URL filters must initialize together and survive a reload.
    await page.goto(
      `${publicPath(route(home, "explore"))}?${home.id === "python" ? "type" : "category"}=${first.category}&q=${encodeURIComponent(first.query)}&saved=1`,
    );
    await expect(page.locator(".home-search input")).toHaveValue(first.query);
    await expect(
      page.locator(`.method-card[href="${publicPath(first.href)}"]`),
    ).toBeVisible();
    await page.reload();
    await expect(page.locator(".home-search input")).toHaveValue(first.query);
    await expect(
      page.locator(`.method-card[href="${publicPath(first.href)}"]`),
    ).toBeVisible();
  }
});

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
async function styles(root: Locator, selectors: Record<string, string[]>) {
  return root.evaluate(
    (node, fields) =>
      Object.fromEntries(
        Object.entries(fields).map(([selector, properties]) => {
          const target =
            selector === ":scope" ? node : node.querySelector(selector);
          if (!target)
            throw new Error(`Missing canonical home element ${selector}`);
          const computed = getComputedStyle(target);
          return [
            selector,
            Object.fromEntries(
              properties.map((property) => [
                property,
                computed.getPropertyValue(property),
              ]),
            ),
          ];
        }),
      ),
    selectors,
  );
}
const homeFields = {
  ":scope": ["width", "padding", "margin"],
  ".hero": [
    "display",
    "grid-template-columns",
    "align-items",
    "gap",
    "padding",
  ],
  ".hero-copy > .eyebrow": [
    "font-size",
    "letter-spacing",
    "font-weight",
    "color",
    "gap",
  ],
  ".hero h1": [
    "font-size",
    "font-weight",
    "line-height",
    "letter-spacing",
    "margin",
  ],
  ".hero .lead": ["font-size", "line-height", "max-width", "color"],
  ".hero .actions": [
    "display",
    "flex-wrap",
    "gap",
    "margin-top",
    "align-items",
  ],
  ".hero .primary": [
    "font-size",
    "padding",
    "border-radius",
    "background-color",
    "color",
    "gap",
  ],
  ".hero .hero-search-cta": ["font-size", "font-weight", "color"],
  ".hero-caption": ["font-size", "margin", "color"],
  ".hero-code": [
    "border-radius",
    "border-color",
    "background-color",
    "box-shadow",
    "overflow",
  ],
  ".code-tab": [
    "padding",
    "font-size",
    "font-family",
    "border-bottom-color",
    "color",
  ],
  ".code-body": ["padding", "font-size", "grid-template-columns", "gap"],
  ".hero-output": [
    "margin",
    "padding",
    "border-radius",
    "background-color",
    "gap",
  ],
  ".code-cta": [
    "padding",
    "font-size",
    "color",
    "border-top-color",
    "justify-content",
  ],
  ".home-search": [
    "padding",
    "min-height",
    "border-radius",
    "border-color",
    "background-color",
    "gap",
    "box-shadow",
  ],
  ".home-search input": ["font-size", "color", "padding", "min-width"],
  ".home-search button": [
    "padding",
    "min-width",
    "min-height",
    "border-radius",
  ],
  ".home-resume": [
    "display",
    "align-items",
    "flex-direction",
    "gap",
    "padding",
    "margin-top",
    "border-color",
  ],
  ".resume-progress": ["width", "flex-shrink"],
  ".resume-progress > strong": [
    "font-size",
    "font-weight",
    "margin",
    "font-variant-numeric",
  ],
  ".resume-progress progress": ["height", "width", "display"],
  ".resume-next": [
    "display",
    "padding",
    "gap",
    "border-radius",
    "background-color",
    "color",
  ],
  ".resume-next code": ["font-size", "overflow-wrap"],
  ".resume-saved": ["font-size", "min-height", "gap"],
  ".section": ["margin-top"],
  ".section-heading": [
    "display",
    "flex-direction",
    "align-items",
    "gap",
    "margin-bottom",
  ],
  ".section-heading h2": [
    "font-size",
    "line-height",
    "margin-top",
    "font-weight",
  ],
  ".type-grid": ["gap", "grid-template-columns"],
  ".type-card": [
    "padding",
    "border-radius",
    "border-color",
    "background-color",
    "box-shadow",
  ],
  ".type-symbol": [
    "height",
    "min-width",
    "padding",
    "margin-bottom",
    "border-radius",
    "font-size",
    "color",
    "background-color",
  ],
  ".type-card h3": [
    "font-size",
    "line-height",
    "font-weight",
    "display",
    "justify-content",
  ],
  ".type-card p": [
    "font-size",
    "line-height",
    "margin-top",
    "min-height",
    "color",
  ],
  ".type-count": [
    "font-size",
    "font-family",
    "margin-top",
    "padding-top",
    "border-top-color",
    "color",
  ],
  ".type-progress": ["margin-top", "color"],
  ".type-progress progress": ["height", "display"],
  ".compare-banner": [
    "margin-top",
    "padding",
    "gap",
    "border-radius",
    "border-color",
    "background-image",
    "display",
  ],
  ".compare-banner h2": ["font-size", "font-weight", "line-height"],
  ".compare-banner .secondary": [
    "font-size",
    "padding",
    "border-radius",
    "background-color",
    "color",
  ],
  ".recent-section .method-grid": ["gap", "grid-template-columns"],
  ".recent-section .method-card": [
    "padding",
    "border-radius",
    "border-color",
    "background-color",
    "box-shadow",
  ],
  ".recent-section .method-card-top code": [
    "font-size",
    "font-family",
    "color",
  ],
  ".recent-section .method-card p": [
    "font-size",
    "line-height",
    "margin",
    "color",
  ],
  ".recent-section .method-card-bottom": ["font-size", "color", "gap"],
};

test("all 96 home settings share Python hierarchy, geometry, styles, focus and responsive behavior without overflow", async ({
  page,
}) => {
  test.setTimeout(360000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  const runtimeRequests: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (
      /\/(?:python|cpp|javascript|csharp)-worker\.js|\.wasm(?:\?|$)|\/csharp-runtime\//.test(
        request.url(),
      )
    )
      runtimeRequests.push(request.url());
  });
  await seed(page, {
    learned: homes.map((home) => home.pathIds[0]),
    saved: homes.map((home) => home.pathIds[0]),
    recent: homes.map((home) => home.pathIds[0]),
  });
  let checked = 0;
  for (const locale of ["en", "tr"] as const)
    for (const theme of ["dark", "light"] as const)
      for (const width of [390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        // Root Home follows the remembered technology; explicitly restore Python before each baseline.
        await page.evaluate(() => {
          const state = JSON.parse(localStorage.getItem("formethods:v2")!);
          localStorage.setItem(
            "formethods:v2",
            JSON.stringify({ ...state, programmingLanguage: "python" }),
          );
        });
        let root = await openHome(page, homes[0]);
        await expandCategories(root);
        await selectLocale(page, locale);
        await selectTheme(page, theme);
        await page.evaluate(() => document.fonts.ready);
        await page.mouse.move(0, 0);
        const baseline = await styles(root, homeFields);
        await page.keyboard.press("Tab");
        await root.locator(".type-card").first().focus();
        const focus = await styles(root, {
          ".type-card": [
            "outline-style",
            "outline-width",
            "outline-offset",
            "outline-color",
          ],
        });
        await root.locator(".type-card").first().hover();
        const hover = await styles(root, {
          ".type-card": ["border-color", "box-shadow", "transform"],
        });
        for (const home of homes) {
          root = await openHome(page, home);
          await expandCategories(root);
          await page.mouse.move(0, 0);
          const label = `${home.id}/${locale}/${theme}/${width}`;
          await expect(page.locator("html"), label).toHaveAttribute(
            "lang",
            locale,
          );
          await expect(page.locator(".theme-toggle"), label).toHaveAttribute(
            "data-theme",
            theme,
          );
          expect(await styles(root, homeFields), label).toEqual(baseline);
          await expect(root.locator(".hero .primary"), label).toContainText(
            messages[locale].continue,
          );
          await expect(
            root.locator(".hero .actions > .hero-search-cta"),
            label,
          ).toContainText(
            locale === "en" ? "Search methods" : "Metot ve API ara",
          );
          await expect(root.locator(".code-cta"), label).toContainText(
            messages[locale].tryIt,
          );
          await expect(root.locator(".resume-next > span"), label).toHaveText(
            messages[locale].next,
          );
          await expect(
            root.locator(".type-progress > span").first(),
            label,
          ).toContainText(messages[locale].complete);
          await expect(root.locator("a button"), label).toHaveCount(0);
          const hierarchy = await root.evaluate((node) => ({
            sections: [...node.children].map((child) =>
              child.classList.contains("recent-section")
                ? "recent-section"
                : child.classList.contains("section")
                  ? "section"
                  : child.className,
            ),
            hero: [...node.querySelector(".hero")!.children].map(
              (child) => child.className,
            ),
            copy: [...node.querySelector(".hero-copy")!.children].map(
              (child) => (child.tagName === "H1" ? "h1" : child.className),
            ),
            preview: [...node.querySelector(".hero-code")!.children].map(
              (child) => child.className,
            ),
          }));
          expect(hierarchy, label).toEqual({
            sections: [
              "home-tech-hub-section",
              "hero",
              "home-search-wrapper",
              "home-resume",
              "section",
              "compare-banner",
              "recent-section",
            ],
            hero: ["hero-copy", "hero-code"],
            copy: [
              "eyebrow",
              "h1",
              "lead",
              "actions",
              "hero-caption",
            ],
            preview: ["code-tab", "code-body", "hero-output", "code-cta"],
          });
          const geometry = await root.evaluate((node) => {
            const box = (selector: string) => {
              const bounds = node
                .querySelector(selector)!
                .getBoundingClientRect();
              return {
                x: bounds.x,
                y: bounds.y,
                width: bounds.width,
                bottom: bounds.bottom,
                right: bounds.right,
              };
            };
            const grid = getComputedStyle(node.querySelector(".type-grid")!);
            const topicCards = [...node.querySelectorAll(".type-card")].map(
              (card) => {
                const bounds = card.getBoundingClientRect();
                return {
                  x: bounds.x,
                  width: bounds.width,
                  right: bounds.right,
                };
              },
            );
            const topicProgress = [
              ...node.querySelectorAll(".type-progress progress"),
            ].map((bar) => ({
              width: bar.getBoundingClientRect().width,
              containerWidth: bar.parentElement!.getBoundingClientRect().width,
            }));
            return {
              pageWidth: node.getBoundingClientRect().width,
              copy: box(".hero-copy"),
              demo: box(".hero-code"),
              hero: box(".hero"),
              search: box(".home-search"),
              resume: box(".home-resume"),
              topics: box(".type-grid"),
              banner: box(".compare-banner"),
              topicCards,
              topicProgress,
              topicGap: parseFloat(grid.columnGap),
              columns: grid.gridTemplateColumns.split(" ").length,
              methodColumns: getComputedStyle(
                node.querySelector(".method-grid")!,
              ).gridTemplateColumns.split(" ").length,
              overflow: document.documentElement.scrollWidth > innerWidth,
            };
          });
          expect(geometry.overflow, label).toBe(false);
          expect(geometry.columns, label).toBe(
            width <= 640 ? 2 : width <= 900 ? 3 : 5,
          );
          expect(geometry.methodColumns, label).toBe(
            width <= 640 ? 1 : width <= 900 ? 2 : 3,
          );
          expect(geometry.search.y, label).toBeGreaterThanOrEqual(
            geometry.hero.bottom - 1,
          );
          expect(geometry.resume.y, label).toBeGreaterThanOrEqual(
            geometry.search.bottom + 23,
          );
          expect(geometry.topics.y, label).toBeGreaterThan(
            geometry.resume.bottom,
          );
          expect(geometry.banner.y, label).toBeGreaterThan(
            geometry.topics.bottom,
          );
          // Different grid tracks can receive a fractional pixel differently; each bar must fill its own card.
          for (const bar of geometry.topicProgress)
            expect(
              Math.abs(bar.width - bar.containerWidth),
              `${label} category progress width`,
            ).toBeLessThan(1);
          const firstTopic = geometry.topicCards[0];
          const lastTopic = geometry.topicCards.at(-1)!;
          for (const [index, card] of geometry.topicCards.entries()) {
            const spansMobileRow =
              width <= 640 && geometry.topicCards.length % 2 === 1 && index === geometry.topicCards.length - 1;
            expect(
              Math.abs(
                card.width -
                  (spansMobileRow ? geometry.topics.width : firstTopic.width),
              ),
              `${label} category ${index} width`,
            ).toBeLessThan(1);
            expect(
              card.x,
              `${label} category ${index} left edge`,
            ).toBeGreaterThanOrEqual(geometry.topics.x - 1);
            expect(
              card.right,
              `${label} category ${index} right edge`,
            ).toBeLessThanOrEqual(geometry.topics.right + 1);
          }
          if (width <= 640) {
            // Only an odd tail needs the full-width mobile row.
            const expectedLastX = geometry.topicCards.length % 2 === 1 ? firstTopic.x : firstTopic.x + firstTopic.width + geometry.topicGap;
            expect(
              Math.abs(lastTopic.x - expectedLastX),
              `${label} final topic track`,
            ).toBeLessThan(1);
            expect(geometry.demo.y, label).toBeGreaterThanOrEqual(
              geometry.copy.bottom,
            );
            expect(
              Math.abs(geometry.demo.x - geometry.copy.x),
              label,
            ).toBeLessThan(1);
          } else
            expect(geometry.demo.x, label).toBeGreaterThan(geometry.copy.right);
          await page.keyboard.press("Tab");
          await root.locator(".type-card").first().focus();
          expect(
            await styles(root, {
              ".type-card": [
                "outline-style",
                "outline-width",
                "outline-offset",
                "outline-color",
              ],
            }),
            `${label} focus`,
          ).toEqual(focus);
          await expect(root.locator(".type-card").first(), label).toHaveCSS(
            "outline-style",
            "solid",
          );
          await root.locator(".type-card").first().hover();
          expect(
            await styles(root, {
              ".type-card": ["border-color", "box-shadow", "transform"],
            }),
            `${label} hover`,
          ).toEqual(hover);
          checked++;
        }
      }
  expect(checked).toBe(96);
  expect(errors).toEqual([]);
  for (const url of runtimeRequests) {
    expect(new URL(url).pathname.startsWith(publicPath("/"))).toBe(true);
  }
});

test("the entire home skeleton, conditional sections and footer rhythm match Python in every preference state", async ({
  page,
}) => {
  test.setTimeout(300000);
  const states = [
    "fresh",
    "foreign",
    "saved-only",
    "learned-only",
    "recent-six",
    "complete",
  ] as const;
  let checked = 0;
  for (const width of [390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const state of states) {
      let canonical:
        | {
            sections: string[];
            gaps: number[];
            widths: number[];
            footerGap: number;
            pageWidth: number;
          }
        | undefined;
      for (const home of homes) {
        const foreign = homes.find((candidate) => candidate.id !== home.id)!
          .pathIds[0];
        const first = home.pathIds[0];
        const six = [
          first,
          ...home.entries
            .filter((entry) => entry.id !== first)
            .map((entry) => entry.id),
        ].slice(0, 6);
        const preferences = {
          ...empty,
          locale: width === 768 || width === 1440 ? "tr" : "en",
          learned:
            state === "foreign"
              ? [foreign]
              : state === "complete"
                ? progressIds(home)
                : state === "learned-only" || state === "recent-six"
                  ? [first]
                  : [],
          saved:
            state === "foreign"
              ? [foreign]
              : state === "saved-only" || state === "recent-six"
                ? [first]
                : [],
          recent:
            state === "foreign"
              ? [foreign]
              : state === "recent-six" || state === "complete"
                ? six
                : [],
        };
        const root = await openHome(page, home, preferences);
        const label = `${home.id}/${width}/${state}`;
        const resume = !["fresh", "foreign"].includes(state);
        const hasRecent = state === "recent-six" || state === "complete";
        const expectedSections = [
          "home-tech-hub-section",
          "hero",
          "home-search-wrapper",
          ...(resume ? ["home-resume"] : []),
          "section",
          "compare-banner",
          ...(hasRecent ? ["section recent-section"] : []),
        ];
        await expect(root.locator(".home-resume"), label).toHaveCount(
          resume ? 1 : 0,
        );
        await expect(root.locator(".recent-section"), label).toHaveCount(
          hasRecent ? 1 : 0,
        );
        await expandCategories(root);
        await expect(root.locator(".type-card"), label).toHaveCount(
          home.categories.length,
        );
        await expect(
          root.locator(
            ".saved-section, .technology-home-entry, .sandbox, .cpp-editor, .javascript-sandbox, .csharp-sandbox, .web-playground",
          ),
          label,
        ).toHaveCount(0);
        await expect(root.locator(".hero-output > span"), label).toHaveText(
          `↳ ${messages[preferences.locale as "en" | "tr"].output}`,
        );
        const recent = root.locator(
          ".recent-section .method-grid > a.method-card",
        );
        await expect(recent, label).toHaveCount(hasRecent ? 6 : 0);
        if (hasRecent) {
          await expect(
            root.locator(".recent-section .method-grid > *"),
            label,
          ).toHaveCount(6);
          await expect(
            root.locator(".recent-section button"),
            label,
          ).toHaveCount(0);
          expect(
            await recent.evaluateAll((nodes) =>
              nodes.map((node) => node.getAttribute("href")),
            ),
            label,
          ).toEqual(six.map((id) => publicPath(entryById(home, id).href)));
        }
        // Inspect every major section, including the full category grid and the footer.
        const blocks = root.locator(":scope > *");
        for (let index = 0; index < (await blocks.count()); index++)
          await blocks.nth(index).scrollIntoViewIfNeeded();
        await page.locator(".site-footer").scrollIntoViewIfNeeded();
        const geometry = await root.evaluate((node) => {
          const blocks = [...node.children];
          const boxes = blocks.map((block) => block.getBoundingClientRect());
          return {
            sections: blocks.map((block) => block.className),
            gaps: boxes
              .slice(1)
              .map((box, index) => box.top - boxes[index].bottom),
            widths: boxes.map((box) => box.width),
            footerGap:
              document.querySelector(".site-footer")!.getBoundingClientRect()
                .top - boxes.at(-1)!.bottom,
            pageWidth: node.getBoundingClientRect().width,
          };
        });
        expect(geometry.sections, label).toEqual(expectedSections);
        if (!canonical) canonical = geometry;
        expect(geometry.sections, `${label} canonical sections`).toEqual(
          canonical.sections,
        );
        for (const [index, gap] of geometry.gaps.entries())
          expect(
            Math.abs(gap - canonical.gaps[index]),
            `${label} section gap ${index}`,
          ).toBeLessThan(1);
        for (const [index, width] of geometry.widths.entries())
          expect(
            Math.abs(width - canonical.widths[index]),
            `${label} section width ${index}`,
          ).toBeLessThan(1);
        expect(
          Math.abs(geometry.footerGap - canonical.footerGap),
          `${label} footer transition`,
        ).toBeLessThan(1);
        expect(
          Math.abs(geometry.pageWidth - canonical.pageWidth),
          `${label} page width`,
        ).toBeLessThan(1);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
          label,
        ).toBe(false);
        const stored = await page.evaluate(() =>
          JSON.parse(localStorage.getItem("formethods:v2")!),
        );
        expect(stored.learned, label).toEqual(preferences.learned);
        expect(stored.saved, label).toEqual(preferences.saved);
        expect(stored.recent, label).toEqual(preferences.recent);
        checked++;
      }
    }
  }
  expect(checked).toBe(144);
});

test("technology hub links select the destination technology without changing history, saved items or progress", async ({
  page,
}) => {
  test.setTimeout(180000);
  const learned = homes.map((home) => home.pathIds[0]);
  const saved = homes.map((home) => home.pathIds[1]);
  const recent = homes.map((home) => home.pathIds[2]);
  let checked = 0;
  for (const home of homes) {
    for (const index of [0, 1]) {
      const root = await openHome(page, home, { learned, saved, recent });
      const links = root.locator('.home-tech-hub .home-tech-pill:not([aria-current="page"])');
      await expect(links).toHaveCount(homes.length - 1);
      const target = (await links.nth(index).getAttribute("href"))!;
      const destination = homes.find(
        (candidate) => publicPath(candidate.home) === target,
      )!;
      expect(
        destination,
        `${home.id} hub link ${index} existing home`,
      ).toBeDefined();
      await follow(page, links.nth(index), destination.home, true);
      const nextRoot = page.locator(".home-page");
      await expect(nextRoot).toHaveAttribute("data-technology", destination.id);
      await expect(nextRoot.locator(".home-search")).toHaveAttribute(
        "action",
        publicPath(route(destination, "explore")),
      );
      const stored = await page.evaluate(() =>
        JSON.parse(localStorage.getItem("formethods:v2")!),
      );
      expect(stored.programmingLanguage).toBe(destination.id);
      expect(stored.learned).toEqual(learned);
      expect(stored.saved).toEqual(saved);
      expect(stored.recent).toEqual(recent);
      await page.reload();
      await expect(nextRoot).toHaveAttribute("data-technology", destination.id);
      checked++;
    }
  }
  expect(checked).toBe(12);
});
