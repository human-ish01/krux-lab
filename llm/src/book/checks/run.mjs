// node src/book/checks/run.mjs [chapter...]   Checks text, links, maths, code and pictures. It starts its own copy of the page, so it always sees the files as they are now.
// ONLY=c2-slope,c2-loss looks at those pages only. PW=0 skips the pictures. OUT=1 prints what the programs print.
// SHOTS=dir also saves a picture of every section, at two widths.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import katex from 'katex';
const dir = new URL('../', import.meta.url).pathname, all = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], want = process.argv.slice(2).length ? process.argv.slice(2) : all;
const src = Object.fromEntries(all.filter((c) => existsSync(`${dir}text/${c}.md`)).map((c) => [c, readFileSync(`${dir}text/${c}.md`, 'utf8')]));
const syllabus = readFileSync(`${dir}SYLLABUS.md`, 'utf8'), ids = new Set([...syllabus.matchAll(/`(c\d+-[a-z0-9]+)`/g)].map((m) => m[1]));
const found = {};
let bad = 0;
const fail = (c, m) => (bad++, console.log(`✗ ch ${c}: ${m}`));
for (const [c, t] of Object.entries(src)) for (const m of t.matchAll(/^## .+\{#([a-z0-9-]+)/gm)) (found[m[1]] && fail(c, `id used twice: ${m[1]}`), (found[m[1]] = c), ids.add(m[1]));
for (const c of want.filter((c) => src[c])) {
  const t = src[c], bare = t.replace(/<!--[\s\S]*?-->/g, '').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  for (const m of syllabus.matchAll(/`(c(\d+)-[a-z0-9]+)`/g)) if (m[2] === c && !found[m[1]]) fail(c, `section missing: ${m[1]}`);
  for (const l of t.split('\n')) if (/^## /.test(l) && !/^## .+\{#[a-z0-9-]+(\s+after=\d+)?\}\s*$/.test(l) && !/^```/.test(l)) fail(c, `heading without id: ${l}`);
  for (const m of bare.matchAll(/\[\[([a-z0-9-]+)/g)) if (!ids.has(m[1])) fail(c, `link to nothing: ${m[1]}`);
  for (const m of bare.matchAll(/\$\$([\s\S]+?)\$\$/g)) try { katex.renderToString(m[1].trim(), { displayMode: true, strict: false }); } catch (e) { fail(c, `maths: ${e.message}`); }
  for (const m of bare.replace(/\$\$[\s\S]+?\$\$/g, '').matchAll(/(?<![\\\w])\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\d)/g)) try { katex.renderToString(m[1], { strict: false }); } catch (e) { fail(c, `maths: ${e.message}`); }
  if ((bare.match(/^:::[ \t]*\w+/gm) || []).filter((x) => !/:::[ \t]*fig/.test(x)).length !== (bare.match(/^:::[ \t]*$/gm) || []).length) fail(c, 'a ::: block is not closed');
  for (const m of bare.matchAll(/—|\b(unlock|delve|leverage|seamless|cutting-edge|game-changer|essentially|crucial|robust|magic|incredible|powerful|recall that|it is easy to see|clearly)\b/gi)) fail(c, `banned: "${m[0]}" in "${bare.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\n/g, ' ')}"`);
  for (const m of t.matchAll(/```py run ?([^\n]*)\n([\s\S]*?)```/g)) {
    const imp = [...m[2].matchAll(/^\s*(?:import|from)\s+(\w+)/gm)].map((x) => x[1]).filter((x) => !['math', 'random'].includes(x));
    if (imp.length) fail(c, `code "${m[1]}" imports ${imp}`);
    const r = spawnSync('node', [`${dir}checks/py.mjs`], { input: m[2], timeout: 12000, encoding: 'utf8' });
    if (r.status !== 0) fail(c, `code "${m[1]}": ${(r.stderr || 'too slow').trim().split('\n').pop()}`);
    else if (r.stderr) console.log(`  note, ch ${c}: "${m[1]}" is ${r.stderr.trim()} (busy computer, or shorten it)`);
    if (r.status === 0 && !r.stdout.trim()) fail(c, `code "${m[1]}" prints nothing`);
    if (process.env.OUT) console.log(`--- ${m[1]}\n${r.stdout}`);
  }
  const words = bare.split(/\s+/).length;
  console.log(`ch ${c}: ${(t.match(/^## /gm) || []).length} sections, ${words} words, ${(bare.match(/^:::fig/gm) || []).length} pictures, ${(t.match(/```py run/g) || []).length} programs`);
}
if (process.env.PW !== '0') {
  const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
  const { createServer } = await import('vite');
  const vite = await createServer({ root: `${dir}../..`, logLevel: 'error', server: { port: 5300 + Math.floor(Math.random() * 600), strictPort: false, hmr: false, watch: null } });
  await vite.listen();
  const base = vite.resolvedUrls.local[0].replace(/\/$/, ''), shots = process.env.SHOTS, only = process.env.ONLY?.split(',');
  if (shots) mkdirSync(shots, { recursive: true });
  for (const [w, name] of [[1100, 'wide'], [390, 'phone']]) {
    const b = await chromium.launch();
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    let now = '';
    p.on('console', (m) => m.type() === 'error' && !/ERR_|Failed to load resource/.test(m.text()) && fail(now, `${name}: ${m.text().slice(0, 300)}`));
    p.on('pageerror', (e) => fail(now, `${name}: ${e.message}`));
    p.setDefaultTimeout(120000);
    await p.goto(`${base}/#read=${Object.keys(found)[0]}`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.course?.book);
    for (const [id, c] of Object.entries(found).filter(([id, c]) => want.includes(c) && (!only || only.includes(id)))) {
      now = `${c} ${id}`;
      await p.evaluate((id) => { document.querySelector('#book-view [data-out]')?.click(); course.book.openBook(id); }, id);
      await p.evaluate(async () => { const m = document.querySelector('#book-view main'); for (let y = 0; y < m.scrollHeight; y += 600) (m.scrollTop = y), await new Promise((r) => setTimeout(r, 60)); for (const f of document.querySelectorAll('.b-fig')) { f.scrollIntoView(); for (let k = 0; k < 100 && !f.matches('.ready, .broken'); k++) await new Promise((r) => setTimeout(r, 100)); } m.scrollTop = 0; });
      await p.waitForTimeout(250);
      if (!(await p.$(`#sec-${id}`))) { fail(c, `${id} ${name}: another page opened`); continue; }
      const r = await p.evaluate(() => ({
        broken: [...document.querySelectorAll('.b-fig:not(.ready)')].map((f) => f.dataset.fig),
        wide: document.querySelector('.b-section').scrollWidth > document.querySelector('.b-section').clientWidth + 2,
        out: [...document.querySelectorAll('.b-fig svg')].flatMap((s) => { const v = s.viewBox.baseVal; return [...s.querySelectorAll('text')].filter((t) => { const q = t.getBBox(), m = t.getCTM(), s0 = s.getCTM(); if (!q.width || !m || !s0) return false; const a = m.a / s0.a, x = (m.e - s0.e) / s0.a + q.x * a, y = (m.f - s0.f) / s0.a + q.y * a; return x < v.x - 3 || y < v.y - 3 || x + q.width * a > v.x + v.width + 3 || y + q.height * a > v.y + v.height + 6; }).map((t) => t.textContent); }),
        tiny: [...document.querySelectorAll('.b-fig svg text')].filter((t) => { const h = t.getBoundingClientRect(), f = parseFloat(getComputedStyle(t).fontSize) * (t.getScreenCTM()?.a || 1); return h.width && f < 9.5; }).map((t) => t.textContent),
        bad: [...document.querySelectorAll('.b-section .katex-error')].map((x) => x.textContent.slice(0, 60)),
      }));
      if (r.broken.length) fail(c, `${id} ${name}: pictures not drawn: ${r.broken}`);
      if (r.wide) fail(c, `${id} ${name}: wider than the page`);
      if (r.out.length) fail(c, `${id} ${name}: words outside the picture: ${r.out.slice(0, 5)}`);
      if (r.tiny.length) fail(c, `${id} ${name}: words too small to read: ${r.tiny.slice(0, 4)}`);
      if (r.bad.length) fail(c, `${id}: maths: ${r.bad}`);
      if (shots) {
        const h = await p.evaluate(() => document.querySelector('#book-view main').scrollHeight);
        await p.setViewportSize({ width: w, height: Math.min(h + 10, 9000) });
        await p.waitForTimeout(150);
        await p.locator('#book-view main').screenshot({ path: `${shots}/${id}-${name}.png` });
        await p.setViewportSize({ width: w, height: 900 });
      }
    }
    await b.close();
  }
  await vite.close();
}
console.log(bad ? `${bad} problems` : 'all good');
process.exit(bad ? 1 : 0);
