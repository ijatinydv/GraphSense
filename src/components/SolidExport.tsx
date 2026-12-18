import dynamic from "next/dynamic";
const ModelPreview = dynamic(() => import("./ModelPreview"), {
  ssr: false,
  loading: () => <p role="status">Loading preview…</p>,
});
import { useEffect, useRef, useState } from "react";
import type { Graph } from "../graph/schema";
import type { MeshData } from "../tactile/solid";

export default function SolidExport({ graph }: { graph: Graph }) {
  const worker = useRef<Worker | null>(null);
  const [preview, setPreview] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ url: string; mesh: MeshData }>();
  useEffect(
    () => () => {
      worker.current?.terminate();
    },
    [],
  );
  useEffect(
    () => () => {
      if (result) URL.revokeObjectURL(result.url);
    },
    [result],
  );
  function generate() {
    worker.current?.terminate();
    setPending(true);
    setError("");
    const job = new Worker(
      new URL("../tactile/solid.worker.ts", import.meta.url),
    );
    worker.current = job;
    job.onmessage = (event) => {
      if (worker.current !== job) return;
      job.terminate();
      worker.current = null;
      setPending(false);
      if (event.data.error) {
        setError(event.data.error);
        return;
      }
      setResult({
        mesh: event.data.mesh,
        url: URL.createObjectURL(
          new Blob([event.data.file], { type: "model/stl" }),
        ),
      });
    };
    job.onerror = () => {
      if (worker.current !== job) return;
      job.terminate();
      worker.current = null;
      setPending(false);
      setError("Model generation failed. Use the paper template or try again.");
    };
    job.postMessage({ graph });
  }
  return (
    <section className="solid-export">
      <h2>3D printable tactile graph</h2>
      <p>
        Generate a raised graph tile for a 3D printer. Download the STL, then
        prepare it for your printer in a slicer. The tile is 150 × 120 mm with a
        2 mm base and raised features up to 5 mm total height.
      </p>
      {!result && (
        <button onClick={generate} disabled={pending}>
          {pending ? "Generating model…" : "Generate STL"}
        </button>
      )}
      {pending && (
        <>
          <span role="status">Preparing the solid…</span>
          <button
            onClick={() => {
              worker.current?.terminate();
              worker.current = null;
              setPending(false);
            }}
          >
            Cancel model
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {result && (
        <a className="download" href={result.url} download="graph.stl">
          Download STL
        </a>
      )}
      {result && (
        <>
          <button onClick={() => setPreview(!preview)}>
            {preview ? "Close 3D model" : "Show 3D model"}
          </button>
          {preview && <ModelPreview mesh={result.mesh} />}
        </>
      )}
      <details className="printer-guide">
        <summary>How to 3D print</summary>
        <ol>
          <li>Generate and download the STL file.</li>
          <li>
            Open it in the slicer used for your 3D printer. Confirm millimetres
            and a 150 × 120 mm footprint. Place the flat base on the build plate
            with the raised graph facing up.
          </li>
          <li>
            Select the profile for your printer and material. Inspect the sliced
            layers for the axes, trace, orientation dot and zero markers.
          </li>
          <li>
            Save the printer-specific output and send it to the printer. The STL
            is the model file; the slicer creates the printer instructions.
          </li>
        </ol>
        <p>
          The mesh passed digital checks. Slicer inspection, a physical print
          and feedback from a tactile reader are still needed to verify this
          prototype.
        </p>
      </details>
    </section>
  );
}
