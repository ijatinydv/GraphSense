import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("home introduces GraphSense and opens the playable workspace", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Graphs you can hear. And feel.",
  );
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page
    .getByRole("link", { name: "Explore a graph", exact: true })
    .click();
  await expect(page).toHaveURL(/\/explore$/);
  await page.getByRole("button", { name: "Play graph", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Pause", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "GraphSense home" }).click();
  await expect(page).toHaveURL(/\/$/);
});

for (const [width, height] of [
  [320, 568],
  [360, 640],
  [390, 844],
  [412, 915],
  [568, 320],
  [768, 1024],
  [1024, 768],
  [1280, 720],
  [1366, 768],
  [1440, 900],
]) {
  test(`homepage reflows at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Graphs you can",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
    for (const link of await page.locator("a:visible:not(.skip)").all()) {
      await link.scrollIntoViewIfNeeded();
      expect(
        await link.evaluate((element) => {
          const bounds = element.getBoundingClientRect();
          return (
            bounds.width >= 44 &&
            bounds.height >= 44 &&
            bounds.left >= 0 &&
            bounds.right <= innerWidth + 1 &&
            element.contains(
              document.elementFromPoint(
                bounds.x + bounds.width / 2,
                bounds.y + bounds.height / 2,
              ),
            )
          );
        }),
      ).toBe(true);
    }
  });
}

test("home works with reduced motion, forced colours and without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    reducedMotion: "reduce",
    forcedColors: "active",
  });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:3197/");
  await page
    .getByRole("link", { name: "Explore a graph", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Water in a tank" }),
  ).toBeVisible();
  await context.close();
});
