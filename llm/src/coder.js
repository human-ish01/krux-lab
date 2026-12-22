// The coding card. The reader fills one gap in a small Python program, by typing or by
// tapping the pieces under it, and presses Run. Real Python runs it. Then the board
// acts out what happened, line by line, whether the code was right or wrong.
//
// A beat of kind 'say' becomes a coding step when it has `code`:
//   { start, chips[], look, try, answer,          the program with its ___ gap, the pieces, three hints
//     watch[],                                    variables to follow
//     setup?(rig, ctx), before?(rig, ctx)         hidden lines run first; put the board back before a run
//     act?(rig, vars, was, ctx)                   how the board shows the variables (there is a default)
//     check({ v, src, r, ev }, ctx),              true, or a sentence about what went wrong
//     won?(v, ctx), mirror?, pace?, free? }       what to say when it works; code that follows the switches

import { explain, run, warm } from './python/index.js';

const GAP = '___';
const KEY = 'krux-llm:code';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saved = (() => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
})();
const save = (id, src) => {
  saved[id] = src;
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {}
};

// ---------- colours ----------
const TOKEN = /(#.*$)|("[^"\n]*"?|'[^'\n]*'?)|(___)|\b(for|in|if|else|elif|while|and|or|not|def|return|break|import|from)\b|\b(range|print|len|sum|list|int|abs)\b|(\b\d+\.?\d*\b)/gm;
const CLS = ['cm', 'st', 'gap', 'kw', 'fn', 'nm'];
function paintCode(src, caret) {
  let out = '', at = 0;
  const put = (text, cls) => {
    // The caret is drawn by us while the keyboard is away.
    let t = esc(text);
    if (caret !== null && caret >= at && caret < at + text.length + (at + text.length === src.length ? 1 : 0)) {
      const k = caret - at;
      t = esc(text.slice(0, k)) + '<i class="caret"></i>' + esc(text.slice(k));
      caret = null;
    }
    out += cls ? `<span class="${cls}">${t}</span>` : t;
    at += text.length;
  };
  let last = 0;
  for (const m of src.matchAll(TOKEN)) {
    if (m.index > last) put(src.slice(last, m.index));
    put(m[0], CLS[m.slice(1).findIndex((x) => x !== undefined)]);
    last = m.index + m[0].length;
  }
  if (last < src.length || caret !== null) put(src.slice(last));
  return out;
}

// What the board does with the variables, unless a step says otherwise.
function show(rig, v, was) {
  if (v.switches && String(v.switches) !== String(was.switches) && v.switches.length === rig.state().n) rig.setX(v.switches.map((x) => (x > 0 ? 1 : -1)));
  if (v.knobs && String(v.knobs) !== String(was.knobs) && v.knobs.length === rig.state().n) rig.setW(v.knobs, v.bias ?? rig.state().b);
  else if (v.bias !== undefined && v.bias !== was.bias) rig.setW(rig.state().w, v.bias);
  if (typeof v.needle === 'number') rig.hold(v.needle);
  if (v.i !== undefined && v.i !== was.i) rig.point(v.i);
}
const word = (x) => (typeof x === 'string' ? `"${x}"` : typeof x === 'number' ? String(Math.round(x * 100) / 100).replace('-', '−') : '');

export function makeCoder({ rig, ctx, sfx, rich, onSolved }) {
  let el = null, beat = null, c = null, busy = 0, caret = 0, flips = 0, hint = 0, skipAhead = false, undo = [];
  const $ = (s) => el.querySelector(s);
  const area = () => $('textarea');

  function draw() {
    const src = area().value, focus = document.activeElement === area();
    $('pre').innerHTML = paintCode(src, focus || busy ? null : caret) + '\n';
    const n = src.split('\n').length;
    $('.ln').innerHTML = Array.from({ length: n }, (_, k) => `<i>${k + 1}</i>`).join('');
    $('.ed').style.setProperty('--lines', n);
  }
  function tell(html, cls = '') {
    const t = $('.told');
    t.className = 'told ' + cls;
    t.innerHTML = html;
  }
  function mark(line, cls) {
    el.querySelectorAll('.ln i').forEach((x, k) => (x.className = k === line - 1 ? cls : ''));
    const bar = $('.bar');
    bar.className = 'bar ' + (line ? cls : '');
    if (line) {
      bar.style.setProperty('--at', line - 1);
      // Keep the running line in view inside the card, without moving the page.
      const box = $('.ed'), h = bar.offsetHeight, y = bar.offsetTop;
      if (y < box.scrollTop + h) box.scrollTop = y - h;
      else if (y + h * 2 > box.scrollTop + box.clientHeight) box.scrollTop = y + h * 2 - box.clientHeight;
    }
  }
  const toGap = () => {
    const at = area().value.indexOf(GAP);
    if (at >= 0) caret = at;
    return at;
  };
  function changed(src) {
    save(beat.code.id, src);
    draw();
  }
  function insert(t) {
    if (busy) return;
    const a = area(), src = a.value;
    undo.push([src, caret]);
    let from = caret, to = caret;
    if (src.startsWith(GAP, caret)) to = caret + GAP.length;
    else if (toGap() >= 0) (from = caret), (to = caret + GAP.length);
    // One space between pieces, the way people write it.
    const before = src.slice(0, from), tight = /[\s([]$/.test(before) || /^[\])[:,]/.test(t);
    const text = (tight || !before ? '' : ' ') + t;
    a.value = before + text + src.slice(to);
    caret = from + text.length;
    // A program with several gaps: go on to the next one.
    if (to > from && a.value.includes(GAP)) toGap();
    sfx('type', 0.6);
    changed(a.value);
  }

  // ---------- running ----------
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function go() {
    if (busy) return void (skipAhead = true);
    const my = ++seq, src = area().value;
    if (src.includes(GAP)) {
      toGap();
      draw();
      sfx('thud', 0.4);
      return tell('Fill the gap first. Tap a piece, or type.', 'bad');
    }
    area().blur();
    busy = my;
    skipAhead = false;
    draw();
    el.classList.add('running');
    $('.run').innerHTML = 'Skip ahead';
    tell('');
    mark(0);
    rig.hold(null);
    c.before?.(rig, ctx());
    ctx().at = rig.state();
    const setup = (c.setup?.(rig, ctx()) || '') + '\n';
    const r = await run({ src, setup, watch: c.watch });
    if (my !== busy) return;
    sfx('click', 0.6);
    let was = {};
    const ev = r.ev || [], frames = ev.map((e, k) => [e[0], k + 1 < ev.length ? ev[k + 1][1] : r.end || e[1]]);
    const each = still ? 0 : Math.min(520, (c.pace || 4200) / Math.max(1, frames.length));
    const act = c.act || show;
    const t0 = performance.now();
    for (let k = 0; k < frames.length && !skipAhead; k++) {
      const [line, v] = frames[k];
      act(rig, v, was, ctx());
      was = v;
      // Stay on the clock. On a slow device, do a few lines at once.
      const due = (k + 1) * each - (performance.now() - t0);
      if (due < 16) continue;
      mark(line, 'on');
      tell(c.watch.filter((n) => typeof v[n] !== 'object' && v[n] !== undefined).map((n) => `<span class="var">${n} <b>${word(v[n])}</b></span>`).join(''), 'vars');
      if (each > 60 || k % 4 === 0) sfx('type', 0.25);
      await wait(due);
      if (my !== busy) return;
    }
    if (r.end) act(rig, r.end, was, ctx());
    done();
    if (!r.ok) {
      if (r.err) mark(r.err.line, 'bad');
      sfx('thud', 0.6);
      return tell(explain(r, src, c.watch), 'bad');
    }
    mark(0);
    const v = r.end, says = c.check ? c.check({ v, src, r, ev }, ctx()) : true;
    if (says !== true) {
      sfx('thud', 0.6);
      return tell(says, 'bad');
    }
    ctx().out = r.out;
    const won = typeof c.won === 'function' ? c.won(v, ctx()) : c.won;
    tell(won || 'It works.', 'good');
    sfx('reveal', 0.7);
    if (!c.free) onSolved();
  }
  let seq = 0;
  function done() {
    busy = 0;
    el.classList.remove('running');
    $('.run').innerHTML = 'Run <span>▶</span>';
    draw();
  }

  function help() {
    if (busy) return;
    hint = Math.min(3, hint + 1);
    sfx('pencil-tick');
    if (hint === 1) return tell(rich(c.look), 'hint'), ($('.help').textContent = 'More');
    if (hint === 2) return tell(rich(c.try), 'hint'), ($('.help').textContent = 'Show me');
    hint = 0;
    $('.help').textContent = 'Hint';
    area().value = c.answer;
    caret = c.answer.length;
    changed(c.answer);
    tell('There. Read it once, then run it.', 'hint');
  }
  function reset(src = c.start) {
    if (busy) (busy = 0), done();
    rig.hold(null);
    c.before?.(rig, ctx());
    area().value = src;
    hint = 0;
    undo = [];
    if ($('.help')) $('.help').textContent = 'Hint';
    if (toGap() < 0) caret = src.length;
    mark(0);
    tell('');
    changed(src);
  }

  return {
    // Build the card for this beat.
    make(node, b) {
      el = node;
      beat = b;
      c = b.code;
      busy = 0;
      hint = 0;
      undo = [];
      flips = rig.stats.flips;
      warm();
      el.classList.add('code');
      el.innerHTML = `<div class="code-head"><span class="eyebrow">Python</span><button class="again" title="Start this one again" aria-label="Start this one again">↺</button></div>
        <div class="ed"><div class="ln" aria-hidden="true"></div><div class="src"><div class="bar"></div><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Your Python code"></textarea></div></div>
        ${c.presets ? `<div class="chips presets">${c.presets.map((p, k) => `<button data-preset="${k}">${p.label}</button>`).join('')}</div>` : ''}
        ${c.chips ? `<div class="chips">${c.chips.map((t) => `<button data-chip="${esc(t).replace(/"/g, '&quot;')}">${esc(t)}</button>`).join('')}<button class="undo" title="Take that back" aria-label="Take that back">⌫</button></div>` : ''}
        <div class="told" aria-live="polite"></div>
        <div class="code-foot"><button class="btn-secondary help">Hint</button>${c.free ? '<button class="btn-secondary copy">Copy</button>' : ''}<button class="btn-primary run">Run <span>▶</span></button></div>`;
      const a = area();
      a.value = saved[c.id] ?? c.start;
      // The longest line should fit, as long as the letters stay readable.
      const long = Math.max(...(c.answer || c.start).split('\n').map((l) => l.length));
      el.style.setProperty('--long', long);
      if (toGap() < 0) caret = a.value.length;
      a.oninput = () => ((caret = a.selectionStart), changed(a.value));
      a.onfocus = () => {
        // Land on the gap, ready to type over it.
        const at = a.value.indexOf(GAP);
        if (at >= 0) setTimeout(() => a.setSelectionRange(at, at + GAP.length), 0);
        draw();
      };
      a.onblur = () => ((caret = a.selectionStart), a.value.startsWith(GAP, caret) || toGap(), draw());
      a.onkeydown = (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || e.shiftKey)) return e.preventDefault(), void go();
        if (e.key === 'Escape') return a.blur();
        if (e.key === 'Tab' && !e.shiftKey) {
          e.preventDefault();
          a.setRangeText('    ', a.selectionStart, a.selectionEnd, 'end');
          changed(a.value);
        } else if (e.key === 'Enter') {
          // Keep the indent of the line above, and go deeper after a colon.
          e.preventDefault();
          const line = a.value.slice(0, a.selectionStart).split('\n').pop();
          a.setRangeText('\n' + line.match(/^\s*/)[0] + (/:\s*$/.test(line) ? '    ' : ''), a.selectionStart, a.selectionEnd, 'end');
          changed(a.value);
        }
      };
      el.onclick = (e) => {
        const t = e.target.closest('button');
        if (!t) return;
        if (t.dataset.chip) return insert(t.dataset.chip);
        if (t.dataset.preset) return reset(c.presets[t.dataset.preset].src), void (c.presets[t.dataset.preset].say && tell(c.presets[t.dataset.preset].say, 'hint'));
        if (t.matches('.undo')) {
          const u = undo.pop();
          if (!u || busy) return;
          [a.value, caret] = u;
          return changed(a.value);
        }
        if (t.matches('.run')) return go();
        if (t.matches('.help')) return help();
        if (t.matches('.again')) return reset();
        if (t.matches('.copy')) {
          const say = (ok) => tell(ok ? 'Copied. It runs on any computer with Python.' : 'Could not copy here. Select the code and copy it by hand.', 'hint');
          navigator.clipboard?.writeText(a.value).then(() => say(true), () => say(false)) ?? say(false);
        }
      };
      if (!c.help && !c.look) $('.help').remove();
      draw();
      // On a phone the picture gets whatever the card leaves, with room for one answer.
      document.body.style.setProperty('--code-h', Math.min(el.offsetHeight + 32, innerHeight * 0.5) + 'px');
    },
    // The board changed. If this step follows the switches, write them into the code.
    paint() {
      if (!el?.isConnected || !c?.mirror || busy || rig.stats.flips === flips) return;
      flips = rig.stats.flips;
      const a = area();
      a.value = c.mirror(rig);
      caret = a.value.length;
      changed(a.value);
    },
    leave() {
      busy = 0;
      rig.hold(null);
    },
  };
}
