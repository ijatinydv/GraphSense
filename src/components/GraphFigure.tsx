import Practice from "./Practice";
import Template from "./Template";
import Player from "./Player";
import { useEffect, useRef, useState } from "react";
import type { Graph } from "../graph/schema";

type Scale = Graph["y"];
function ticks(scale: Scale) {
  const count = Math.round(scale.max / scale.step);
  return Array.from({ length: count + 1 }, (_, index) =>
    index === count ? scale.max : Number((scale.step * index).toPrecision(15)),
  );
}
function caption(axis: Graph["x"]) {
  return axis.label + (axis.unit ? " (" + axis.unit + ")" : "");
}
export default function GraphFigure({
  graph,
  edit,
}: {
  graph: Graph;
  edit: () => void;
}) {
  const plot = useRef<SVGSVGElement>(null);
  const [{ width, height, font, measure }, resize] = useState({
    width: 300,
    height: 210,
    font: 14,
    measure: (text: string) => text.length * 12,
  });
  const [mode, setMode] = useState("listen");
  const [selected, select] = useState(0);
  useEffect(() => {
    const svg = plot.current;
    if (!svg) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry.contentRect.width || !entry.contentRect.height) return;
      const context = document.createElement("canvas").getContext("2d")!;
      context.font = getComputedStyle(svg).font;
      resize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
        measure: (text: string) => context.measureText(text).width,
        font: parseFloat(getComputedStyle(svg).fontSize),
      });
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, [mode]);
  const yTicks = ticks(graph.y);
  const xTicks =
    graph.kind === "line"
      ? ticks(graph.x)
      : graph.points.map((_, index) => index + 1);
  const labelWidth = (values: number[]) =>
    Math.max(...values.map((value) => measure(String(value))));
  const left = Math.min(
    width / 4,
    Math.max(32, labelWidth(yTicks) + 12, labelWidth(xTicks) / 2 + 6),
  );
  const right =
    width - Math.min(width / 4, Math.max(16, labelWidth(xTicks) / 2 + 6));
  const baseline = height - font - 16;
  const top = 16;
  const slot = (right - left) / graph.points.length;
  function horizontal(value: number | string, index: number) {
    return graph.kind === "line"
      ? left + (Number(value) / graph.x.max) * (right - left)
      : left + slot * (index + 0.5);
  }
  const vertical = (value: number) =>
    baseline - (value / graph.y.max) * (baseline - top);
  const positions = graph.points.map(({ x, y }, index) => ({
    x: horizontal(x, index),
    y: vertical(y),
  }));
  const active = positions[selected];
  const player = useRef<{ step: (index: number) => void; stop: () => void }>(
    null,
  );
  const guide = useRef<SVGGElement>(null);
  function draw(index: number, fraction: number) {
    const marker = guide.current;
    if (!marker) return;
    if (index < 0) {
      marker.removeAttribute("data-guide");
      return;
    }
    const start = positions[index];
    const end = positions[index + 1] ?? start;
    marker.setAttribute("data-guide", "true");
    marker.setAttribute(
      "transform",
      "translate(" +
        (start.x + (end.x - start.x) * fraction) +
        " " +
        (start.y + (end.y - start.y) * fraction) +
        ")",
    );
  }
  const compact =
    left < labelWidth(yTicks) + 12 ||
    right - left < 2 * (labelWidth(xTicks) + 8);
  const numbered =
    graph.kind === "bar" &&
    graph.points.some((point) => measure(point.x) > slot - 8);
  return (
    <>
      <div className="heading">
        <h1 tabIndex={-1}>{graph.title}</h1>
        <details>
          <summary>View data</summary>
          <table>
            <caption>{graph.title}</caption>
            <thead>
              <tr>
                <th>{caption(graph.x)}</th>
                <th>{caption(graph.y)}</th>
              </tr>
            </thead>
            <tbody>
              {graph.points.map(({ x, y }) => (
                <tr key={x}>
                  <th scope="row">{x}</th>
                  <td>{y}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button onClick={edit}>Edit values</button>
        </details>
      </div>
      <nav aria-label="Output mode">
        {["listen", "tactile", "practice"].map((item) => (
          <button
            key={item}
            aria-pressed={mode === item}
            onClick={() => {
              player.current?.stop();
              setMode(item);
            }}
          >
            {item === "listen"
              ? "Listen"
              : item === "tactile"
                ? "Tactile"
                : "Practice"}
          </button>
        ))}
      </nav>
      <div
        role="region"
        aria-label={
          mode === "listen"
            ? "Listen"
            : mode === "tactile"
              ? "Tactile"
              : "Practice"
        }
      >
        {mode !== "tactile" ? (
          <>
            <figure>
              <strong>{caption(graph.y)}</strong>
              <svg
                ref={plot}
                role="img"
                aria-label={graph.title + ". Values available under View data."}
                viewBox={"0 0 " + width + " " + height}
                onClick={(event) => {
                  const target =
                    event.clientX -
                    event.currentTarget.getBoundingClientRect().left;
                  player.current?.step(
                    positions.reduce(
                      (best, point, index) =>
                        Math.abs(point.x - target) <
                        Math.abs(positions[best].x - target)
                          ? index
                          : best,
                      0,
                    ),
                  );
                }}
              >
                {!compact &&
                  yTicks.map((value, index) => {
                    const y = vertical(value);
                    return (
                      <g key={index}>
                        <path
                          d={"M" + left + " " + y + " H" + right}
                          stroke="var(--line)"
                        />
                        {(index === 0 ||
                          index === yTicks.length - 1 ||
                          (baseline - top) / (yTicks.length - 1) >
                            font * 1.3) && (
                          <text
                            x={left - 10}
                            y={y}
                            textAnchor="end"
                            dominantBaseline="middle"
                          >
                            {value}
                          </text>
                        )}
                      </g>
                    );
                  })}
                {!compact &&
                  xTicks.map((value, index) => {
                    if (
                      graph.kind === "line" &&
                      index > 0 &&
                      index < xTicks.length - 1 &&
                      (right - left) / (xTicks.length - 1) <
                        labelWidth(xTicks) + 8
                    )
                      return null;
                    return (
                      <text
                        key={index}
                        x={horizontal(value, index)}
                        y={height - 4}
                        textAnchor="middle"
                      >
                        {graph.kind === "bar" && !numbered
                          ? graph.points[index].x
                          : value}
                      </text>
                    );
                  })}
                <path
                  d={"M" + left + " " + top + " V" + baseline + " H" + right}
                  fill="none"
                  stroke="var(--border)"
                  strokeWidth="2"
                />
                {graph.kind === "line" && (
                  <polyline
                    points={positions.map(({ x, y }) => x + "," + y).join(" ")}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="3"
                  />
                )}
                {positions.map(({ x, y }, index) =>
                  graph.kind === "bar" ? (
                    <rect
                      key={index}
                      x={x - slot * 0.3}
                      width={slot * 0.6}
                      y={y === baseline ? y - 2 : y}
                      height={Math.max(2, baseline - y)}
                      stroke="var(--accent)"
                      strokeWidth="2"
                      fill={y === baseline ? "white" : "var(--accent)"}
                    />
                  ) : (
                    <circle
                      key={index}
                      cx={x}
                      cy={y}
                      r="5"
                      data-value={graph.points[index].y}
                      stroke="var(--accent)"
                      strokeWidth="3"
                      fill={selected === index ? "var(--accent)" : "white"}
                    />
                  ),
                )}
                <circle
                  className="ring"
                  cx={active.x}
                  cy={active.y}
                  r="9"
                  fill="none"
                  stroke="var(--ink)"
                  strokeWidth="2"
                />
                <g ref={guide} className="guide">
                  <path
                    d={"M0 -" + height + " V" + height}
                    stroke="var(--ink)"
                    strokeDasharray="4 4"
                  />
                  <circle
                    r="9"
                    fill="var(--accent)"
                    stroke="white"
                    strokeWidth="4"
                  />
                  <circle
                    r="12"
                    fill="none"
                    stroke="var(--ink)"
                    strokeWidth="2"
                  />
                </g>
              </svg>
              <figcaption>{caption(graph.x)}</figcaption>
              {graph.kind === "bar" && (numbered || compact) && (
                <ol>
                  {graph.points.map((point) => (
                    <li key={point.x}>{point.x}</li>
                  ))}
                </ol>
              )}
              <div className={compact ? "" : "accessible"}>
                {graph.kind === "line" &&
                  "Horizontal 0 to " +
                    graph.x.max +
                    " step " +
                    graph.x.step +
                    ". "}
                Vertical 0 to {graph.y.max} step {graph.y.step}.
              </div>
            </figure>
            <Player
              ref={player}
              graph={graph}
              selected={selected}
              select={select}
              draw={draw}
            />
            {mode === "practice" && (
              <Practice
                graph={graph}
                stopPlayback={() => player.current?.stop()}
              />
            )}
          </>
        ) : (
          <Template graph={graph} />
        )}
      </div>
    </>
  );
}
