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
it("requests a partial transcription without leaking reference answers", async () => {
  answer(tank);
  await request();
  const payload = JSON.parse(network.mock.calls[0][1].body);
  const text = payload.messages[1].content.find(
    (part: { type: string }) => part.type === "text",
  ).text;
  expect(text).toContain("left to right");
  expect(text).toContain("null");
  expect(text).not.toContain(tank.title);
  expect(JSON.stringify(payload.response_format)).toContain("unclear_origin");
});
it.each([
  "unclear_origin",
  "unclear_count",
  "unsupported_chart",
  "unreadable_image",
] as const)("reports %s without echoing model prose", async (reason) => {
  answer({ reason });
  const response = await request();
  expect(response.status).toBe(422);
  expect(await response.json()).toMatchObject({
    code: reason,
    error: expect.any(String),
  });
});
it.each([
  [401, "authentication"],
  [403, "access_denied"],
  [429, "rate_limit"],
  [500, "provider_unavailable"],
] as const)("classifies HTTP %i safely", async (status, code) => {
  network.mockResolvedValue(
    new Response("private provider details", { status }),
  );
  const result = await (await request()).json();
  expect(result.code).toBe(code);
  expect(JSON.stringify(result)).not.toContain("private");
});
it("distinguishes balance exhaustion from other access failures", async () => {
  network.mockResolvedValue(
    Response.json(
      { error: { message: "not enough balance private details" } },
      { status: 403 },
    ),
  );
  const result = await (await request()).json();
  expect(result.code).toBe("insufficient_balance");
  expect(JSON.stringify(result)).not.toContain("private");
});
it.each([
  ["length", "{}", "truncated"],
  ["stop", "bad", "invalid_json"],
  ["stop", '{"draft":null}', "empty_draft"],
  ["stop", '{"draft":{"reason":"private details"}}', "invalid_schema"],
])(
  "distinguishes response failures %#",
  async (finish_reason, content, code) => {
    network.mockResolvedValue(
      Response.json({ choices: [{ finish_reason, message: { content } }] }),
    );
    const result = await (await request()).json();
    expect(result.code).toBe(code);
    expect(JSON.stringify(result)).not.toContain("private");
  },
);
