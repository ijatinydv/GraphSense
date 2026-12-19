import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("a failed homepage model returns to its generated poster", async ({
  page,
}) => {
  await page.route("**/examples/tank.stl", (route) =>
    route.fulfill({ status: 503, body: "Unavailable" }),
  );
  await page.goto("/");
  await page
    .getByRole("button", { name: "Rotate sample model", exact: true })
    .click();
  await expect(
    page.getByText("The model could not load.", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close interactive model" }).click();
  await expect(
    page.getByRole("img", { name: "3D render of the generated tank model" }),
  ).toBeVisible();
});

test("home uses the generated model and lets the user rotate it", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Rotate sample model", exact: true })
    .click({ timeout: 3000 });
  const canvas = page.getByRole("img", {
    name: "Interactive raised graph model",
  });
  await expect(canvas).toBeVisible();
  await expect(canvas).toBeFocused();
  const before = await canvas.screenshot();
  await canvas.press("Shift+ArrowLeft");
  expect((await canvas.screenshot()).equals(before)).toBe(false);
  await page.getByRole("button", { name: "Close interactive model" }).click();
  await expect(canvas).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Rotate sample model", exact: true }),
  ).toBeFocused();
});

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
  await page.getByRole("link", { name: "Try an example", exact: true }).click();
  await expect(page).toHaveURL(/\/explore\?example=tank$/);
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
    for (const link of await page
      .locator("a:visible:not(.skip),button:visible")
      .all()) {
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
    await page
      .getByRole("button", { name: "Rotate sample model", exact: true })
      .click();
    await expect(
      page.getByRole("img", { name: "Interactive raised graph model" }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
    const close = page.getByRole("button", { name: "Close interactive model" });
    await close.scrollIntoViewIfNeeded();
    expect(
      await close.evaluate((element) => {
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
    await close.click();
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
  await page.getByRole("link", { name: "Try an example", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Water in a tank" }),
  ).toBeVisible();
  await context.close();
});
