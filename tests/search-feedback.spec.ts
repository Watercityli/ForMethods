import { test, expect, publicPath } from "./fixtures";

test("search highlights accented matches and command menu recovers from empty results", async ({
  page,
}) => {
  await page.goto(publicPath("/explore"));
  await page.getByRole("button", { name: "Language", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  await page
    .getByRole("textbox", { name: "Python konusu bul" })
    .fill("metni parcalara ayir");
  await expect(page.locator(".method-card").first()).toContainText(
    "str.split()",
  );
  await expect(
    page.locator(".method-card").first().locator("mark").first(),
  ).toBeVisible();
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("combobox").fill("unmatchedxyz123");
  await expect(
    dialog.getByText("Eşleşen konu bulunamadı", { exact: true }),
  ).toBeVisible();
  await dialog
    .getByRole("button", { name: "Aramayı temizle", exact: true })
    .click();
  await expect(dialog.getByRole("combobox")).toBeFocused();
  await expect(dialog.getByRole("combobox")).toHaveValue("");
  await dialog.getByRole("combobox").fill("append");
  await expect(dialog.locator("mark").first()).toHaveText("append");
  await page.keyboard.press("Control+k");
  await expect(dialog).not.toBeVisible();
  await page.keyboard.press("Control+k");
  await expect(dialog.getByRole("combobox")).toHaveValue("");
  await page.keyboard.press("Escape");
});
