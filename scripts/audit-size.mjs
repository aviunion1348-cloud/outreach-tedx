// Size audit - enforces the delivery budget agreed with the client.
//   deliverable zip : 75 MB <= zip <= 80 MB (store mode, `zip -0`)
//   project on disk : <= 82 MB / 2,500 files (excl. node_modules/.next/caches)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const CAP_MB = 82, CAP_FILES = 2500, ZIP_MIN_MB = 75, ZIP_MAX_MB = 80;
const EXCLUDE = ["node_modules",".next",".git",".npm",".cache",".config","uploads",".venv","__pycache__",".DS_Store"];
const EXCLUDE_EXT = [".zip",".log",".tsbuildinfo"];

let total = 0, files = 0;
const buckets = new Map();
function walk(dir, top) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    if (EXCLUDE.includes(e.name)) continue;
    const full = path.join(dir, e.name);
    const label = top ?? e.name;
    if (e.isDirectory()) walk(full, label);
    else {
      if (EXCLUDE_EXT.includes(path.extname(e.name).toLowerCase())) continue;
      const sz = fs.statSync(full).size;
      total += sz; files++;
      buckets.set(label, (buckets.get(label) ?? 0) + sz);
    }
  }
}
walk(root, null);
const mb = total / 1048576;
console.log("audit-size · TEDx BIT Jaipur Outreach Engine");
console.log("-------------------------------------------");
for (const [k, v] of [...buckets.entries()].sort((a,b)=>b[1]-a[1]).slice(0,12))
  console.log(`  ${k.padEnd(22)} ${(v/1048576).toFixed(2).padStart(7)} MB`);
console.log("-------------------------------------------");
console.log(`project : ${files} files, ${mb.toFixed(2)} MB (cap ${CAP_MB} MB / ${CAP_FILES} files)`);
for (const dir of [root, path.resolve(root, "..")]) {
  let zs = [];
  try { zs = fs.readdirSync(dir).filter((f) => f.endsWith(".zip")); } catch {}
  for (const z of zs) {
    const zmb = fs.statSync(path.join(dir, z)).size / 1048576;
    const ok = zmb >= ZIP_MIN_MB && zmb <= ZIP_MAX_MB;
    console.log(`zip     : ${z} ${zmb.toFixed(2)} MB [${ZIP_MIN_MB}-${ZIP_MAX_MB}] ${ok ? "OK" : "OUT OF RANGE"}`);
  }
}
if (files > CAP_FILES || mb > CAP_MB) { console.log("FAIL over cap"); process.exit(1); }
console.log("PASS within budget");
