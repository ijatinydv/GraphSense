import { afterEach, beforeEach, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { POST } from "../../src/app/api/extract/route";
import tank from "../../fixtures/tank.json";
import books from "../../fixtures/books.json";
const network = vi.fn();
beforeEach(() => {
  vi.stubEnv("NOVITA_API_KEY", "test-secret");
  vi.stubGlobal("fetch", network);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  network.mockReset();
});
function request() {
  const body = new FormData();
  body.append(
    "image",
    new File(
      [Uint8Array.from(readFileSync("fixtures/images/tank.png"))],
      "private.png",
      { type: "image/png" },
    ),
  );
  return POST(
    new Request("http://localhost/api/extract", { method: "POST", body }),
  );
}
function answer(draft: unknown) {
  network.mockResolvedValue(
    Response.json({
      choices: [
        {
          finish_reason: "stop",
          message: { content: JSON.stringify({ draft }) },
        },
      ],
    }),
  );
}
it.each([tank, books])("returns only editable $kind fields", async (graph) => {
  answer(graph);
  const response = await request();
  expect(await response.json()).toEqual({ draft: graph, warnings: {} });
  const [url, options] = network.mock.calls[0];
  expect(url).toBe("https://api.novita.ai/openai/chat/completions");
  expect(options.body).not.toContain("private.png");
  expect(options.body).not.toContain("test-secret");
  expect(JSON.parse(options.body).model).toBe(
    "deepseek/deepseek-v4.1-flash-1214",
  );
});
it("never guesses missing numbers", async () => {
  answer({
    ...tank,
    y: { ...tank.y, step: null },
    points: [
      { x: 0, y: null },
      { x: 1, y: 2 },
    ],
  });
  const result = await (await request()).json();
  expect(result.draft.y.step).toBeNull();
  expect(Object.keys(result.warnings).sort()).toEqual(["points.0.y", "y.step"]);
});
it.each([
  [null, 422],
  [{ ...tank, reviewed: true }, 502],
  [{ ...tank, points: [] }, 502],
  [{ ...tank, y: { ...tank.y, min: 2 } }, 502],
] as const)(
  "rejects unsupported or malformed results %#",
  async (draft, status) => {
    answer(draft);
    expect((await request()).status).toBe(status);
  },
);
it("does not expose provider errors", async () => {
  network.mockResolvedValue(new Response("private details", { status: 429 }));
  const response = await request();
  expect(response.status).toBe(503);
  expect(await response.text()).not.toContain("private details");
});
it("times out without retries", async () => {
  network.mockRejectedValue(new DOMException("late", "TimeoutError"));
  expect((await request()).status).toBe(504);
  expect(network).toHaveBeenCalledTimes(1);
});
