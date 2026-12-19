import { test, expect } from "@playwright/test";
test.use({ hasTouch: true, viewport: { width: 360, height: 640 } });
test("tap to select and keep the selection after rotation", async ({
  page,
}) => {
  await page.goto("/explore?example=tank");
  await page.locator("circle").nth(3).tap();
  await expect(page.locator("output")).toContainText("8 litres");
  await page.setViewportSize({ width: 640, height: 360 });
  await page.getByRole("button", { name: "Next" }).tap();
  await expect(page.locator("output")).toContainText("6 litres");
});
test("touch navigation reaches practice, board steps and the graph chooser", async ({
  page,
}) => {
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Practice", exact: true }).tap();
  await page.getByLabel("Minute", { exact: true }).tap();
  await page.keyboard.type("3");
  await page.getByRole("button", { name: "Check answer" }).tap();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Correct.",
  );
  await page.getByRole("button", { name: "Tactile", exact: true }).tap();
  await page.getByRole("button", { name: "Next board step" }).tap();
  await expect(page.locator(".board-step")).toContainText("one minute");
  await page.getByRole("button", { name: "Change graph", exact: true }).tap();
  await page.getByRole("button", { name: "Close", exact: true }).tap();
  await expect(
    page.getByRole("button", { name: "Change graph", exact: true }),
  ).toBeFocused();
});
