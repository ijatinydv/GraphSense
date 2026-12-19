import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { examples } from "../../src/graph/review";
import { solid } from "../../src/tactile/solid";
import { stl } from "../../src/tactile/stl";

it("keeps the homepage STL identical to the original tank generator", async () => {
  const generated = Buffer.from(stl(await solid(examples[0])));
  expect(readFileSync("public/examples/tank.stl")).toEqual(generated);
  const poster = readFileSync("public/examples/tank-preview.png");
  expect(poster.readUInt32BE(16)).toBe(360);
  expect(poster.readUInt32BE(20)).toBe(280);
});
