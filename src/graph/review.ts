import { graphSchema, type Graph } from "./schema";
import tank from "../../fixtures/tank.json";
import books from "../../fixtures/books.json";
import flat from "../../fixtures/flat.json";
import uneven from "../../fixtures/uneven.json";

export const examples = [tank, books, flat, uneven].map((sample) =>
  graphSchema.parse(sample),
);
export const exampleIds = ["tank", "books", "flat", "uneven"] as const;
export function revision(graph: Graph, id: number) {
  Object.freeze(graph.x);
  Object.freeze(graph.y);
  return Object.freeze({ id, graph: Object.freeze(graph) });
}

export function readDraft(form: FormData, count: number) {
  const kind = form.get("kind");
  function numeric(field: string) {
    const raw = String(form.get(field) ?? "").trim();
    return /^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)
      ? Number(raw)
      : NaN;
  }
  function axis(key: string) {
    const description = {
      label: form.get(key + ".label"),
      unit: form.get(key + ".unit"),
    };
    return key === "x" && kind === "bar"
      ? description
      : {
          ...description,
          min: 0,
          max: numeric(key + ".max"),
          step: numeric(key + ".step"),
        };
  }
  return graphSchema.safeParse({
    kind,
    title: form.get("title"),
    version: 1,
    x: axis("x"),
    y: axis("y"),
    points: Array.from({ length: count }, (_, index) => ({
      x:
        kind === "line"
          ? numeric("points." + index + ".x")
          : form.get("points." + index + ".x"),
      y: numeric("points." + index + ".y"),
    })),
  });
}
