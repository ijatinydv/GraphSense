import { expect, it } from "vitest";
import tank from "../../fixtures/tank.json";
import books from "../../fixtures/books.json";
import flat from "../../fixtures/flat.json";
import uneven from "../../fixtures/uneven.json";
import { graphSchema } from "../../src/graph/schema";
it("keeps exact samples in source order", () => {
  expect(
    [tank, books, flat, uneven].map((sample) =>
      graphSchema.parse(sample).points.map((point) => [point.x, point.y]),
    ),
  ).toEqual([
    [
      [0, 2],
      [1, 4],
      [2, 4],
      [3, 8],
      [4, 6],
    ],
    [
      ["Mon", 4],
      ["Tue", 0],
      ["Wed", 6],
      ["Thu", 2],
    ],
    [
      [0, 4],
      [1, 4],
      [2, 4],
    ],
    [
      [0, 2],
      [1, 3],
      [4, 6],
    ],
  ]);
});
it.each([
  ["points.2.x", { points: [...tank.points.slice(0, 2), { x: 1, y: 2 }] }],
  ["points.1.x", { points: tank.points.slice().reverse() }],
  ["x.label", { x: { ...tank.x, label: " " } }],
  ["y.step", { y: { ...tank.y, step: 0 } }],
  ["y.step", { y: { ...tank.y, step: 3 } }],
  ["y.min", { y: { ...tank.y, min: 1 } }],
  ["points", { points: [] }],
  ["points.1.x", { ...books, points: [books.points[0], books.points[0]] }],
  ...[NaN, Infinity, -1, 9].map(
    (y) => ["points.1.y", { points: [tank.points[0], { x: 1, y }] }] as const,
  ),
] as const)("reports %s", (path, change) => {
  const result = graphSchema.safeParse({ ...tank, ...change });
  expect(result.error?.issues.map((issue) => issue.path.join("."))).toContain(
    path,
  );
});
