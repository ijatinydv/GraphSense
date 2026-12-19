import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";
test("keyboard steps match the tank placements and preserve the selected point", async ({
  page,
}) => {
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Next", exact: true }).press("Enter");
  await page
    .getByRole("button", { name: "Tactile", exact: true })
    .press("Enter");
  await expect(
    page.getByRole("button", { name: "Tactile", exact: true }),
  ).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await expect(page.locator(".board-step")).toContainText("lower left");
  const next = page.getByRole("button", { name: "Next board step" });
  for (const text of [
    "one minute",
    "2 litres",
    "Column 0, row 1",
    "Column 1, row 2",
    "Column 2, row 2",
    "Column 3, row 4",
    "Column 4, row 3",
    "Connect",
  ]) {
    await next.press("Enter");
    await expect(page.locator(".board-step")).toContainText(text);
  }
  await page
    .getByRole("button", { name: "Previous board step" })
    .press("Enter");
  await expect(page.locator(".board-step")).toContainText("Column 4, row 3");
  await page
    .getByRole("button", { name: "Listen", exact: true })
    .press("Enter");
  await expect(page.locator("output")).toContainText("Point 2");
});
test("speech is cancelled before the player returns", async ({ page }) => {
  await page.addInitScript(() => {
    const messages: string[] = [];
    Object.assign(window, { messages });
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        speak: (request: SpeechSynthesisUtterance) =>
          messages.push(request.text),
        cancel: () => messages.push("cancel"),
      },
    });
  });
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Tactile", exact: true }).click();
  await page.getByRole("button", { name: "Board speech off" }).click();
  await page.getByRole("button", { name: "Repeat step" }).click();
  await page.getByRole("button", { name: "Next board step" }).click();
  await page.getByRole("button", { name: "Listen", exact: true }).click();
  const messages = await page.evaluate(() => Reflect.get(window, "messages"));
  expect(messages).toEqual([
    expect.stringContaining("Step 1"),
    "cancel",
    expect.stringContaining("Step 2"),
    "cancel",
  ]);
});
test("off-grid values block instructions and zero bars remain present", async ({
  page,
}) => {
  await page.goto("/explore?example=tank");
  for (const [title, expected] of [
    ["Uneven readings", "3 litres"],
    ["Books borrowed by day", "Tue"],
  ]) {
    await page
      .getByRole("button", { name: "Change graph", exact: true })
      .click();
    await page.getByRole("dialog").getByText(title, { exact: true }).click();
    await page.getByRole("button", { name: "Tactile", exact: true }).click();
    if (title === "Uneven readings") {
      await expect(page.locator(".board-guide")).toContainText(expected);
      await expect(
        page.getByRole("button", { name: "Next board step" }),
      ).toHaveCount(0);
    } else {
      for (let i = 0; i < 4; i++)
        await page.getByRole("button", { name: "Next board step" }).click();
      await expect(page.locator(".board-step")).toContainText("Tue");
      await expect(page.locator(".board-step")).toContainText(
        "row 0, zero Books",
      );
    }
  }
});
test("repeating text updates the live region when speech is unavailable", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "speechSynthesis", { value: undefined }),
  );
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Tactile", exact: true }).click();
  const repeat = page.getByRole("button", { name: "Repeat step" });
  await repeat.click();
  const first = await page
    .locator(".board-guide [role=status] span")
    .elementHandle();
  await repeat.click();
  expect(await first!.evaluate((element) => element.isConnected)).toBe(false);
  await expect(page.locator(".board-guide [role=status]")).toContainText(
    "Step 1",
  );
  await page.getByRole("button", { name: "Board speech off" }).click();
  await repeat.click();
  await expect(page.locator(".board-guide [role=alert]")).toContainText(
    "Speech is unavailable",
  );
  await expect(page.locator(".board-step")).toContainText("lower left");
});
