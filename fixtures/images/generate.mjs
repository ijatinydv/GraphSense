import sharp from "sharp";
import { fileURLToPath } from "node:url";

const output = (name) => fileURLToPath(new URL(name + ".png", import.meta.url));
const text = (x, y, label) =>
  '<text x="' + x + '" y="' + y + '">' + label + "</text>";
function chart(bars) {
  const labels = bars ? ["Mon", "Tue", "Wed", "Thu"] : [0, 1, 2, 3, 4];
  const data = bars ? [4, 0, 6, 2] : [2, 4, 4, 8, 6];
  const x = (index) => 160 + index * 160 + (bars ? 80 : 0);
  const y = (value) => 480 - value * 45;
  const grid = [0, 2, 4, 6, 8]
    .map(
      (value) =>
        text(130, y(value) + 8, value) +
        '<path stroke="#aaa" d="M160 ' +
        y(value) +
        'H800"/>',
    )
    .join("");
  const points = data
    .map((value, index) => x(index) + "," + y(value))
    .join(" ");
  const trace = bars
    ? ""
    : '<polyline fill="none" stroke="#17456a" stroke-width="5" points="' +
      points +
      '"/>';
  const marks = data
    .map(
      (value, index) =>
        text(x(index), 520, labels[index]) +
        (bars
          ? '<rect fill="#17456a" x="' +
            (x(index) - 44) +
            '" y="' +
            y(value) +
            '" width="88" height="' +
            value * 45 +
            '"/>'
          : '<circle cx="' + x(index) + '" cy="' + y(value) + '" r="7"/>'),
    )
    .join("");
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="920" height="600" font-family="Arial" font-size="26" text-anchor="middle"><rect width="920" height="600" fill="white"/>' +
    text(460, 48, bars ? "Books borrowed by day" : "Water in a tank") +
    text(480, 572, bars ? "Day" : "Time (minutes)") +
    '<g transform="translate(50 300) rotate(-90)">' +
    text(0, 0, bars ? "Books" : "Water (litres)") +
    "</g>" +
    grid +
    '<path d="M160 120V480H800" fill="none" stroke="black" stroke-width="3"/>' +
    trace +
    marks +
    "</svg>"
  );
}
for (const bars of [false, true])
  await sharp(Buffer.from(chart(bars)))
    .png()
    .toFile(output(bars ? "books" : "tank"));
await sharp(Buffer.from(chart(false)))
  .blur(14)
  .png()
  .toFile(output("blurred"));
await sharp(
  Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500"><circle cx="250" cy="250" r="220" fill="#17456a"/><path d="M250 250V30A220 220 0 0 1 470 250Z" fill="orange"/></svg>',
  ),
)
  .png()
  .toFile(output("unsupported"));
