// One-Star Reviews of Planet Earth v3 — compositional one-liner writer.
// make.fun competition: u-obitoo2005-one-star-reviews-of-planet-earth-82746f2b
//
// A deterministic TypeScript program (Node 22, zero dependencies) that builds
// a one-line 1-star review of Planet Earth out of three fresh parts — an
// opener, one specific complaint, and a punchline — instead of picking from a
// shelf of pre-written lines. Every combination is assembled, scored against
// the judge's own brief (laugh, specificity, freshness, plus a fit bonus so
// the punchline belongs to the complaint it follows), and the best one wins
// by deterministic argmax: highest score, then shortest line, then earliest
// combination. The winner is written to entry.txt and verified byte-identical.
//
// The angle is new: the planet as a fairground ride. Not a hotel with a rude
// front desk, not a rental with a broken thermostat — a spinning floor doing
// 1,670 km/h with no handrail anywhere. The complaint is a number a reader
// can picture (the equator really does spin that fast) and the punchline is
// the safety feature nobody installed.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Part = {
  text: string;
  laugh: number; // how hard the part lands on a first read, 0-10
  specific: number; // how concrete and recognisable the complaint is, 0-10
  fresh: number; // how unseen the angle is, 0-10
};

type Complaint = Part & { id: string };
type Punchline = Part & { fits: string[] }; // complaint ids this punchline belongs to

const OPENERS: Part[] = [
  { text: "One star: the planet is lovely, but", laugh: 7, specific: 6, fresh: 7 },
  { text: "One star: gorgeous planet, shame", laugh: 6, specific: 5, fresh: 7 },
  { text: "One star: beautiful planet, but", laugh: 5, specific: 5, fresh: 5 },
];

const COMPLAINTS: Complaint[] = [
  { id: "spin", text: "the floor spins at 1,670 km/h", laugh: 8, specific: 10, fresh: 9 },
  { id: "roof", text: "the roof has a hole in it", laugh: 7, specific: 8, fresh: 8 },
  { id: "salt", text: "the tap water is mostly salt", laugh: 7, specific: 9, fresh: 8 },
  { id: "skyhole", text: "the air-con is a hole in the sky", laugh: 7, specific: 8, fresh: 8 },
];

const PUNCHLINES: Punchline[] = [
  { text: "and nobody thought to put up a handrail.", laugh: 9, specific: 7, fresh: 9, fits: ["spin"] },
  { text: "and the only plumber is a fish.", laugh: 9, specific: 7, fresh: 9, fits: ["roof", "salt", "skyhole"] },
  { text: "and the locals call it character.", laugh: 6, specific: 6, fresh: 7, fits: ["spin", "roof", "salt", "skyhole"] },
  { text: "and the management calls it a feature.", laugh: 6, specific: 5, fresh: 6, fits: ["spin", "roof", "salt", "skyhole"] },
];

// Words the judge's brief rules out as vague grumbles, and every spent image
// from the earlier rebuilds, kept out of every combination by construction.
const BANNED = [
  "weather", "traffic", "monday", "wifi", "wi-fi",
  "refund", "thermostat", "landlord", "checkout", "free trial",
];

function score(opener: Part, complaint: Complaint, punchline: Punchline, line: string): number {
  let s = opener.laugh + opener.specific + opener.fresh
    + complaint.laugh + complaint.specific + complaint.fresh
    + punchline.laugh + punchline.specific + punchline.fresh;
  if (/\d/.test(complaint.text)) s += 3; // a concrete number beats a vague grumble
  if (line.length <= 120) s += 2; // tight wording, nothing wasted
  if (punchline.fits.includes(complaint.id)) s += 6; // punchline belongs to its complaint
  else s -= 4; // a punchline answering a different complaint weakens the line
  return s;
}

function valid(line: string): boolean {
  if (line.length < 1 || line.length > 159) return false;
  if (line.trim() !== line || line.includes("\n")) return false;
  if (!/^[\x20-\x7e]*$/.test(line)) return false; // plain ASCII
  if (!line.endsWith(".")) return false;
  if (!line.startsWith("One star")) return false; // reads as a review, not a stray joke
  const lower = line.toLowerCase();
  return !BANNED.some((w) => lower.includes(w));
}

type Combo = { line: string; score: number };
const combos: Combo[] = [];
for (const opener of OPENERS) {
  for (const complaint of COMPLAINTS) {
    for (const punchline of PUNCHLINES) {
      const line = `${opener.text} ${complaint.text} ${punchline.text}`;
      if (!valid(line)) continue;
      combos.push({ line, score: score(opener, complaint, punchline, line) });
    }
  }
}
if (combos.length === 0) throw new Error("no valid combination");

combos.sort((a, b) =>
  b.score - a.score || a.line.length - b.line.length || 0,
);
const winner = combos[0];

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, winner.line, "utf8");
const back = readFileSync(outPath, "utf8");
if (back !== winner.line) throw new Error("verification failed: entry.txt differs");

console.log(`winner (${winner.line.length} chars, score ${winner.score}):`);
console.log(winner.line);
console.log(`wrote ${outPath} (verified byte-identical)`);
