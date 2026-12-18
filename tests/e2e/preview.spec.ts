import { test, expect } from "@playwright/test";
test("STL and paper work without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this:HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (type.includes("webgl")) return null;
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Tactile", exact: true }).click();
  await page.getByText("Generate STL", { exact: true }).click();
  await expect(page.getByText("Download STL", { exact: true })).toBeVisible({
    timeout: 60000,
  });
  const download = page.waitForEvent("download");
  await page.getByText("Download STL", { exact: true }).click();
  expect((await download).suggestedFilename()).toBe("graph.stl");
});
test("editing cancels the pending worker and removes stale exports", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Tactile", exact: true }).click();
  await page.getByText("Generate STL", { exact: true }).click();
  await page.getByText("View data").click();
  await page.getByText("Edit values").click();
  await expect(page.getByText("Download STL", { exact: true })).toHaveCount(0);
  await page.getByLabel("Vertical value 4").fill("6");
  await page.getByText("Confirm graph").click();
  await page.getByRole("button", { name: "Tactile", exact: true }).click();
  await expect(page.locator(".print-key")).toContainText("6 litres");
  await page.getByText("Generate STL", { exact: true }).click();
  await expect(page.getByText("Download STL", { exact: true })).toBeVisible({
    timeout: 60000,
  });
});
