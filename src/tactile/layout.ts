import type { Graph } from "../graph/schema";
export function layout(graph: Graph) {
  const points = graph.points.map((point, index) => ({
    x:
      graph.kind === "line"
        ? 20 + (Number(point.x) / graph.x.max) * 120
        : 20 + ((index + 0.5) * 120) / graph.points.length,
    y: 15 + (point.y / graph.y.max) * 85,
    label: String(point.x),
    value: point.y,
  }));
  return {
    width: 150,
    height: 120,
    origin: { x: 20, y: 15 },
    points,
    xTicks:
      graph.kind === "line"
        ? Array.from(
            { length: Math.round(graph.x.max / graph.x.step) + 1 },
            (_, i) => 20 + ((i * graph.x.step) / graph.x.max) * 120,
          )
        : points.map((p) => p.x),
    yTicks: Array.from(
      { length: Math.round(graph.y.max / graph.y.step) + 1 },
      (_, i) => 15 + ((i * graph.y.step) / graph.y.max) * 85,
    ),
  };
}
