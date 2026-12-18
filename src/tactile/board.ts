import type { Graph } from "../graph/schema";

function tickIndex(value: number, step: number) {
  const index = value / step;
  return Math.abs(index - Math.round(index)) <=
    Number.EPSILON * Math.max(1, Math.abs(index)) * 4
    ? Math.round(index)
    : null;
}
function tickSize(step: number, unit: string) {
  if (step === 1)
    return (
      "one " +
      (/^(minutes|litres|books)$/i.test(unit) ? unit.slice(0, -1) : unit)
    );
  return step + " " + unit;
}
export function boardGuide(graph: Graph) {
  const placements: Array<{ column: number; row: number; text: string }> = [];
  for (const [index, point] of graph.points.entries()) {
    const column =
      graph.kind === "line"
        ? tickIndex(Number(point.x), graph.x.step)
        : index + 1;
    const row = tickIndex(point.y, graph.y.step);
    if (column === null || row === null) {
      const value =
        column === null
          ? point.x + " " + (graph.x.unit || graph.x.label)
          : point.y + " " + (graph.y.unit || graph.y.label);
      return {
        blocked:
          "This board cannot place " +
          value +
          " exactly on a tick. Use the 3D tactile model or raised craft outline. Values have not been rounded.",
        placements: [],
        steps: [],
      };
    }
    const value =
      point.x +
      " " +
      graph.x.unit +
      ", " +
      point.y +
      " " +
      (graph.y.unit || graph.y.label);
    const position = "Column " + column + ", row " + row + ". " + value + ".";
    const text =
      graph.kind === "line"
        ? "Place point " + (index + 1) + ". " + position
        : point.y === 0
          ? "Keep a marker at the baseline for " +
            point.x +
            ". Column " +
            column +
            ", row 0, zero " +
            (graph.y.unit || graph.y.label) +
            "."
          : "Place a separate vertical strip for " +
            point.x +
            " at column " +
            column +
            ", from row 0 to row " +
            row +
            ". " +
            value +
            ".";
    placements.push({ column, row, text });
  }
  return {
    blocked: null,
    placements,
    steps: [
      "Orient the board with the origin at the lower left. Identify the horizontal and vertical axes by touch. Use removable blunt pegs and yarn, or separate strips for bars.",
      graph.kind === "line"
        ? "Count columns from zero. Each column is " +
          tickSize(graph.x.step, graph.x.unit || graph.x.label) +
          ". The horizontal scale runs from 0 to " +
          graph.x.max +
          "."
        : "Use one equally spaced column for each category, starting at column 1. Keep the order shown in the coordinate key.",
      "Count rows upwards from zero. Each row is " +
        tickSize(graph.y.step, graph.y.unit || graph.y.label) +
        ". The vertical scale runs from 0 to " +
        graph.y.max +
        ".",
      ...placements.map((p) => p.text),
      graph.kind === "line"
        ? "Connect neighbouring points from left to right with yarn. Keep the axes distinguishable from the data trace."
        : "Do not connect adjacent bars. Keep each strip separate and retain baseline markers for zero values.",
    ],
  };
}
