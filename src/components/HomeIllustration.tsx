import tank from "../../fixtures/tank.json";
import styles from "../app/home.module.css";
import HomeModel from "./HomeModel";

export default function HomeIllustration() {
  const points = tank.points
    .map(({ x, y }) => `${48 + x * 104},${232 - y * 24}`)
    .join(" ");
  return (
    <div className={styles.illustration}>
      <div className={styles.graphSheet}>
        <div className={styles.sheetHeading}>
          <span>Water in a tank</span>
          <span className={styles.sheetLabel}>LINE GRAPH</span>
        </div>
        <svg
          viewBox="0 0 520 300"
          role="img"
          aria-labelledby="home-graph-title home-graph-description"
        >
          <title id="home-graph-title">The original tank example</title>
          <desc id="home-graph-description">
            At minutes 0, 1, 2, 3 and 4, the tank holds 2, 4, 4, 8 and 6 litres.
            The water rises, holds, rises and falls.
          </desc>
          <text x="48" y="18" className={styles.axisTitle}>
            Water (litres)
          </text>
          {[0, 2, 4, 6, 8].map((value) => (
            <g key={value}>
              <line
                x1="48"
                x2="478"
                y1={232 - value * 24}
                y2={232 - value * 24}
                className={styles.gridLine}
              />
              <text x="30" y={239 - value * 24} textAnchor="end">
                {value}
              </text>
            </g>
          ))}
          <path d="M48 32V232H478" className={styles.axis} />
          <polyline points={points} className={styles.graphLine} />
          {tank.points.map(({ x, y }) => (
            <g key={x}>
              <circle
                cx={48 + x * 104}
                cy={232 - y * 24}
                r="6"
                className={styles.graphPoint}
              />
              <text x={48 + x * 104} y="261" textAnchor="middle">
                {x}
              </text>
            </g>
          ))}
          <text x="263" y="294" textAnchor="middle">
            Time (minutes)
          </text>
        </svg>
        <div className={styles.sheetFooter}>
          <span className={styles.soundMark} aria-hidden="true">
            ♪
          </span>
          <span>
            Every point has a sound.
            <br />
            <strong>Every value stays yours to explore.</strong>
          </span>
        </div>
      </div>
      <div className={styles.tactileSheet}>
        <span className={styles.sheetLabel}>THE SAME GRAPH, RAISED</span>
        <HomeModel />
        <span>
          From a line on a page
          <br />
          <strong>to a shape you can feel.</strong>
        </span>
      </div>
      <span className={styles.figureNote}>
        One reviewed graph. Connected ways to learn.
      </span>
    </div>
  );
}
