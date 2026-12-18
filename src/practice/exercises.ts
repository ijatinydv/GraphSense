import type { Graph } from "../graph/schema";
import { examples } from "../graph/review";

const questions = [
  {
    id: "tank-maximum",
    prompt:
      "At which minute does the tank contain the greatest volume of water?",
    answerLabel: "Minute",
    unit: "minutes",
  },
  {
    id: "books-wednesday",
    prompt: "How many books were borrowed on Wednesday?",
    answerLabel: "Books borrowed",
    unit: "books",
  },
] as const;

function fingerprint(graph: Graph) {
  return JSON.stringify([
    graph.kind,
    graph.title,
    graph.x.label,
    graph.x.unit,
    graph.kind === "line" ? [graph.x.min, graph.x.max, graph.x.step] : null,
    graph.y.label,
    graph.y.unit,
    graph.y.min,
    graph.y.max,
    graph.y.step,
    graph.points.map((point) => [point.x, point.y]),
  ]);
}
export function exerciseFor(graph: Graph) {
  const index = examples
    .slice(0, 2)
    .findIndex((sample) => fingerprint(sample) === fingerprint(graph));
  return index >= 0 ? questions[index] : undefined;
}
export function checkAnswer(graph: Graph, input: string) {
  const exercise = exerciseFor(graph);
  if (!exercise)
    return {
      status: "unavailable",
      feedback: "Choose one of the original examples to practise.",
    } as const;
  const text = input.trim();
  if (
    !/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text) ||
    !Number.isFinite(Number(text))
  )
    return {
      status: "invalid",
      feedback: "Enter a number before checking your answer.",
    } as const;
  const answer = exercise.id === "tank-maximum" ? 3 : 6;
  return Number(text) === answer
    ? ({
        status: "correct",
        feedback:
          exercise.id === "tank-maximum"
            ? "Correct. The greatest volume is at minute 3."
            : "Correct. On Wednesday, 6 books were borrowed.",
      } as const)
    : ({
        status: "incorrect",
        feedback:
          "That answer does not match this graph. Explore the values and try again.",
      } as const);
}
