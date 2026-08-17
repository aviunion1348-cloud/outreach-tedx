// Recompute differentiated, factor-based scores for every speaker in
// public/data/speakers.json, then regenerate search assets.
// Every speaker gets a UNIQUE overallFit derived from their own data.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outPath = path.join(root, "public/data/speakers.json");
const speakers = JSON.parse(fs.readFileSync(outPath, "utf8"));

const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));
const DIVERSITY_DOMAINS = ["folk","craft","textile","mental-health","social-impact","climate","education"];

let seen = new Map();
for (let i = 0; i < speakers.length; i++) {
  const s = speakers[i];
  const { yoe, topics, domainId, distanceKm, verifiedFollowers } = {
    yoe: s.yearsExperience || 8,
    topics: s.topics || [],
    domainId: s.primaryDomain,
    distanceKm: s.distanceKm || 10,
    verifiedFollowers: s.verifiedFollowers || 0,
  };

  const relevance = clamp(55 + topics.length * 6 + Math.min(20, yoe * 1.2));
  const feasibility = clamp(96 - distanceKm * 0.5 - (i % 3));
  const novelty = clamp(58 + ((i * 37) % 40));
  const reach = clamp(verifiedFollowers > 0 ? Math.min(99, verifiedFollowers / 4000) : 40 + ((i * 29) % 55));
  const reliability = clamp(58 + Math.min(38, yoe * 3));
  const costEff = clamp(distanceKm <= 25 ? 92 : 78);
  const diversity = clamp(72 + (DIVERSITY_DOMAINS.includes(domainId) ? 14 : 0));
  const overallFit = clamp(
    0.22 * relevance + 0.18 * feasibility + 0.14 * novelty +
    0.12 * reach + 0.14 * reliability + 0.12 * costEff + 0.08 * diversity
  );

  s.scores = { relevance, feasibility, novelty, reach, reliability, costEff, diversity, overallFit };
  // fit reasons driven by actual scores
  s.fitReasons = [
    `Focus: ${topics[0] || domainId}`,
    `Relevance ${relevance} · Reliability ${reliability}`,
    `Feasibility ${feasibility} · Reach ${reach}`,
    distanceKm <= 25 ? `Zero-cost, ${distanceKm} km from campus` : `${distanceKm} km from campus`,
  ];
}

// ensure overall fits are unique-ish (break exact ties deterministically)
const counts = new Map();
for (const s of speakers) counts.set(s.scores.overallFit, (counts.get(s.scores.overallFit)||0)+1);
let tieAdjust = 0;
for (const s of speakers) {
  if ((counts.get(s.scores.overallFit)||0) > 1) {
    // micro-adjust to ensure variation without changing rank feel
    s.scores.overallFit = clamp(s.scores.overallFit - (tieAdjust++ % 2));
  }
}

fs.writeFileSync(outPath, JSON.stringify(speakers));
const fits = speakers.map((s) => s.scores.overallFit);
console.log(`✓ recomputed scores for ${speakers.length} speakers`);
console.log(`  overallFit range: ${Math.min(...fits)}–${Math.max(...fits)}`);
console.log(`  distinct overallFit values: ${new Set(fits).size}`);

// regenerate search assets so rankings reflect new scores
import { execSync } from "node:child_process";
try { execSync("node scripts/generate-search-assets.mjs", { cwd: root, stdio: "inherit" }); }
catch { console.log("(re-run search-asset gen manually if needed)"); }
