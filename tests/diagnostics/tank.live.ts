import { mkdirSync, writeFileSync } from "node:fs";
import { it, expect } from "vitest";
import { tankDiagnostic } from "./tank";

it("transcribes the original tank chart once", async () => {
  if (process.env.npm_lifecycle_event !== "diagnose:tank")
    throw Error("Use npm run diagnose:tank for a billable check.");
  if (!process.env.NOVITA_API_KEY) process.loadEnvFile(".env.local");
  if (!process.env.NOVITA_API_KEY?.trim())
    throw Error("NOVITA_API_KEY is required.");
  mkdirSync("scratch", { recursive: true });
  const report = await tankDiagnostic();
  const file = "scratch/tank-" + Date.now() + ".json";
  const json = JSON.stringify(report, null, 2);
  writeFileSync(file, json + "\n");
  console.log(file, json);
  expect(report.status).toBe(200);
  if ("fields" in report) {
    expect(report.pointCount).toBe(report.expectedPointCount);
    expect(report.mismatches).toEqual([]);
  }
}, 30000);
