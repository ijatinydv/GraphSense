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
      <h3>Raised model</h3>
      <p>
        150 × 120 mm tile with a 2 mm base. Relief height shows the trace, while
        horizontal and vertical position represent values. Inspect in a slicer
        before printing.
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
    </section>
  );
}
