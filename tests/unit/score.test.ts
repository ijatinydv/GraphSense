import { it, expect } from "vitest";
import { examples } from "../../src/graph/review";
import { score, pitch } from "../../src/audio/score";
const [tank, books, flat, uneven] = examples;
it("keeps the same octave for every graph", () => {
  expect(pitch(0, 8)).toBe(220);
  expect(pitch(4, 8)).toBeCloseTo(311.13);
  expect(pitch(8, 8)).toBe(440);
  expect(new Set(score(flat, 1).map((note) => note.hz)).size).toBe(1);
});
it("uses distance for lines and equal slots for bars", () => {
  const [first, middle, last] = score(uneven, 1);
  expect(last.time - middle.time).toBeCloseTo(3 * (middle.time - first.time));
  expect(score(uneven, 2)[2].time).toBe(last.time / 2);
  const bars = score(books, 1);
  expect(bars[1].hz).toBe(220);
  expect(bars[2].time).toBe(2 * bars[1].time);
  expect(bars[1].text).toBe("Tue · 0 Books");
});
it("speaks original coordinates including units", () => {
  expect(score(tank, 1)[3].text).toBe("3 minutes · 8 litres");
});
