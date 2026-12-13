import type { Locator, Page } from "@playwright/test";
import { test, expect, publicPath } from "./fixtures";
import { webCatalogs } from "../src/data/web/catalog";
import { messages } from "../src/lib/i18n";

const examples = [
  { technology: "html", category: "document", slug: "html" },
  { technology: "html", category: "text", slug: "span" },
  { technology: "css", category: "grid", slug: "grid-template-columns" },
] as const;

async function selectSource(tool: Locator, source: "html" | "css") {
  await tool.locator(`[role="tab"][data-pane="${source}"]`).click();
}

async function selectPreview(tool: Locator) {
  await tool.locator('[role="tab"][data-pane="preview"]').click();
}

async function sourceValues(tool: Locator) {
  return tool
    .locator("textarea")
    .evaluateAll((nodes) =>
      Object.fromEntries(
        nodes.map((node) => [
          node.getAttribute("aria-label")!.startsWith("HTML") ? "html" : "css",
          (node as HTMLTextAreaElement).value,
        ]),
      ),
    );
}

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
  if (
    (await page.locator(".theme-toggle").getAttribute("data-theme")) !== theme
  )
    await page.locator(".theme-toggle").click();
  await expect(page.locator(".theme-toggle")).toHaveAttribute(
    "data-theme",
    theme,
  );
  await expect(page.locator(".theme-changing")).toHaveCount(0);
}

test("detail Load example restores both sources, primary focus and the mounted preview", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  for (const { technology, category, slug } of examples) {
    await page.goto(publicPath(`/${technology}/${category}/${slug}`));
    await selectLocale(page, "en");
    const learning = page.locator(".web-detail-learning");
    const tool = learning.locator(".web-playground");
    const initial = await sourceValues(tool);
    await expect(tool.getByRole("tab").first()).toHaveAttribute(
      "data-pane",
      technology,
    );
    await expect(tool.getByRole("tab").first()).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(
      learning.locator(".example-panel > .code-sample .example-code").first(),
    ).toHaveText(initial[technology], { useInnerText: false });
    await tool
      .locator("iframe")
      .evaluate((node) => node.setAttribute("data-identity", "original"));
    const htmlDraft =
      '<main>\n  <pre>  raw\n    spacing  </pre>\n  <p class="draft">Changed sources</p>\n</main>';
    const cssDraft = ".draft {\n  color: rgb(9, 18, 27);\n}";
    await selectSource(tool, "html");
    await tool.getByRole("textbox").fill(htmlDraft);
    await selectSource(tool, "css");
    await tool.getByRole("textbox").fill(cssDraft);
    await selectPreview(tool);
    await expect(tool.frameLocator("iframe").locator(".draft")).toHaveCSS(
      "color",
      "rgb(9, 18, 27)",
    );
    await learning.getByRole("button", { name: /^Load example/ }).click();
    await expect(tool.getByRole("tab").first()).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(tool.getByRole("textbox")).toBeFocused();
    expect(await sourceValues(tool)).toEqual(initial);
    await expect(tool.locator("iframe")).toHaveAttribute(
      "data-identity",
      "original",
    );
    await selectPreview(tool);
    await expect(tool.frameLocator("iframe").locator(".draft")).toHaveCount(0);
    await expect(tool.frameLocator("iframe").locator("body")).not.toBeEmpty();
    await expect(tool.locator("iframe")).toHaveAttribute("sandbox", "");
    await expect(tool.locator("iframe")).toHaveAttribute(
      "referrerpolicy",
      "no-referrer",
    );

    await selectSource(tool, "html");
    await tool.getByRole("textbox").fill(htmlDraft);
    await selectSource(tool, "css");
    await tool.getByRole("textbox").fill(cssDraft);
    await tool.getByRole("button", { name: "Copy", exact: true }).click();
    const copied = (
      await page.evaluate(() => navigator.clipboard.readText())
    ).replace(/\r\n/g, "\n");
    expect(copied).toContain("  raw\n    spacing  ");
    expect(copied).toContain(cssDraft);
    await selectLocale(page, "tr");
    expect(await sourceValues(tool)).toEqual({
      html: htmlDraft,
      css: cssDraft,
    });
    await tool.getByRole("button", { name: "Sıfırla", exact: true }).click();
    expect(await sourceValues(tool)).toEqual(initial);
    await selectSource(tool, technology === "html" ? "css" : "html");
    await tool.getByRole("textbox").fill("dirty supporting source");
    await learning.getByRole("button", { name: /^Örneği yükle/ }).click();
    await expect(tool.getByRole("textbox")).toBeFocused();
    await expect(tool.getByRole("tab").first()).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(await sourceValues(tool)).toEqual(initial);
    await expect(tool.locator("iframe")).toHaveAttribute(
      "data-identity",
      "original",
    );
  }
});

test("detail source injection keeps the 150ms debounce and sandbox restrictions", async ({
  page,
  context,
}) => {
  const networkHits: string[] = [];
  context.on("request", (request) => {
    if (request.url().includes("web-detail-probe.invalid"))
      networkHits.push(request.url());
  });
  const start = new Date("2026-10-04T12:00:00Z");
  await page.clock.install({ time: start });
  await page.goto(publicPath("/html/text/span"));
  const learning = page.locator(".web-detail-learning");
  const tool = learning.locator(".web-playground");
  await selectPreview(tool);
  await expect(tool.getByRole("status")).toHaveText("Live");
  await page.clock.pauseAt(new Date(start.getTime() + 60000));
  const before = await tool.locator("iframe").getAttribute("srcdoc");
  await selectSource(tool, "html");
  await tool.getByRole("textbox").fill('<p class="timed">Debounced detail</p>');
  await expect(tool.getByRole("status")).toHaveText("Updating…");
  await page.clock.runFor(149);
  expect(await tool.locator("iframe").getAttribute("srcdoc")).toBe(before);
  await page.clock.runFor(1);
  await selectPreview(tool);
  await expect(tool.frameLocator("iframe").locator(".timed")).toHaveText(
    "Debounced detail",
  );
  await selectSource(tool, "html");
  await tool
    .getByRole("textbox")
    .fill(
      '<script>parent.document.body.dataset.detailEscaped="yes"</script><p onclick="parent.document.body.dataset.detailEscaped=\'yes\'">Safe detail</p><img src="https://web-detail-probe.invalid/image"><iframe src="https://web-detail-probe.invalid/frame"></iframe><a href="https://web-detail-probe.invalid/go" target="_top">Blocked navigation</a><form action="https://web-detail-probe.invalid/post"><button>Blocked form</button></form>',
    );
  await selectSource(tool, "css");
  await tool
    .getByRole("textbox")
    .fill(
      'body { color: rgb(11, 22, 33); } @import url("https://web-detail-probe.invalid/style");',
    );
  await page.clock.runFor(150);
  await selectPreview(tool);
  const frame = tool.frameLocator("iframe");
  await expect(frame.getByText("Safe detail", { exact: true })).toBeVisible();
  await frame.getByText("Safe detail", { exact: true }).click();
  const blockedLink = frame.getByText("Blocked navigation", { exact: true });
  expect(await blockedLink.getAttribute("href")).toBeNull();
  await blockedLink.click();
  await frame
    .getByRole("button", { name: "Blocked form", exact: true })
    .click();
  await expect(frame.locator("script, iframe")).toHaveCount(0);
  await expect(
    frame.locator('meta[http-equiv="Content-Security-Policy"]'),
  ).toHaveAttribute("content", /default-src 'none'/);
  expect(
    await page.evaluate(() => document.body.dataset.detailEscaped),
  ).toBeUndefined();
  expect(
    await tool
      .locator("iframe")
      .evaluate((node) => (node as HTMLIFrameElement).contentDocument),
  ).toBeNull();
  expect(networkHits).toEqual([]);
  await expect(page).toHaveURL(new RegExp(`${publicPath("/html/text/span")}$`));
  await learning.getByRole("button", { name: /^Load example/ }).click();
  await page.clock.runFor(150);
  await selectPreview(tool);
  await expect(frame.getByText("Safe detail", { exact: true })).toHaveCount(0);
  await expect(frame.locator("script, iframe")).toHaveCount(0);
  await expect(tool.locator("iframe")).toHaveAttribute("sandbox", "");
  await page.clock.resume();
});

test("detail favorite, progress and related navigation retain technology-scoped persistence", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (window === window.top && !localStorage.getItem("formethods:v2"))
      localStorage.setItem(
        "formethods:v2",
        JSON.stringify({
          locale: "en",
          programmingLanguage: "python",
          learned: ["list-append"],
          saved: ["list-append"],
          recent: [],
        }),
      );
  });
  for (const { technology, category, slug } of [examples[0], examples[2]]) {
    const entry = webCatalogs[technology].entries.find(
      (item) => item.category === category && item.slug === slug,
    )!;
    const route = publicPath(`/${technology}/${category}/${slug}`);
    await page.goto(route);
    await page
      .locator(".method-heading")
      .getByRole("button", { name: "Save entry", exact: true })
      .click();
    await page
      .locator(".completion-panel")
      .getByRole("button", { name: "Mark as learned", exact: true })
      .click();
    await page.reload();
    await expect(
      page
        .locator(".method-heading")
        .getByRole("button", { name: "Saved", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page
        .locator(".completion-panel")
        .getByRole("button", { name: "Learned", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    const related = page
      .locator(".web-reference > .section")
      .filter({ has: page.locator(".method-grid") });
    await expect(related.locator(".method-card")).toHaveCount(
      entry.related.length,
    );
    const destination = (await related
      .locator(".method-card")
      .first()
      .getAttribute("href"))!;
    expect(destination).toMatch(
      new RegExp(`^${publicPath(`/${technology}`)}/`),
    );
    await related.locator(".method-card").first().focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`${destination}$`));
    await expect(
      page.getByRole("button", {
        name: `Technology: ${technology.toUpperCase()}`,
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.locator(".web-detail-learning .web-playground [role='tab']").first(),
    ).toHaveAttribute("aria-selected", "true");
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`${route}$`));
    await expect(
      page
        .locator(".completion-panel")
        .getByRole("button", { name: "Learned", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    const state = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("formethods:v2")!),
    );
    expect(state.saved).toContain("list-append");
    expect(state.learned).toContain("list-append");
    expect(state.saved).toContain(entry.id);
    expect(state.learned).toContain(entry.id);
    expect(state.recent).toContain(entry.id);
  }
});

test("Web detail learning reuses Python grid and section rhythm in both locales and themes", async ({
  page,
}) => {
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const webRoutes = [
    "/html/document/html",
    "/html/semantic/section",
    "/css/grid/grid-template-columns",
  ];
  for (const locale of ["en", "tr"] as const)
    for (const theme of ["dark", "light"] as const)
      for (const width of [390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.goto(publicPath("/methods/dict/clear"));
        await selectLocale(page, locale);
        await selectTheme(page, theme);
        await expect(page.locator(".sandbox .editor-source textarea")).toBeVisible();
        const python = await page
          .locator(".practice-layout")
          .evaluate((node) => {
            const style = (selector: string, properties: string[]) => {
              const computed = getComputedStyle(node.querySelector(selector)!);
              return Object.fromEntries(
                properties.map((property) => [
                  property,
                  computed.getPropertyValue(property),
                ]),
              );
            };
            const grid = getComputedStyle(node);
            return {
              width: node.getBoundingClientRect().width,
              columns: grid.gridTemplateColumns,
              gap: grid.gap,
              padding: grid.padding,
              label: style(".example-panel > .eyebrow", [
                "font-size",
                "letter-spacing",
                "color",
                "margin",
              ]),
              heading: style(".example-panel > h2", [
                "font-size",
                "line-height",
                "margin",
              ]),
              sample: style(".code-sample", [
                "border-radius",
                "border-color",
                "background-color",
              ]),
              editorWidth: node
                .querySelector(".editor-panel")!
                .getBoundingClientRect().width,
            };
          });
        for (const route of webRoutes) {
          await page.goto(publicPath(route));
          const learning = page.locator(".web-detail-learning");
          const tool = learning.locator(".web-playground");
          await expect(page.locator("html")).toHaveAttribute("lang", locale);
          await expect(page.locator(".theme-toggle")).toHaveAttribute(
            "data-theme",
            theme,
          );
          await expect(
            learning.locator(".example-panel > .eyebrow"),
          ).toHaveText(`01 / ${messages[locale].examples}`);
          await expect(learning.locator(".editor-panel > .eyebrow")).toHaveText(
            `02 / ${messages[locale].tryIt}`,
          );
          await expect(learning.locator(".example-panel > h2")).toHaveText(
            messages[locale].outcome,
          );
          await expect(
            learning.locator(".example-panel .web-playground"),
          ).toHaveCount(0);
          await expect(
            learning.locator(".example-panel [role='tablist']"),
          ).toHaveCount(0);
          await expect(
            learning.locator(".editor-panel .web-playground"),
          ).toHaveCount(1);
          await expect(
            learning.getByRole("button", {
              name: new RegExp(`^${messages[locale].useExample}`),
            }),
          ).toBeVisible();
          await expect(learning).toHaveCSS(
            "grid-template-columns",
            python.columns,
          );
          await expect(learning).toHaveCSS("gap", python.gap);
          await expect(learning).toHaveCSS("padding", python.padding);
          expect(
            Math.abs((await learning.boundingBox())!.width - python.width),
          ).toBeLessThan(1);
          expect(
            Math.abs(
              (await learning.locator(".editor-panel").boundingBox())!.width -
                python.editorWidth,
            ),
          ).toBeLessThan(1);
          for (const [selector, values] of [
            [".example-panel > .eyebrow", python.label],
            [".example-panel > h2", python.heading],
            [".example-panel > .code-sample", python.sample],
          ] as const)
            for (const [property, value] of Object.entries(values))
              await expect(learning.locator(selector).first()).toHaveCSS(
                property,
                value,
              );
          const exampleBox = (await learning
            .locator(".example-panel")
            .boundingBox())!;
          const editorBox = (await learning
            .locator(".editor-panel")
            .boundingBox())!;
          if (width > 900) {
            expect(Math.abs(exampleBox.y - editorBox.y)).toBeLessThan(1);
            expect(
              Math.abs(editorBox.x - (exampleBox.x + exampleBox.width) - 34),
            ).toBeLessThan(1);
          } else {
            expect(editorBox.y).toBeGreaterThanOrEqual(
              exampleBox.y + exampleBox.height,
            );
            expect(Math.abs(exampleBox.x - editorBox.x)).toBeLessThan(1);
          }
          await expect(tool.getByRole("tab")).toHaveCount(3);
          await expect(tool.getByRole("tabpanel")).toHaveCount(1);
          await expect(tool.getByRole("tab").first()).toHaveAttribute(
            "aria-selected",
            "true",
          );
          await selectPreview(tool);
          await expect(
            tool.frameLocator("iframe").locator("body"),
          ).not.toBeEmpty();
          await expect(tool.locator("iframe")).toHaveAttribute("sandbox", "");
          await expect(tool.getByRole("status")).toHaveText(
            locale === "tr" ? "Canlı" : "Live",
          );
          await expect(page.locator(".web-detail-information")).toBeVisible();
          await expect(
            page.locator(".web-reference > .section .method-grid"),
          ).toBeVisible();
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          ).toBe(true);
        }
      }
  expect(errors).toEqual([]);
});
