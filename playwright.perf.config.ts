import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/perf",
  workers: 1,
  retries: 0,
  timeout: 120000,
  outputDir: "test-results/performance",
  reporter: [
    ["list"],
    ["json", { outputFile: "scratch/performance/results.json" }],
  ],
  use: {
    baseURL: process.env.PERF_BASE_URL ?? "http://127.0.0.1:3199",
    viewport: { width: 1366, height: 768 },
    trace: "retain-on-failure",
  },
});
