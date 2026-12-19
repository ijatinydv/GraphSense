import tank from "../../fixtures/tank.json";

export default function Brand() {
  return (
    <>
      <svg aria-hidden="true" width="34" height="32" className="brand-mark">
        {tank.points.map(({ y }, index) => (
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
      <strong>GraphSense</strong>
    </>
  );
}
