import type { Locator, Page } from "@playwright/test";

export async function showWebPreview(
  page: Page,
  tool: Locator = page.locator(".web-playground").first(),
) {
  await tool.locator('[role="tab"][data-pane="preview"]').click();
}

export async function fillWebSource(
  page: Page,
  source: "html" | "css",
  value: string,
) {
  const tool = page.locator(".web-playground").first();
  await tool
    .getByRole("tab", { name: new RegExp(`^${source.toUpperCase()} /`) })
    .click();
  await tool.getByRole("textbox").fill(value);
}
