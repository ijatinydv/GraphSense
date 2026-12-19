import { test, expect } from "@playwright/test";
test("edit invalidates approval and updates every displayed value", async ({
  page,
}) => {
  await page.goto("/explore?example=tank");
  await page.getByText("View data").click();
  await page.getByText("Edit values").click();
  await expect(page.locator("figure")).toHaveCount(0);
  await page.getByLabel("Vertical value 4").fill("6");
  await page.getByText("Confirm graph").click();
  await expect(page.locator("circle").nth(3)).toHaveAttribute(
    "data-value",
    "6",
  );
  await page.getByText("View data").click();
  await expect(page.locator("tbody tr").nth(3).locator("td")).toHaveText("6");
  await page.getByText("Edit values").click();
  await expect(page.locator("figure")).toHaveCount(0);
});
test("keyboard books entry and error recovery", async ({ page }) => {
  await page.goto("/explore?example=tank");
  const key = (name: string) => page.keyboard.press(name);
  async function reach(name: string) {
    for (let count = 0; count < 40; count++) {
      if (
        await page
          .getByRole("button", { name, exact: true })
          .evaluate((button) => button === document.activeElement)
      ) {
        await key("Enter");
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
        return;
      }
      await key("Tab");
    }
    throw Error("Could not reach " + name);
  }
  await reach("Change graph");
  await reach("Enter values");
  await expect(page.locator("h1")).toBeFocused();
  await key("Tab");
  await key("End");
  await key("Tab");
  async function type(value: string) {
    await page.keyboard.type(value);
    await key("Tab");
  }
  for (const value of [
    "Books borrowed by day",
    "",
    "",
    "Books",
    "",
    "8",
    "2",
    "Mon",
    "4",
    "Tue",
    "0",
  ])
    await type(value);
  await reach("Add row");
  await type("Wed");
  await type("6");
  await reach("Remove row 3");
  for (const [day, value] of [
    ["Wed", "6"],
    ["Thu", "2"],
  ]) {
    await reach("Add row");
    await type(day);
    await type(value);
  }
  await reach("Confirm graph");
  await expect(page.locator("#issues")).toContainText("Horizontal label");
  await key("Tab");
  await key("Enter");
  await type("Day");
  await reach("Confirm graph");
  await expect(page.locator("h1")).toHaveText("Books borrowed by day");
  await page.getByText("View data").press("Enter");
  await expect(page.locator("tbody td")).toHaveText(["4", "0", "6", "2"]);
});
test("new row receives focus before the next animation frame", async ({
  page,
}) => {
  await page.goto("/explore?example=tank");
  await page.getByText("View data").click();
  await page.getByText("Edit values").click();
  expect(
    await page.getByText("Add row").evaluate(async (button) => {
      if (button instanceof HTMLButtonElement) button.click();
      await Promise.resolve();
      return document.activeElement?.id;
    }),
  ).toBe("points.5.x");
});
