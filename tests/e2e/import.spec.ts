import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Page } from "@playwright/test";
import tank from "../../fixtures/tank.json";
import books from "../../fixtures/books.json";

async function openPhoto(page: Page) {
  await page.goto("/explore?example=tank");
  await page.getByRole("button", { name: "Change graph" }).click();
  await page
    .getByRole("button", { name: "Upload photo" })
    .click({ timeout: 3000 });
}
async function preview(page: Page, name = "tank") {
  await page
    .locator("input[type=file]")
    .setInputFiles("fixtures/images/" + name + ".png");
  await expect(
    page.getByRole("img", { name: "Selected graph photo" }),
  ).toBeVisible();
}
test("consent, uncertainty and corrected revision", async ({ page }) => {
  let sent = 0;
  await page.route("**/api/extract", (route) => {
    sent++;
    return route.fulfill({
      json: {
        draft: { ...tank, y: { ...tank.y, step: null } },
        warnings: { "y.step": "Unclear in the photo. Check this field." },
      },
    });
  });
  await openPhoto(page);
  await preview(page, "blurred");
  expect(sent).toBe(0);
  await page.getByText("Read graph photo", { exact: true }).click();
  await expect(page.getByText(/Unclear in the photo/)).toBeVisible();
  expect(sent).toBe(1);
  await expect(page.locator("figure")).toHaveCount(0);
  await page.getByText("Confirm graph").click();
  await expect(page.locator("#issues")).toBeFocused();
  await page.getByLabel("Vertical step").fill("2");
  await page.getByLabel("Vertical value 4").fill("6");
  await page.getByText("Confirm graph").click();
  await expect(page.locator("circle").nth(3)).toHaveAttribute(
    "data-value",
    "6",
  );
});
test("cancellation blocks an older result after retake", async ({ page }) => {
  let calls = 0;
  let release!: () => void;
  const delayed = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/extract", async (route) => {
    const first = ++calls === 1;
    if (first) await delayed;
    await route.fulfill({
      json: { draft: first ? tank : books, warnings: {} },
    });
  });
  await openPhoto(page);
  await preview(page);
  await page.getByText("Read graph photo", { exact: true }).click();
  await expect.poll(() => calls).toBe(1);
  await page.getByText("Cancel reading").click();
  await page.getByText("Retake", { exact: true }).click();
  await preview(page, "books");
  await page.getByText("Read graph photo", { exact: true }).click();
  await page.getByLabel("Graph title").fill("Edited books");
  release();
  await page.getByText("Confirm graph").click();
  await expect(page.locator("h1")).toHaveText("Edited books");
  await expect(page.locator("figure rect")).toHaveCount(4);
});
test("unsupported image, unavailable key, timeout and manual fallback", async ({
  page,
}) => {
  const responses = [422, 503, 504];
  await page.route("**/api/extract", (route) =>
    route.fulfill({
      status: responses.shift(),
      json: { error: "Try another chart." },
    }),
  );
  await openPhoto(page);
  await preview(page, "unsupported");
  for (const name of ["Read graph photo", "Retry", "Retry"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect(page.locator("main [role=alert]")).toBeVisible();
  }
  await page.getByRole("button", { name: "Enter values" }).click();
  await page.getByLabel("Graph title").fill("New chart");
  await page.getByText("Cancel", { exact: true }).click();
  await expect(page.locator("h1")).toHaveText(tank.title);
});
test("invalid files stay local", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/extract", (route) => {
    calls++;
    return route.abort();
  });
  await openPhoto(page);
  for (const size of [1, 4194305]) {
    await page.locator("input[type=file]").setInputFiles({
      name: "bad.png",
      mimeType: "image/png",
      buffer: Buffer.alloc(size),
    });
    await expect(page.locator("main [role=alert]")).toBeVisible();
    await expect(page.getByText("Read graph photo", { exact: true })).toHaveCount(
      0,
    );
  }
  expect(calls).toBe(0);
});
test("photo review supports keyboard correction and accessible labels", async ({
  page,
}) => {
  await page.route("**/api/extract", (route) =>
    route.fulfill({ json: { draft: books, warnings: {} } }),
  );
  await openPhoto(page);
  await expect(page.locator("h1")).toBeFocused();
  await preview(page, "books");
  const send = page.getByRole("button", { name: "Read graph photo" });
  await expect(send).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Check the values" }),
  ).toBeFocused();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Graph type")).toBeFocused();
  await page.getByRole("button", { name: "Confirm graph" }).press("Enter");
  await expect(page.locator("h1")).toHaveText(books.title);
});
