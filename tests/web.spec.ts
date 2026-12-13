import { test, expect, publicPath } from "./fixtures";
import { fillWebSource, showWebPreview } from "./web-source";
import { webCatalogs } from "../src/data/web/catalog";

test("six technologies preserve taxonomy, routes, keyboard and dismissal", async ({
  page,
}) => {
  await page.goto(publicPath("/html/playground"));
  const trigger = page.getByRole("button", { name: /^Technology:/ });
  for (const [name, route] of [
    ["CSS Modern CSS", "/css/playground"],
    ["Python Python 3.12", "/playground"],
    ["HTML Living Standard", "/html/playground"],
    ["C++ C++20", "/cpp/playground"],
    ["CSS Modern CSS", "/css/playground"],
    ["JavaScript ES2024", "/javascript/playground"],
    ["HTML Living Standard", "/html/playground"],
    ["C# .NET 10", "/csharp/playground"],
    ["CSS Modern CSS", "/css/playground"],
  ]) {
    await trigger.click();
    await expect(page.getByRole("menuitemradio")).toHaveCount(6);
    await page.getByRole("menuitemradio", { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${publicPath(route)}$`));
  }
  await trigger.click();
  await expect(page.getByRole("menu")).toHaveAccessibleName("Technology");
  await expect(
    page.getByRole("menuitemradio", { name: "CSS Modern CSS", exact: true }),
  ).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Home");
  await expect(
    page.getByRole("menuitemradio", {
      name: "Python Python 3.12",
      exact: true,
    }),
  ).toBeFocused();
  await page.keyboard.press("h");
  await expect(
    page.getByRole("menuitemradio", {
      name: "HTML Living Standard",
      exact: true,
    }),
  ).toBeFocused();
  await page.keyboard.press("End");
  await expect(
    page.getByRole("menuitemradio", { name: "CSS Modern CSS", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  // The taller primary editor overlaps the open technology menu at its center.
  // Click its exposed lower edge to exercise real outside-click dismissal.
  const cssEditor = page.getByRole("textbox", {
    name: "CSS source",
    exact: true,
  });
  const cssBox = (await cssEditor.boundingBox())!;
  await cssEditor.click({ position: { x: 20, y: cssBox.height - 24 } });
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  for (const section of ["explore", "learn", "compare"]) {
    await page.goto(publicPath(`/html/${section}`));
    await trigger.click();
    await page
      .getByRole("menuitemradio", { name: "CSS Modern CSS", exact: true })
      .click();
    await expect(page).toHaveURL(new RegExp(`/css/${section}$`));
    await page.reload();
    await expect(trigger).toHaveAccessibleName("Technology: CSS");
  }
});

test("all HTML/CSS detail routes and invalid paths keep technology context", async ({
  page,
}) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const technology of ["html", "css"] as const) {
    for (const route of ["", "/explore", "/learn", "/compare", "/playground"]) {
      expect(
        (await page.goto(publicPath(`/${technology}${route}`)))?.status(),
      ).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
    }
    for (const entry of webCatalogs[technology].entries) {
      expect(
        (
          await page.goto(
            publicPath(`/${technology}/${entry.category}/${entry.slug}`),
          )
        )?.status(),
      ).toBe(200);
      await expect(page.locator("h1")).toHaveText(entry.title);
      await expect(page.locator("iframe").first()).toHaveAttribute(
        "sandbox",
        "",
      );
    }
    for (const suffix of ["/missing", "/no/category", "/too/many/path/parts"]) {
      expect(
        (await page.goto(publicPath(`/${technology}${suffix}`)))?.status(),
      ).toBe(404);
      await expect(page.locator("main a.primary")).toHaveAttribute(
        "href",
        publicPath(`/${technology}/explore`),
      );
      await expect(
        page.getByRole("button", {
          name: `Technology: ${technology.toUpperCase()}`,
          exact: true,
        }),
      ).toBeVisible();
    }
  }
  expect(errors).toEqual([]);
});

test("live HTML/CSS edits render, native interaction works, Reset and Copy preserve source", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(publicPath("/html/playground"));
  const frame = page.frameLocator(".web-preview");
  await showWebPreview(page);
  await expect(
    frame.getByRole("heading", { name: "Hello, ForMethods" }),
  ).toBeVisible();
  // Both drafts remain mounted; only the selected source is visible.
  const html = page.getByRole("textbox", {
      name: "HTML source",
      exact: true,
      includeHidden: true,
    }),
    css = page.getByRole("textbox", {
      name: "CSS source",
      exact: true,
      includeHidden: true,
    });
  const initialHtml = await html.inputValue(),
    initialCss = await css.inputValue();
  await fillWebSource(
    page,
    "html",
    '<!doctype html><html lang="tr" dir="rtl"><head><title>Full document</title></head><body class="paint"><h1>Complete HTML</h1></body></html>',
  );
  await fillWebSource(
    page,
    "css",
    "body.paint { background-color: rgb(12, 34, 56); }",
  );
  await showWebPreview(page);
  await expect(frame.locator("html")).toHaveAttribute("lang", "tr");
  await expect(frame.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(frame.locator("body")).toHaveCSS(
    "background-color",
    "rgb(12, 34, 56)",
  );
  await expect(frame.locator("title")).toHaveJSProperty(
    "textContent",
    "Full document",
  );
  await page.getByRole("button", { name: "Copy", exact: true }).click();
  const fullCopy = await page.evaluate(() => navigator.clipboard.readText());
  expect(fullCopy.match(/<html\b/g)).toHaveLength(1);
  expect(fullCopy.match(/<body\b/g)).toHaveLength(1);
  expect(fullCopy).toContain('class="paint"');
  expect(fullCopy).toContain('charset="utf-8"');
  expect(fullCopy).toContain("width=device-width, initial-scale=1");
  await fillWebSource(
    page,
    "html",
    '<main><h1 class="demo">Live HTML</h1><details><summary>Open me</summary><p>Native disclosure</p></details></main>',
  );
  await showWebPreview(page);
  await expect(frame.getByRole("heading", { name: "Live HTML" })).toBeVisible();
  await fillWebSource(
    page,
    "css",
    ".demo { color: rgb(12, 34, 56); padding: 16px; }",
  );
  await showWebPreview(page);
  await expect(frame.locator(".demo")).toHaveCSS("color", "rgb(12, 34, 56)");
  await expect(frame.locator(".demo")).toHaveCSS("padding-top", "16px");
  await frame.locator("summary").click();
  await expect(frame.getByText("Native disclosure")).toBeVisible();
  await fillWebSource(
    page,
    "html",
    '<a href="#target">Jump locally</a><svg xmlns="http://www.w3.org/2000/svg" width="200" height="40"><a href="#target"><text x="10" y="25">SVG Jump</text></a></svg><p id="target">Target</p>',
  );
  await showWebPreview(page);
  await frame.getByRole("link", { name: "Jump locally" }).click();
  await frame.getByRole("link", { name: "SVG Jump" }).click();
  await expect(frame.locator("#target")).toHaveText("Target");
  expect(
    page
      .frames()
      .filter((f) => f !== page.mainFrame())
      .map((f) => f.url()),
  ).toEqual(["about:srcdoc#target"]);
  await fillWebSource(page, "html", '<h1 class="demo">Live HTML</h1>');
  await showWebPreview(page);
  await expect(frame.locator(".demo")).toHaveText("Live HTML");
  await page.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Copied", exact: true }),
  ).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("Live HTML");
  expect(copied).toContain("rgb(12, 34, 56)");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(html).toHaveValue(initialHtml);
  await expect(css).toHaveValue(initialCss);
  await expect(
    frame.getByRole("heading", { name: "Hello, ForMethods" }),
  ).toBeVisible();
  await fillWebSource(
    page,
    "html",
    "<main><p>HTML recovers <strong>from unclosed tags",
  );
  await showWebPreview(page);
  await expect(frame.getByText("from unclosed tags")).toBeVisible();
  await fillWebSource(page, "css", ".demo { color: ; }");
  await showWebPreview(page);
  await expect(page.locator(".web-preview-heading")).toContainText("Live");
  await fillWebSource(page, "html", "x".repeat(100001));
  await showWebPreview(page);
  await expect(page.getByRole("status")).toContainText(
    "100,000 character limit",
  );
  await expect(frame.getByText("from unclosed tags")).toBeVisible();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(
    frame.getByRole("heading", { name: "Hello, ForMethods" }),
  ).toBeVisible();
  await fillWebSource(page, "html", "<h1>Preserve my draft</h1>");
  await fillWebSource(page, "css", "h1 { color: red; }");
  await page.getByRole("button", { name: "Language", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  const trHtml = page.getByRole("textbox", {
    name: "HTML kaynağı",
    exact: true,
    includeHidden: true,
  });
  const trCss = page.getByRole("textbox", {
    name: "CSS kaynağı",
    exact: true,
    includeHidden: true,
  });
  await expect(trHtml).toHaveValue("<h1>Preserve my draft</h1>");
  await expect(trCss).toHaveValue("h1 { color: red; }");
  await page.getByRole("button", { name: "Sıfırla", exact: true }).click();
  await expect(trHtml).toHaveValue(/Merhaba, ForMethods/);
  await page.reload();
  await expect(trHtml).toHaveValue(/Merhaba, ForMethods/);
  await showWebPreview(page);
  await expect(
    frame.getByRole("heading", { name: "Merhaba, ForMethods" }),
  ).toBeVisible();
});

test("preview blocks scripts, parent access, navigation, external files and stylesheet escape", async ({
  page,
  context,
}) => {
  let networkHits = 0;
  await context.route("**/__web-preview-network-probe*", (route) => {
    networkHits++;
    return route.abort();
  });
  await page.goto(publicPath("/html/playground"));
  const requests: string[] = [];
  context.on("request", (r) => {
    if (r.url().includes("preview-probe.invalid")) requests.push(r.url());
  });
  await fillWebSource(
    page,
    "html",
    '<base href="https://preview-probe.invalid/"><meta http-equiv="refresh" content="0; url=https://preview-probe.invalid/refresh"><link rel="stylesheet" href="https://preview-probe.invalid/style"><script>parent.document.body.dataset.escaped="yes";</script><p onclick="parent.document.body.dataset.escaped=\'yes\'">Safe content</p><img src="https://preview-probe.invalid/image" alt="Blocked"><iframe src="https://preview-probe.invalid/frame"></iframe><a href="https://preview-probe.invalid/go" target="_top">No navigation</a><form action="https://preview-probe.invalid/post"><button>Blocked submit</button></form>',
  );
  await fillWebSource(
    page,
    "css",
    '@import url("/formethods/__web-preview-network-probe-import"); p { background-image: url("/formethods/__web-preview-network-probe-image"); } body { color: rgb(10, 20, 30); } </style><script>parent.document.body.dataset.escaped="yes"</script>',
  );
  await showWebPreview(page);
  const frame = page.frameLocator(".web-preview");
  await expect(frame.getByText("Safe content")).toBeVisible();
  await frame.getByText("Safe content").click();
  await frame.getByText("No navigation").click();
  await frame.getByRole("button", { name: "Blocked submit" }).click();
  await expect(page.locator("iframe")).toHaveAttribute("sandbox", "");
  expect(
    await page.evaluate(
      () => document.querySelector("iframe")!.contentDocument,
    ),
  ).toBeNull();
  expect(
    await page.evaluate(() => document.body.dataset.escaped),
  ).toBeUndefined();
  await expect(
    frame.locator("script,iframe,base,link,meta[http-equiv=refresh]"),
  ).toHaveCount(0);
  expect(requests).toEqual([]);
  await expect(page).toHaveURL(
    new RegExp(`${publicPath("/html/playground")}$`),
  );
  await expect(
    frame.locator('meta[http-equiv="Content-Security-Policy"]'),
  ).toHaveAttribute("content", /default-src 'none'/);
  expect(networkHits).toBe(0);
});

test("technology scoped search, saved entries, progress and history survive refresh and reset", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (window === window.top && !localStorage.getItem("formethods:v2"))
      localStorage.setItem(
        "formethods:v2",
        JSON.stringify({
          locale: "en",
          programmingLanguage: "python",
          learned: [
            "list-append",
            "cpp:vector:push_back",
            "javascript:array:map",
            "csharp:list:Add",
          ],
          saved: [
            "list-append",
            "cpp:vector:push_back",
            "javascript:array:map",
            "csharp:list:Add",
          ],
          recent: [],
        }),
      );
  });
  for (const [technology, category, slug, query] of [
    ["html", "forms", "button", "düğme"],
    ["css", "grid", "grid", "ızgara"],
  ]) {
    await page.goto(publicPath(`/${technology}/explore`));
    const search = page.getByRole("textbox", {
      name: `Search ${technology.toUpperCase()}`,
      exact: true,
    });
    await search.fill(query);
    await expect(page.locator(".web-card")).toHaveCount(2);
    await page.goto(publicPath(`/${technology}/${category}/${slug}`));
    await page
      .getByRole("button", { name: "Mark as learned", exact: true })
      .click();
    await page.getByRole("button", { name: "Save entry", exact: true }).click();
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Learned", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("button", { name: "Saved", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Control+k");
    const input = page.getByRole("combobox", {
      name: `Search ${technology.toUpperCase()}`,
      exact: true,
    });
    await input.fill(query);
    await expect(
      page
        .getByRole("option", {
          name: technology === "html" ? /<button>/ : /grid/,
        })
        .first(),
    ).toBeVisible();
    await page.keyboard.press("Escape");
  }
  await page.goto(publicPath("/html/learn"));
  await page
    .getByRole("button", { name: "Reset progress", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Clear progress", exact: true })
    .click();
  const state = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("formethods:v2")!),
  );
  expect(state.learned).toEqual([
    "list-append",
    "cpp:vector:push_back",
    "javascript:array:map",
    "csharp:list:Add",
    "css:grid:grid",
  ]);
  expect(state.saved).toContain("html:forms:button");
  expect(state.saved).toContain("css:grid:grid");
  expect(state.recent).toContain("html:forms:button");
  expect(state.recent).toContain("css:grid:grid");
  await page.goto(publicPath("/css/explore"));
  await page
    .getByRole("textbox", { name: "Search CSS", exact: true })
    .fill("<fieldset>");
  await expect(page.locator(".cpp-empty")).toBeVisible();
  await page.goto(publicPath("/html/explore"));
  await page
    .getByRole("textbox", { name: "Search HTML", exact: true })
    .fill("grid-template-columns");
  await expect(page.locator(".cpp-empty")).toBeVisible();
});

test("examples and comparisons populate the shared Playground; every challenge solution renders", async ({
  page,
}) => {
  await page.goto(publicPath("/css/grid/grid-template-columns"));
  await page
    .getByRole("link", { name: "Open this example in Playground", exact: true })
    .click();
  await expect(
    page.getByRole("textbox", { name: "CSS source", exact: true }),
  ).toHaveValue(/repeat\(3, minmax/);
  await expect(
    page.locator(".web-editor").first().getByRole("textbox"),
  ).toHaveAccessibleName("CSS source");
  await page.goto(publicPath("/html/compare"));
  await page
    .getByRole("link", { name: "Try this example", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("textbox", { name: "HTML source", exact: true }),
  ).toHaveValue(/A styling wrapper/);
  for (const technology of ["html", "css"] as const)
    for (const challenge of webCatalogs[technology].challenges) {
      const entry = webCatalogs[technology].entries.find(
        (e) => e.id === challenge.entry,
      )!;
      await page.goto(
        publicPath(`/${technology}/${entry.category}/${entry.slug}`),
      );
      const section = page.locator(".web-challenge");
      await section
        .getByRole("button", { name: "Load one solution", exact: true })
        .click();
      await showWebPreview(page, section.locator(".web-playground"));
      const frame = section.frameLocator("iframe");
      for (const check of challenge.checks) {
        await expect(frame.locator(check.selector)).toHaveCount(
          check.minCount ?? 1,
        );
        if (check.property)
          await expect(frame.locator(check.selector).first()).toHaveCSS(
            check.property,
            check.value!,
          );
      }
    }
});

test("HTML/CSS EN/TR, both themes and five widths keep every surface inside the viewport", async ({
  page,
}, testInfo) => {
  test.setTimeout(180000);
  for (const technology of ["html", "css"] as const)
    for (const locale of ["en", "tr"]) {
      await page.goto(publicPath(`/${technology}`));
      if ((await page.locator("html").getAttribute("lang")) !== locale) {
        await page
          .getByRole("button", {
            name: locale === "tr" ? "Language" : "Dil",
            exact: true,
          })
          .click();
        await page
          .getByRole("menuitemradio", {
            name: locale === "tr" ? "TR Türkçe" : "EN English",
          })
          .click();
      }
      for (const theme of ["dark", "light"]) {
        if (
          (await page.locator(".theme-toggle").getAttribute("data-theme")) !==
          theme
        )
          await page.locator(".theme-toggle").click();
        for (const width of [360, 390, 768, 1024, 1440]) {
          await page.setViewportSize({ width, height: 1000 });
          for (const suffix of [
            "",
            "/explore",
            "/learn",
            "/compare",
            "/playground",
            technology === "html"
              ? "/forms/label"
              : "/grid/grid-template-columns",
          ]) {
            await page.goto(publicPath(`/${technology}${suffix}`));
            await expect(page.locator("html")).toHaveAttribute("lang", locale);
            await expect(page.locator(".theme-toggle")).toHaveAttribute(
              "data-theme",
              theme,
            );
            expect(
              await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
              ),
              `${technology}/${locale}/${theme}/${width}/${suffix}`,
            ).toBe(true);
          }
          const trigger = page.getByRole("button", {
            name: new RegExp(
              `^${locale === "tr" ? "Teknoloji" : "Technology"}:`,
            ),
          });
          await trigger.click();
          await expect(page.getByRole("menuitemradio")).toHaveCount(6);
          const box = (await page.getByRole("menu").boundingBox())!;
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(width);
          await page.keyboard.press("Escape");
          if (
            (width === 1440 && locale === "en" && theme === "dark") ||
            (width === 360 && locale === "tr" && theme === "light")
          ) {
            await page
              .locator(".web-playground")
              .first()
              .getByRole("tab", {
                name: locale === "tr" ? "Önizleme" : "Preview",
                exact: true,
              })
              .click();
            await page.locator(".web-preview").first().scrollIntoViewIfNeeded();
            await expect(
              page.locator('.web-preview-heading [role="status"]').first(),
            ).toHaveText(locale === "tr" ? "Canlı" : "Live");
            await expect(
              page.frameLocator(".web-preview").first().locator("body"),
            ).not.toBeEmpty();
            await page.screenshot({
              path: testInfo.outputPath(
                `${technology}-${locale}-${theme}-${width}.png`,
              ),
              fullPage: true,
            });
          }
        }
      }
    }
});

test("preview uses its own browser defaults and CSS viewport instead of application theme", async ({
  page,
}) => {
  await page.goto(publicPath("/css/playground"));
  await fillWebSource(page, "html", '<p class="demo">Independent document</p>');
  await fillWebSource(
    page,
    "css",
    ".demo { color: rgb(1, 2, 3); } @media (min-width: 450px) { .demo { color: rgb(4, 5, 6); } } @media (min-width: 980px) { .demo { color: rgb(7, 8, 9); } }",
  );
  await showWebPreview(page);
  const frame = page.frameLocator("iframe");
  await page.setViewportSize({ width: 1440, height: 1000 });
  const previewWidth = (await page.locator("iframe").boundingBox())!.width;
  expect(previewWidth).toBeGreaterThan(980);
  await expect(frame.locator(".demo")).toHaveCSS("color", "rgb(7, 8, 9)");
  await page.setViewportSize({ width: 1024, height: 1000 });
  const tabletPreviewWidth = (await page.locator("iframe").boundingBox())!
    .width;
  expect(tabletPreviewWidth).toBeGreaterThan(450);
  expect(tabletPreviewWidth).toBeLessThan(980);
  await expect(frame.locator(".demo")).toHaveCSS("color", "rgb(4, 5, 6)");
  await page.setViewportSize({ width: 360, height: 1000 });
  await page.getByRole("tab", { name: "Preview", exact: true }).click();
  await expect(frame.locator(".demo")).toHaveCSS("color", "rgb(1, 2, 3)");
  await expect(frame.locator("body")).toHaveCSS("margin-top", "8px");
  const before = await frame
    .locator(".demo")
    .evaluate((node) => getComputedStyle(node).fontFamily);
  await page.locator(".theme-toggle").click();
  await expect(frame.locator(".demo")).toHaveCSS("font-family", before);
  await expect(frame.locator(".demo")).toHaveCSS("color", "rgb(1, 2, 3)");
});
