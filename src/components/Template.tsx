import SolidExport from "./SolidExport";
import type { Graph } from "../graph/schema";
import { templateSvg } from "../tactile/svg";
export default function Template({ graph }: { graph: Graph }) {
  const svg = templateSvg(graph);
  return (
    <section aria-label="Tactile materials" className="tactile">
      <h2>Paper template</h2>
      <p>
        Print at 100% on A4 paper. The tile is 150 × 120 mm. Check the 10 mm
        ruler before tracing.
      </p>
      <div className="paper" dangerouslySetInnerHTML={{ __html: svg }} />
      <div className="row">
        <a
          className="download"
          href={"data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)}
          download="graph-template.svg"
        >
          Download SVG
        </a>
        <button onClick={() => window.print()}>Print or save PDF</button>
      </div>
      <div className="print-key">
        <h3>Coordinate key</h3>
        <p>
          Orientation dot at the upper left. Origin at the lower left.
          Horizontal values increase rightwards. Vertical values increase
          upwards.
        </p>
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
        <p>
          Trace the axes and data with yarn or raised craft material. Connect
          adjacent points for lines. Keep bars separate and retain a marker for
          zero. An ordinary print has no tactile relief.
        </p>
      </div>
      <SolidExport graph={graph} />
    </section>
  );
}
