import { test, expect, chromium, type Page } from "@playwright/test";
import { resolve } from "node:path";
import tank from "../../fixtures/tank.json";

async function inspect(page: Page) {
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(1);
  const actions = page.locator(
    (await page.locator("dialog").isVisible())
      ? "dialog button"
      : "button:visible,summary:visible,input:visible,select:visible,a.download:visible,canvas[tabindex]:visible",
  );
  for (const action of await actions.all()) {
    await action.evaluate((element) =>
      element.scrollIntoView({ block: "center", inline: "nearest" }),
    );
    expect(
      await action.evaluate((element) => {
        const r = element.getBoundingClientRect();
        return (
          r.width >= 44 &&
          r.height >= 44 &&
          r.left >= 0 &&
          r.right <= innerWidth + 1 &&
          element.contains(
            document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
          )
        );
      }),
    ).toBe(true);
  }
}
test("real browser zoom reflows all modes at 200 and 400 percent", async ({
  baseURL,
}, testInfo) => {
  test.setTimeout(120000);
  const extension = resolve("tests/browser/zoom-extension");
  const context = await chromium.launchPersistentContext("", {
    channel: "chromium",
    headless: true,
    viewport: { width: 1280, height: 720 },
    args: [
      "--disable-extensions-except=" + extension,
      "--load-extension=" + extension,
    ],
  });
  try {
    const worker =
      context.serviceWorkers()[0] ??
      (await context.waitForEvent("serviceworker"));
    const page = await context.newPage();
    await context.route("**/api/extract", (route) =>
      route.fulfill({
        json: {
          draft: { ...tank, y: { ...tank.y, step: null } },
          warnings: { "y.step": "Check the vertical step." },
        },
      }),
    );
    await page.goto(baseURL! + "/explore?example=tank");
    const baseline = await page.evaluate(() => ({
      width: innerWidth,
      dpr: devicePixelRatio,
    }));
    const results = [];
    for (const zoom of [2, 4]) {
      await page.goto(baseURL! + "/explore?example=tank");
      const actual = await worker.evaluate(
        async ({ url, zoom }) => {
          const api = Reflect.get(globalThis, "chrome");
          const tabs = await api.tabs.query({});
          const tab = tabs.find(
            (tab: { id: number; url?: string }) => tab.url === url,
          );
          if (!tab) throw Error("No local test tab");
          await api.tabs.setZoom(tab.id, zoom);
          return api.tabs.getZoom(tab.id);
        },
        { url: page.url(), zoom },
      );
      expect(actual).toBeCloseTo(zoom);
      await expect
        .poll(() => page.evaluate(() => innerWidth))
        .toBe(Math.round(baseline.width / zoom));
      await expect
        .poll(() => page.evaluate(() => devicePixelRatio))
        .toBeCloseTo(baseline.dpr * zoom);
      results.push({
        zoom: actual,
        ...(await page.evaluate(() => ({
          width: innerWidth,
          dpr: devicePixelRatio,
        }))),
      });
      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("link", { name: "Skip to graph" }),
      ).toBeFocused();
      await page.keyboard.press("Enter");
      await inspect(page);
      await page
        .getByRole("button", { name: "Practice", exact: true })
        .press("Enter");
      await page.getByRole("button", { name: "Check answer" }).press("Enter");
      await expect(page.locator(".practice [role=alert]")).toBeVisible();
      await inspect(page);
      await page
        .getByRole("button", { name: "Tactile", exact: true })
        .press("Enter");
      await inspect(page);
      await page.getByRole("button", { name: "Generate STL" }).press("Enter");
      await expect(page.getByText("Download STL", { exact: true })).toBeVisible(
        { timeout: 60000 },
      );
      await expect(page.locator("canvas")).toBeVisible();
      await inspect(page);
      await page
        .getByRole("button", { name: "Change graph", exact: true })
        .press("Enter");
      await inspect(page);
      await page.keyboard.press("Escape");
      await expect(
        page.getByRole("button", { name: "Change graph", exact: true }),
      ).toBeFocused();
      await page
        .getByRole("button", { name: "Change graph", exact: true })
        .press("Enter");
      await page.getByRole("button", { name: "Upload photo" }).press("Enter");
      await page
        .locator("input[type=file]")
        .setInputFiles("fixtures/images/tank.png");
      await page.getByText("Read graph photo", { exact: true }).press("Enter");
      await page.getByText("Confirm graph", { exact: true }).press("Enter");
      await expect(page.locator("#issues")).toBeFocused();
      await inspect(page);
      await page.goto(baseURL!);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        "Graphs you can",
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(1);
      for (const link of await page.locator("a:visible:not(.skip)").all()) {
        await link.scrollIntoViewIfNeeded();
        expect(
          await link.evaluate((element) => {
            const bounds = element.getBoundingClientRect();
            return (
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
      await page
        .getByRole("button", { name: "Rotate sample model", exact: true })
        .click();
      await expect(
        page.getByRole("img", { name: "Interactive raised graph model" }),
      ).toBeVisible();
      await inspect(page);
      await page
        .getByRole("button", { name: "Close interactive model" })
        .click();
      await page.goto(baseURL! + "/explore");
      await expect(
        page.getByRole("heading", { name: "Add your graph" }),
      ).toBeVisible();
      await page.getByText("Use an example", { exact: true }).click();
      await inspect(page);
      for (const link of await page.locator(".entry-examples a").all()) {
        await link.scrollIntoViewIfNeeded();
        expect(
          await link.evaluate((element) => {
            const bounds = element.getBoundingClientRect();
            return (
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
    }
    console.log("Actual tab zoom", results);
    await testInfo.attach("browser-zoom.json", {
      body: JSON.stringify(results, null, 2),
      contentType: "application/json",
    });
  } finally {
    await context.close();
  }
});
