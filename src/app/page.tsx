export default function Page() {
  return (
    <>
      <header>
        <strong>
          <svg aria-hidden="true" width="34" height="32">
            {[2, 4, 4, 8, 6].map((value, index) => (
              <rect
                key={index}
                x={index * 7}
                y={28 - value * 3}
                width="4"
                height={value * 3}
                rx="2"
              />
            ))}
          </svg>
          GraphSense
        </strong>
      </header>
      <main id="graph" tabIndex={-1}>
        <p>Example 01 · Line graph</p>
        <h1>Water in a tank</h1>
        <details>
          <summary>View data</summary>
          <p>Time (minutes) · Water (litres)</p>
          <p>0 · 2, 1 · 4, 2 · 4, 3 · 8, 4 · 6</p>
        </details>
      </main>
    </>
  );
}
