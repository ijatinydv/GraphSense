import { it, expect } from "vitest";
import { examples } from "../../src/graph/review";
import { boardGuide } from "../../src/tactile/board";
const tank = examples[0];
if (tank.kind !== "line") throw Error("Tank must be a line graph");
it("matches the five independent tank positions from the hardware guide", () => {
  const guide = boardGuide(tank);
  expect(guide.blocked).toBeNull();
  expect(guide.placements.map(({ column, row }) => [column, row])).toEqual([
    [0, 1],
    [1, 2],
    [2, 2],
    [3, 4],
    [4, 3],
  ]);
  expect(guide.steps[0]).toContain("lower left");
  expect(guide.steps.join(" ")).toContain("one minute");
  expect(guide.steps.at(-1)).toContain("Connect");
});
it("keeps Tuesday zero and separate bars", () => {
  const guide = boardGuide(examples[1]);
  expect(guide.placements[1]).toMatchObject({ column: 2, row: 0 });
  expect(guide.steps.join(" ")).toContain("Tue");
  expect(guide.steps.join(" ")).toContain("zero");
  expect(guide.steps.at(-1)).toContain("Do not connect");
});
it("blocks all placement instructions for off-grid values without rounding", () => {
  const guide = boardGuide(examples[3]);
  expect(guide.blocked).toContain("3 litres");
  expect(guide.placements).toEqual([]);
  expect(guide.steps).toEqual([]);
  const horizontal = boardGuide({
    ...tank,
    points: [
      { x: 0, y: 2 },
      { x: 1.5, y: 4 },
      { x: 4, y: 6 },
    ],
  } as (typeof examples)[0]);
  expect(horizontal.blocked).toContain("1.5 minutes");
});
it("accepts exact decimal ticks without converting data to rounded points", () => {
  const graph = {
    ...tank,
    x: { ...tank.x, max: 0.6, step: 0.1 },
    points: [
      { x: 0, y: 2 },
      { x: 0.3, y: 4 },
      { x: 0.6, y: 6 },
    ],
  };
  expect(boardGuide(graph).placements.map((point) => point.column)).toEqual([
    0, 3, 6,
  ]);
});
