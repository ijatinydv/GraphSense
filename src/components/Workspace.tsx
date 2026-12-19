"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { examples, revision } from "../graph/review";
import type { Graph } from "../graph/schema";
import GraphReview from "./GraphReview";
import PhotoImport from "./PhotoImport";
import GraphFigure from "./GraphFigure";
import Brand from "./Brand";
import Link from "next/link";
import GraphStart from "./GraphStart";

export default function Workspace({
  initialExampleIndex,
}: {
  initialExampleIndex?: number;
}) {
  const [current, setCurrent] = useState(() =>
    initialExampleIndex === undefined
      ? undefined
      : revision(examples[initialExampleIndex], 1),
  );
  const [mode, setMode] = useState<"start" | "view" | "edit" | "new" | "photo">(
    initialExampleIndex === undefined ? "start" : "view",
  );
  const chooser = useRef<HTMLDialogElement>(null);
  const graph = current?.graph;
  const id = current?.id ?? 0;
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
      <a className="skip" href="#graph">
        Skip to graph
      </a>
      <header>
        <Link
          href="/"
          className="workspace-brand"
          aria-label="GraphSense home"
          prefetch={false}
        >
          <Brand />
        </Link>
        {mode === "view" && (
          <button onClick={() => chooser.current?.showModal()}>
            Change graph
          </button>
        )}
      </header>
      <dialog ref={chooser} aria-labelledby="choices">
        <h2 id="choices">Change graph</h2>
        <button className="primary" onClick={() => show("photo")}>
          Upload photo
        </button>
        <button onClick={() => show("new")}>Enter values</button>
        <h3>Examples</h3>
        {examples.map((sample) => (
          <button key={sample.title} onClick={() => confirm(sample)}>
            {sample.title}
          </button>
        ))}
        <button onClick={() => chooser.current?.close()}>Close</button>
      </dialog>
      <main id="graph" tabIndex={-1}>
        {mode === "start" ? (
          <GraphStart
            onPhoto={() => show("photo")}
            onEnter={() => show("new")}
          />
        ) : mode === "view" && graph ? (
          <section key={id}>
            <p>
              {example >= 0 ? "Example 0" + (example + 1) : "Confirmed"} ·{" "}
              {graph.kind === "line" ? "Line graph" : "Bar chart"}
            </p>
            <GraphFigure graph={graph} edit={() => show("edit")} />
          </section>
        ) : mode === "photo" ? (
          <PhotoImport
            onConfirm={confirm}
            onCancel={() => show(current ? "view" : "start")}
          />
        ) : (
          <GraphReview
            initial={mode === "edit" ? graph : undefined}
            onConfirm={confirm}
            onCancel={() => show(current ? "view" : "start")}
          />
        )}
      </main>
    </>
  );
}
