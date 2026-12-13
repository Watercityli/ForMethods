import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

test("navbar favicon is consistent on home and nested lessons in both browser themes", async ({ browser, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const expectedSvg = readFileSync("src/app/icon.svg", "utf8");
  const expectedIco = readFileSync("src/app/favicon.ico");
  expect(expectedSvg).toContain('fill="#9ad6b5"');
  expect(expectedSvg).not.toMatch(/<text|<image|<filter|<linearGradient/);
  expect(expectedIco.readUInt16LE(2)).toBe(1);
  expect(expectedIco.readUInt16LE(4)).toBe(3);
  for (const [index, size] of [16, 32, 48].entries()) {
    const entry = 6 + index * 16;
    expect(expectedIco[entry]).toBe(size);
    expect(expectedIco[entry + 1]).toBe(size);
    const offset = expectedIco.readUInt32LE(entry + 12);
    expect(expectedIco.subarray(offset, offset + 8).toString("hex")).toBe("89504e470d0a1a0a");
  }
  const signatures: string[][] = [];

  for (const theme of ["light", "dark"] as const) {
    const context = await browser.newContext({ colorScheme: theme });
    await context.addInitScript((value) => localStorage.setItem("theme", value), theme);
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("response", (response) => {
      if (response.url().startsWith(`${origin}/formethods/`) && response.status() >= 400) {
        errors.push(`${response.status()} ${response.url()}`);
      }
    });

    for (const route of ["", "/cpp/lessons/first-program"]) {
      const response = await page.goto(`${baseURL}${route}`);
      expect(response?.status()).toBe(200);
      if (process.env.EXPECTED_BUILD_ID) {
        expect(await response!.text()).toContain(process.env.EXPECTED_BUILD_ID);
      }
      await expect(page.locator(".brand-symbol").first()).toHaveText("f.");
      await expect(page.locator("html")).toHaveClass(new RegExp(`\\b${theme}\\b`));
      const icons = await page.locator('link[rel="icon"]').evaluateAll((nodes) =>
        nodes.map((node) => ({
          href: node.getAttribute("href")!,
          type: node.getAttribute("type"),
          sizes: node.getAttribute("sizes"),
        })),
      );
      expect(icons).toHaveLength(2);
      signatures.push(icons.map((icon) => icon.href));
      const svg = icons.find((icon) => icon.type === "image/svg+xml")!;
      const ico = icons.find((icon) => icon.type === "image/x-icon")!;
      expect(svg.href).toMatch(/^\/formethods\/icon\.svg\?/);
      expect(svg.sizes).toBe("any");
      expect(ico.href).toMatch(/^\/formethods\/favicon\.ico\?/);
      expect(ico.href).not.toContain("2vob68tjqpejf");
      const svgResponse = await context.request.get(new URL(svg.href, origin).href);
      expect(svgResponse.status()).toBe(200);
      expect(svgResponse.headers()["content-type"]).toContain("image/svg+xml");
      expect(await svgResponse.text()).toBe(expectedSvg);
      const icoResponse = await context.request.get(new URL(ico.href, origin).href);
      expect(icoResponse.status()).toBe(200);
      expect(await icoResponse.body()).toEqual(expectedIco);
      // Load through Chromium's image decoder too, rather than HTTP checks alone.
      expect(await page.evaluate(async (href) => {
        const image = new Image();
        image.src = href;
        await image.decode();
        return image.naturalWidth > 0;
      }, svg.href)).toBe(true);
    }
    expect(errors).toEqual([]);
    await context.close();
  }
  for (const signature of signatures) expect(signature).toEqual(signatures[0]);
});
