// Deploy step (deploy.yml): applies the admin console's encyclopedia changes (GET /api/botanicals on the
// leaze-api Worker) to app/botanicals.json before the build:
//   edit   - known fields of an existing plant are replaced
//   add    - a new plant; its photo (an /api/images JPEG) becomes public/botanicals/<id>.jpg and card/<id>.jpg
//   delete - the plant is left out, unless a recipe preset (app/recipe-page/blend-data.ts) uses it
// If the API cannot be reached the build goes on with the files as they are.
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const file = new URL("app/botanicals.json", root);
const api = process.env.NEXT_PUBLIC_API_URL;
if (!api) {
  console.log("NEXT_PUBLIC_API_URL is not set: encyclopedia changes skipped.");
  process.exit(0);
}

let changes;
try {
  const response = await fetch(`${api}/api/botanicals`, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  changes = await response.json();
} catch (error) {
  console.warn(`Encyclopedia changes skipped (${error.message}).`);
  process.exit(0);
}

const presetSource = readFileSync(new URL("app/recipe-page/blend-data.ts", root), "utf8");
const presetIds = new Set([...presetSource.matchAll(/plantIds:\s*\[([^\]]*)\]/g)].flatMap((m) => m[1].match(/[a-z0-9-]+/g) ?? []));

let plants = JSON.parse(readFileSync(file, "utf8"));
const template = plants[0];
const count = { edit: 0, add: 0, delete: 0 };
for (const { id, kind = "edit", image_id, ...data } of Array.isArray(changes) ? changes : []) {
  if (!/^[a-z0-9-]{1,60}$/.test(id)) continue;
  const plant = plants.find((item) => item.id === id);
  if (kind === "delete") {
    if (plant && !presetIds.has(id)) {
      plants = plants.filter((item) => item !== plant);
      count.delete++;
    }
  } else if (kind === "add") {
    // A new plant needs every field and a photo; otherwise it is skipped rather than shown broken.
    if (plant || !image_id || !Object.keys(template).every((key) => key === "id" || key in data)) continue;
    try {
      const response = await fetch(`${api}/api/images/${encodeURIComponent(image_id)}`, { signal: AbortSignal.timeout(15000) });
      const bytes = Buffer.from(await response.arrayBuffer());
      if (!response.ok || bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error("not a JPEG");
      writeFileSync(new URL(`public/botanicals/${id}.jpg`, root), bytes);
      writeFileSync(new URL(`public/botanicals/card/${id}.jpg`, root), bytes);
    } catch (error) {
      console.warn(`New plant ${id} skipped: photo not loaded (${error.message}).`);
      continue;
    }
    plants.push(Object.fromEntries(Object.keys(template).map((key) => [key, key === "id" ? id : data[key]])));
    count.add++;
  } else if (plant) {
    for (const [key, value] of Object.entries(data)) if (key !== "id" && key in plant) plant[key] = value;
    count.edit++;
  }
}
writeFileSync(file, JSON.stringify(plants, null, 2) + "\n");
console.log(`Encyclopedia changes applied: ${count.edit} edited, ${count.add} added, ${count.delete} deleted.`);
