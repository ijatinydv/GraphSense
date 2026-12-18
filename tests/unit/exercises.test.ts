import { it, expect } from "vitest";
import { examples } from "../../src/graph/review";
import { exerciseFor, checkAnswer } from "../../src/practice/exercises";
it("binds the original tank and books questions to exact data", () => {
  expect(exerciseFor(examples[0])?.answerLabel).toBe("Minute");
  expect(exerciseFor(examples[1])?.prompt).toContain("Wednesday");
  expect(checkAnswer(examples[0], "3")).toMatchObject({ status: "correct" });
  expect(checkAnswer(examples[1], "6")).toMatchObject({ status: "correct" });
  expect(checkAnswer(examples[0], "2")).toMatchObject({ status: "incorrect" });
  expect(checkAnswer(examples[1], "4")).toMatchObject({ status: "incorrect" });
});
it("does not treat blank or malformed input as zero or an answer", () => {
  for (const answer of ["", " ", "3 minutes", "NaN", "Infinity", "6x"]) {
    expect(checkAnswer(examples[0], answer).status).toBe("invalid");
  }
  expect(checkAnswer(examples[0], "3.0").status).toBe("correct");
});
it("does not attach an old exercise after editing or for other samples", () => {
  const changed = {
    ...examples[0],
    points: examples[0].points.map((point, index) => ({
      ...point,
      y: index === 3 ? 6 : point.y,
    })),
  } as (typeof examples)[0];
  expect(exerciseFor(changed)).toBeUndefined();
  expect(checkAnswer(changed, "3").status).toBe("unavailable");
  expect(exerciseFor(examples[2])).toBeUndefined();
  expect(
    exerciseFor({ ...examples[0], title: "Different exercise" }),
  ).toBeUndefined();
});
it("exposes no answer or correctness hint in the question definition", () => {
  expect(Object.keys(exerciseFor(examples[0])!).sort()).toEqual([
    "answerLabel",
    "id",
    "prompt",
    "unit",
  ]);
});
