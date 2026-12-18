import { it, expect, vi, afterEach } from "vitest";
import { tankDiagnostic } from "../diagnostics/tank";
import tank from "../../fixtures/tank.json";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
async function run(draft: unknown) {
  const network = vi
    .fn()
    .mockResolvedValue(
      Response.json({
        choices: [
          {
            finish_reason: "stop",
            message: { content: JSON.stringify({ draft }) },
          },
        ],
      }),
    );
  vi.stubEnv("NOVITA_API_KEY", "secret");
  vi.stubGlobal("fetch", network);
  const report = await tankDiagnostic();
  expect(network).toHaveBeenCalledTimes(1);
  expect(JSON.stringify(report)).not.toContain("secret");
  return report;
}
it("counts exact scalar and coordinate matches separately", async () => {
  const result = await run(tank);
  expect(result).toMatchObject({
    status: 200,
    fields: { matched: 23, total: 23 },
    coordinates: { matched: 10, total: 10 },
    pointCount: 5,
    mismatches: [],
    warnings: [],
  });
});
it("lists only paths, preserving missing fields and unexpected rows", async () => {
  const result = await run({
    ...tank,
    title: "secret",
    points: [{ x: 0, y: null }, ...tank.points.slice(1), { x: 5, y: 6 }],
  });
  expect(result).toMatchObject({
    fields: { matched: 21, total: 23 },
    coordinates: { matched: 9, total: 10 },
    pointCount: 6,
    mismatches: ["title", "points.0.y"],
    warnings: ["points.0.y"],
  });
});
it("reports failures without claiming zero accuracy", async () => {
  const result = await run({ reason: "unclear_count" });
  expect(result).toMatchObject({ status: 422, code: "unclear_count" });
  expect(result).not.toHaveProperty("fields");
});
