import BoardGuide from "./BoardGuide";
import SolidExport from "./SolidExport";
import type { Graph } from "../graph/schema";
import { templateSvg } from "../tactile/svg";
export default function Template({ graph }: { graph: Graph }) {
  const svg = templateSvg(graph);
  return (
    <section aria-label="Tactile materials" className="tactile">
      <SolidExport graph={graph} />
      <BoardGuide graph={graph} />
      <div className="print-key">
        <h3>Explore the printed graph</h3>
        <p>
          Find the raised dot in the upper-left corner. Follow the stronger
          horizontal and vertical axes from the lower-left origin. Small ticks
          mark the scale. The higher raised trace follows the line graph;
          separate raised bars show a bar chart. A raised marker keeps a
          zero-value bar in place.
        </p>
        <p>
          Use this coordinate key or return to Listen for spoken values. Height
          above the tile helps distinguish features. Position along the axes
          represents the values.
        </p>
        <h3>Coordinate key</h3>
        <p>
          {graph.x.label} {graph.x.unit} · {graph.y.label} {graph.y.unit}.
          Vertical scale 0 to {graph.y.max}, step {graph.y.step}.
        </p>
        <ol>
          {graph.points.map((point) => (
            <li key={point.x}>
              {point.x} {graph.x.unit} · {point.y}{" "}
              {graph.y.unit || graph.y.label}
            </li>
          ))}
        </ol>
      </div>
      <details className="craft-template">
        <summary>Optional craft template</summary>
        <p>
          For a handmade version, use this outline to place yarn or raised craft
          material. Flat paper alone has no tactile relief.
        </p>
        <div className="paper" dangerouslySetInnerHTML={{ __html: svg }} />
        <a
          className="download"
          href={"data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)}
          download="graph-template.svg"
        >
          Download SVG outline
        </a>
      </details>
    </section>
  );
}
