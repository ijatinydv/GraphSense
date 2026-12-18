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
const response = z.strictObject({ draft: z.union([line, bar, z.null()]) });
export type Draft = NonNullable<z.infer<typeof response>["draft"]>;
export type Extraction = { draft: Draft; warnings: Record<string, string> };
export const outputSchema = z.toJSONSchema(response, { target: "draft-7" });

export function parseDraft(value: unknown): Extraction | null {
  const { draft } = response.parse(value);
  if (!draft) return null;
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
