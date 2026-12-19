import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const width of [360, 1280])
  test("keyboard at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("/explore?example=tank");
    await expect(page).toHaveTitle(/GraphSense/);
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to graph" });
    await expect(skip).toBeFocused();
    await expect(skip).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
    await expect(
      page.getByRole("heading", { name: "Water in a tank" }),
    ).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(page.getByText("View data")).toBeFocused();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
