import { test, expect } from "@playwright/test";
if (process.env.PRODUCTION) {
  for (const route of ["/", "/explore", "/explore?example=tank"])
    test(
      "cold " + route + " JavaScript fits 220 KiB",
      async ({ page, browser }) => {
        await page.goto(route);
        await page.waitForLoadState("networkidle");
        const scripts = await page.evaluate(() =>
          performance
            .getEntriesByType("resource")
            .map((entry) => entry as PerformanceResourceTiming)
            .filter((entry) => entry.name.includes(".js"))
            .map(({ name, encodedBodySize, decodedBodySize }) => ({
              name,
              encodedBodySize,
              decodedBodySize,
            })),
        );
        expect(scripts.length).toBeGreaterThan(0);
        expect(scripts.every((script) => script.encodedBodySize > 0)).toBe(
          true,
        );
        const bytes = scripts.reduce(
          (sum, item) => sum + item.encodedBodySize,
          0,
        );
        console.log(
          browser.version(),
          scripts.length,
          "scripts",
          bytes,
          "encoded bytes",
          scripts.reduce((sum, item) => sum + item.decodedBodySize, 0),
          "decoded",
        );
        expect(bytes).toBeLessThanOrEqual(220 * 1024);
      },
    );
}
