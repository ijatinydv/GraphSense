import {
  useEffect,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type Ref,
} from "react";
import { GraphAudio } from "../audio/player";
import { score } from "../audio/score";
import type { Graph } from "../graph/schema";

type Props = {
  graph: Graph;
  selected: number;
  select: (index: number) => void;
  draw: (index: number, fraction: number) => void;
  ref: Ref<{ step: (index: number) => void }>;
};

export default function Player({ graph, selected, select, draw, ref }: Props) {
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  const [speech, setSpeech] = useState<"unavailable" | "on" | "off">(
    "unavailable",
  );
  const [speed, setSpeed] = useState(1);
  const [initialized, setInitialized] = useState(false);
  const [error, setError] = useState("");
  const [announcement, announce] = useState("");
  const notes = useMemo(() => score(graph, speed), [graph, speed]);
  const audio = useRef<GraphAudio | null>(null);
  const renderFrame = useRef(draw);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(() => {
    renderFrame.current = draw;
  }, [draw]);

  const cancelSpeech = useCallback(() => {
    if (utterance.current) {
      utterance.current.onend = null;
      utterance.current.onerror = null;
      utterance.current = null;
      window.speechSynthesis?.cancel();
    }
  }, []);
  const stop = useCallback(() => {
    audio.current?.stop();
    cancelSpeech();
    renderFrame.current(-1, 0);
    setState("idle");
  }, [cancelSpeech]);
  useEffect(() => {
    const engine = new GraphAudio(() => {
      stop();
      setError("Audio interrupted. Try playing again or use the text values.");
    });
    audio.current = engine;
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", stop);
    const ready = requestAnimationFrame(() => {
      setInitialized(true);
      if (window.speechSynthesis && window.SpeechSynthesisUtterance)
        setSpeech("off");
    });
    return () => {
      cancelAnimationFrame(ready);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", stop);
      cancelSpeech();
      engine.dispose();
    };
  }, [cancelSpeech, stop]);

  function step(index: number) {
    if (!notes[index]) return;
    stop();
    select(index);
    setError("");
    const message =
      "Point " +
      (index + 1) +
      " of " +
      notes.length +
      ". " +
      notes[index].text.replace(" · ", ", ");
    audio.current?.play(
      [{ ...notes[index], time: 0 }],
      false,
      1,
      () => {},
      () => {},
    );
    if (speech === "on") {
      const request = new SpeechSynthesisUtterance(message);
      utterance.current = request;
      request.onend = () => {
        utterance.current = null;
      };
      request.onerror = () => {
        setSpeech("unavailable");
        announce(message);
      };
      window.speechSynthesis.speak(request);
    } else announce(message);
  }
  useImperativeHandle(ref, () => ({ step }));

  function toggle() {
    if (state === "playing") {
      audio.current?.pause();
      setState("paused");
    } else if (state === "paused") {
      audio.current?.resume();
      setState("playing");
    } else {
      stop();
      setError("");
      setState("playing");
      const reduced = matchMedia("(prefers-reduced-motion: reduce)");
      let last = -1;
      audio.current?.play(
        notes,
        graph.kind === "bar",
        speed,
        (index, fraction) => {
          if (last !== index) {
            select(index);
            last = index;
          }
          renderFrame.current(index, reduced.matches ? 0 : fraction);
        },
        stop,
      );
    }
  }
  return (
    <>
      <div
        className="selection row"
        role="group"
        aria-label="Listen"
        onKeyDown={(event) => {
          if (
            event.target instanceof HTMLSelectElement ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey
          )
            return;
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            step(selected + (event.key === "ArrowRight" ? 1 : -1));
          }
        }}
      >
        <button disabled={!initialized} className="play" onClick={toggle}>
          <span aria-hidden="true">{state === "playing" ? "Ⅱ" : "▶"}</span>{" "}
          {state === "idle"
            ? "Play graph"
            : state === "playing"
              ? "Pause"
              : "Resume"}
        </button>
        <button
          aria-label="Previous"
          aria-disabled={selected === 0}
          onClick={() => step(selected - 1)}
        >
          ←
        </button>
        <button
          aria-label="Next"
          aria-disabled={selected === notes.length - 1}
          onClick={() => step(selected + 1)}
        >
          →
        </button>
        <output aria-live="off">
          <small>
            Point {selected + 1} of {notes.length}
          </small>
          {notes[selected].text}
        </output>
        <button onClick={() => step(selected)}>Repeat</button>
        <button onClick={stop}>Stop</button>
        <details className="player-options">
          <summary>Options</summary>
          <label>
            Speed{" "}
            <select
              value={speed}
              onChange={(event) => {
                stop();
                setSpeed(Number(event.target.value));
              }}
            >
              {[0.5, 1, 1.5, 2].map((rate) => (
                <option key={rate} value={rate}>
                  {rate}×
                </option>
              ))}
            </select>
          </label>
          <button
            disabled={speech === "unavailable"}
            aria-pressed={speech === "on"}
            onClick={() => {
              cancelSpeech();
              setSpeech(speech === "on" ? "off" : "on");
            }}
          >
            Speech {speech}
          </button>
        </details>
      </div>
      <span className="accessible" role="status">
        {announcement}
      </span>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
