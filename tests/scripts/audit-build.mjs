import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const files = readdirSync(".next/static", { recursive: true }).filter((file) =>
  file.endsWith(".js"),
);
if (!files.length)
  throw Error("Build the production app before scanning browser scripts.");
for (const file of files) {
  const script = readFileSync(join(".next/static", file), "utf8");
  if (/NOVITA_API_KEY|api\.novita\.ai/.test(script))
    throw Error("Server configuration appears in a browser script.");
}
console.log(
  "Client configuration scan passed for " + files.length + " JavaScript files.",
);
