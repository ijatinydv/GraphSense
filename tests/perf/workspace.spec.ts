import { test, expect } from "@playwright/test";
import {
  instrument,
  counts,
  saveReport,
  environment,
  trace,
  saveTrace,
} from "./metrics";

for (const route of ["/", "/explore", "/explore?example=tank"])
  test(
    route + " cold production loads meet transfer and paint budgets",
    async ({ browser, baseURL }, testInfo) => {
      test.setTimeout(180000);
      const profiles = [
        { name: "desktop", width: 1366, height: 768, cpu: 1 },
        { name: "mobile-lab", width: 390, height: 844, cpu: 4 },
      ];
      const results = [];
      const check = expect.soft;
      for (const profile of profiles) {
        const runs = [];
        for (let run = 0; run < 3; run++) {
          const context = await browser.newContext({
            viewport: { width: profile.width, height: profile.height },
          });
          try {
            const page = await context.newPage();
            await instrument(page);
            const client = await context.newCDPSession(page);
            await client.send("Network.enable");
            await client.send("Network.setCacheDisabled", {
              cacheDisabled: true,
            });
            await client.send("Emulation.setCPUThrottlingRate", {
              rate: profile.cpu,
            });
            if (profile.cpu === 4)
              await client.send("Network.emulateNetworkConditions", {
                offline: false,
                latency: 150,
                downloadThroughput: 1600000 / 8,
                uploadThroughput: 750000 / 8,
              });
            const scripts: Array<Promise<string>> = [];
            const failures: string[] = [];
            page.on("response", (response) => {
              if (response.request().resourceType() === "script")
                scripts.push(response.body().then((body) => body.toString()));
            });
            page.on("requestfailed", (request) => failures.push(request.url()));
            await page
              .goto(baseURL! + route, { waitUntil: "networkidle" })
              .catch(async (error) => {
                await saveReport(
                  "cold-load-error",
                  { profile, run: run + 1, failures, error: String(error) },
                  testInfo,
                );
                throw error;
              });
            await page.evaluate(() => document.fonts.ready);
            await page.waitForFunction(
              () => Reflect.get(window, "graphSenseMetrics")?.lcp > 0,
            );
            await page.waitForTimeout(250);
            const metrics = await page.evaluate(() => {
              const state = Reflect.get(window, "graphSenseMetrics");
              const scripts = performance
                .getEntriesByType("resource")
                .map((entry) => entry as PerformanceResourceTiming)
                .filter((entry) => /\.js(?:\?|$)/.test(entry.name));
              return {
                lcpMs: state.lcp,
                cls: state.cls,
                scripts: scripts.map(
                  ({ name, encodedBodySize, decodedBodySize }) => ({
                    name,
                    encodedBodySize,
                    decodedBodySize,
                  }),
                ),
                resources: performance
                  .getEntriesByType("resource")
                  .map((entry) => entry.name),
              };
            });
            const encoded = metrics.scripts.reduce(
              (sum, script) => sum + script.encodedBodySize,
              0,
            );
            const decoded = metrics.scripts.reduce(
              (sum, script) => sum + script.decodedBodySize,
              0,
            );
            const sources = (await Promise.all(scripts)).join("\n");
            runs.push({
              run: run + 1,
              lcpMs: metrics.lcpMs,
              cls: metrics.cls,
              encoded,
              decoded,
              failures,
            });
            check(failures).toEqual([]);
            check(metrics.scripts.length).toBeGreaterThan(0);
            check(
              metrics.scripts.every((script) => script.encodedBodySize > 0),
            ).toBe(true);
            check(encoded).toBeLessThanOrEqual(220 * 1024);
            check(encoded).toBeLessThan(decoded);
            check(metrics.cls).toBeLessThanOrEqual(0.1);
            check(
              metrics.resources.some((url) =>
                /\.wasm|solid\.worker|react-refresh|hmr-client/.test(url),
              ),
            ).toBe(false);
            check(sources).not.toMatch(
              /WebGLRenderer|__embind_register|NOVITA_API_KEY|api\.novita\.ai/,
            );
          } finally {
            await context.close();
          }
        }
        const sorted = runs.map((run) => run.lcpMs).sort((a, b) => a - b);
        const result = {
          ...profile,
          network:
            profile.cpu === 4
              ? { downloadBps: 1600000, uploadBps: 750000, latencyMs: 150 }
              : null,
          cache: "disabled",
          runs,
          medianLcpMs: sorted[1],
          worstLcpMs: sorted[2],
        };
        results.push(result);
        check(result.medianLcpMs).toBeLessThanOrEqual(2500);
      }
      await saveReport(
        route === "/"
          ? "home-cold-loads"
          : route.includes("?")
            ? "cold-loads"
            : "entry-cold-loads",
        {
          route,
          environment: environment(browser.version()),
          profiles: results,
        },
        testInfo,
      );
    },
  );

for (const rate of [1, 4])
  test(
    "30 visible control interactions at CPU " + rate,
    async ({ browser, baseURL }, testInfo) => {
      const context = await browser.newContext();
      try {
        const page = await context.newPage();
        await instrument(page);
        await page.goto(baseURL! + "/explore?example=tank", {
          waitUntil: "networkidle",
        });
        await expect(
          page.getByRole("button", { name: "Play graph", exact: true }),
        ).toBeEnabled();
        const client = await context.newCDPSession(page);
        await client.send("Emulation.setCPUThrottlingRate", { rate });
        const before = await page.evaluate(() => {
          const count = Reflect.get(performance, "interactionCount");
          if (typeof count !== "number")
            throw Error("Event Timing interaction count is unavailable.");
          Reflect.get(window, "graphSenseMetrics").events = {};
          return count;
        });
        for (let index = 0; index < 30; index++) {
          const name =
            index % 10 === 0 ? "Play graph" : index % 2 ? "Next" : "Previous";
          await page.getByRole("button", { name, exact: true }).click();
          await page.waitForTimeout(80);
        }
        await page.waitForTimeout(400);
        const observed = await page.evaluate(() => ({
          count: Reflect.get(performance, "interactionCount"),
          durations: Object.values(
            Reflect.get(window, "graphSenseMetrics").events,
          ) as number[],
        }));
        const total = observed.count - before;
        expect(total).toBe(30);
        expect(observed.durations.length).toBeLessThanOrEqual(total);
        const durations = [
          ...observed.durations,
          ...Array(total - observed.durations.length).fill(16),
        ].sort((a, b) => a - b);
        const p95 = durations[Math.ceil(total * 0.95) - 1];
        await saveReport(
          "interactions-cpu-" + rate,
          {
            rate,
            count: total,
            p95Ms: p95,
            maxMs: durations.at(-1),
            durations,
            method:
              "Event Timing per interaction ID. Missing sub-16 ms entries use 16 ms as a conservative upper bound.",
          },
          testInfo,
        );
        expect(p95).toBeLessThanOrEqual(rate === 1 ? 100 : 200);
      } finally {
        await context.close();
      }
    },
  );

test("playback and five model cycles release resources and render only when needed", async ({
  browser,
  baseURL,
}, testInfo) => {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await instrument(page);
    await page.goto(baseURL! + "/explore?example=tank", {
      waitUntil: "networkidle",
    });
    const client = await context.newCDPSession(page);
    const endTrace = await trace(client);
    await page.getByRole("button", { name: "Play graph", exact: true }).click();
    await page.waitForTimeout(250);
    const steadyStart = await page.evaluate(() => {
      performance.mark("steady-playback-start");
      return performance.now();
    });
    await expect(
      page.getByRole("button", { name: "Play graph", exact: true }),
    ).toBeVisible({ timeout: 7000 });
    await page.evaluate(() => performance.mark("steady-playback-end"));
    const tasks = await page.evaluate(
      (start) =>
        Reflect.get(window, "graphSenseMetrics").longTasks.filter(
          (task: { start: number; duration: number }) => task.start >= start,
        ),
      steadyStart,
    );
    const afterCompletion = await counts(page);
    expect(afterCompletion.nodes).toBe(0);
    expect(afterCompletion.frames).toBe(0);
    expect(
      tasks.filter((task: { duration: number }) => task.duration > 50),
    ).toEqual([]);
    for (let cycle = 0; cycle < 20; cycle++) {
      await page
        .getByRole("button", { name: "Play graph", exact: true })
        .click();
      expect((await counts(page)).frames).toBeLessThanOrEqual(1);
      expect((await counts(page)).nodes).toBe(1);
      await page.getByRole("button", { name: "Stop", exact: true }).click();
      expect((await counts(page)).nodes).toBe(0);
      expect((await counts(page)).frames).toBe(0);
    }
    for (let cycle = 0; cycle < 5; cycle++) {
      await page.getByRole("button", { name: "Tactile", exact: true }).click();
      await page
        .getByRole("button", { name: "Generate STL", exact: true })
        .click();
      await expect(page.getByText("Download STL", { exact: true })).toBeVisible(
        { timeout: 60000 },
      );
      expect((await counts(page)).workers).toBe(0);
      await expect(page.locator("canvas")).toBeVisible();
      await page.waitForTimeout(200);
      const first = await counts(page);
      await page.waitForTimeout(300);
      const idle = await counts(page);
      expect(idle.draws).toBe(first.draws);
      expect(idle.buffers).toBeGreaterThan(0);
      await page.getByRole("button", { name: "Listen", exact: true }).click();
      expect((await counts(page)).buffers).toBe(0);
    }
    await saveTrace("runtime-trace", await endTrace(), testInfo);
    await saveReport(
      "lifecycle",
      {
        steadyLongTasks: tasks,
        afterCompletion,
        afterFiveModels: await counts(page),
        playStopCycles: 20,
        modelCycles: 5,
      },
      testInfo,
    );
  } finally {
    await context.close();
  }
});

test("delayed extraction and real worker generation retain prompt feedback and cancellation", async ({
  browser,
  baseURL,
}, testInfo) => {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await instrument(page);
    let release!: () => void;
    const waiting = new Promise<void>((resolve) => (release = resolve));
    await page.route("**/api/extract", async (route) => {
      await waiting;
      await route.fulfill({
        status: 503,
        json: { error: "Simulated unavailable service." },
      });
    });
    await page.goto(baseURL! + "/explore?example=tank");
    await page
      .getByRole("button", { name: "Change graph", exact: true })
      .click();
    await page.getByRole("button", { name: "Upload photo" }).click();
    await page
      .locator("input[type=file]")
      .setInputFiles("fixtures/images/tank.png");
    await page.getByText("Read graph photo", { exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Reading");
    await page.getByRole("button", { name: "Cancel reading" }).click();
    await expect(
      page.getByText("Read graph photo", { exact: true }),
    ).toBeVisible();
    release();
    await page.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(page.locator("h1")).toHaveText("Water in a tank");
    await page.getByRole("button", { name: "Tactile", exact: true }).click();
    const client = await context.newCDPSession(page);
    const endTrace = await trace(client);
    await page
      .getByRole("button", { name: "Generate STL", exact: true })
      .click();
    const frameGaps = await page.evaluate(async () => {
      const gaps: number[] = [];
      for (let index = 0; index < 12; index++) {
        const start = performance.now();
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => resolve()),
        );
        gaps.push(performance.now() - start);
      }
      return gaps;
    });
    await expect(page.getByText("Download STL", { exact: true })).toBeVisible({
      timeout: 60000,
    });
    expect((await counts(page)).workers).toBe(0);
    await saveTrace("worker-trace", await endTrace(), testInfo);
    await saveReport(
      "pending-operations",
      {
        extractionCancelled: true,
        workerFrameGapsMs: frameGaps,
        maxFrameGapMs: Math.max(...frameGaps),
      },
      testInfo,
    );
    expect(Math.max(...frameGaps)).toBeLessThanOrEqual(100);
  } finally {
    await context.close();
  }
});

test("homepage model loads on intent and releases its renderer", async ({
  page,
}) => {
  await instrument(page);
  await page.goto("/");
  expect((await counts(page)).buffers).toBe(0);
  await page
    .getByRole("button", { name: "Rotate sample model", exact: true })
    .click();
  await expect(
    page.getByRole("img", { name: "Interactive raised graph model" }),
  ).toBeVisible();
  await page.waitForTimeout(200);
  const rendered = await counts(page);
  expect(rendered.buffers).toBeGreaterThan(0);
  await page.waitForTimeout(300);
  expect((await counts(page)).draws).toBe(rendered.draws);
  await page.getByRole("button", { name: "Close interactive model" }).click();
  expect((await counts(page)).buffers).toBe(0);
  expect((await counts(page)).workers).toBe(0);
});
