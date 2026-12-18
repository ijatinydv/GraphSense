import { test, expect } from "@playwright/test";
test.use({ hasTouch: true, viewport: { width: 360, height: 640 } });
test("tap to select and keep the selection after rotation", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("circle").nth(3).tap();
  await expect(page.locator("output")).toContainText("8 litres");
  await page.setViewportSize({ width: 640, height: 360 });
  await page.getByRole("button", { name: "Next" }).tap();
  await expect(page.locator("output")).toContainText("6 litres");
});
