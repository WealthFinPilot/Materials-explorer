// Node test for engine.js — no dependencies. Run: node tests/engine.test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { rank, similarity } from '../src/engine.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (silo) => JSON.parse(readFileSync(join(root, 'data', `${silo}.json`), 'utf-8'));

let failures = 0;
const ok = (cond, msg) => { if (!cond) { failures++; console.error('  FAIL:', msg); } };

// --- unit: similarity ---
ok(similarity(5, 5) === 1, 'similarity equal = 1');
ok(similarity(0, 0) === 1, 'similarity 0/0 = 1');
ok(Math.abs(similarity(2, 4) - 0.5) < 1e-12, 'similarity 2/4 = 0.5');
ok(similarity(3, 0) === 0, 'similarity vs missing = 0');

// --- identity: each alloy fed as input must achieve the top score (1.0) ---
// After the V2 expansion some grades are chemically indistinguishable on the
// measured element set (e.g. 5160/51B60 differ only by B; 304L/304LN only by N,
// which is not modelled). Such grades legitimately tie at score 1.0, so the
// invariant is "self is co-top", not "self is the unique #1". `unique` is kept
// as an informational count.
for (const name of ['fe01', 'fe30']) {
  const silo = load(name);
  let coTop = 0;
  let unique = 0;
  for (const a of silo.alloys) {
    const input = {};
    for (const [el, v] of Object.entries(a.composition)) {
      if (typeof v === 'number' && v > 0) input[el] = v;
    }
    const res = rank(input, silo, silo.alloys.length);
    const top = res[0] ? res[0].score : 0;
    if (top === 1 && res.some((r) => r.std === a.std && r.score === 1)) coTop++;
    if (res[0] && res[0].std === a.std) unique++;
  }
  ok(coTop === silo.alloys.length, `${name}: identity ${coTop}/${silo.alloys.length}`);
  console.log(`  ${name}: identity ${coTop}/${silo.alloys.length} (unique #1: ${unique}), top score bounded:`,
    rank({ C: 0.082, Cr: 0.94 }, silo, 1)[0].score <= 1);
}

// --- empty input → no results ---
ok(rank({}, load('fe01')).length === 0, 'empty input returns []');

console.log(failures === 0 ? '\nALL TESTS PASSED' : `\n${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
