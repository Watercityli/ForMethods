import type { Locator, Page } from "@playwright/test";
import { test, expect, publicPath } from "./fixtures";
import { CPP_ENTRIES } from "../src/data/cpp/catalog";
import { loadCurriculum } from "../src/curriculum/registry";
import { messages } from "../src/lib/i18n";

const entry = CPP_ENTRIES.find((item) => item.id === "cpp:vector:push_back")!;
const detailPath = publicPath(`/cpp/${entry.category}/${entry.slug}`);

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
            selector === ":scope" ? node : node.querySelector(selector)!;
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

const shellFields = {
  ":scope": ["border-radius", "border-color", "background-color", "overflow"],
  ".sandbox-toolbar": [
    "padding",
    "gap",
    "background-color",
    "border-bottom-color",
  ],
  ".editor-file": [
    "padding",
    "font-size",
    "font-family",
    "border-bottom-color",
  ],
  ".editor-source": ["background-color"],
  ".line-gutter": [
    "width",
    "height",
    "padding",
    "font-size",
    "line-height",
    "color",
  ],
  ".editor-source textarea": [
    "padding",
    "height",
    "min-height",
    "font-size",
    "font-family",
    "line-height",
    "color",
    "background-color",
    "resize",
    "tab-size",
  ],
  ".output-heading": [
    "padding",
    "font-size",
    "letter-spacing",
    "border-top-color",
    "align-items",
    "color",
  ],
  ".output-content": [
    "padding",
    "min-height",
    "max-height",
    "font-size",
    "background-color",
    "color",
  ],
};

const exploreFields = {
  ".page-heading": ["padding"],
  ".page-heading h1": ["font-size", "line-height", "margin"],
  ".home-search": [
    "padding",
    "border-radius",
    "border-color",
    "background-color",
  ],
  ".home-search input": ["padding", "font-size", "color"],
  ".filter-row button": [
    "padding",
    "font-size",
    "border-radius",
    "border-color",
    "background-color",
  ],
  ".result-bar": ["font-size", "color", "margin", "gap"],
  ".method-grid": ["gap", "grid-template-columns"],
  ".method-card": [
    "padding",
    "border-radius",
    "border-color",
    "background-color",
    "min-height",
  ],
  ".method-card-top code": ["font-size", "font-family", "color"],
  ".method-card > p": ["font-size", "line-height", "color"],
  ".method-card-bottom": ["font-size", "color"],
};

async function assertToolbar(
  tool: Locator,
  locale: "en" | "tr",
  width: number,
) {
  const toolbar = tool.locator(".sandbox-toolbar");
  const buttons = toolbar.locator("button");
  await expect(buttons).toHaveCount(4);
  for (const [index, name] of [
    messages[locale].copy,
    locale === "en" ? "Download .cpp" : ".cpp indir",
    messages[locale].reset,
    locale === "en" ? "Run code" : "Kodu çalıştır",
  ].entries())
    await expect(buttons.nth(index)).toHaveAccessibleName(name);
  await expect(buttons.last()).toHaveClass(/primary/);
  for (const button of await buttons.all()) {
    await expect(button).toBeVisible();
    const box = (await button.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    if (width === 390) expect(box.height).toBeGreaterThanOrEqual(40);
  }
}

test("C++ detail Copy and Load example keep source, stdin, focus and reference output separate", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const runtimeRequests: string[] = [];
  context.on("request", (request) => {
    if (/cpp-worker|cpp-runtime/.test(request.url()))
      runtimeRequests.push(request.url());
  });
  for (const locale of ["en", "tr"] as const) {
    await page.goto(detailPath);
    await selectLocale(page, locale);
    const learning = page.locator(".cpp-detail-learning");
    const tool = learning.locator(".cpp-editor");
    const source = tool.locator(".editor-source textarea");
    await expect(learning.locator(".example-panel .cpp-editor")).toHaveCount(0);
    await expect(learning.locator(".editor-panel .cpp-editor")).toHaveCount(1);
    await expect(learning.locator(".example-code")).toHaveText(entry.code, {
      useInnerText: false,
    });
    await learning
      .locator(".code-sample")
      .getByRole("button", { name: messages[locale].copy, exact: true })
      .click();
    expect(
      (await page.evaluate(() => navigator.clipboard.readText())).replace(
        /\r\n/g,
        "\n",
      ),
    ).toBe(entry.code);
    await expect(source).toHaveValue(entry.code);
    await expect(tool.locator('.cpp-input')).not.toHaveAttribute('open', '');
    await expect(tool.locator('.cpp-input .program-input-badge')).toHaveAttribute('data-mode', 'interactive');
    await source.fill("// edited draft\nint main() { return 0; }");
    await source.evaluate((node) =>
      node.setAttribute("data-editor-identity", "original"),
    );
    await page.evaluate(() => {
      document.documentElement.dataset.cppDocumentIdentity = "original";
    });
    await learning
      .getByRole("button", {
        name: new RegExp(`^${messages[locale].useExample}`),
      })
      .click();
    await expect(source).toHaveValue(entry.code);
    await expect(source).toBeFocused();
    await expect(source).toHaveAttribute("data-editor-identity", "original");
    await expect(page.locator("html")).toHaveAttribute(
      "data-cpp-document-identity",
      "original",
    );
    await expect(page).toHaveURL((url) => url.pathname === detailPath);
    await expect(tool.locator('.cpp-input')).not.toHaveAttribute('open', '');
    await expect(tool.locator('.cpp-input .program-input-badge')).toHaveAttribute('data-mode', 'interactive');
    await expect(tool.locator(".cpp-runtime-status")).toHaveAttribute(
      "data-status",
      "idle",
    );
    await expect(tool.locator(".cpp-runtime-output")).toHaveText(
      messages[locale].awaiting,
    );
    await expect(tool.locator(".cpp-runtime-output .cpp-stdout")).toHaveCount(
      0,
    );
    const expected = tool.locator("details").filter({
      has: page.getByText(
        locale === "en"
          ? "Expected output of the original example (not execution output)"
          : "Orijinal örneğin beklenen çıktısı (çalıştırma sonucu değil)",
        { exact: true },
      ),
    });
    await expected.locator("summary").click();
    await expect(expected.locator("pre")).toHaveText(entry.output);
    await expect(tool.locator(".cpp-runtime-output")).toHaveText(
      messages[locale].awaiting,
    );
    await source.fill("// changed again");
    await tool
      .getByRole("button", { name: messages[locale].reset, exact: true })
      .click();
    await expect(source).toHaveValue(entry.code);
    await expect(tool.locator('.cpp-input')).not.toHaveAttribute('open', '');
    await expect(tool.locator('.cpp-input .program-input-badge')).toHaveAttribute('data-mode', 'interactive');
    await expect(tool.locator(".cpp-runtime-status")).toHaveAttribute(
      "data-status",
      "idle",
    );
    await expect(tool.locator(".line-gutter span")).toHaveCount(
      entry.code.split("\n").length,
    );
  }
  expect(runtimeRequests).toEqual([]);
});

test("C++ detail uses header favorites, bottom completion and native related/navigation links without changing scoped persistence", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("formethods:v2"))
      localStorage.setItem(
        "formethods:v2",
        JSON.stringify({
          locale: "en",
          programmingLanguage: "python",
          saved: ["list-append"],
          learned: ["list-append"],
          recent: [],
        }),
      );
  });
  await page.goto(detailPath);
  const detail = page.locator(".cpp-aligned-detail");
  await expect(detail.locator(".method-heading .save-button")).toHaveCount(1);
  await expect(
    detail
      .locator(".method-heading")
      .getByRole("button", { name: "Mark as learned", exact: true }),
  ).toHaveCount(0);
  const save = detail.locator(".method-heading .save-button");
  const learned = detail.locator(".completion-panel button");
  await expect(save).toHaveAccessibleName("Save API");
  await expect(learned).toHaveAccessibleName("Mark as learned");
  expect(
    await detail.evaluate((node) => {
      const selectors = [
        ".practice-layout",
        ".gotchas",
        ".technical",
        ".completion-panel",
        ".lesson-navigation",
        ":scope > .section",
      ];
      const sections = selectors.map((selector) =>
        node.querySelector(selector)!,
      );
      return sections.every(
        (section, index) =>
          index === 0 ||
          Boolean(
            sections[index - 1].compareDocumentPosition(section) &
            Node.DOCUMENT_POSITION_FOLLOWING,
          ),
      );
    }),
  ).toBe(true);
  await save.click();
  await learned.click();
  await page.reload();
  await expect(save).toHaveAccessibleName("Saved");
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await expect(learned).toHaveAccessibleName("Learned");
  await expect(learned).toHaveAttribute("aria-pressed", "true");
  const related = detail.locator(":scope > .section .method-grid .method-card");
  await expect(related).toHaveCount(entry.related.length);
  expect(
    await related.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("href")),
    ),
  ).toEqual(
    entry.related.map((id) => {
      const item = CPP_ENTRIES.find((candidate) => candidate.id === id)!;
      return publicPath(`/cpp/${item.category}/${item.slug}`);
    }),
  );
  await expect(related.locator("button")).toHaveCount(0);
  const destination = (await related.first().getAttribute("href"))!;
  await related.first().focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL((url) => url.pathname === destination);
  await expect(page.locator(".programming-trigger")).toContainText("C++");
  await page.goBack();
  await expect(page).toHaveURL((url) => url.pathname === detailPath);
  await expect(learned).toHaveAttribute("aria-pressed", "true");
  const next = detail.locator(".lesson-navigation").getByRole("link", { name: /Up next/ });
  const nextPath = (await next.getAttribute("href"))!;
  await next.click();
  await expect(page).toHaveURL((url) => url.pathname === nextPath);
  const state = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("formethods:v2")!),
  );
  expect(state.saved).toEqual(["list-append", entry.id]);
  expect(state.learned).toEqual(["list-append", entry.id]);
  expect(state.recent).toContain(entry.id);
  await page.goto(publicPath("/cpp/learn"));
  const step = page.locator(".cpp-aligned-learn .learning-step").filter({
    has: page.locator(`a[href="${detailPath}"]`),
  });
  const chapter = step.locator("..").locator("..");
  if ((await chapter.getAttribute("open")) === null) await chapter.locator("summary").click();
  await expect(step).toHaveAttribute("data-complete", "true");
  await expect(step.locator(".completion")).toHaveAttribute("aria-pressed", "true");
  await expect(step.locator(".completion")).toHaveAccessibleName(`Mark as learned: ${entry.title}${entry.kind === "operator" ? "" : "()"}`);
  await expect(step.locator("button")).toHaveCount(1);
  await expect(chapter).toHaveAttribute("open", "");
  await chapter.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(step).not.toBeVisible();
  await page.keyboard.press("Enter");
  await expect(step).toBeVisible();
  await step.locator("a").focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL((url) => url.pathname === detailPath);
  await expect(learned).toHaveAttribute("aria-pressed", "true");
});

test("C++ Explore preserves category counts, composed filters, empty reset and separate keyboard saving", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("formethods:v2"))
      localStorage.setItem(
        "formethods:v2",
        JSON.stringify({
          locale: "en",
          saved: ["list-append"],
          learned: ["list-append", "cpp:vector:push_back"],
          recent: [],
        }),
      );
  });
  const cpp = await loadCurriculum("cpp");
  await page.goto(publicPath("/cpp/explore"));
  const explore = page.locator(".cpp-aligned-explore");
  const cards = explore.locator(".method-card");
  const search = explore.getByRole("textbox", {
    name: "Search C++ topics",
    exact: true,
  });
  await expect(cards).toHaveCount(cpp.topics.length);
  await expect(explore.locator(".filter-row button")).toHaveCount(
    cpp.categories.length + 2,
  );
  for (const [index, category] of cpp.categories.entries()) {
    await explore.locator(".filter-row button").nth(index + 1).click();
    const items = cpp.topics.filter((item) => item.category === category.id);
    await expect(cards).toHaveCount(items.length);
    await expect(explore.locator(".result-bar")).toContainText(
      `${items.length} topics`,
    );
    expect(
      await cards.evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute("href")).sort(),
      ),
    ).toEqual(
      items
        .map((item) => publicPath(item.href))
        .sort(),
    );
  }
  await page.goto(`${publicPath("/cpp/explore")}?category=vector`);
  await expect(
    explore.getByRole("button", { name: "vector", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await search.fill("push_back");
  await expect(cards).toHaveCount(1);
  const card = explore.locator(`.method-card[href="${detailPath}"]`);
  const save = card
    .locator("..")
    .getByRole("button", { name: `Save ${entry.title}`, exact: true });
  await expect(
    card.locator('.card-icons [aria-label="Learned"]'),
  ).toBeVisible();
  await expect(card.locator("button")).toHaveCount(0);
  await card.focus();
  await page.keyboard.press("Tab");
  await expect(save).toBeFocused();
  await page.keyboard.press("Space");
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(
    (url) => url.pathname === publicPath("/cpp/explore"),
  );
  await explore.getByRole("button", { name: "Saved", exact: true }).click();
  await expect(cards).toHaveCount(1);
  await search.fill("no-match-cpp-alignment");
  await expect(cards).toHaveCount(0);
  await expect(
    explore.getByRole("heading", { name: "No matching APIs", exact: true }),
  ).toBeVisible();
  await explore
    .getByRole("button", { name: "Clear filters", exact: true })
    .click();
  await expect(search).toHaveValue("");
  await expect(
    explore.getByRole("button", { name: "All topics", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    explore.getByRole("button", { name: "Saved", exact: true }),
  ).toHaveAttribute("aria-pressed", "false");
  await expect(cards).toHaveCount(cpp.topics.length);
  await page.keyboard.press("Tab");
  await card.focus();
  await expect(card).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL((url) => url.pathname === detailPath);
  await expect(page.locator(".method-heading .save-button")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.goBack();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  const state = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("formethods:v2")!),
  );
  expect(state.saved).toEqual(["list-append", entry.id]);
  expect(state.learned).toEqual(["list-append", entry.id]);
});

test("C++ detail, dedicated Playground and Explore inherit Python ergonomics across locales, themes and four widths", async ({
  page,
}) => {
  test.setTimeout(240000);
  const cpp = await loadCurriculum("cpp");
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const locale of ["en", "tr"] as const)
    for (const theme of ["dark", "light"] as const)
      for (const width of [390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.goto(publicPath("/methods/dict/clear"));
        await selectLocale(page, locale);
        await selectTheme(page, theme);
        await page.mouse.move(0, 0);
        const pythonLearning = page.locator(".practice-layout");
        const pythonSource = pythonLearning.locator(".editor-source textarea");
        await expect(pythonSource).toBeVisible();
        const pythonGrid = await pythonLearning.evaluate((node) => ({
          width: node.getBoundingClientRect().width,
          columns: getComputedStyle(node).gridTemplateColumns,
          gap: getComputedStyle(node).gap,
          padding: getComputedStyle(node).padding,
        }));
        const pythonLabels = await styles(pythonLearning, {
          ".example-panel > .eyebrow": [
            "font-size",
            "letter-spacing",
            "margin",
            "color",
          ],
          ".example-panel > h2": ["font-size", "line-height", "margin"],
          ".code-sample": ["border-radius", "border-color", "background-color"],
        });
        const pythonShell = await styles(
          pythonLearning.locator(".sandbox"),
          shellFields,
        );
        await pythonSource.focus();
        const pythonFocus = await styles(pythonLearning, {
          ".editor-source": ["box-shadow", "background-color"],
        });
        await page.goto(detailPath);
        const learning = page.locator(".cpp-detail-learning");
        const tool = learning.locator(".cpp-editor");
        const source = tool.locator(".editor-source textarea");
        await expect(source).toBeVisible();
        await expect(page.locator("html")).toHaveAttribute("lang", locale);
        await expect(page.locator(".theme-toggle")).toHaveAttribute(
          "data-theme",
          theme,
        );
        await expect(learning.locator(".example-panel > .eyebrow")).toHaveText(
          `01 / ${messages[locale].examples}`,
        );
        await expect(learning.locator(".editor-panel > .eyebrow")).toHaveText(
          `02 / ${messages[locale].tryIt}`,
        );
        await expect(learning).toHaveCSS(
          "grid-template-columns",
          pythonGrid.columns,
        );
        await expect(learning).toHaveCSS("gap", pythonGrid.gap);
        await expect(learning).toHaveCSS("padding", pythonGrid.padding);
        expect(
          Math.abs((await learning.boundingBox())!.width - pythonGrid.width),
        ).toBeLessThan(1);
        expect(
          await styles(learning, {
            ".example-panel > .eyebrow": [
              "font-size",
              "letter-spacing",
              "margin",
              "color",
            ],
            ".example-panel > h2": ["font-size", "line-height", "margin"],
            ".code-sample": [
              "border-radius",
              "border-color",
              "background-color",
            ],
          }),
        ).toEqual(pythonLabels);
        expect(
          await styles(tool, shellFields),
          `${locale}/${theme}/${width} detail shell`,
        ).toEqual(pythonShell);
        const exampleBox = (await learning
          .locator(".example-panel")
          .boundingBox())!;
        const editorBox = (await learning
          .locator(".editor-panel")
          .boundingBox())!;
        if (width > 900) {
          expect(Math.abs(exampleBox.y - editorBox.y)).toBeLessThan(1);
          expect(
            Math.abs(editorBox.x - exampleBox.x - exampleBox.width - 34),
          ).toBeLessThan(1);
          expect(
            Math.abs(editorBox.width / exampleBox.width - 1.5),
          ).toBeLessThan(0.01);
        } else {
          expect(exampleBox.y).toBeGreaterThanOrEqual(
            editorBox.y + editorBox.height,
          );
          expect(Math.abs(exampleBox.x - editorBox.x)).toBeLessThan(1);
        }
        await assertToolbar(tool, locale, width);
        await expect(tool.locator(".editor-file")).toContainText("main.cpp");
        await expect(tool.locator(".line-gutter")).toHaveAttribute(
          "aria-hidden",
          "true",
        );
        await expect(source).toHaveAttribute("wrap", "off");
        await source.focus();
        expect(
          await styles(learning, {
            ".editor-source": ["box-shadow", "background-color"],
          }),
        ).toEqual(pythonFocus);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);

        await page.goto(publicPath("/playground"));
        const pythonDedicated = page.locator(".sandbox");
        await expect(
          pythonDedicated.locator(".editor-source textarea"),
        ).toBeVisible();
        const dedicatedShell = await styles(pythonDedicated, shellFields);
        const dedicatedWidth = (await pythonDedicated.boundingBox())!.width;
        await page.goto(publicPath("/cpp/playground"));
        const dedicated = page.locator(".cpp-editor");
        await expect(
          dedicated.locator(".editor-source textarea"),
        ).toBeVisible();
        expect(
          await styles(dedicated, shellFields),
          `${locale}/${theme}/${width} dedicated shell`,
        ).toEqual(dedicatedShell);
        expect(
          Math.abs((await dedicated.boundingBox())!.width - dedicatedWidth),
        ).toBeLessThan(1);
        await assertToolbar(dedicated, locale, width);
        await expect(dedicated.locator(".cpp-input")).not.toHaveAttribute(
          "open",
          "",
        );
        await expect(dedicated.locator(".cpp-input textarea")).toHaveCount(0);
        await dedicated.locator(".cpp-input > summary").click();
        await expect(dedicated.locator(".cpp-input")).toHaveAttribute(
          "open",
          "",
        );
        await dedicated.locator('.input-mode-btn[data-mode="predefined"]').click();
        await expect(dedicated.locator(".cpp-input textarea")).toBeVisible();
        await dedicated.locator(".cpp-input > summary").click();
        await expect(dedicated.locator(".cpp-input")).not.toHaveAttribute(
          "open",
          "",
        );
        await expect(
          dedicated.locator(".output-heading .run-state"),
        ).toHaveText(locale === "en" ? "Ready" : "Hazır");
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);

        await page.goto(publicPath("/explore"));
        await page.mouse.move(0, 0);
        const ink = await page.evaluate(
          () => getComputedStyle(document.documentElement).color,
        );
        await expect(page.locator(".method-card-top code").first()).toHaveCSS(
          "color",
          ink,
        );
        const pythonExplore = await styles(page.locator("main"), exploreFields);
        const pythonExploreWidth = (await page
          .locator(".method-grid")
          .boundingBox())!.width;
        await page.locator(".home-search input").fill("no-match-cpp-alignment");
        const pythonEmpty = await styles(page.locator(".empty-state"), {
          ":scope": [
            "padding",
            "border-radius",
            "border-color",
            "background-color",
          ],
        });
        await page.goto(publicPath("/cpp/explore"));
        const explore = page.locator(".cpp-aligned-explore");
        await page.mouse.move(0, 0);
        await expect(
          explore.locator(".method-card-top code").first(),
        ).toHaveCSS("color", ink);
        expect(
          await styles(explore, exploreFields),
          `${locale}/${theme}/${width} Explore`,
        ).toEqual(pythonExplore);
        expect(
          Math.abs(
            (await explore.locator(".method-grid").boundingBox())!.width -
              pythonExploreWidth,
          ),
        ).toBeLessThan(1);
        const columns = (
          await explore
            .locator(".method-grid")
            .evaluate((node) => getComputedStyle(node).gridTemplateColumns)
        ).split(" ").length;
        expect(columns).toBe(width <= 640 ? 1 : width <= 900 ? 2 : 3);
        const search = explore.getByRole("textbox", {
          name: locale === "en" ? "Search C++ topics" : "C++ konusu ara",
          exact: true,
        });
        await search.focus();
        await page.keyboard.press("Tab");
        await expect(
          explore.locator(".filter-row button").first(),
        ).toBeFocused();
        await expect(explore.locator(".filter-row button").first()).toHaveCSS(
          "outline-style",
          "solid",
        );
        await search.fill("no-match-cpp-alignment");
        await expect(
          explore.getByRole("heading", {
            name: locale === "en" ? "No matching APIs" : "Eşleşen API yok",
            exact: true,
          }),
        ).toBeVisible();
        expect(
          await styles(explore.locator(".empty-state"), {
            ":scope": [
              "padding",
              "border-radius",
              "border-color",
              "background-color",
            ],
          }),
        ).toEqual(pythonEmpty);
        await explore
          .getByRole("button", {
            name: locale === "en" ? "Clear filters" : "Filtreleri temizle",
            exact: true,
          })
          .click();
        await expect(explore.locator(".method-card")).toHaveCount(
          cpp.topics.length,
        );
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      }
  expect(errors).toEqual([]);
});
