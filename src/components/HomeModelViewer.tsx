import { useEffect, useState } from "react";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import type { MeshData } from "../tactile/solid";
import ModelPreview from "./ModelPreview";

export default function HomeModelViewer() {
  const [mesh, setMesh] = useState<MeshData>();
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/examples/tank.stl", {
          signal: controller.signal,
        });
        if (!response.ok) throw Error("Sample model unavailable");
        const geometry = new STLLoader().parse(await response.arrayBuffer());
        const position = geometry.getAttribute("position");
        const model = {
          positions: new Float32Array(position.array),
          indices: Uint32Array.from(
            { length: position.count },
            (_, index) => index,
          ),
        };
        geometry.dispose();
        if (!controller.signal.aborted) setMesh(model);
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }
    void load();
    return () => controller.abort();
  }, []);
  if (error)
    return (
      <p role="status">
        The model could not load. Try the tank example in the workspace.
      </p>
    );
  if (!mesh) return <p role="status">Loading the tank model…</p>;
  return <ModelPreview mesh={mesh} height={160} compact autoFocus />;
}
