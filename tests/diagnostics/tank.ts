import { readFileSync } from "node:fs";
import { POST } from "../../src/app/api/extract/route";
import tank from "../../fixtures/tank.json";

function compare(
  expected: unknown,
  actual: unknown,
  path: string,
  mismatches: string[],
): number {
  if (expected === null || typeof expected !== "object") {
    if (expected !== actual) mismatches.push(path);
    return 1;
  }
  let count = 0;
  for (const [key, value] of Object.entries(expected)) {
    const child =
      actual && typeof actual === "object"
        ? Reflect.get(actual, key)
        : undefined;
    count += compare(value, child, path ? path + "." + key : key, mismatches);
  }
  return count;
}

export async function tankDiagnostic() {
  const body = new FormData();
  body.append(
    "image",
    new File(
      [Uint8Array.from(readFileSync("fixtures/images/tank.png"))],
      "chart.png",
      { type: "image/png" },
    ),
  );
  const start = performance.now();
  const response = await POST(
    new Request("http://localhost/api/extract", { method: "POST", body }),
  );
  const result = await response.json();
  const summary = {
    status: response.status,
    elapsedMs: Math.round(performance.now() - start),
  };
  if (!response.ok)
    return { ...summary, code: result.code ?? "invalid_upload" };

  const mismatches: string[] = [];
  const total = compare(tank, result.draft, "", mismatches);
  const coordinateCount = tank.points.length * 2;
  const wrongCoordinates = mismatches.filter((path) =>
    path.startsWith("points."),
  ).length;
  return {
    ...summary,
    fields: { matched: total - mismatches.length, total },
    coordinates: {
      matched: coordinateCount - wrongCoordinates,
      total: coordinateCount,
    },
    pointCount: result.draft.points.length,
    expectedPointCount: tank.points.length,
    mismatches,
    warnings: Object.keys(result.warnings),
  };
}
