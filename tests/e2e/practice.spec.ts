import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("keyboard practice keeps the graph explorable and reveals feedback only after submit", async ({
  page,
}) => {
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Next", exact: true }).press("Enter");
  await page
    .getByRole("button", { name: "Practice", exact: true })
    .press("Enter", { timeout: 3000 });
  await expect(
    page.getByRole("button", { name: "Practice", exact: true }),
  ).toBeFocused();
  await expect(page.locator("output")).toContainText("Point 2");
  await expect(page.locator("figure")).toBeVisible();
  await expect(page.locator(".board-guide")).toHaveCount(0);
  await expect(page.locator(".practice [role=status]")).toBeEmpty();
  expect(await page.locator("main").ariaSnapshot()).not.toMatch(
    /Correct\.|Try again|greatest volume is|Column 3, row 4/,
  );
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByLabel("Minute").press("2");
  await expect(page.locator("output")).toContainText("Point 2");
  await page.getByRole("button", { name: "Check answer" }).press("Enter");
  await expect(page.locator(".practice [role=status]")).toContainText(
    "does not match",
  );
  await page.getByRole("button", { name: "Try again" }).press("Enter");
  await expect(page.getByLabel("Minute")).toBeFocused();
  await expect(page.locator(".practice [role=status]")).toBeEmpty();
  await page.keyboard.type("3");
  await page.keyboard.press("Enter");
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Correct.",
  );
  await page
    .getByRole("button", { name: "Tactile", exact: true })
    .press("Enter");
  await expect(page.locator("output")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Practice", exact: true })
    .press("Enter");
  await expect(page.locator("output")).toContainText("Point 2");
});
test("books feedback uses Wednesday and is cleared on graph revision", async ({
  page,
}) => {
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Change graph", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByText("Books borrowed by day", { exact: true })
    .click();
  await page.getByRole("button", { name: "Practice", exact: true }).click();
  await expect(page.locator(".practice")).toContainText("Wednesday");
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.locator(".practice [role=alert]")).toContainText(
    "Enter a number",
  );
  await page.getByLabel("Books borrowed", { exact: true }).fill("4");
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "does not match",
  );
  await page.getByRole("button", { name: "Try again" }).click();
  await page.getByLabel("Books borrowed", { exact: true }).fill("6");
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Correct.",
  );
  await page.getByText("View data").click();
  await page.getByText("Edit values").click();
  await page.getByLabel("Vertical value 3").fill("4");
  await page.getByText("Confirm graph").click();
  await page.getByRole("button", { name: "Practice", exact: true }).click();
  await expect(page.locator(".practice")).toContainText("original examples");
  await expect(page.locator(".practice [role=status]")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Check answer" })).toHaveCount(
    0,
  );
});
test("mode change stops playback and practice contains no construction speech", async ({
  page,
}) => {
  const messages: string[] = [];
  await page.addInitScript(() => {
    const spoken: string[] = [];
    Object.assign(window, { spoken });
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        speak: (request: SpeechSynthesisUtterance) => spoken.push(request.text),
        cancel: () => spoken.push("cancel"),
      },
    });
  });
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Play graph", exact: true }).click();
  await expect(page.locator("[data-guide]")).toHaveCount(1);
  await page.getByRole("button", { name: "Practice", exact: true }).click();
  await expect(page.locator("[data-guide]")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Play graph", exact: true }),
  ).toBeVisible();
  await page.getByText("Options", { exact: true }).click();
  await page.getByRole("button", { name: "Speech off" }).click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  messages.push(...(await page.evaluate(() => Reflect.get(window, "spoken"))));
  expect(messages.join(" ")).not.toMatch(/greatest|correct|column|row/i);
  await expect(page.locator(".board-guide,.tactile,.solid-export")).toHaveCount(
    0,
  );
});
