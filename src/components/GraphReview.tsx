import { useLayoutEffect, useRef, useState } from "react";
import type { Draft } from "../server/draft";
import type { Graph } from "../graph/schema";
import { readDraft } from "../graph/review";

type Props = {
  initial?: Graph | Draft;
  warnings?: Record<string, string>;
  onConfirm: (graph: Graph) => void;
  onCancel: () => void;
};
export default function GraphReview({
  initial,
  warnings = {},
  onConfirm,
  onCancel,
}: Props) {
  const [kind, setKind] = useState(initial?.kind ?? "line");
  const nextId = useRef(8);
  const [rows, setRows] = useState<
    Array<{ id: number; x: string | number | null; y: string | number | null }>
  >(
    () =>
      initial?.points.map((point, id) => ({ id, ...point })) ?? [
        { id: 0, x: "", y: "" },
        { id: 1, x: "", y: "" },
      ],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const names: Record<string, string> = {};
  function field(
    key: string,
    label: string,
    value: string | number | null = "",
    numeric = false,
    warningKey = key,
  ) {
    names[key] = label;
    const warning = warnings[warningKey];
    const message = errors[key] || warning;
    return (
      <label>
        {label}
        <input
          id={key}
          name={key}
          defaultValue={value ?? ""}
          inputMode={numeric ? "decimal" : "text"}
          aria-invalid={!!errors[key]}
          aria-describedby={message ? key + "-error" : undefined}
        />
        {message && (
          <span className="error" id={key + "-error"}>
            ⚠ {message}
          </span>
        )}
      </label>
    );
  }
  function axis(key: "x" | "y", name: string) {
    const scale = initial?.[key];
    return (
      <fieldset>
        <legend>{name} axis</legend>
        <div className="fields">
          {field(key + ".label", name + " label", scale?.label)}
          {field(key + ".unit", name + " unit (optional)", scale?.unit)}
          {(key === "y" || kind === "line") && (
            <>
              {field(
                key + ".max",
                name + " maximum",
                scale && "max" in scale ? scale.max : "",
                true,
              )}
              {field(
                key + ".step",
                name + " step",
                scale && "step" in scale ? scale.step : "",
                true,
              )}
            </>
          )}
        </div>
      </fieldset>
    );
  }
  const inputs = (
    <>
      <div className="fields">
        <label>
          Graph type
          <select
            name="kind"
            value={kind}
            onChange={(event) => {
              setKind(event.target.value === "bar" ? "bar" : "line");
              setErrors({});
            }}
          >
            <option value="line">Line graph</option>
            <option value="bar">Bar chart</option>
          </select>
        </label>
        {field("title", "Graph title", initial?.title)}
      </div>
      <p>Numeric scales start at zero. Use 1 to 10 equal intervals.</p>
      {axis("x", "Horizontal")}
      {axis("y", "Vertical")}
      {rows.map((row, index) => (
        <fieldset key={row.id}>
          <legend>Row {index + 1}</legend>
          <div className="fields">
            {field(
              "points." + index + ".x",
              (kind === "line" ? "Horizontal value " : "Category ") +
                (index + 1),
              row.x,
              kind === "line",
              "points." + row.id + ".x",
            )}
            {field(
              "points." + index + ".y",
              "Vertical value " + (index + 1),
              row.y,
              true,
              "points." + row.id + ".y",
            )}
            <button
              type="button"
              disabled={rows.length === 2}
              onClick={() => {
                setErrors({});
                setRows(rows.filter((item) => item.id !== row.id));
                focusAfterRender(
                  "points." + Math.min(index, rows.length - 2) + ".x",
                );
              }}
            >
              Remove row {index + 1}
            </button>
          </div>
        </fieldset>
      ))}
    </>
  );
  const pendingFocus = useRef("");
  function focusAfterRender(id: string) {
    pendingFocus.current = id;
  }
  useLayoutEffect(() => {
    if (pendingFocus.current)
      document.getElementById(pendingFocus.current)?.focus();
    pendingFocus.current = "";
  });
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const result = readDraft(
          new FormData(event.currentTarget),
          rows.length,
        );
        if (result.success) return onConfirm(result.data);
        setErrors(
          Object.fromEntries(
            result.error.issues.map((issue) => [
              issue.path.join("."),
              issue.message,
            ]),
          ),
        );
        focusAfterRender("issues");
      }}
    >
      <h1 tabIndex={-1}>Check the values</h1>
      {Object.keys(errors).length > 0 && (
        <div role="alert" id="issues" tabIndex={-1} className="error">
          <strong>Correct these fields</strong>
          {Object.entries(errors).map(([key, message]) => (
            <a key={key} href={"#" + key}>
              {names[key]} — {message}
            </a>
          ))}
        </div>
      )}
      {inputs}
      <div className="row">
        <button
          type="button"
          disabled={rows.length >= 8}
          onClick={() => {
            setRows([...rows, { id: nextId.current++, x: "", y: "" }]);
            focusAfterRender("points." + rows.length + ".x");
          }}
        >
          Add row
        </button>
        <button className="primary">Confirm graph</button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
