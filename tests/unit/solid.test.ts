import { it, expect } from "vitest";
import { examples } from "../../src/graph/review";
import { solid } from "../../src/tactile/solid";
import { stl } from "../../src/tactile/stl";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
it.each(examples.slice(0, 2))(
  "exports one closed positive-volume $kind solid",
  async (graph) => {
    const mesh = await solid(graph);
    const geometry = new STLLoader().parse(stl(mesh));
    const p = geometry.attributes.position;
    const edges = new Map<string, number>();
    let volume = 0;
    const key = (i: number) =>
      [p.getX(i), p.getY(i), p.getZ(i)].map((n) => n.toFixed(4)).join(",");
    for (let i = 0; i < p.count; i += 3) {
      for (const [a, b] of [
        [i, i + 1],
        [i + 1, i + 2],
        [i + 2, i],
      ]) {
        const edge = [key(a), key(b)].sort().join("|");
        edges.set(edge, (edges.get(edge) ?? 0) + 1);
      }
      const a = [p.getX(i), p.getY(i), p.getZ(i)],
        b = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)],
        c = [p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)];
      volume +=
        (a[0] * (b[1] * c[2] - b[2] * c[1]) +
          a[1] * (b[2] * c[0] - b[0] * c[2]) +
          a[2] * (b[0] * c[1] - b[1] * c[0])) /
        6;
    }
    expect([...edges.values()].every((count) => count === 2)).toBe(true);
    expect(volume).toBeGreaterThan(30000);
    geometry.computeBoundingBox();
    expect(geometry.boundingBox!.max.toArray()).toEqual([150, 120, 5]);
    geometry.dispose();
  },
);
it("rejects empty meshes", () =>
  expect(() =>
    stl({ positions: new Float32Array(), indices: new Uint32Array() }),
  ).toThrow());
it("a corrected peak changes the actual mesh and STL", async () => {
  const before = await solid(examples[0]);
  const after = await solid({
    ...examples[0],
    points: examples[0].points.map((p, index) => ({
      ...p,
      y: index === 3 ? 6 : p.y,
    })),
  } as (typeof examples)[0]);
  expect(new Uint8Array(stl(before))).not.toEqual(new Uint8Array(stl(after)));
});
