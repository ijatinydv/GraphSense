import books from "../../fixtures/books.json";
import { test, expect, type Page } from "@playwright/test";
async function check(page: Page) {
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(1);
  for (const action of await page
    .locator(
      (await page.locator("dialog").isVisible())
        ? "dialog button"
        : "button:visible,summary:visible,input:visible,select:visible",
    )
    .all()) {
    await action.scrollIntoViewIfNeeded();
    expect(
      await action.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.height >= 44 &&
          r.width >= 44 &&
          r.left >= 0 &&
          r.right <= innerWidth &&
          el.contains(
            document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
          )
        );
      }),
    ).toBe(true);
  }
}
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
  test("layout " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/explore");
    await expect(page.locator("h1")).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    if ([360, 390, 1280, 1366].includes(width)) {
      for (const name of ["Play graph", "Pause", "Resume"]) {
        const button = page.getByRole("button", { name });
        await expect(button).toBeVisible();
        for (const selector of ["figure", ".selection", "output"])
          await expect(page.locator(selector)).toBeInViewport({ ratio: 1 });
        if (name !== "Resume") await button.click();
      }
      await page.getByRole("button", { name: "Stop" }).click();
    }
    await check(page);
    await page.getByRole("button", { name: "Practice", exact: true }).click();
    await expect(page.locator(".practice")).toContainText("greatest volume");
    await check(page);
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.locator(".practice [role=alert]")).toBeVisible();
    await check(page);
    await page.getByLabel("Minute").fill("2");
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.locator(".practice [role=status]")).toContainText(
      "does not match",
    );
    await check(page);
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByLabel("Minute")).toBeFocused();
    await page.getByRole("button", { name: "Tactile", exact: true }).click();
    await check(page);
    await expect(page.locator(".paper svg")).toBeHidden();
    await expect(page.locator(".board-step")).toBeVisible();
    await page.getByRole("button", { name: "Next board step" }).click();
    await check(page);
    await page.getByText("Optional craft template", { exact: true }).click();
    await expect(page.locator(".paper svg")).toBeVisible();
    await page.getByText("Optional craft template", { exact: true }).click();
    await page.getByText("Generate STL", { exact: true }).click();
    await expect(page.getByText("Download STL", { exact: true })).toBeVisible({
      timeout: 60000,
    });
    await page.getByRole("button", { name: "Show 3D model" }).click();
    await expect(
      page.getByRole("img", { name: "Interactive raised graph model" }),
    ).toBeVisible();
    await check(page);
    await page.getByRole("button", { name: "Close 3D model" }).click();
    await page.getByRole("button", { name: "Listen", exact: true }).click();
    const change = page.getByRole("button", { name: "Change graph" });
    await change.click();
    await check(page);
    await page.keyboard.press("Escape");
    await expect(change).toBeFocused();
    await page.route("**/api/extract", (route) =>
      route.fulfill({
        json: {
          draft: {
            ...books,
            points: [{ x: "Mon", y: null }, ...books.points.slice(1)],
          },
          warnings: { "points.0.y": "Check the first bar." },
        },
      }),
    );
    await change.click();
    await page.getByRole("button", { name: "Upload photo" }).click();
    await check(page);
    await page
      .locator("input[type=file]")
      .setInputFiles("fixtures/images/books.png");
    await expect(page.locator(".preview img")).toBeVisible();
    await check(page);
    await page.getByText("Read graph photo", { exact: true }).click();
    await expect(page.getByText(/Check the first bar/)).toBeVisible();
    await check(page);
    await page.getByText("Confirm graph").click();
    await expect(page.locator("#issues")).toBeFocused();
    await check(page);
    await page.getByText("Cancel", { exact: true }).click();
    await change.click();
    await page.getByText("Books borrowed by day", { exact: true }).click();
    await page.getByText("View data").click();
    await page.getByText("Edit values").click();
    await page.getByLabel("Horizontal label").fill("");
    await page.getByText("Confirm graph").click();
    await expect(page.locator("#issues")).toBeFocused();
    await check(page);
    await page.getByLabel("Horizontal label").fill("Day");
    for (let row = 1; row <= 8; row++) {
      if (row > 4) {
        await page.getByText("Add row").click();
        await page.getByLabel("Vertical value " + row).fill("2");
      }
      await page
        .getByLabel("Category " + row)
        .fill("SchoolLibraryWithAnExtremelyLongCategoryName" + row);
    }
    await page.getByText("Confirm graph").click();
    await expect(page.locator("figure li")).toHaveCount(8);
    await check(page);
    await expect
      .poll(() =>
        page.locator("figure svg").evaluate((svg) => {
          const bounds = svg.getBoundingClientRect();
          return [...svg.querySelectorAll("text,circle,rect")].every((item) => {
            if (!item.getClientRects().length) return true;
            const box = item.getBoundingClientRect();
            return (
              box.left >= bounds.left - 1 &&
              box.right <= bounds.right + 1 &&
              box.top >= bounds.top - 1 &&
              box.bottom <= bounds.bottom + 1
            );
          });
        }),
      )
      .toBe(true);
    await page.getByRole("button", { name: "Tactile", exact: true }).click();
    for (let step = 0; step < 3; step++)
      await page.getByRole("button", { name: "Next board step" }).click();
    await expect(page.locator(".board-step")).toContainText(
      "SchoolLibraryWithAnExtremelyLongCategoryName1",
    );
    await check(page);
    await page.getByRole("button", { name: "Practice", exact: true }).click();
    await expect(page.locator(".practice")).toContainText("original examples");
    await check(page);
  });
}
test("reduced motion steps the guide at points in forced colours", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce", forcedColors: "active" });
  await page.goto("/explore");
  await page.getByRole("button", { name: "Play graph", exact: true }).click();
  const guide = page.locator("[data-guide]");
  await expect(guide).toHaveCount(1);
  const first = await guide.getAttribute("transform");
  await page.waitForTimeout(200);
  await expect(guide).toHaveAttribute("transform", first!);
  await expect(page.locator("output")).toContainText("Point 2");
  expect(await guide.getAttribute("transform")).not.toBe(first);
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await expect(page.locator("[data-guide]")).toHaveCount(0);
});
