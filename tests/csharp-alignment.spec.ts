import type { Locator, Page } from "@playwright/test";
import { test, expect, publicPath } from "./fixtures";
import { CS_CATEGORIES, CS_ENTRIES } from "../src/data/csharp/catalog";
import csharpIndex from "../src/curriculum/indexes/csharp.json";
import type { CurriculumData } from "../src/curriculum/types";
const csharpCurriculum = csharpIndex as CurriculumData;
import { curriculumTopicName } from "../src/lib/curriculum-presentation";
import { messages } from "../src/lib/i18n";

const entry = CS_ENTRIES.find((item) => item.id === "csharp:list:Add")!;
const detailPath = publicPath(`/csharp/${entry.category}/${entry.slug}`);
const pathEntries = csharpCurriculum.topics.filter(topic => topic.contentSource === "legacy").map(topic => CS_ENTRIES.find(item => item.id === topic.id)!);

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

const pathFields = {
  ".method-path-context": [
    "display",
    "align-items",
    "flex-wrap",
    "gap",
    "padding",
    "margin",
    "border-top-color",
    "border-bottom-color",
    "font-size",
    "color",
  ],
  ".method-path-context > a": ["display", "gap", "color", "min-height"],
  ".curriculum-completion-track": [
    "display",
    "gap",
    "margin-top",
    "margin-right",
    "margin-bottom",
    "width",
  ],
  '.curriculum-completion-label': ["min-height", "font-variant-numeric"],
  ".completion-panel": ["display", "align-items", "gap", "margin", "padding"],
  ".lesson-navigation": [
    "display",
    "grid-template-columns",
    "border-top-color",
    "border-bottom-color",
    "margin",
  ],
  ".lesson-navigation > a": [
    "display",
    "align-items",
    "gap",
    "padding",
    "min-width",
  ],
  ".lesson-navigation > a + a": [
    "border-left-color",
    "justify-content",
    "text-align",
  ],
  ".lesson-navigation small": [
    "display",
    "font-size",
    "color",
    "margin-bottom",
  ],
  ".lesson-navigation code": ["font-size", "overflow-wrap"],
};

const learnFields = {
  ".page-heading": ["padding"],
  ".page-heading h1": ["font-size", "line-height", "margin"],
  ".progress-panel": [
    "display", "align-items", "flex-direction", "gap", "padding",
    "border-radius", "border-color", "background-color", "margin",
  ],
  ".progress-panel strong": ["font-size", "font-family", "color"],
  ".progress-panel progress": ["height"],
  ".learning-sections": ["display", "gap"],
  ".learning-section": ["border-radius", "border-color", "background-color"],
  ".learning-section > summary": ["display", "align-items", "padding", "gap"],
  ".learning-section summary strong": ["font-size", "font-weight"],
  ".learning-section summary span span": ["font-size", "line-height", "color"],
  ".learning-steps": ["padding"],
  ".learning-step": ["display", "grid-template-columns", "padding", "gap", "border-bottom-color"],
  ".learning-step code": ["font-size", "font-family", "color"],
  ".learning-step p": ["font-size", "line-height", "color"],
};

async function pathGeometry(root: Locator) {
  return root.evaluate((node) => {
    const box = (selector: string) =>
      node.querySelector(selector)!.getBoundingClientRect();
    const breadcrumbs = box(".breadcrumbs");
    const context = box(".method-path-context");
    const track = box(".curriculum-completion-track");
    const heading = box(".method-heading");
    const completion = box(".completion-panel");
    const navigation = box(".lesson-navigation");
    const related = box(":scope > .section:last-child");
    return {
      contextWidth: context.width,
      contextHeight: context.height,
      breadcrumbsToContext: context.top - breadcrumbs.bottom,
      contextToHeading: heading.top - context.bottom,
      trackRightAlignment: context.right - track.right,
      navigationWidth: navigation.width,
      completionToNavigation: navigation.top - completion.bottom,
      navigationToRelated: related.top - navigation.bottom,
    };
  });
}

async function cardChromeHeight(cards: Locator) {
  return cards.evaluateAll((nodes) => Math.min(...nodes.map((node) => {
    const contentHeight = [".method-card-top", ":scope > p", ".method-card-bottom"]
      .reduce((height, selector) => height + node.querySelector(selector)!.getBoundingClientRect().height, 0);
    return node.getBoundingClientRect().height - contentHeight;
  })));
}

async function assertToolbar(
  tool: Locator,
  locale: "en" | "tr",
  width: number,
) {
  const toolbar = tool.locator(".sandbox-toolbar");
  const buttons = toolbar.locator("button");
  await expect(buttons).toHaveCount(3);
  for (const [index, name] of [
    messages[locale].copy,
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

test("C# detail Copy and Load keep one editor, stdin, document and real output separate from expected feedback", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const workerRequests: string[] = [];
  const foreignRequests: string[] = [];
  context.on("request", (request) => {
    if (/csharp-worker|csharp-runtime/.test(request.url()))
      workerRequests.push(request.url());
    if (
      /pyodide|cpp-runtime|cpp-worker|javascript-worker/.test(
        request.url(),
      )
    )
      foreignRequests.push(request.url());
  });
  for (const locale of ["en", "tr"] as const) {
    await page.goto(detailPath);
    await selectLocale(page, locale);
    const learning = page.locator(".csharp-detail-learning");
    const tool = learning.locator(".csharp-sandbox");
    const source = tool.locator(".editor-source textarea");
    const input = tool.getByRole("textbox", {
      name: locale === "en" ? "C# standard input" : "C# standart girdi",
      exact: true,
    });
    const load = learning.getByRole("button", {
      name: new RegExp(`^${messages[locale].useExample}`),
    });
    await expect(learning.locator(".example-panel .sandbox")).toHaveCount(0);
    await expect(
      learning.locator(".example-panel .sandbox-toolbar button"),
    ).toHaveCount(0);
    await expect(
      learning.locator(".editor-panel .csharp-sandbox"),
    ).toHaveCount(1);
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
    await expect(tool.locator(".output-content")).toHaveText(messages[locale].awaiting);
    await expect(tool.locator(".practice-feedback")).toHaveCount(0);
    await expect(tool.locator(".csharp-input")).toHaveAttribute("open", "");
    await input.fill("Ada\nEren");
    await source.evaluate((node) =>
      node.setAttribute("data-editor-identity", "original"),
    );
    await page.evaluate(() => {
      document.documentElement.dataset.csharpDocumentIdentity = "original";
    });
    await source.fill('// edited draft\nConsole.WriteLine("draft");');
    await expect(tool).toHaveAttribute("data-runtime-warm", "ready", { timeout: 45000 });
    const idleRequests = workerRequests.length;
    await load.click();
    await expect(source).toHaveValue(entry.code);
    await expect(source).toBeFocused();
    await expect(input).toHaveValue("Ada\nEren");
    await expect(source).toHaveAttribute("data-editor-identity", "original");
    await expect(page.locator("html")).toHaveAttribute(
      "data-csharp-document-identity",
      "original",
    );
    await expect(page).toHaveURL((url) => url.pathname === detailPath);
    await expect(tool).toHaveAttribute("data-status", "idle");
    await expect(tool.locator(".output-content")).toHaveText(
      messages[locale].awaiting,
    );
    expect(workerRequests.length).toBe(idleRequests);
    await expect(tool.locator(".practice-feedback")).toHaveCount(0);
    await source.fill("await Task.Delay(500); Console.WriteLine(Console.ReadLine());");
    await tool
      .getByRole("button", { name: messages[locale].run, exact: true })
      .click();
    if (locale === "en") {
      await expect(tool).toHaveAttribute("data-status", /^(compiling|running)$/);
      await expect(tool.locator(".output-heading .run-state")).toHaveText(/^(Compiling|Running…)$/);
      await expect(tool.locator(".output-content")).toHaveAttribute("aria-busy", "true");
    }
    await expect.poll(
      () => tool.locator(".output-heading .run-state").innerText(),
      { timeout: 45000, intervals: [50] },
    ).toBe(messages[locale].running);
    await expect(tool).toHaveAttribute("data-status", "success", { timeout: 45000 });
    await expect(tool.locator(".output-heading .run-state")).toHaveText(messages[locale].success);
    await expect(tool.locator('.output-content [data-stream="stdout"]')).toHaveText("Ada");
    await expect(tool.locator(".practice-feedback")).toHaveAttribute(
      "data-matches",
      "false",
    );
    const completedRequests = workerRequests.length;
    await load.click();
    await expect(source).toHaveValue(entry.code);
    await expect(source).toBeFocused();
    await expect(source).toHaveAttribute("data-editor-identity", "original");
    await expect(input).toHaveValue("Ada\nEren");
    await expect(tool).toHaveAttribute("data-status", "success");
    await expect(tool.locator('.output-content [data-stream="stdout"]')).toHaveText("Ada");
    await expect(tool.locator(".practice-feedback")).toHaveCount(0);
    expect(workerRequests.length).toBe(completedRequests);
    await tool.getByRole("button", { name: messages[locale].run, exact: true }).click();
    await expect(tool).toHaveAttribute("data-status", "success", { timeout: 45000 });
    await expect(tool.locator(".output-content")).toHaveText(entry.output);
    await expect(tool.locator(".practice-feedback")).toHaveAttribute(
      "data-matches",
      "true",
    );
    const matchedRequests = workerRequests.length;
    await source.fill('// another draft\nConsole.WriteLine("different");');
    await expect(tool.locator(".practice-feedback")).toHaveCount(0);
    await load.click();
    await expect(source).toBeFocused();
    await expect(source).toHaveAttribute("data-editor-identity", "original");
    await expect(input).toHaveValue("Ada\nEren");
    await expect(tool.locator(".output-content")).toHaveText(entry.output);
    await expect(tool.locator(".practice-feedback")).toHaveAttribute("data-matches", "true");
    expect(workerRequests.length).toBe(matchedRequests);
    await source.fill("// reset this draft");
    await tool
      .getByRole("button", { name: messages[locale].reset, exact: true })
      .click();
    await expect(source).toHaveValue(entry.code);
    await expect(input).toHaveValue("");
    await expect(tool).toHaveAttribute("data-status", "idle");
    await expect(tool.locator(".output-content")).toHaveText(
      messages[locale].awaiting,
    );
    await expect(tool.locator(".practice-feedback")).toHaveCount(0);
    await expect(tool.locator(".line-gutter span")).toHaveCount(
      entry.code.split("\n").length,
    );
  }
  expect(foreignRequests).toEqual([]);
});

test("C# detail aligns favorites, completion, related links and learning without changing language-scoped persistence", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("formethods:v2"))
      localStorage.setItem(
        "formethods:v2",
        JSON.stringify({
          locale: "en",
          programmingLanguage: "python",
          saved: ["list-append", "cpp:vector:push_back", "javascript:array:map"],
          learned: ["list-append", "cpp:vector:push_back", "javascript:array:map"],
          recent: ["list-append", "cpp:vector:push_back", "javascript:array:map"],
        }),
      );
  });
  await page.goto(detailPath);
  const detail = page.locator(".csharp-aligned-detail");
  const save = detail.locator(".method-heading .save-button");
  const learned = detail.locator(".completion-panel button");
  await expect(save).toHaveAccessibleName("Save API");
  await expect(learned).toHaveAccessibleName("Mark as learned");
  await expect(
    detail
      .locator(".method-heading")
      .getByRole("button", { name: "Mark as learned", exact: true }),
  ).toHaveCount(0);
  expect(
    await detail.evaluate((node) => {
      const sections = [
        ".breadcrumbs",
        ".method-path-context",
        ".method-heading",
        ".signature-row",
        ".facts",
        ".practice-layout",
        ".gotchas",
        ".technical",
        ".completion-panel",
        ".lesson-navigation",
        ":scope > .section",
      ].map((selector) => node.querySelector(selector)!);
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
      const item = CS_ENTRIES.find((candidate) => candidate.id === id)!;
      return publicPath(`/csharp/${item.category}/${item.slug}`);
    }),
  );
  await expect(related.locator("button")).toHaveCount(0);
  const destination = (await related.first().getAttribute("href"))!;
  await related.first().focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL((url) => url.pathname === destination);
  await expect(page.locator(".programming-trigger")).toContainText(
    "C#",
  );
  await page.goBack();
  await expect(page).toHaveURL((url) => url.pathname === detailPath);
  await expect(learned).toHaveAttribute("aria-pressed", "true");
  const state = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("formethods:v2")!),
  );
  expect(state.saved).toEqual([
    "list-append",
    "cpp:vector:push_back",
    "javascript:array:map",
    entry.id,
  ]);
  expect(state.learned).toEqual([
    "list-append",
    "cpp:vector:push_back",
    "javascript:array:map",
    entry.id,
  ]);
  expect(state.recent).toContain(entry.id);
  expect(state.recent).toContain("list-append");
  expect(state.recent).toContain("cpp:vector:push_back");
  expect(state.recent).toContain("javascript:array:map");
  await page.goto(publicPath("/csharp/learn"));
  const path = page.locator(".csharp-aligned-learn");
  await expect(path.locator(".learning-section[open]")).toHaveCount(1);
  await expect(path.locator(".learning-section").first()).toHaveAttribute(
    "open",
    "",
  );
  const step = path
    .locator(".learning-step")
    .filter({ has: page.locator(`a[href="${detailPath}"]`) });
  await expect(step).toHaveAttribute("data-complete", "true");
  await expect(step.locator(".completion")).toHaveAttribute("aria-pressed", "true");
  await expect(step.locator("button")).toHaveCount(1);
  const chapter = step.locator("..").locator("..");
  if ((await chapter.getAttribute("open")) === null)
    await chapter.locator("summary").click();
  await expect(step).toBeVisible();
  await expect(step.locator(".completion")).toHaveAccessibleName(`Mark as learned: ${entry.title}${entry.property ? "" : "()"}`);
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

test("C# learning context and previous/next links cover the full path, boundaries and keyboard completion recovery", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.addInitScript(() => {
    if (!localStorage.getItem("formethods:v2"))
      localStorage.setItem(
        "formethods:v2",
        JSON.stringify({
          locale: "en",
          learned: [
            "list-append",
            "cpp:vector:push_back",
            "javascript:array:map",
            "csharp:list:AddRange",
          ],
          saved: [],
          recent: [],
        }),
      );
  });
  expect(pathEntries).toHaveLength(CS_ENTRIES.length);
  expect(new Set(pathEntries.map((item) => item.id)).size).toBe(
    CS_ENTRIES.length,
  );
  for (const current of pathEntries) {
    const index = csharpCurriculum.topics.findIndex(topic => topic.id === current.id);
    await page.goto(
      publicPath(`/csharp/${current.category}/${current.slug}`),
    );
    const detail = page.locator(".csharp-aligned-detail");
    await expect(detail.locator("h1")).toHaveText(`${current.title}${current.property ? "" : "()"}`);
    const context = detail.locator(".method-path-context");
    await expect(
      context.getByRole("link", { name: messages.en.journey, exact: true }),
    ).toHaveAttribute("href", publicPath("/csharp/learn"));
    await expect(context.locator(":scope > span").first()).toHaveText(
      `1 of ${csharpCurriculum.topics.length} completed · ${Math.round(100 / csharpCurriculum.topics.length)}%`,
    );
    const track = context.getByRole("progressbar", { name: messages.en.journey });
    await expect(track).toHaveAttribute("max", String(csharpCurriculum.topics.length));
    await expect(track).toHaveAttribute("value", "1");
    const navigation = detail.getByRole("navigation", {
      name: messages.en.lessonNavigation,
      exact: true,
    });
    const links = navigation.getByRole("link");
    await expect(links).toHaveCount(2);
    const previous = csharpCurriculum.topics[index - 1];
    const next = csharpCurriculum.topics[index + 1];
    for (const [linkIndex, item, label] of [
      [0, previous, messages.en.previous],
      [1, next, messages.en.next],
    ] as const) {
      await expect(links.nth(linkIndex)).toHaveAttribute(
        "href",
        item
          ? publicPath(item.href)
          : publicPath("/csharp/learn"),
      );
      await expect(links.nth(linkIndex)).toHaveAccessibleName(
        item
          ? `${label} ${curriculumTopicName(item, "en")}`
          : `${messages.en.journey} ${messages.en.learnAll}`,
      );
    }
  }
  await page.goto(detailPath);
  const detail = page.locator(".csharp-aligned-detail");
  const learned = detail.locator(".completion-panel button");
  await learned.click();
  await expect(
    detail.locator('.curriculum-completion-track'),
  ).toHaveAttribute("value", "2");
  const nextLink = detail.locator(".lesson-navigation a").last();
  const destination = (await nextLink.getAttribute("href"))!;
  await nextLink.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL((url) => url.pathname === destination);
  await expect(page.locator(".programming-trigger")).toContainText(
    "C#",
  );
  const previousLink = page.locator(".lesson-navigation a").first();
  await expect(previousLink).toHaveAttribute("href", detailPath);
  await previousLink.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL((url) => url.pathname === detailPath);
  await page.reload();
  await expect(learned).toHaveAttribute("aria-pressed", "true");
  await expect(
    detail.locator('.curriculum-completion-track'),
  ).toHaveAttribute("value", "2");
  const state = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("formethods:v2")!),
  );
  expect(state.learned).toEqual([
    "list-append",
    "cpp:vector:push_back",
            "javascript:array:map",
    "csharp:list:AddRange",
    entry.id,
  ]);
  for (const locale of ["en", "tr"] as const) {
    for (const [boundary, linkIndex] of [
      [csharpCurriculum.topics[0], 0],
      [csharpCurriculum.topics.at(-1)!, 1],
    ] as const) {
      await page.goto(
        publicPath(boundary.href),
      );
      await selectLocale(page, locale);
      const link = page
        .getByRole("navigation", {
          name: messages[locale].lessonNavigation,
          exact: true,
        })
        .getByRole("link")
        .nth(linkIndex);
      await expect(link).toHaveAccessibleName(
        `${messages[locale].journey} ${messages[locale].learnAll}`,
      );
      await link.focus();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(
        (url) => url.pathname === publicPath("/csharp/learn"),
      );
      await expect(
        page.locator(".csharp-aligned-learn .progress-panel"),
      ).toContainText(`2 / ${csharpCurriculum.topics.length}`);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
    }
  }
});

test("C# Explore preserves category counts, composed filters, empty reset and separate keyboard saving", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("formethods:v2"))
      localStorage.setItem(
        "formethods:v2",
        JSON.stringify({
          locale: "en",
          saved: ["list-append", "cpp:vector:push_back", "javascript:array:map"],
          learned: [
            "list-append",
            "cpp:vector:push_back",
            "javascript:array:map",
            "csharp:list:Add",
          ],
          recent: [],
        }),
      );
  });
  await page.goto(publicPath("/csharp/explore"));
  const explore = page.locator(".csharp-aligned-explore");
  const cards = explore.locator(".method-card");
  const search = explore.getByRole("textbox", {
    name: "Search C# APIs",
    exact: true,
  });
  await expect(cards).toHaveCount(csharpCurriculum.topics.length);
  await expect(explore.locator(".filter-row button")).toHaveCount(
    csharpCurriculum.categories.length + 2,
  );
  for (const category of CS_CATEGORIES) {
    await explore
      .getByRole("button", { name: category.name, exact: true })
      .click();
    const items = csharpCurriculum.topics.filter((item) => item.category === category.id);
    await expect(cards).toHaveCount(items.length);
    await expect(explore.locator(".result-bar")).toContainText(
      new RegExp(`\\b${items.length}\\s+topics`),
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
  await page.goto(`${publicPath("/csharp/explore")}?category=list`);
  await expect(
    explore.getByRole("button", { name: "List<T>", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await search.fill("append one");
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
    (url) => url.pathname === publicPath("/csharp/explore"),
  );
  await explore.getByRole("button", { name: "Saved", exact: true }).click();
  await expect(cards).toHaveCount(1);
  await search.fill("no-match-csharp-alignment");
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
  await expect(cards).toHaveCount(csharpCurriculum.topics.length);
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
  expect(state.saved).toEqual([
    "list-append",
    "cpp:vector:push_back",
    "javascript:array:map",
    entry.id,
  ]);
  expect(state.learned).toEqual([
    "list-append",
    "cpp:vector:push_back",
    "javascript:array:map",
    entry.id,
  ]);
});
test("C# detail, dedicated Playground, Explore and Learn inherit Python ergonomics across locales, themes and four widths", async ({
  page,
}) => {
  test.setTimeout(240000);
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
        const pythonToolbarHeight = (await pythonLearning.locator(".sandbox-toolbar").boundingBox())!.height;
        await pythonSource.focus();
        const pythonFocus = await styles(pythonLearning, {
          ".editor-source": ["box-shadow", "background-color"],
        });
        const pythonDetail = page.locator("main > article");
        const pythonPath = await styles(pythonDetail, pathFields);
        const pythonPathGeometry = await pathGeometry(pythonDetail);
        await page.goto(detailPath);
        const detail = page.locator(".csharp-aligned-detail");
        expect(
          await styles(detail, pathFields),
          `${locale}/${theme}/${width} path/progress/navigation`,
        ).toEqual(pythonPath);
        const geometry = await pathGeometry(detail);
        for (const key of Object.keys(
          pythonPathGeometry,
        ) as (keyof typeof pythonPathGeometry)[]) {
          expect(
            Math.abs(geometry[key] - pythonPathGeometry[key]),
            `${locale}/${theme}/${width} ${key}`,
          ).toBeLessThan(1);
        }
        await expect(
          detail.getByRole("navigation", {
            name: messages[locale].lessonNavigation,
            exact: true,
          }),
        ).toBeVisible();
        const navigation = detail.locator(".lesson-navigation");
        await expect(
          navigation.locator("a").first().locator("small"),
        ).toHaveText(messages[locale].previous);
        await expect(
          navigation.locator("a").last().locator("small"),
        ).toHaveText(messages[locale].next);
        const learning = page.locator(".csharp-detail-learning");
        const tool = learning.locator(".csharp-sandbox");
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
        expect(Math.abs((await tool.locator(".sandbox-toolbar").boundingBox())!.height - pythonToolbarHeight)).toBeLessThan(1);
        await expect(tool.locator(".output-heading .run-state")).toHaveText(locale === "en" ? "Ready to compile" : "Derlemeye hazır");
        await expect(tool.locator(".output-content")).toHaveText(messages[locale].awaiting);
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
        await expect(tool.locator(".editor-file")).toContainText(
          "main.cs",
        );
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
        const dedicatedToolbarHeight = (await pythonDedicated.locator(".sandbox-toolbar").boundingBox())!.height;
        await page.goto(publicPath("/csharp/playground"));
        const dedicated = page.locator(".csharp-sandbox");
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
        expect(Math.abs((await dedicated.locator(".sandbox-toolbar").boundingBox())!.height - dedicatedToolbarHeight)).toBeLessThan(1);
        await assertToolbar(dedicated, locale, width);
        await expect(dedicated.locator(".csharp-input")).toHaveAttribute("open", "");
        await expect(dedicated.locator(".csharp-input textarea")).toBeVisible();
        await dedicated.locator(".csharp-input > summary").focus();
        await page.keyboard.press("Enter");
        await expect(dedicated.locator(".csharp-input")).not.toHaveAttribute("open", "");
        await page.keyboard.press("Enter");
        await expect(dedicated.locator(".csharp-input textarea")).toBeVisible();
        await expect(
          dedicated.locator(".output-heading .run-state"),
        ).toHaveText(locale === "en" ? "Ready to compile" : "Derlemeye hazır");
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
        const pythonCardChrome = await cardChromeHeight(page.locator(".method-card"));
        await page.locator(".home-search input").focus();
        await page.keyboard.press("Tab");
        await page.locator(".filter-row button").first().focus();
        await expect(page.locator(".filter-row button").first()).toBeFocused();
        const pythonFilterFocus = await styles(page.locator("main"), {
          ".filter-row button": ["outline-style", "outline-width", "outline-color", "outline-offset"],
        });
        await page.locator(".method-card").first().hover();
        await expect(page.locator(".method-card").first()).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, -2)");
        const pythonCardHover = await styles(page.locator("main"), {
          ".method-card": ["border-color", "background-color", "transform", "box-shadow"],
        });
        await page.mouse.move(0, 0);
        await page
          .locator(".home-search input")
          .fill("no-match-csharp-alignment");
        const pythonEmpty = await styles(page.locator(".empty-state"), {
          ":scope": [
            "padding",
            "border-radius",
            "border-color",
            "background-color",
          ],
        });
        await page.goto(publicPath("/csharp/explore"));
        const explore = page.locator(".csharp-aligned-explore");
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
        expect(Math.abs(await cardChromeHeight(explore.locator(".method-card")) - pythonCardChrome), `${locale}/${theme}/${width} card space around real content`).toBeLessThan(1);
        const columns = (
          await explore
            .locator(".method-grid")
            .evaluate((node) => getComputedStyle(node).gridTemplateColumns)
        ).split(" ").length;
        expect(columns).toBe(width <= 640 ? 1 : width <= 900 ? 2 : 3);
        const search = explore.getByRole("textbox", {
          name:
            locale === "en" ? "Search C# APIs" : "C# API ara",
          exact: true,
        });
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
        expect(await styles(explore, {
          ".filter-row button": ["outline-style", "outline-width", "outline-color", "outline-offset"],
        })).toEqual(pythonFilterFocus);
        await explore.locator(".method-card").first().hover();
        await expect(explore.locator(".method-card").first()).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, -2)");
        expect(await styles(explore, {
          ".method-card": ["border-color", "background-color", "transform", "box-shadow"],
        })).toEqual(pythonCardHover);
        await page.mouse.move(0, 0);
        await search.fill("no-match-csharp-alignment");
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
          csharpCurriculum.topics.length,
        );
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);

        await page.goto(publicPath("/learn"));
        const pythonLearn = await styles(page.locator("main"), learnFields);
        const pythonProgressWidth = (await page.locator(".progress-panel").boundingBox())!.width;
        await page.goto(publicPath("/csharp/learn"));
        const learn = page.locator(".csharp-aligned-learn");
        expect(await styles(learn, learnFields), `${locale}/${theme}/${width} learning chapters`).toEqual(pythonLearn);
        expect(Math.abs((await learn.locator(".progress-panel").boundingBox())!.width - pythonProgressWidth)).toBeLessThan(1);
        await learn.locator('button[data-track="all"]').click();
        await expect(learn.locator(".learning-section")).toHaveCount(csharpCurriculum.chapters.length);
        await expect(learn.locator(".learning-section[open]")).toHaveCount(1);
        const firstChapter = learn.locator(".learning-section").first();
        await expect(firstChapter).toHaveAttribute("open", "");
        await firstChapter.locator("summary").focus();
        await page.keyboard.press("Enter");
        await expect(firstChapter.locator(".learning-step").first()).not.toBeVisible();
        await page.keyboard.press("Enter");
        await expect(firstChapter.locator(".learning-step").first()).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
  expect(errors).toEqual([]);
});
