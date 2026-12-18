import { z } from "zod";

const label = z.string().min(1).max(160).nullable();
const number = z.number().nullable();
const axis = z.strictObject({ label, unit: z.string().max(64).nullable() });
const scale = axis.extend({ min: z.literal(0), max: number, step: number });
const common = { version: z.literal(1), title: label, y: scale };
const line = z.strictObject({
  ...common,
  kind: z.literal("line"),
  x: scale,
  points: z
    .array(z.strictObject({ x: number, y: number }))
    .min(2)
    .max(8),
});
const bar = z.strictObject({
  ...common,
  kind: z.literal("bar"),
  x: axis,
  points: z
    .array(z.strictObject({ x: label, y: number }))
    .min(2)
    .max(8),
});
const failure = z.strictObject({
  reason: z.enum([
    "unclear_origin",
    "unclear_count",
    "unsupported_chart",
    "unreadable_image",
  ]),
});
const response = z.strictObject({ draft: z.union([line, bar, failure]) });
export type Draft = z.infer<typeof line> | z.infer<typeof bar>;
export type Extraction = { draft: Draft; warnings: Record<string, string> };
export const outputSchema = z.toJSONSchema(response, { target: "draft-7" });

export function parseDraft(
  value: unknown,
): Extraction | z.infer<typeof failure> | null {
  // Older responses may omit the reason. Keep that distinct from a definite rejection.
  if (z.strictObject({ draft: z.null() }).safeParse(value).success) return null;
  const { draft } = response.parse(value);
  if ("reason" in draft) return draft;
  const warnings: Record<string, string> = {};
  function flagUnknowns(item: unknown, path: string) {
    if (item === null)
      warnings[path] = "Unclear in the photo. Check this field.";
    else if (typeof item === "object") {
      for (const [key, child] of Object.entries(item))
        flagUnknowns(child, path ? path + "." + key : key);
    }
  }
  flagUnknowns(draft, "");
  return { draft, warnings };
}
