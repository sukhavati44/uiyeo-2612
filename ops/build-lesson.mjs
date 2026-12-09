// Refresh only the embedded registry snapshot. The slide source lives in lesson/index.html.
import { readFileSync, writeFileSync } from 'node:fs';

const registry = JSON.parse(readFileSync(new URL('./registry.json', import.meta.url), 'utf8'));
const deck = new URL('../lesson/index.html', import.meta.url);
const before = readFileSync(deck, 'utf8');
const block = /(<script id="lesson-data" type="application\/json">)[\s\S]*?(<\/script>)/g;
const eol = before.includes('\r\n') ? '\r\n' : '\n';

function link(value, field) {
  // A not-yet-created board is shown as unavailable rather than linking to another class.
  if (value === null) return null;
  if (typeof value !== 'string' || !URL.canParse(value) || new URL(value).protocol !== 'https:') {
    throw new Error(`Expected an HTTPS URL or null at ${field}`);
  }
  return value;
}

const data = {};
for (let c = 1; c <= 7; c++) {
  const selected = registry.classes?.[c];
  const shelf = link(selected?.shelf?.url, `classes.${c}.shelf.url`);
  const teams = {};
  for (let t = 1; t <= 6; t++) {
    const team = selected?.teams?.[t];
    teams[t] = {
      workspace: link(team?.workspace, `classes.${c}.teams.${t}.workspace`),
      result: link(team?.result, `classes.${c}.teams.${t}.result`),
    };
  }
  data[c] = { shelf, teams };
}

if ([...before.matchAll(block)].length !== 1) throw new Error('Expected exactly one lesson-data block');
const json = JSON.stringify(data, null, 2).replace(/</g, '\\u003c').replace(/\n/g, eol);
const after = before.replace(block, (_, open, close) => [open, json, close].join(eol));
if (before !== after) writeFileSync(deck, after, 'utf8');
console.log(before === after ? 'Lesson links are up to date.' : 'Updated lesson links for classes 1–7.');
