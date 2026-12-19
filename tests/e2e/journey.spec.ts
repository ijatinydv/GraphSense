import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import tank from "../../fixtures/tank.json";

test("one corrected photo revision drives speech, sound, SVG, STL and board", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const frequencies: number[] = [];
    const messages: string[] = [];
    Object.assign(window, { frequencies, messages });
    const ramp = AudioParam.prototype.linearRampToValueAtTime;
    AudioParam.prototype.linearRampToValueAtTime = function (value, time) {
      if (value > 100) frequencies.push(Math.round(value * 100) / 100);
      return ramp.call(this, value, time);
    };
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        speak: (request: SpeechSynthesisUtterance) =>
          messages.push(request.text),
        cancel: () => messages.push("cancel"),
      },
    });
  });
  await page.route("**/api/extract", (route) =>
    route.fulfill({ json: { draft: tank, warnings: {} } }),
  );
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Change graph", exact: true }).click();
  await page.getByRole("button", { name: "Upload photo" }).click();
  await page
    .locator("input[type=file]")
    .setInputFiles("fixtures/images/tank.png");
  await page.getByText("Read graph photo", { exact: true }).click();
  await page.getByLabel("Vertical value 4").fill("6");
  await page.getByText("Confirm graph", { exact: true }).click();
  await page.getByText("View data", { exact: true }).click();
  await expect(page.locator("tbody tr").nth(3).locator("td")).toHaveText("6");
  await page.getByText("View data", { exact: true }).click();
  await expect(page.locator("circle").nth(3)).toHaveAttribute(
    "data-value",
    "6",
  );
  await page.getByRole("button", { name: "Play graph", exact: true }).click();
  await expect
    .poll(() => page.evaluate(() => Reflect.get(window, "frequencies")))
    .toEqual([311.13, 311.13, 369.99, 369.99]);
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await page.getByText("Options", { exact: true }).click();
  await page.getByRole("button", { name: "Speech off", exact: true }).click();
  for (let i = 0; i < 3; i++)
    await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.locator("output")).toContainText("3 minutes · 6 litres");
  expect(
    await page.evaluate(() => Reflect.get(window, "messages").at(-1)),
  ).toBe("Point 4 of 5. 3 minutes, 6 litres");
  await page.getByRole("button", { name: "Tactile", exact: true }).click();
  await page.getByText("Optional craft template", { exact: true }).click();
  await expect(page.locator(".paper polyline")).toHaveAttribute(
    "points",
    "20,83.75 50,62.5 80,62.5 110,41.25 140,41.25",
  );
  for (let i = 0; i < 6; i++)
    await page.getByRole("button", { name: "Next board step" }).click();
  await expect(page.locator(".board-step")).toContainText("Column 3, row 3");
  await expect(page.locator(".board-step")).toContainText("6 litres");
  await page.getByRole("button", { name: "Generate STL", exact: true }).click();
  await expect(page.getByText("Download STL", { exact: true })).toBeVisible({
    timeout: 60000,
  });
  const downloading = page.waitForEvent("download");
  await page.getByText("Download STL", { exact: true }).click();
  const file = await (await downloading).path();
  const bytes = await readFile(file!);
  const geometry = new STLLoader().parse(
    bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer,
  );
  const position = geometry.attributes.position;
  let correctedMark = false,
    oldMark = false;
  for (let i = 0; i < position.count; i++) {
    if (
      Math.abs(position.getX(i) - 110) < 1.8 &&
      Math.abs(position.getZ(i) - 5) < 0.001
    ) {
      if (Math.abs(position.getY(i) - 78.75) < 1.8) correctedMark = true;
      if (Math.abs(position.getY(i) - 100) < 1.8) oldMark = true;
    }
  }
  geometry.dispose();
  expect(correctedMark).toBe(true);
  expect(oldMark).toBe(false);
  await page.getByRole("button", { name: "Practice", exact: true }).click();
  await expect(page.locator(".practice")).toContainText("original examples");
  await page.getByText("View data", { exact: true }).click();
  await page.getByText("Edit values", { exact: true }).click();
  await expect(page.locator("canvas,.paper,.board-guide")).toHaveCount(0);
  await expect(page.getByText("Download STL", { exact: true })).toHaveCount(0);
});

test("provider downtime preserves a manual draft and the previous reviewed graph", async ({
  page,
}) => {
  await page.route("**/api/extract", (route) =>
    route.fulfill({
      status: 503,
      json: {
        code: "provider_unavailable",
        error: "Photo reading is unavailable.",
      },
    }),
  );
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Change graph", exact: true }).click();
  await page.getByRole("button", { name: "Upload photo" }).click();
  await page
    .locator("input[type=file]")
    .setInputFiles("fixtures/images/tank.png");
  await page.getByText("Read graph photo", { exact: true }).click();
  await expect(page.locator("main [role=alert]")).toContainText("unavailable");
  await expect(
    page.getByRole("img", { name: "Selected graph photo" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Enter values", exact: true }).click();
  await page.getByLabel("Graph title").fill("My checked exercise");
  await page.getByText("Confirm graph", { exact: true }).click();
  await expect(page.getByLabel("Graph title")).toHaveValue(
    "My checked exercise",
  );
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Water in a tank");
  await page.getByRole("button", { name: "Play graph", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Pause", exact: true }),
  ).toBeVisible();
});
