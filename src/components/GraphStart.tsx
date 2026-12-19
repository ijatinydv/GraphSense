import Link from "next/link";
import { examples, exampleIds } from "../graph/review";

export default function GraphStart({
  onPhoto,
  onEnter,
}: {
  onPhoto: () => void;
  onEnter: () => void;
}) {
  return (
    <section className="graph-start">
      <p className="entry-eyebrow">YOUR GRAPH. YOUR WAY TO EXPLORE.</p>
      <h1 tabIndex={-1}>Add your graph</h1>
      <p className="entry-intro">
        Bring a graph from your lesson or create one from its values. Check the
        data, then explore it through sound and touch.
      </p>
      <div className="entry-options">
        <div>
          <span className="entry-number">01</span>
          <h2>Start with a photo</h2>
          <p>
            Choose a clear photo of one line graph or bar chart. You can review
            and correct the values before using them.
          </p>
          <button className="primary" onClick={onPhoto}>
            Upload photo
          </button>
        </div>
        <div>
          <span className="entry-number">02</span>
          <h2>Type the values</h2>
          <p>
            Already have the data? Enter the title, axes and points yourself. No
            photo-reading service needed.
          </p>
          <button onClick={onEnter}>Enter values</button>
        </div>
      </div>
      <details className="entry-examples">
        <summary>Use an example</summary>
        <p>Just looking around? Try one of these original graphs.</p>
        <div>
          {examples.map((graph, index) => (
            <Link
              key={graph.title}
              href={"/explore?example=" + exampleIds[index]}
              prefetch={false}
            >
              {graph.title}
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </details>
      <p className="entry-privacy">
        Your photo stays on this device until you choose to read it. You will
        see what is shared before sending.
      </p>
    </section>
  );
}
