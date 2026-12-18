import type { Graph } from "../graph/schema";

export function pitch(value: number, maximum: number) {
  return 220 * 2 ** (value / maximum);
}

export function score(graph: Graph, speed: number) {
  const first = Number(graph.points[0].x);
  const span = Number(graph.points.at(-1)!.x) - first;
  return graph.points.map(({ x, y }, index) => {
    const seconds =
      graph.kind === "line" ? ((Number(x) - first) / span) * 4 : index;
    const horizontal =
      typeof x === "string" ? x : x + " " + (graph.x.unit || graph.x.label);
    return {
      time: seconds / speed,
      hz: pitch(y, graph.y.max),
      text: horizontal + " · " + y + " " + (graph.y.unit || graph.y.label),
    };
  });
}
export type Note = ReturnType<typeof score>[number];
