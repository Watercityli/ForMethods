import { test, expect, publicPath } from "./fixtures";
import { showWebPreview } from "./web-source";

test("mobile Web panes preserve drafts, iframe identity and keyboard navigation", async ({
  page,
}) => {
  for (const width of [360, 390])
    for (const technology of ["html", "css"]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(publicPath(`/${technology}/playground`));
      const tool = page.locator(".web-playground");
      const primary = tool.getByRole("tab", {
        name: new RegExp(`^${technology.toUpperCase()} /`),
      });
      await expect(primary).toHaveAttribute("aria-selected", "true");
      await expect(tool.getByRole("textbox")).toHaveCount(1);
      await tool
        .locator("iframe")
        .evaluate((node) => node.setAttribute("data-identity", "original"));
      await tool
        .getByRole("tab", { name: "HTML / index.html", exact: true })
        .click();
      const draft =
        '<main>\n    <pre>  a\n    b  </pre>\n    <p class="demo">Edited live</p>\n</main>';
      await tool
        .getByRole("textbox", { name: "HTML source", exact: true })
        .fill(draft);
      await tool
        .getByRole("tab", { name: "CSS / styles.css", exact: true })
        .click();
      const css = ".demo {\n    color: rgb(11, 22, 33);\n}";
      await tool
        .getByRole("textbox", { name: "CSS source", exact: true })
        .fill(css);
      await tool.getByRole("tab", { name: "Preview", exact: true }).click();
      await expect(tool.frameLocator("iframe").locator(".demo")).toHaveCSS(
        "color",
        "rgb(11, 22, 33)",
      );
      await expect(tool.frameLocator("iframe").locator("pre")).toHaveText(
        "  a\n    b  ",
        { useInnerText: false },
      );
      await expect(tool.locator("iframe")).toHaveAttribute(
        "data-identity",
        "original",
      );
      await expect(tool.locator("iframe")).toHaveAttribute("sandbox", "");
      await page.keyboard.press("Home");
      await expect(primary).toBeFocused();
      await page.keyboard.press("End");
      await expect(
        tool.getByRole("tab", { name: "Preview", exact: true }),
      ).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(primary).toBeFocused();
      await tool
        .getByRole("tab", { name: "HTML / index.html", exact: true })
        .click();
      await expect(
        tool.getByRole("textbox", { name: "HTML source", exact: true }),
      ).toHaveValue(draft);
      await tool
        .getByRole("tab", { name: "CSS / styles.css", exact: true })
        .click();
      await expect(
        tool.getByRole("textbox", { name: "CSS source", exact: true }),
      ).toHaveValue(css);
      await tool.getByRole("button", { name: "Reset", exact: true }).click();
      await expect(
        tool.getByRole("textbox", { name: "CSS source", exact: true }),
      ).not.toHaveValue(css);
      for (const control of await tool.locator("button").all()) {
        expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(
          44,
        );
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
});

test("formatted fixtures, empty CSS and user formatting survive copy and locale changes", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(publicPath("/html/document/html"));
  const tool = page.locator(".web-playground").first();
  const html = tool.getByRole("textbox", { name: "HTML source", exact: true });
  const source = await html.inputValue();
  expect(source).toContain("\n  <head>\n    <title>");
  const css = tool.getByRole("textbox", {
    name: "CSS source",
    exact: true,
    includeHidden: true,
  });
  await expect(css).not.toBeVisible();
  await expect(tool.getByRole("textbox")).toHaveCount(1);
  await expect(css).toHaveValue("");
  await expect(css).toHaveAttribute(
    "placeholder",
    "Add CSS here to style the preview.",
  );
  await tool
    .getByRole("tab", { name: "CSS / styles.css", exact: true })
    .click();
  await expect(css).toBeVisible();
  await expect(tool.getByRole("textbox")).toHaveCount(1);
  await expect(tool.locator("iframe")).not.toBeVisible();
  await tool
    .getByRole("tab", { name: "HTML / index.html", exact: true })
    .click();
  await expect(html).toHaveValue(source);
  const draft =
    "<div><pre>  keep\n    spaces  </pre><p><span>one</span> <span>two</span></p></div>";
  await html.fill(draft);
  const copy = tool.getByRole("button", { name: "Copy", exact: true });
  const copyWidth = (await copy.boundingBox())!.width;
  await copy.click();
  await expect(
    tool.getByRole("button", { name: "Copied", exact: true }),
  ).toBeVisible();
  expect(
    (await tool
      .getByRole("button", { name: "Copied", exact: true })
      .boundingBox())!.width,
  ).toBe(copyWidth);
  // Windows clipboard uses CRLF; it must still preserve content/indentation.
  const copied = (
    await page.evaluate(() => navigator.clipboard.readText())
  ).replace(/\r\n/g, "\n");
  expect(copied).toContain("<pre>  keep\n    spaces  </pre>");
  expect(copied).toContain("<span>one</span> <span>two</span>");
  await page.getByRole("button", { name: "Language", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  await expect(
    tool.getByRole("textbox", { name: "HTML kaynağı", exact: true }),
  ).toHaveValue(draft);
  await expect(
    tool.getByRole("textbox", {
      name: "CSS kaynağı",
      exact: true,
      includeHidden: true,
    }),
  ).toHaveAttribute(
    "placeholder",
    "Önizlemeyi biçimlendirmek için buraya CSS ekleyin.",
  );
  await expect(tool.locator(".sandbox-toolbar")).toContainText("HTML");
  await expect(
    tool.getByRole("tab", { name: "HTML / index.html" }),
  ).toHaveAttribute("aria-selected", "true");
  const trCopy = tool.getByRole("button", { name: "Kopyala", exact: true });
  await expect(trCopy).toBeVisible();
  const trCopyWidth = (await trCopy.boundingBox())!.width;
  await trCopy.click();
  await expect(
    tool.getByRole("button", { name: "Kopyalandı", exact: true }),
  ).toBeVisible();
  expect(
    (await tool
      .getByRole("button", { name: "Kopyalandı", exact: true })
      .boundingBox())!.width,
  ).toBe(trCopyWidth);
  await tool.getByRole("button", { name: "Sıfırla", exact: true }).click();
  await expect(
    tool.getByRole("textbox", { name: "HTML kaynağı", exact: true }),
  ).toHaveValue(source);
});

test("HTML, CSS and Preview use one Python-sized working surface at every width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(publicPath("/methods/dict/clear"));
  const python = page.locator(".sandbox");
  await expect(python.locator(".editor-source textarea")).toBeVisible();
  const pythonWidth = (await python.boundingBox())!.width;
  const pythonStyle = await python.evaluate((node) => {
    const source = getComputedStyle(node.querySelector("textarea")!);
    const toolbar = getComputedStyle(node.querySelector(".sandbox-toolbar")!);
    const output = getComputedStyle(node.querySelector(".output-heading")!);
    const card = getComputedStyle(node);
    return {
      radius: card.borderRadius,
      border: card.borderColor,
      font: source.fontSize,
      lineHeight: source.lineHeight,
      padding: source.padding,
      toolbarPadding: toolbar.padding,
      outputPadding: output.padding,
      outputFont: output.fontSize,
      outputSpacing: output.letterSpacing,
    };
  });
  for (const route of [
    "/html/document/html",
    "/css/grid/grid-template-columns",
    "/html/playground",
    "/css/playground",
  ]) {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(publicPath(route));
    const tool = page.locator(".web-playground").first();
    if (!route.endsWith("playground"))
      expect(
        Math.abs((await tool.boundingBox())!.width - pythonWidth),
      ).toBeLessThan(2);
    await expect(tool).toHaveCSS("border-radius", pythonStyle.radius);
    await expect(tool).toHaveCSS("border-color", pythonStyle.border);
    await expect(tool.locator(".sandbox-toolbar")).toHaveCSS(
      "padding",
      pythonStyle.toolbarPadding,
    );
    const primary = tool.getByRole("textbox");
    await expect(primary).toHaveAttribute("wrap", "off");
    await expect(primary).toHaveCSS("font-size", pythonStyle.font);
    await expect(primary).toHaveCSS("line-height", pythonStyle.lineHeight);
    await expect(primary).toHaveCSS("padding", pythonStyle.padding);
    await primary.fill("x".repeat(240));
    expect(
      await primary.evaluate((node) => node.scrollWidth > node.clientWidth),
    ).toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    for (const width of [1440, 1024, 768, 390]) {
      await page.setViewportSize({ width, height: 1000 });
      await expect(tool.getByRole("tablist")).toBeVisible();
      await expect(tool.getByRole("tab")).toHaveCount(3);
      for (const tab of await tool.getByRole("tab").all())
        await expect(tab).toBeVisible();
      let firstPane: {
        x: number;
        y: number;
        width: number;
        height: number;
      } | null = null;
      const isDesktopSplit = route.endsWith("playground") && width >= 900;
      for (const pane of ["html", "css", "preview"]) {
        await tool.locator(`[role="tab"][data-pane="${pane}"]`).click();
        const splitActive = isDesktopSplit && pane !== "preview";
        await expect(tool.getByRole("tabpanel")).toHaveCount(splitActive ? 2 : 1);
        await expect(tool.getByRole("textbox")).toHaveCount(
          pane === "preview" ? 0 : 1,
        );
        if (pane === "preview" || splitActive)
          await expect(tool.locator("iframe")).toBeVisible();
        else await expect(tool.locator("iframe")).not.toBeVisible();
        if (!isDesktopSplit) {
          const box = (await tool.getByRole("tabpanel").boundingBox())!;
          if (firstPane) {
            expect(Math.abs(box.x - firstPane.x)).toBeLessThan(2);
            expect(Math.abs(box.y - firstPane.y)).toBeLessThan(2);
            expect(Math.abs(box.width - firstPane.width)).toBeLessThan(2);
          } else firstPane = box;
        }
        if (pane === "preview") {
          const outputBody = (await tool
            .locator(".output-content")
            .boundingBox())!;
          expect(outputBody.height).toBeLessThanOrEqual(350);
          await expect(tool.locator("iframe")).toHaveCSS("height", "280px");
          if (width >= 1024) {
            await expect(tool.locator(".output-heading")).toHaveCSS(
              "padding",
              pythonStyle.outputPadding,
            );
            await expect(tool.locator(".output-heading")).toHaveCSS(
              "font-size",
              pythonStyle.outputFont,
            );
            await expect(tool.locator(".output-heading")).toHaveCSS(
              "letter-spacing",
              pythonStyle.outputSpacing,
            );
          }
        } else if (width >= 1024 && !splitActive) {
          const box = (await tool.getByRole("tabpanel").boundingBox())!;
          expect(box.height).toBe(280);
        }
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      }
      await expect(tool.getByRole("status")).toHaveCount(1);
    }
  }
});

test("three tabs retain both drafts, keyboard order and iframe through mobile and desktop resizing", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  for (const [technology, route] of [
    ["html", "/html/document/html"],
    ["css", "/css/grid/grid-template-columns"],
    ["html", "/html/playground"],
    ["css", "/css/playground"],
  ]) {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(publicPath(route));
    const tool = page.locator(".web-playground").first();
    const primary = tool.getByRole("tab").first();
    const secondary = tool.getByRole("tab").nth(1);
    const preview = tool.getByRole("tab", { name: "Preview", exact: true });
    await expect(tool.getByRole("tab")).toHaveCount(3);
    await expect(primary).toHaveAccessibleName(
      new RegExp(`^${technology.toUpperCase()} /`),
    );
    await expect(primary).toHaveAttribute("aria-selected", "true");
    await expect(tool.getByRole("textbox")).toHaveAccessibleName(
      `${technology.toUpperCase()} source`,
    );
    if (route.endsWith("playground")) {
      await expect(tool.locator("iframe")).toBeVisible();
    } else {
      await expect(tool.locator("iframe")).not.toBeVisible();
    }
    const initialPrimary = await tool.getByRole("textbox").inputValue();
    await tool
      .locator("iframe")
      .evaluate((node) => node.setAttribute("data-identity", "original"));
    await tool.getByRole("tab", { name: "HTML / index.html" }).click();
    await tool.getByRole("textbox").fill('<p class="probe">Both sources</p>');
    await tool.getByRole("tab", { name: "CSS / styles.css" }).click();
    await tool.getByRole("textbox").fill(".probe { color: rgb(9, 18, 27); }");
    await showWebPreview(page);
    await expect(tool.frameLocator("iframe").locator(".probe")).toHaveCSS(
      "color",
      "rgb(9, 18, 27)",
    );
    await expect(tool.getByRole("status")).toHaveText("Live");
    await primary.click();
    await page.keyboard.press("ArrowRight");
    await expect(secondary).toBeFocused();
    await page.keyboard.press("End");
    await expect(preview).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(primary).toBeFocused();
    await expect(tool.getByRole("textbox")).toHaveValue(
      technology === "html"
        ? '<p class="probe">Both sources</p>'
        : ".probe { color: rgb(9, 18, 27); }",
    );
    await secondary.click();
    await expect(tool.getByRole("textbox")).toHaveValue(
      technology === "css"
        ? '<p class="probe">Both sources</p>'
        : ".probe { color: rgb(9, 18, 27); }",
    );
    await preview.click();
    for (const width of [390, 1024, 1440, 768, 360, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await expect(preview).toHaveAttribute("aria-selected", "true");
      await expect(tool.getByRole("textbox")).toHaveCount(0);
      await expect(tool.getByRole("tabpanel")).toHaveCount(1);
      await expect(tool.frameLocator("iframe").locator(".probe")).toHaveCSS(
        "color",
        "rgb(9, 18, 27)",
      );
      await expect(tool.locator("iframe")).toHaveAttribute(
        "data-identity",
        "original",
      );
    }
    await tool.getByRole("button", { name: "Copy", exact: true }).click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('<p class="probe">Both sources</p>');
    expect(copied).toContain(".probe { color: rgb(9, 18, 27); }");
    await tool.getByRole("button", { name: "Reset", exact: true }).click();
    await primary.click();
    await expect(tool.getByRole("textbox")).toHaveValue(initialPrimary);
  }
});
