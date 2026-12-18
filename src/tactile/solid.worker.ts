import { solid } from "./solid";
import { stl } from "./stl";
self.onmessage = async (event: MessageEvent) => {
  try {
    const mesh = await solid(
      event.data.graph,
      new URL("/manifold.wasm", self.location.origin).href,
    );
    const file = stl(mesh);
    self.postMessage(
      { mesh, file },
      { transfer: [mesh.positions.buffer, mesh.indices.buffer, file] },
    );
  } catch {
    self.postMessage({
      error: "Model generation failed. Use the paper template or try again.",
    });
  }
};
