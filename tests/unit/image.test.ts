import { it, expect, vi } from "vitest";
import sharp from "sharp";
import { readImage } from "../../src/server/image";
import { POST } from "../../src/app/api/extract/route";

function upload(...files: File[]) {
  const body = new FormData();
  for (const file of files) body.append("image", file);
  return new Request("http://localhost/api/extract", { method: "POST", body });
}
const photo = (bytes: Uint8Array, type = "image/png") =>
  new File([Uint8Array.from(bytes)], "test", { type });
const picture = (width = 32, height = 32) =>
  sharp({ create: { width, height, channels: 3, background: "white" } });
it("rejects absent, duplicate, corrupt, mislabeled, oversized and excessive pixel inputs before network", async () => {
  const network = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error());
  try {
    const valid = photo(await picture().png().toBuffer());
    for (const request of [
      upload(),
      upload(valid, valid),
      upload(photo(new Uint8Array(10))),
      upload(photo(await picture().jpeg().toBuffer())),
      upload(photo(new Uint8Array(4194305))),
      upload(photo(await picture(4001, 3000).png().toBuffer())),
    ]) {
      expect((await POST(request)).status).toBe(400);
    }
    expect(network).not.toHaveBeenCalled();
  } finally {
    network.mockRestore();
  }
});
it.each(["jpeg", "png", "webp"] as const)(
  "decodes and strips metadata from %s",
  async (format) => {
    const file = photo(
      await picture().withMetadata().toFormat(format).toBuffer(),
      "image/" + format,
    );
    const result = await readImage(upload(file));
    const metadata = await sharp(result).metadata();
    expect(metadata.exif).toBeUndefined();
    expect(metadata.format).toBe("jpeg");
  },
);
it("returns a private unavailable response without credentials", async () => {
  vi.stubEnv("NOVITA_API_KEY", "");
  try {
    const response = await POST(
      upload(photo(await picture().png().toBuffer())),
    );
    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toContain("no-store");
  } finally {
    vi.unstubAllEnvs();
  }
});
it("checks the browser origin against the actual host when Next normalizes loopback", async () => {
  for (const [origin, status] of [
    ["http://127.0.0.1:3198", 400],
    ["https://invalid.example", 403],
    ["null", 403],
  ] as const) {
    const request = new Request("http://localhost:3198/api/extract", {
      method: "POST",
      headers: { origin, host: "127.0.0.1:3198" },
      body: new FormData(),
    });
    expect((await POST(request)).status).toBe(status);
  }
});
