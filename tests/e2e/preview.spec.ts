import { test, expect } from "@playwright/test";

test("generation opens the model automatically", async ({ page }) => {
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Tactile", exact: true }).click();
  await page.getByRole("button", { name: "Generate STL", exact: true }).click();
  await expect(page.getByText("Download STL", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("img", { name: "Interactive raised graph model" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Show 3D model" })).toHaveCount(
    0,
  );
});
test("STL and paper work without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (type.includes("webgl")) return null;
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Tactile", exact: true }).click();
  await page.getByText("Generate STL", { exact: true }).click();
  await expect(page.getByText("Download STL", { exact: true })).toBeVisible({
    timeout: 60000,
  });
  const download = page.waitForEvent("download");
  await page.getByText("Download STL", { exact: true }).click();
  expect((await download).suggestedFilename()).toBe("graph.stl");
  await expect(page.getByText(/3D preview is unavailable/)).toBeVisible();
  await expect(page.getByText("Download STL", { exact: true })).toBeVisible();
});
test("editing cancels the pending worker and removes stale exports", async ({
  page,
}) => {
  await page.goto("/explore?example=tank");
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
test("generated preview supports cursor, touch-equivalent and keyboard controls", async ({
  page,
}) => {
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Tactile", exact: true }).click();
  await page.getByText("Generate STL", { exact: true }).click();
  await expect(page.getByText("Download STL", { exact: true })).toBeVisible({
    timeout: 60000,
  });
  const canvas = page.locator("canvas");
  await expect(canvas).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: /Rotate left|Rotate right|Zoom in|Zoom out|Reset view/,
    }),
  ).toHaveCount(0);
  const initial = await canvas.screenshot();
  const bounds = (await canvas.boundingBox())!;
  await page.mouse.move(
    bounds.x + bounds.width * 0.5,
    bounds.y + bounds.height * 0.5,
  );
  await page.mouse.down();
  await page.mouse.move(
    bounds.x + bounds.width * 0.8,
    bounds.y + bounds.height * 0.5,
    { steps: 12 },
  );
  await page.mouse.up();
  const side = await canvas.screenshot();
  expect(side.equals(initial)).toBe(false);
  await page.mouse.move(
    bounds.x + bounds.width * 0.5,
    bounds.y + bounds.height * 0.5,
  );
  await page.mouse.down();
  await page.mouse.move(
    bounds.x + bounds.width * 0.5,
    bounds.y + bounds.height * 0.9,
    { steps: 12 },
  );
  await page.mouse.up();
  const tilted = await canvas.screenshot();
  expect(tilted.equals(side)).toBe(false);
  await page.mouse.move(
    bounds.x + bounds.width * 0.5,
    bounds.y + bounds.height * 0.5,
  );
  await page.mouse.wheel(0, -250);
  await expect
    .poll(async () => !(await canvas.screenshot()).equals(tilted))
    .toBe(true);
  const wheelZoomed = await canvas.screenshot();
  await canvas.focus();
  await canvas.press("Shift+ArrowLeft");
  const keyboard = await canvas.screenshot();
  expect(keyboard.equals(wheelZoomed)).toBe(false);
  await canvas.press("+");
  expect((await canvas.screenshot()).equals(keyboard)).toBe(false);
  await page.getByRole("button", { name: "Listen", exact: true }).click();
  await expect(page.locator("canvas")).toHaveCount(0);
});
test("five preview lifecycles retain no canvas and printing keeps real dimensions", async ({
  page,
}) => {
  await page.goto("/explore?example=tank");
  for (let cycle = 0; cycle < 5; cycle++) {
    await page.getByRole("button", { name: "Tactile", exact: true }).click();
    await page.getByText("Generate STL", { exact: true }).click();
    await expect(page.locator("canvas")).toHaveCount(1);
    await page.getByRole("button", { name: "Listen", exact: true }).click();
    await expect(page.locator("canvas")).toHaveCount(0);
  }
  await page.getByRole("button", { name: "Tactile", exact: true }).click();
  await page.getByText("Optional craft template", { exact: true }).click();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".paper svg")).toHaveCSS("width", /566.9/);
  await expect(page.locator(".solid-export")).toBeHidden();
});
test("paper mode never requests the solid worker or WASM", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Tactile", exact: true }).click();
  await page.waitForLoadState("networkidle");
  expect(
    requests.some(
      (url) => url.includes(".wasm") || url.includes("solid.worker"),
    ),
  ).toBe(false);
  await expect(page.locator("canvas")).toHaveCount(0);
});
test("tactile opens on the 3D printer workflow", async ({ page }) => {
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Tactile", exact: true }).click();
  await expect(page.locator(".tactile h2").first()).toHaveText(
    "3D printable tactile graph",
  );
  await expect(
    page.getByRole("button", { name: "Generate STL", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".paper")).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Print or save PDF" }),
  ).toHaveCount(0);
  await expect(page.locator(".solid-export")).toContainText("slicer");
});
