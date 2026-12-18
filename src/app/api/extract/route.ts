import { readImage } from "../../../server/image";
import { ExtractionError } from "../../../server/extractionError";
import { extract } from "../../../server/vision";
import { imageHelp } from "../../../graph/imageLimits";
function reply(body: unknown, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const url = new URL(request.url);
  const host = request.headers.get("host") ?? url.host;
  if (origin && origin !== url.protocol + "//" + host)
    return reply({ error: "Open the graph workspace to send a photo." }, 403);
  let image: Buffer;
  try {
    image = await readImage(request);
  } catch {
    return reply({ error: imageHelp }, 400);
  }
  try {
    return reply(await extract(image, request.signal), 200);
  } catch (error) {
    if (error instanceof ExtractionError)
      return reply({ code: error.code, error: error.message }, error.status);
    return reply({ error: "Photo reading is unavailable." }, 503);
  }
}
