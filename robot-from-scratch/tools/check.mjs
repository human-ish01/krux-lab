// Quick checks without a browser: every link between lines, pages, facts and parts leads somewhere,
// the starter programs run, the banned words stay out. Run: npm run check
import fs from 'node:fs';
import path from 'node:path';
import { Sketch } from '../src/sim/sketch.js';
const root = path.resolve(import.meta.dirname, '..'), read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { PAGES } = await import('../src/pages/index.js'), { FACTS, PROBLEMS } = await import('../src/content/facts.js'), { BAG } = await import('../src/content/parts.js');
const bad = [], used = new Set(), parts = JSON.parse(read('public/duck/parts.json'));
const files = [...fs.readdirSync(path.join(root, 'src/chapters')).map((f) => `src/chapters/${f}`), 'src/labs/money.js', 'src/labs/parts.js', 'src/labs/quiz.js', 'src/labs/solder.js', 'src/labs/wiring.js', 'src/content/parts.js', 'src/pages/world.js', 'src/pages/body.js', 'src/pages/nerves.js', 'src/pages/mind.js'];
const page = (id, where) => { used.add(id); if (!PAGES[id]) bad.push(`${where}: no paper page "${id}"`); };
for (const f of files) {
  const s = read(f);
  for (const m of s.matchAll(/\[\[([a-z0-9-]+)(?:\||\]\])/g)) page(m[1], f);
  for (const m of s.matchAll(/ctx\.fact\('(\w+)'\)/g)) if (!FACTS[m[1]]) bad.push(`${f}: no fact "${m[1]}"`);
  for (const m of s.matchAll(/ctx\.idea\([\s\S]*?, '([a-z0-9-]+)'\);/g)) page(m[1], f);
  for (const m of s.matchAll(/data-lesson="([a-z0-9-]+)"/g)) page(m[1], f);
  for (const m of s.matchAll(/'((?:comp|sv|horn)_\w+)'/g)) if (!parts.comps[m[1]]) bad.push(`${f}: no part "${m[1]}"`);
  for (const w of ['unlock', 'journey', 'dive', 'delve', 'harness', 'unleash', 'seamless', 'cutting-edge', 'revolutionary', 'game-changer', 'magic', 'incredible', 'powerful', 'explore', "it's important to note", 'essentially', 'simply put', 'the key insight']) if (new RegExp(`\\b${w}\\b`, 'i').test(s)) bad.push(`${f}: the word "${w}"`);
}
for (const p of PROBLEMS) page(p.id, 'facts.js');
for (const b of BAG) { if (b.page) page(b.page, 'parts.js'); for (const c of b.comps) if (!parts.comps[c]) bad.push(`parts.js: no part "${c}"`); }
for (const [id, p] of Object.entries(PAGES)) { for (const s of p.seeAlso || []) page(s, `page ${id}`); if (!p.title || !p.big || !p.diagram) bad.push(`page ${id} is missing something`); }
for (const id of Object.keys(PAGES)) if (!used.has(id)) bad.push(`nothing leads to the page "${id}"`);
// the programs in chapter 10
const lib = new Proxy({}, { get: (_, k) => (/^[a-z]/.test(String(k)) ? () => 1 : 'x'), has: () => true, ownKeys: () => [] });
for (const m of read('src/chapters/10-code.js').matchAll(/const \w+ = `([\s\S]*?)`;/g)) { try { const g = new Sketch(m[1], lib).run(); for (let i = 0; i < 400; i++) g.next(); } catch (e) { bad.push(`a program in chapter 10, line ${e.line}: ${e.message}`); } }
const say = files.filter((f) => f.includes('chapters/')).flatMap((f) => [...read(f).matchAll(/say\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => [f, m[1]]));
const long = say.filter(([, t]) => t.split(/[.?!]\s/).some((q) => q.split(/\s+/).length > 34));
for (const [f, t] of long) bad.push(`${path.basename(f)}: a long sentence: ${t.slice(0, 80)}...`);
const n = { screw: 0, other: 0 };
for (const s of parts.steps) for (const w of s.screws) n[/nut|washer/.test(w.k) ? 'other' : 'screw']++;
console.log(`${Object.keys(PAGES).length} pages, ${Object.keys(FACTS).length} facts, ${say.length} lines, ${Object.keys(parts.comps).length} parts, ${n.screw} screws, ${n.other} nuts and washers`);
console.log(bad.length ? bad.map((b) => `  ✗ ${b}`).join('\n') : '  all good');
process.exitCode = bad.length ? 1 : 0;
