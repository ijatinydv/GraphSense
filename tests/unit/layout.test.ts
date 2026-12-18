import { it, expect } from "vitest";
import { examples } from "../../src/graph/review";
import { layout } from "../../src/tactile/layout";
import { templateSvg } from "../../src/tactile/svg";
it("uses bounded millimetres and a bottom-left origin", () => {
  const model = layout(examples[0]);
  expect(model.points[3]).toMatchObject({ x: 110, y: 100 });
  expect(model.points.map((p) => p.x)).toEqual([20, 50, 80, 110, 140]);
  expect(
    model.points.every(
      (p) => p.x >= 20 && p.x <= 140 && p.y >= 15 && p.y <= 100,
    ),
  ).toBe(true);
  expect(layout(examples[1]).points[1].y).toBe(15);
});
it("inverts y once, preserves zero slots and escapes labels", () => {
  expect(templateSvg(examples[0])).toContain("110,20");
  expect(templateSvg({ ...examples[1], title: '<script>&"' })).toContain(
    "&lt;script&gt;&amp;&quot;",
  );
  expect(templateSvg(examples[1])).toContain('data-zero="true"');
});
