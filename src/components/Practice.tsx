import { useId, useLayoutEffect, useRef, useState } from "react";
import type { Graph } from "../graph/schema";
import { checkAnswer, exerciseFor } from "../practice/exercises";

export default function Practice({
  graph,
  stopPlayback,
}: {
  graph: Graph;
  stopPlayback: () => void;
}) {
  const exercise = exerciseFor(graph);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const focus = useRef(false);
  const id = useId();
  useLayoutEffect(() => {
    if (focus.current) field.current?.focus();
    focus.current = false;
  });
  return (
    <section className="practice" aria-label="Practice exercise">
      <h2>Practice</h2>
      {exercise ? (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            stopPlayback();
            const result = checkAnswer(graph, answer);
            if (result.status === "invalid") {
              setError(result.feedback);
              field.current?.focus();
              return;
            }
            setError("");
            setFeedback(result.feedback);
          }}
        >
          <p id={id + "-question"}>{exercise.prompt}</p>
          <div className="answer-field">
            <label htmlFor={id}>{exercise.answerLabel}</label>
            <input
              ref={field}
              id={id}
              value={answer}
              readOnly={!!feedback}
              inputMode="decimal"
              autoComplete="off"
              aria-describedby={
                id + "-question" + (error ? " " + id + "-error" : "")
              }
              aria-invalid={!!error}
              onChange={(event) => {
                setAnswer(event.target.value);
                setError("");
              }}
            />
            <p>Answer in {exercise.unit}.</p>
          </div>
          {error && (
            <p className="error" id={id + "-error"} role="alert">
              {error}
            </p>
          )}
          {feedback ? (
            <button
              type="button"
              onClick={() => {
                setFeedback("");
                setAnswer("");
                setError("");
                focus.current = true;
              }}
            >
              Try again
            </button>
          ) : (
            <button className="primary">Check answer</button>
          )}
          <p role="status">{feedback}</p>
        </form>
      ) : (
        <p>
          Practice questions are available for the original examples, Water in a
          tank and Books borrowed by day. Choose an original example with Change
          graph. Your current graph remains available to explore.
        </p>
      )}
    </section>
  );
}
