import type { MeshData } from "./solid";
export function stl(mesh: MeshData): ArrayBuffer {
  const { positions, indices } = mesh;
  if (
    !indices.length ||
    indices.length % 3 ||
    positions.length % 3 ||
    !positions.every(Number.isFinite) ||
    indices.some((index) => index * 3 >= positions.length)
  )
    throw Error("The model is empty or invalid. Use the paper template.");
  const buffer = new ArrayBuffer(84 + (indices.length / 3) * 50);
  const view = new DataView(buffer);
  view.setUint32(80, indices.length / 3, true);
  for (let triangle = 0; triangle < indices.length / 3; triangle++) {
    let offset = 84 + triangle * 50 + 12;
    for (let corner = 0; corner < 3; corner++)
      for (let axis = 0; axis < 3; axis++) {
        view.setFloat32(
          offset,
          positions[indices[triangle * 3 + corner] * 3 + axis],
          true,
        );
        offset += 4;
      }
  }
  return buffer;
}
