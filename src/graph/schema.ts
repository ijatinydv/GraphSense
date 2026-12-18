import { z } from "zod";
const label = z.string().trim().min(1, "Enter a name.");
const axis = z.strictObject({ label, unit: z.string().trim() });
const number = z.number("Enter a finite number.");
const scale = axis
  .extend({
    min: z.literal(0),
    max: number.positive("Enter a maximum above zero."),
    step: number.positive("Enter a step above zero."),
  })
  .refine(
    ({ max, step }) => {
      const intervals = max / step;
      const nearest = Math.round(intervals);
      return (
        nearest >= 1 &&
        nearest <= 10 &&
        Math.abs(intervals - nearest) <= Number.EPSILON * nearest * 2
      );
    },
    {
      path: ["step"],
      message:
        "Choose a step that divides the scale into 1 to 10 equal intervals.",
    },
  );
const common = { version: z.literal(1), title: label, y: scale };
const points = <T extends z.ZodType>(x: T) =>
  z
    .array(z.strictObject({ x, y: number }).readonly())
    .min(2)
    .max(8)
    .readonly();
export const graphSchema = z
  .discriminatedUnion("kind", [
    z.strictObject({
      ...common,
      kind: z.literal("line"),
      x: scale,
      points: points(number),
    }),
    z.strictObject({
      ...common,
      kind: z.literal("bar"),
      x: axis,
      points: points(label),
    }),
  ])
  .superRefine((graph, context) => {
    const categories = new Set<string>();
    graph.points.forEach(({ x, y }, index) => {
      function report(field: string, message: string) {
        context.addIssue({
          code: "custom",
          path: ["points", index, field],
          message,
        });
      }
      if (y < 0 || y > graph.y.max)
        report("y", "Enter a value between 0 and " + graph.y.max + ".");
      if (typeof x === "string") {
        if (categories.has(x))
          report("x", "Use a different category for each bar.");
        categories.add(x);
      } else if (graph.kind === "line") {
        if (x < 0 || x > graph.x.max)
          report("x", "Enter a value between 0 and " + graph.x.max + ".");
        if (index > 0 && x <= graph.points[index - 1].x)
          report(
            "x",
            "Enter a value greater than the previous horizontal value.",
          );
      }
    });
  });
export type Graph = z.infer<typeof graphSchema>;
