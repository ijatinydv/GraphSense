import type { Graph } from "../graph/schema";

export function pitch(value: number, maximum: number) {
  return 220 * 2 ** (value / maximum);
}

function quantity(value: number, axis: Graph["x"]) {
  const unit = axis.unit || axis.label;
  const singular = value === 1 && /^(minutes|litres|books)$/i.test(unit);
  return value + " " + (singular ? unit.slice(0, -1) : unit);
}

export function score(graph: Graph, speed: number) {
  const first = Number(graph.points[0].x);
  const span = Number(graph.points.at(-1)!.x) - first;
  return graph.points.map(({ x, y }, index) => {
    const seconds =
      graph.kind === "line" ? ((Number(x) - first) / span) * 4 : index;
    const horizontal = typeof x === "string" ? x : quantity(x, graph.x);
    return {
      time: seconds / speed,
      hz: pitch(y, graph.y.max),
      text: horizontal + " · " + quantity(y, graph.y),
    };
  });
}
export type Note = ReturnType<typeof score>[number];
