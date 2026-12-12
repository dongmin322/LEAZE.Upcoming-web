// Deploy step (deploy.yml): lays the admin console's encyclopedia edits (GET /api/botanicals on the
// leaze-api Worker) over app/botanicals.json before the build. Only known plants and known fields are
// taken. If the API cannot be reached the build goes on with the file as it is.
import { readFileSync, writeFileSync } from "node:fs";

const file = new URL("../app/botanicals.json", import.meta.url);
const api = process.env.NEXT_PUBLIC_API_URL;
if (!api) {
  console.log("NEXT_PUBLIC_API_URL is not set: encyclopedia edits skipped.");
  process.exit(0);
}

let edits;
try {
  const response = await fetch(`${api}/api/botanicals`, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  edits = await response.json();
} catch (error) {
  console.warn(`Encyclopedia edits skipped (${error.message}).`);
  process.exit(0);
}

const plants = JSON.parse(readFileSync(file, "utf8"));
let applied = 0;
for (const { id, ...data } of Array.isArray(edits) ? edits : []) {
  const plant = plants.find((item) => item.id === id);
  if (!plant) continue;
  for (const [key, value] of Object.entries(data)) if (key !== "id" && key in plant) plant[key] = value;
  applied++;
}
writeFileSync(file, JSON.stringify(plants, null, 2) + "\n");
console.log(`Encyclopedia edits applied: ${applied}.`);
