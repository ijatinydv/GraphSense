import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("a manually entered graph becomes the reviewed workspace", async ({
  page,
}) => {
  await page.goto("/explore");
  await page.getByRole("button", { name: "Enter values", exact: true }).click();
  for (const [label, value] of Object.entries({
    "Graph title": "My classroom graph",
    "Horizontal label": "Time",
    "Horizontal maximum": "2",
    "Horizontal step": "1",
    "Vertical label": "Distance",
    "Vertical maximum": "10",
    "Vertical step": "2",
    "Horizontal value 1": "0",
    "Vertical value 1": "0",
    "Horizontal value 2": "2",
    "Vertical value 2": "8",
  }))
    await page.getByLabel(label, { exact: true }).fill(value);
  await page
    .getByRole("button", { name: "Confirm graph", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "My classroom graph" }),
  ).toBeVisible();
  await expect(page.locator("circle[data-value]").last()).toHaveAttribute(
    "data-value",
    "8",
  );
  await page.getByRole("button", { name: "Play graph", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Pause", exact: true }),
  ).toBeVisible();
});

test("an unknown example never silently loads a sample", async ({ page }) => {
  await page.goto("/explore?example=unknown");
  await expect(
    page.getByRole("heading", { name: "Add your graph" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Play graph" })).toHaveCount(0);
});

test("start with a user graph and choose an example explicitly", async ({
  page,
}) => {
  await page.goto("/explore");
  await expect(
    page.getByRole("heading", { name: "Add your graph" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Play graph" })).toHaveCount(0);
  await page.getByRole("button", { name: "Upload photo", exact: true }).click();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Add your graph" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Enter values", exact: true }).click();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await page.getByText("Use an example", { exact: true }).click();
  await page
    .getByRole("link", { name: "Water in a tank", exact: true })
    .click();
  await page.getByRole("button", { name: "Play graph", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Pause", exact: true }),
  ).toBeVisible();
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
  test(`graph entry reflows at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/explore");
    await expect(
      page.getByRole("heading", { name: "Add your graph" }),
    ).toBeVisible();
    await page.getByText("Use an example", { exact: true }).click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
    for (const action of await page
      .locator("button:visible,summary:visible,main a:visible")
      .all()) {
      await action.scrollIntoViewIfNeeded();
      expect(
        await action.evaluate((element) => {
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
    if (width === 360)
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

