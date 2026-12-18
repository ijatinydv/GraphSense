import type { Graph } from "../graph/schema";
import { layout } from "./layout";
const escape = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[char]!,
  );
export function templateSvg(graph: Graph) {
  const model = layout(graph);
  const positions = model.points.map((p) => p.x + "," + (120 - p.y)).join(" ");
  const marks = model.points
    .map((p, index) =>
      graph.kind === "line"
        ? '<circle cx="' + p.x + '" cy="' + (120 - p.y) + '" r="1.5"/>'
        : '<rect data-zero="' +
          (p.value === 0) +
          '" x="' +
          (p.x - (120 / graph.points.length) * 0.25) +
          '" y="' +
          (p.value === 0 ? 104 : 120 - p.y) +
          '" width="' +
          (120 / graph.points.length) * 0.5 +
          '" height="' +
          Math.max(1, p.y - 15) +
          '" fill="none" stroke="black"/>' +
          '<text x="' +
          p.x +
          '" y="112" text-anchor="middle">' +
          (index + 1) +
          "</text>",
    )
    .join("");
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="150mm" height="120mm" viewBox="0 0 150 120" role="img" aria-label="' +
    escape(graph.title) +
    '"><title>' +
    escape(graph.title) +
    '</title><rect x="0.5" y="0.5" width="149" height="119" rx="4" fill="white" stroke="black"/><circle cx="7" cy="7" r="3"/><g fill="none" stroke="#999" stroke-width=".25">' +
    model.xTicks.map((x) => '<path d="M' + x + ' 20V105"/>').join("") +
    model.yTicks.map((y) => '<path d="M20 ' + (120 - y) + 'H140"/>').join("") +
    '</g><path d="M20 20V105H140" fill="none" stroke="black" stroke-width="1"/>' +
    (graph.kind === "line"
      ? '<polyline points="' +
        positions +
        '" fill="none" stroke="black" stroke-width="1.5"/>'
      : "") +
    marks +
    '<path d="M5 115H15M5 113V117M15 113V117" stroke="black"/><text x="10" y="111" font-size="2.5" text-anchor="middle">10 mm</text></svg>'
  );
}
