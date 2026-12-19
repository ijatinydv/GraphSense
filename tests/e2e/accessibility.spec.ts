import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import tank from "../../fixtures/tank.json";

async function audit(page: Page) {
  const result = await new AxeBuilder({ page }).analyze();
  expect(
    result.violations.map(({ id, impact, nodes }) => ({
      id,
      impact,
      targets: nodes.map((node) => node.target),
    })),
  ).toEqual([]);
}
test("all implemented modes, disclosures and review errors pass axe", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.goto("/explore");
  await audit(page);
  await page.getByText("View data", { exact: true }).click();
  await audit(page);
  await page.getByText("View data", { exact: true }).click();
  await page.getByText("Options", { exact: true }).click();
  await audit(page);
  await page.getByRole("button", { name: "Practice", exact: true }).click();
  await audit(page);
  await page.getByRole("button", { name: "Check answer" }).click();
  await audit(page);
  await page.getByLabel("Minute", { exact: true }).fill("3");
  await page.getByRole("button", { name: "Check answer" }).click();
  await audit(page);
  await page.getByRole("button", { name: "Tactile", exact: true }).click();
  await audit(page);
  await page.getByText("How to 3D print", { exact: true }).click();
  await page.getByText("Optional craft template", { exact: true }).click();
  await audit(page);
  await page.getByRole("button", { name: "Generate STL" }).click();
  await expect(page.getByText("Download STL", { exact: true })).toBeVisible({
    timeout: 60000,
  });
  await page.getByRole("button", { name: "Show 3D model" }).click();
  await expect(page.locator("canvas")).toBeVisible();
  await audit(page);
  await page.getByRole("button", { name: "Change graph", exact: true }).click();
  await audit(page);
  await page
    .getByRole("dialog")
    .getByText("Enter values", { exact: true })
    .click();
  await page.getByText("Confirm graph", { exact: true }).click();
  await audit(page);
});
test("photo review uncertainty has accessible labels and errors", async ({
  page,
}) => {
  await page.route("**/api/extract", (route) =>
    route.fulfill({
      json: {
        draft: { ...tank, y: { ...tank.y, step: null } },
        warnings: { "y.step": "Unclear scale. Enter the vertical step." },
      },
    }),
  );
  await page.goto("/explore");
  await page.getByRole("button", { name: "Change graph", exact: true }).click();
  await page.getByRole("button", { name: "Upload photo" }).click();
  await audit(page);
  await page
    .locator("input[type=file]")
    .setInputFiles("fixtures/images/tank.png");
  await audit(page);
  await page.getByText("Read graph photo", { exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Check the values" }),
  ).toBeVisible();
  await audit(page);
  await page.getByText("Confirm graph", { exact: true }).click();
  await audit(page);
});
test("repeating a point creates one fresh text announcement without speech", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "speechSynthesis", { value: undefined }),
  );
  await page.goto("/explore");
  await page.getByRole("button", { name: "Repeat", exact: true }).click();
  const status = page.locator(".selection + [role=status]");
  await expect(status).toContainText("Point 1");
  const updates = await status.evaluate(async (element) => {
    const observer = new MutationObserver(() => {});
    observer.observe(element, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    const repeated = new Promise<number>((resolve) => {
      const timer = setTimeout(() => {
        observer.disconnect();
        resolve(0);
      }, 1200);
      const updated = new MutationObserver((records) => {
        clearTimeout(timer);
        updated.disconnect();
        observer.disconnect();
        resolve(records.length);
      });
      updated.observe(element, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    });
    document
      .querySelector<HTMLButtonElement>(".selection button:nth-of-type(4)")!
      .click();
    return repeated;
  });
  expect(updates).toBeGreaterThan(0);
  await expect(status).toHaveText("Point 1 of 5. 0 minutes, 2 litres");
});
test("keyboard controls and system focus remain available at narrow width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.goto("/explore");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to graph" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByText("View data", { exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Play graph", exact: true }).focus();
  await expect(page.locator(".play")).toHaveCSS("outline-style", "solid");
  const focus = await page.locator(".play").evaluate((element) => {
    const probe = document.createElement("span");
    probe.style.color = "Highlight";
    document.body.append(probe);
    const same =
      getComputedStyle(element).outlineColor === getComputedStyle(probe).color;
    probe.remove();
    return same;
  });
  expect(focus).toBe(true);
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("button", { name: "Pause", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Practice", exact: true })
    .press("Enter");
  await expect(page.locator("[data-guide]")).toHaveCount(0);
  await page.getByLabel("Minute", { exact: true }).press("3");
  await page.keyboard.press("Enter");
  await expect(page.locator(".practice [role=status]")).toContainText(
    "Correct.",
  );
});
