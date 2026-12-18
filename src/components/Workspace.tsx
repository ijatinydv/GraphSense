"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { examples, revision } from "../graph/review";
import type { Graph } from "../graph/schema";
import GraphReview from "./GraphReview";
import PhotoImport from "./PhotoImport";
import GraphFigure from "./GraphFigure";

export default function Workspace() {
  const [current, setCurrent] = useState(() => revision(examples[0], 1));
  const [mode, setMode] = useState<"view" | "edit" | "new" | "photo">("view");
  const chooser = useRef<HTMLDialogElement>(null);
  const { graph, id } = current;
  const example = examples.findIndex((sample) => graph === sample);
  const focusHeading = useRef(false);
  useLayoutEffect(() => {
    if (focusHeading.current) document.querySelector("h1")?.focus();
    focusHeading.current = false;
  }, [mode, id]);
  function show(next: typeof mode) {
    focusHeading.current = true;
    chooser.current?.close();
    setMode(next);
  }
  function confirm(next: Graph) {
    setCurrent(revision(next, id + 1));
    show("view");
  }
  return (
    <>
      <header>
        <strong>
          <svg aria-hidden="true" width="34" height="32">
            {examples[0].points.map(({ y }, index) => (
              <rect
                key={index}
                x={index * 7}
                y={28 - y * 3}
                width="4"
                height={y * 3}
                rx="2"
              />
            ))}
          </svg>
          GraphSense
        </strong>
        {mode === "view" && (
          <button onClick={() => chooser.current?.showModal()}>
            Change graph
          </button>
        )}
      </header>
      <dialog ref={chooser} aria-labelledby="choices">
        <h2 id="choices">Change graph</h2>
        <h3>Examples</h3>
        {examples.map((sample) => (
          <button key={sample.title} onClick={() => confirm(sample)}>
            {sample.title}
          </button>
        ))}
        <button className="primary" onClick={() => show("new")}>
          Enter values
        </button>
        <button onClick={() => show("photo")}>Upload photo</button>
        <button onClick={() => chooser.current?.close()}>Close</button>
      </dialog>
      <main id="graph" tabIndex={-1}>
        {mode === "view" ? (
          <section key={id}>
            <p>
              {example >= 0 ? "Example 0" + (example + 1) : "Confirmed"} ·{" "}
              {graph.kind === "line" ? "Line graph" : "Bar chart"}
            </p>
            <GraphFigure graph={graph} edit={() => show("edit")} />
          </section>
        ) : mode === "photo" ? (
          <PhotoImport onConfirm={confirm} onCancel={() => show("view")} />
        ) : (
          <GraphReview
            initial={mode === "edit" ? graph : undefined}
            onConfirm={confirm}
            onCancel={() => show("view")}
          />
        )}
      </main>
    </>
  );
}
