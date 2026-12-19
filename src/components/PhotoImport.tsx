import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Graph } from "../graph/schema";
import type { Extraction } from "../server/draft";
import {
  imageHelp,
  imageTypes,
  maxBytes,
  maxPixels,
} from "../graph/imageLimits";
import GraphReview from "./GraphReview";

type Props = { onConfirm: (graph: Graph) => void; onCancel: () => void };
type Stage = "choose" | "checking" | "preview" | "reading" | "review";

export default function PhotoImport({ onConfirm, onCancel }: Props) {
  const [stage, setStage] = useState<Stage>("choose");
  const [photo, setPhoto] = useState<{ file: File; url: string }>();
  const [extraction, setExtraction] = useState<Extraction>();
  const [error, setError] = useState("");
  const active = useRef<AbortController | null>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(
    () => () => {
      active.current?.abort();
    },
    [],
  );
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo.url);
    },
    [photo],
  );
  useLayoutEffect(() => {
    if (stage === "review" || stage === "choose")
      panel.current?.querySelector("h1")?.focus();
    else
      panel.current?.querySelector<HTMLButtonElement>("[data-action]")?.focus();
  }, [stage]);

  function cancel() {
    active.current?.abort();
    active.current = null;
    setStage(photo ? "preview" : "choose");
  }
  function reset() {
    cancel();
    setPhoto(undefined);
    setExtraction(undefined);
    setError("");
    setStage("choose");
  }
  async function choose(file: File) {
    reset();
    const controller = new AbortController();
    active.current = controller;
    setStage("checking");
    try {
      if (!imageTypes.includes(file.type) || !file.size || file.size > maxBytes)
        throw Error();
      const bitmap = await createImageBitmap(file);
      const pixels = bitmap.width * bitmap.height;
      bitmap.close();
      if (controller.signal.aborted) return;
      if (pixels > maxPixels) throw Error();
      setPhoto({ file, url: URL.createObjectURL(file) });
      setStage("preview");
    } catch {
      if (!controller.signal.aborted) {
        setError(imageHelp);
        setStage("choose");
      }
    }
  }
  async function send() {
    if (!photo || stage !== "preview") return;
    const controller = new AbortController();
    active.current = controller;
    const timeout = AbortSignal.timeout(20000);
    setStage("reading");
    setError("");
    const body = new FormData();
    body.append("image", photo.file, "chart");
    try {
      const response = await fetch("/api/extract", {
        method: "POST",
        body,
        signal: AbortSignal.any([controller.signal, timeout]),
        cache: "no-store",
      });
      const result = await response.json();
      if (controller.signal.aborted || active.current !== controller) return;
      if (!response.ok) {
        setError(
          result.error || "Photo reading failed. Retry or enter values.",
        );
        setStage("preview");
        return;
      }
      if (!result.draft || !result.warnings) throw Error();
      setExtraction(result);
      setStage("review");
    } catch {
      if (controller.signal.aborted) return;
      setError(
        timeout.aborted
          ? "Reading took too long. Retry or enter values."
          : "Photo reading failed. Retry or enter values.",
      );
      setStage("preview");
    }
  }
  const pending = stage === "reading" || stage === "checking";
  return (
    <div
      ref={panel}
      className={stage === "review" ? "photo-review" : "photo-import"}
    >
      {stage !== "review" && (
        <>
          <h1 tabIndex={-1}>Upload photo</h1>
          <p>
            {imageHelp} Crop to a single graph and remove any names or personal
            details.
          </p>
          <p>
            Preview stays on this device. Reading shares the chart with Novita
            for transcription and may incur charges. GraphSense strips metadata
            before forwarding and does not save the photo. Cancel cannot recall
            an image already sent.
          </p>
          {stage === "choose" && (
            <label>
              Graph photo
              <input
                type="file"
                accept={imageTypes.join(",")}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void choose(file);
                }}
              />
            </label>
          )}
          {error && (
            <p role="alert" className="error">
              ⚠ {error}
            </p>
          )}
        </>
      )}
      {photo && (
        <div className="preview">
          {/* A local object URL must never go through the server image optimizer. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.url} alt="Selected graph photo" />
          {stage === "review" && (
            <>
              <p>
                Compare every field with the photo before confirming. Ask a
                teacher if you cannot check a value.
              </p>
              <button type="button" onClick={reset}>
                Retake
              </button>
            </>
          )}
        </div>
      )}
      {pending ? (
        <div className="row">
          <p role="status">
            {stage === "reading" ? "Reading the graph…" : "Checking the image…"}
          </p>
          <button data-action onClick={cancel}>
            Cancel reading
          </button>
        </div>
      ) : stage === "review" ? (
        <GraphReview
          initial={extraction?.draft}
          warnings={extraction?.warnings}
          onConfirm={onConfirm}
          onCancel={onCancel}
        />
      ) : (
        <div className="row">
          {photo && (
            <>
              <button data-action className="primary" onClick={send}>
                {error ? "Retry" : "Read graph photo"}
              </button>
              <button onClick={reset}>Retake</button>
            </>
          )}
          <button onClick={() => setStage("review")}>Enter values</button>
          <button onClick={onCancel}>Cancel</button>
        </div>
      )}
    </div>
  );
}
