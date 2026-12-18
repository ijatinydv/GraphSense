import { readImage } from "../../../server/image";
import { imageHelp } from "../../../graph/imageLimits";
function reply(body: unknown, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export async function POST(request: Request) {
  try {
    await readImage(request);
  } catch {
    return reply({ error: imageHelp }, 400);
  }
  return reply(
    { error: "Photo reading is unavailable. Enter values manually." },
    503,
  );
}
