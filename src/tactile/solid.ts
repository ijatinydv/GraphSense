import Module from "manifold-3d";
import type { Manifold } from "manifold-3d";
import type { Graph } from "../graph/schema";
import { layout } from "./layout";
export type MeshData = { positions: Float32Array; indices: Uint32Array };
export async function solid(graph: Graph, wasmUrl?: string): Promise<MeshData> {
  const wasm = await Module(
    wasmUrl ? { locateFile: () => wasmUrl } : undefined,
  );
  wasm.setup();
  const M = wasm.Manifold;
  const owned: Manifold[] = [];
  const keep = (item: Manifold) => {
    owned.push(item);
    return item;
  };
  function post(x: number, y: number, r: number, height: number) {
    return keep(keep(M.cylinder(height, r, r, 24)).translate([x, y, 1.5]));
  }
  function stroke(
    x: number,
    y: number,
    x2: number,
    y2: number,
    r: number,
    height: number,
  ) {
    return keep(M.hull([post(x, y, r, height), post(x2, y2, r, height)]));
  }
  try {
    const base = keep(
      M.hull([
        post(4, 4, 4, 2),
        post(146, 4, 4, 2),
        post(146, 116, 4, 2),
        post(4, 116, 4, 2),
      ]),
    );
    const bottom = keep(base.translate([0, 0, -1.5]));
    const tile = bottom;
    const model = layout(graph);
    const parts = [
      tile,
      post(7, 113, 3, 3.5),
      stroke(20, 15, 140, 15, 0.8, 1.8),
      stroke(20, 15, 20, 100, 0.8, 1.8),
    ];
    for (const x of model.xTicks) parts.push(stroke(x, 13, x, 17, 0.35, 1));
    for (const y of model.yTicks) parts.push(stroke(18, y, 22, y, 0.35, 1));
    model.points.forEach((p, index) => {
      parts.push(post(p.x, p.y, 1.7, 3.5));
      if (graph.kind === "line" && index) {
        const previous = model.points[index - 1];
        parts.push(stroke(previous.x, previous.y, p.x, p.y, 1.15, 3));
      } else if (graph.kind === "bar" && p.value > 0) {
        const bar = keep(
          M.cube([(120 / graph.points.length) * 0.5, p.y - 15, 3]),
        );
        parts.push(
          keep(
            bar.translate([p.x - (120 / graph.points.length) * 0.25, 15, 1.5]),
          ),
        );
      }
    });
    const result = keep(M.union(parts));
    const pieces = result.decompose();
    const count = pieces.length;
    pieces.forEach((piece) => piece.delete());
    if (result.status() !== "NoError" || count !== 1 || result.volume() <= 0)
      throw Error(
        "The model is not one printable solid. Use the paper template.",
      );
    const mesh = result.getMesh();
    const positions = new Float32Array(mesh.numVert * 3);
    for (let i = 0; i < mesh.numVert; i++)
      positions.set(
        mesh.vertProperties.subarray(i * mesh.numProp, i * mesh.numProp + 3),
        i * 3,
      );
    return { positions, indices: new Uint32Array(mesh.triVerts) };
  } finally {
    for (const item of owned.reverse()) item.delete();
  }
}
