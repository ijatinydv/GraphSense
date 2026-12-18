import { useEffect, useRef, useState } from "react";
import type { Graph } from "../graph/schema";
import { boardGuide } from "../tactile/board";
import { Narrator } from "../audio/narrator";

export default function BoardGuide({ graph }: { graph: Graph }) {
  const guide = boardGuide(graph);
  const [step, setStep] = useState(0);
  const [speech, setSpeech] = useState(false);
  const [announcement, setAnnouncement] = useState({ sequence: 0, text: "" });
  function announce(text: string) {
    setAnnouncement((previous) => ({ sequence: previous.sequence + 1, text }));
  }
  const [error, setError] = useState("");
  const narrator = useRef(new Narrator());
  useEffect(() => {
    const voice = narrator.current;
    const stop = () => voice.cancel();
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", stop);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", stop);
    };
  }, []);
  function read(index: number) {
    if (!guide.steps[index]) return;
    narrator.current.cancel();
    setStep(index);
    setError("");
    const text =
      "Step " +
      (index + 1) +
      " of " +
      guide.steps.length +
      ". " +
      guide.steps[index];
    if (speech) {
      announce("");
      narrator.current.speak(text, () => {
        setError("Speech is unavailable. Use the written step.");
        announce(text);
      });
    } else announce(text);
  }
  return (
    <section className="board-guide" aria-label="Reusable board guide">
      <h3>Build on a reusable board</h3>
      <p>
        Optional guided construction using a cardboard grid or pegboard. The
        downloadable STL remains available above.
      </p>
      {guide.blocked ? (
        <p>{guide.blocked}</p>
      ) : (
        <>
          <p>
            Step {step + 1} of {guide.steps.length}
          </p>
          <p className="board-step">{guide.steps[step]}</p>
          <div className="row">
            <button
              aria-label="Previous board step"
              aria-disabled={step === 0}
              onClick={() => read(step - 1)}
            >
              Previous board step
            </button>
            <button
              aria-label="Next board step"
              aria-disabled={step === guide.steps.length - 1}
              onClick={() => read(step + 1)}
            >
              Next board step
            </button>
            <button onClick={() => read(step)}>Repeat step</button>
            <button
              onClick={() => {
                narrator.current.cancel();
                announce("");
              }}
            >
              Stop narration
            </button>
            <button
              aria-pressed={speech}
              onClick={() => {
                narrator.current.cancel();
                setSpeech(!speech);
              }}
            >
              Board speech {speech ? "on" : "off"}
            </button>
          </div>
          <span role="status" className="accessible">
            <span key={announcement.sequence}>{announcement.text}</span>
          </span>
          {error && <p role="alert">{error}</p>}
        </>
      )}
    </section>
  );
}
