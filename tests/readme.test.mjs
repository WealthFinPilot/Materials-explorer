// readme.test.mjs — the counts published in the README must match the data files.
// Run: node tests/readme.test.mjs
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const json = (p) => JSON.parse(read(p));

const carbon = json('data/fe01.json');
const stainless = json('data/fe30.json');
const carbonSpecs = json('data/fe01_requis.json').length;
const stainlessSpecs = json('data/fe30_requis.json').length;
const refs = carbon.alloys.length + stainless.alloys.length;
const specs = carbonSpecs + stainlessSpecs;

const readme = read('README.md');
const diagram = read('assets/how-it-works.svg');

const expected = [
  [readme, `**${refs}** reference compositions`],
  [readme, `**${specs}** grade specifications`],
  [readme, `**${carbon.elements.length}** chemical elements`],
  [readme, `| Carbon and low-alloy steel | ${carbon.alloys.length} | ${carbonSpecs} |`],
  [readme, `| Stainless steel | ${stainless.alloys.length} | ${stainlessSpecs} |`],
  [readme, `Each of the ${refs} compositions`],
  [readme, `${refs - specs} compositions come from individual reference samples`],
  [readme, `The other ${specs} are derived`],
  [diagram, `${refs} reference compositions`],
  [diagram, `${specs} grade specifications`],
];

const missing = expected.filter(([text, phrase]) => !text.includes(phrase)).map(([, phrase]) => phrase);
if (missing.length) {
  console.error('README COUNTS DO NOT MATCH THE DATA. Expected:\n  ' + missing.join('\n  '));
  process.exit(1);
}
console.log('README COUNTS MATCH THE DATA');
