import sharp from "sharp";
import { maxBytes, maxPixels, imageTypes } from "../graph/imageLimits";

async function multipart(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!request.body || !/^multipart\/form-data;/i.test(contentType))
    throw Error();
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    // Bound multipart framing as well as the file, even without Content-Length.
    if (size > maxBytes + 65536) {
      void reader.cancel();
      throw Error();
    }
    chunks.push(value);
  }
  return new Response(Buffer.concat(chunks), {
    headers: { "Content-Type": contentType },
  }).formData();
}

export async function readImage(request: Request) {
  const form = await multipart(request);
  const file = form.get("image");
  if (
    [...form.keys()].length !== 1 ||
    !(file instanceof File) ||
    !imageTypes.includes(file.type) ||
    !file.size ||
    file.size > maxBytes
  )
    throw Error();
  const bytes = Buffer.from(await file.arrayBuffer());
  const image = sharp(bytes, {
    limitInputPixels: maxPixels,
    failOn: "warning",
  });
  const metadata = await image.metadata();
  if ("image/" + metadata.format !== file.type || (metadata.pages ?? 1) !== 1)
    throw Error();
  return image
    .autoOrient()
    .flatten({ background: "white" })
    .resize({
      width: 2400,
      height: 2400,
      fit: "inside",
      withoutEnlargement: true,
    })
    .jpeg({ quality: 92 })
    .toBuffer();
}
