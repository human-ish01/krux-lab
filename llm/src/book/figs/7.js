// The pictures of chapter 7.
import { C, axes, button, dice, html, node, note, pick, play, row, slider, small, svg } from '../kit.js';
import LENS from '../../lens7.json';
import { BETS7, NEURON, PROUD } from '../../mind7.js';

// A drawing in one of two sizes: [w, h] on a computer, [w, h] on a phone. S is true on a phone.
const frame = (el, wide, phone, label) => {
  const S = small(el), [W, H] = S ? phone : wide;
  return { S, W, H, g: svg(el, W, H, label) };
};
// A part of a drawing that can be pressed, also with the keyboard. `fn` may draw everything again.
function tap(g, name, fn, on) {
  const q = g.group({ role: 'button', tabindex: 0, 'aria-label': name, 'aria-pressed': on == null ? null : !!on, style: 'cursor:pointer' }), root = q.el.ownerSVGElement;
  q.el.addEventListener('click', fn);
  q.el.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    fn();
    root.querySelector(`[aria-label="${name}"]`)?.focus();
  });
  return q;
}
// Several lines of text, one under the other.
const lines = (g, x, y, t, o = {}) => t.forEach((s, k) => g.text(x, y + k * (o.gap || 18), s, o));
// Text that stays readable when it lies on a line.
const halo = (n, bg = C.card) => (n.setAttribute('stroke', bg), n.setAttribute('stroke-width', 5), n.setAttribute('stroke-linejoin', 'round'), n.setAttribute('paint-order', 'stroke'), n);
const softmax = (z) => { const m = Math.max(...z), e = z.map((v) => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };
const pc = (p) => (p >= 0.0005 && p < 0.01 ? `${(p * 100).toFixed(1)}%` : `${Math.round(p * 100)}%`);
const minus = (v) => String(v).replace(/^-(?=0\.0$)/, '').replace('-', '−');
const rad = (d) => (d * Math.PI) / 180;
const GREY = '#d4d4d8', TEAL_WASH = '#e3f4f2', BLUE_WASH = '#e8effe';

export default {
  'two-machines': (el) => {
    const { S, W, g } = frame(el, [680, 316], [360, 300], 'Two machines side by side. Both give the same answer. Inside, only one still holds the word Boston.');
    let asked = false, open = 0;
    const r = row(el), say = note(el), w = S ? 170 : 290, xs = S ? [4, 186] : [30, 360];
    const inside = [[['the word it heard', 'Boston'], ['told to forget it', 'yes'], ['what it will say', 'I don\'t recall']], [['the word it heard', 'nothing here'], ['told to forget it', 'yes'], ['what it will say', 'I don\'t recall']]];
    const draw = () => {
      g.clear();
      xs.forEach((x, m) => {
        g.text(x + w / 2, 18, `Machine ${'AB'[m]}`, { at: 'middle', size: 15, bold: true });
        g.rect(x, 30, w, 186, { fill: open ? C.card : '#e9e9ec', color: open ? C.ink : C.faint, w: 2, r: 14 });
        if (open) inside[m].forEach(([k, v], i) => {
          const y = 40 + i * 57, key = i === 0;
          g.rect(x + 10, y, w - 20, 52, { fill: key && !m ? C.teal : C.wash, r: 8 });
          if (key && m) g.add('rect', { x: x + 11, y: y + 1, width: w - 22, height: 50, rx: 8, fill: C.card, stroke: C.faint, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' });
          g.text(x + 22, y + 20, k, { size: 12.5, color: key && !m ? '#dff5f2' : C.muted });
          g.text(x + 22, y + 41, v, { size: 16, bold: key && !m, color: key && !m ? '#fff' : key ? C.faint : C.ink });
        });
        else g.text(x + w / 2, 146, '?', { at: 'middle', size: 66, bold: true, color: C.faint });
        const y = 236, h = S ? 58 : 50;
        g.path(`M${x + w / 2 - 9} ${y + 1}L${x + w / 2} ${y - 12}L${x + w / 2 + 9} ${y + 1}`, { fill: C.card, color: asked ? C.ink2 : GREY, w: 1.5, dash: asked ? null : '4 4' });
        g.add('rect', { x: x + 6, y, width: w - 12, height: h, rx: 14, fill: C.card, stroke: asked ? C.ink2 : GREY, 'stroke-width': 1.5, 'stroke-dasharray': asked ? null : '4 4' });
        g.line(x + w / 2 - 7, y, x + w / 2 + 7, y, { color: C.card, w: 3 });
        const t = asked ? (S ? ['I don\'t recall', 'the word.'] : ['I don\'t recall the word.']) : ['not asked yet'];
        lines(g, x + w / 2, y + (h - (t.length - 1) * 18) / 2 + 5, t, { at: 'middle', color: asked ? C.ink : C.muted });
      });
      say(open ? '<b>A still holds the word. B never kept it.</b> Only the inside tells them apart. (A made-up pair, drawn by hand.)' : asked ? '<b>Same words. You can\'t tell.</b> Now look inside.' : 'Each machine was told a word, and then told to forget it. Ask them.');
    };
    button(r, 'Ask: what was the word?', () => ((asked = true), draw()));
    pick(r, ['From outside', 'Look inside'], (k) => ((open = k), draw()));
    draw();
  },

  'dice-heat': (el) => {
    const { S, W, g } = frame(el, [680, 372], [360, 372], 'Ten next words with a bar for each bet. The temperature makes the bars sharper or flatter.');
    const B = BETS7.plain, r = row(el), say = note(el), x0 = S ? 94 : 116, bw = W - x0 - (S ? 40 : 60), rnd = dice(7), X = (p) => x0 + p * bw;
    const heat = (T) => softmax(B.map(([, p]) => Math.log(p) / T)), base = heat(1);
    let T = 1, rolls = null;
    const draw = () => {
      g.clear();
      const p = heat(T);
      for (const t of [0, 0.25, 0.5, 0.75, 1]) g.line(X(t), 4, X(t), 338, { color: C.line, w: 1 }), g.text(X(t), 358, `${t * 100}%`, { at: 'middle', size: 12, color: C.muted });
      B.forEach(([word], i) => {
        const y = 8 + i * 33;
        g.text(x0 - 10, y + 15, word, { at: 'end', size: 14 });
        g.rect(x0, y + 1, p[i] * bw, 17, { fill: C.teal, r: 3 });
        g.add('rect', { x: x0, y: y + 1, width: base[i] * bw, height: 17, rx: 3, fill: 'none', stroke: C.ink2, 'stroke-width': 1.2, 'stroke-dasharray': '3 3', opacity: 0.55 });
        halo(g.text(X(Math.max(p[i], base[i])) + 7, y + 14, pc(p[i]), { size: 12.5, color: C.ink2 }));
        if (!rolls) return;
        for (let k = 0; k < rolls[i]; k++) g.circle(X((k + 0.5) / 100), y + 24, S ? 1.1 : 2, { fill: C.blue });
        if (rolls[i]) halo(g.text(X(rolls[i] / 100) + 6, y + 28, `${rolls[i]}×`, { size: 12, color: C.blue, bold: true }));
      });
      const what = T <= 0.25 ? 'Nearly always <b>important</b>. This is where loops start.' : T < 0.8 ? 'The big bets get bigger.' : T <= 1.2 ? 'Close to the machine\'s own bets.' : T <= 2 ? 'The small bets get a chance.' : 'Everything gets a turn. It starts to ramble.';
      say(`${what} ${rolls ? 'Blue: how often each word came up in 100 rolls.' : 'The dashed outline is temperature 1.'} <span style="color:var(--muted)">(Only these ten words, scaled so that they add up to 100%.)</span>`);
    };
    slider(r, { label: 'Temperature', min: 0.1, max: 2.5, step: 0.1, value: 1, fmt: (v) => v.toFixed(1) }, (v) => ((T = v), (rolls = null), draw()));
    button(r, 'Roll 100 times', () => {
      const p = heat(T);
      rolls = p.map(() => 0);
      for (let k = 0; k < 100; k++) { let x = rnd(), i = 0; while (i < 9 && (x -= p[i]) > 0) i++; rolls[i]++; }
      draw();
    });
    draw();
  },

  // Six moments of one forward pass. The table always stands at the same place, and the stream runs up out of it.
  'stream-ride': (el) => {
    const { S, W, H, g } = frame(el, [680, 470], [360, 470], 'A table of numbers rides up a teal line. Each worker reads it and adds a table of the same shape.');
    const r = row(el), say = note(el), words = ['The', 'reliability', 'of', 'Wikipedia', 'is', 'very'], ids = ['651', '28438', '576', '16542', '603', '1508'], rnd = dice(5);
    const tx = S ? 82 : 150, cw = S ? 40 : 52, tw = 4 * cw + 30, sx = tx + 2 * cw, ty = 256, ch = 25;
    const X0 = words.map(() => [0, 0, 0, 0].map(() => rnd.normal() * 1.1)), N1 = X0.map((q) => q.map(() => rnd.normal() * 0.6)), N2 = X0.map((q) => q.map(() => rnd.normal() * 0.6)), N3 = X0.map((q) => q.map(() => rnd.normal() * 1.4));
    const add = (...M) => M[0].map((q, i) => q.map((_, j) => M.reduce((s, m) => s + m[i][j], 0)));
    const cells = (vals, x, y, h) => {
      vals.forEach((v, j) => {
        const k = Math.min(1, Math.abs(v) / 2.6);
        g.rect(x + j * cw + 1.5, y + 1.5, cw - 3, h - 3, { fill: v > 0 ? `rgba(13,148,136,${0.1 + 0.5 * k})` : `rgba(37,99,235,${0.06 + 0.4 * k})`, r: 4 });
        g.text(x + (j + 0.5) * cw, y + h / 2 + 4.5, minus(v.toFixed(1)), { at: 'middle', size: 12, mono: true });
      });
      g.text(x + 4 * cw + 15, y + h / 2 + 4, '…', { at: 'middle', size: 15, color: C.muted });
    };
    const table = (M, y, h = ch, last) => {
      M.forEach((q, i) => {
        g.text(tx - 10, y + (i + 0.5) * h + 5, words[i], { at: 'end', size: S ? 13 : 14, bold: last && i === 5, color: last && i !== 5 ? C.muted : C.ink });
        cells(q, tx, y + i * h, h);
      });
      if (last) g.add('rect', { x: tx - 2, y: y + 5 * h - 1, width: tw + 4, height: h + 2, rx: 6, fill: 'none', stroke: C.teal, 'stroke-width': 3 });
    };
    const stream = (y1, y2) => g.arrow(sx, y1, sx, y2, { color: C.teal, w: 6, head: 16 });
    const plus = (y) => (g.circle(sx, y, 14, { fill: C.card, color: C.teal, w: 3 }), g.line(sx - 6, y, sx + 6, y, { color: C.teal, w: 3 }), g.line(sx, y - 6, sx, y + 6, { color: C.teal, w: 3 }));
    const worker = (name, look) => {
      const x = S ? 206 : 420, w = S ? 150 : 210, y = 84, h = 138, mx = x + w / 2;
      stream(ty - 6, 8);
      g.path(`M${sx} ${238}H${mx}V${y + h + 8}`, { w: 2, color: C.ink2 });
      g.arrow(mx, y + h + 10, mx, y + h + 1, { color: C.ink2 });
      g.path(`M${mx} ${y}V40H${sx + 30}`, { w: 2, color: C.ink2 });
      g.arrow(sx + 32, 40, sx + 16, 40, { color: C.ink2 });
      plus(40);
      g.text((S ? sx + 40 : sx + 60), 30, S ? 'its note: 6 × 2,304' : 'its note, also 6 × 2,304', { size: 13, bold: true, color: C.ink2 });
      if (!S) g.text(sx + 60, 256 - 24, 'a copy goes in', { size: 13, color: C.muted });
      g.rect(x, y, w, h, { fill: C.card, color: C.ink, w: 2, r: 12 });
      g.text(mx, y + 22, name, { at: 'middle', size: 15, bold: true });
      const q = words.map((_, i) => y + 37 + i * 17.5), a = S ? x + 34 : x + 50, b = x + w - (S ? 22 : 34);
      q.forEach((yy, i) => { g.rect(a, yy, b - a, 11, { fill: i === 5 ? C.tealSoft : C.line, r: 3 }); });
      if (look) for (const [i, j, k] of [[5, 3, 20], [5, 1, 27], [3, 1, 14], [2, 0, 12]]) g.path(`M${a - 2} ${q[i] + 5}C${a - k} ${q[i] + 3} ${a - k} ${q[j] + 7} ${a - 2} ${q[j] + 5}`, { color: i === 5 ? C.teal : C.faint, w: 1.8 });
      else q.forEach((yy, i) => g.arrow(a + 14, yy + 5.5, b - 14, yy + 5.5, { color: i === 5 ? C.teal : C.muted, w: 1.6, head: 6 }));
    };
    const shape = (t, sub) => { g.text(S ? 8 : tx - 100, H - 8, t, { size: 22, bold: true, color: C.teal }); g.text((S ? 8 : tx - 100) + (t.length > 9 ? 140 : 126), H - 9, sub, { size: 14, color: C.muted }); };
    const steps = [
      () => {
        words.forEach((t, i) => {
          const y = 60 + i * 56, x = S ? 34 : 170;
          g.rect(x, y, S ? 130 : 150, 42, { fill: C.wash, r: 8 });
          g.text(x + 16, y + 27, t, { size: 17 });
          g.arrow(x + (S ? 140 : 162), y + 21, x + (S ? 186 : 230), y + 21, { color: C.faint });
          g.text(x + (S ? 198 : 246), y + 27, ids[i], { size: 17, mono: true, color: C.teal, bold: true });
        });
        g.text(S ? 34 : 170, 34, 'token', { size: 13, color: C.muted }), g.text(S ? 232 : 416, 34, 'its number', { size: 13, color: C.muted });
        shape('6 numbers', 'one for each token');
        return '<b>1. Cut it up.</b> Six tokens, and each one has a number in Gemma\'s dictionary.';
      },
      () => {
        table(X0, 150, 34);
        g.text(tx, 112, 'the list this token owns, 2,304 long', { size: 13, color: C.muted });
        g.path(`M${tx} 134V126H${tx + tw}V134`, { color: C.faint, w: 1.5 });
        shape('6 × 2,304', 'rows × columns');
        return '<b>2. Look up the lists.</b> One row for each token. This table is the card: the residual stream. (Here and below, the numbers are invented. The shapes are real.)';
      },
      () => { table(X0, ty); worker('attention', true); shape('6 × 2,304', 'still the same'); return '<b>3. Floor 1, first worker.</b> In attention the rows look at each other. <i>Very</i> finds <i>Wikipedia</i>. Its note is <b>added</b> to the card.'; },
      () => { table(add(X0, N1), ty); worker('MLP', false); shape('6 × 2,304', 'still the same'); return '<b>4. Floor 1, second worker.</b> The MLP works on each row alone. Its note is added too. Look at the table: the numbers have moved a little.'; },
      () => {
        stream(436, 202);
        for (let k = 0; k < 26; k++) { const y = 424 - k * 8; g.rect(sx - (S ? 92 : 110), y, S ? 184 : 220, 5.5, { fill: k === 0 ? C.tealSoft : C.line, r: 2 }); }
        g.line(sx, 432, sx, 214, { color: C.teal, w: 6 });
        const lx = sx + (S ? 100 : 122);
        g.text(lx, 431, 'floor 1', { size: 13, color: C.ink2 }), g.text(lx, 231, 'floor 26', { size: 13, color: C.ink2 });
        lines(g, lx, 318, S ? ['two workers', 'on every', 'floor'] : ['two workers on every floor,', '52 notes in all'], { size: 13, color: C.muted });
        table(add(X0, N1, N2, N3), 26, 28, true);
        shape('6 × 2,304', 'still the same');
        return '<b>5. And 25 more floors like it.</b> The shape never changes. From the top floor we take only the last row, the one that started as <i>very</i>.';
      },
      () => {
        const x = S ? 14 : 170, w = S ? 332 : 340, m = x + w / 2, last = add(X0, N1, N2, N3)[5], c0 = x + (w - tw) / 2;
        cells(last, c0, 8, 30);
        g.add('rect', { x: c0 - 2, y: 7, width: tw + 4, height: 32, rx: 6, fill: 'none', stroke: C.teal, 'stroke-width': 3 });
        g.arrow(m, 44, m, 72, { color: C.ink2 });
        halo(g.text(m + 14, 62, '1 × 2,304', { size: 13, bold: true, color: C.teal }));
        g.rect(x, 76, w, 64, { fill: C.wash, r: 10 });
        g.text(m, 103, 'compare with every token', { at: 'middle', size: 15, bold: true });
        g.text(m, 125, 'unembedding, 2,304 × 256,000', { at: 'middle', size: 13, color: C.ink2 });
        g.arrow(m, 144, m, 176, { color: C.ink2 });
        g.text(m + 14, 164, '1 × 256,000 scores', { size: 13, bold: true, color: C.teal });
        g.rect(x, 180, w, 44, { fill: C.wash, r: 10 });
        g.text(m, 207, 'softmax: scores become bets', { at: 'middle', size: 15, bold: true });
        g.arrow(m, 228, m, 256, { color: C.ink2 });
        BETS7.plain.slice(0, 5).forEach(([t, p], i) => {
          const y = 266 + i * 30;
          g.text(x + 100, y + 16, t, { at: 'end', size: 14 });
          g.rect(x + 110, y, (p / 0.2021) * (w - 160), 22, { fill: C.teal, r: 4 });
          g.text(x + 118 + (p / 0.2021) * (w - 160), y + 16, pc(p), { size: 13 });
        });
        shape('1 × 256,000', 'a bet on every token');
        return '<b>6. Read the last row.</b> Only now does the shape change. These five bets are real; Welch Labs measured them.';
      },
    ];
    let at = 0;
    const back = button(r, 'Back', () => go(at - 1)), next = button(r, 'Next', () => go(at + 1)), count = html('span', '', '');
    count.style.cssText = 'font-size:14px;color:var(--muted)';
    r.append(count);
    const go = (k) => { at = k; g.clear(); say(steps[k]()); back.disabled = !k; next.disabled = k === 5; count.textContent = `${k + 1} of 6`; };
    go(0);
  },

  'lens-ride': (el) => {
    const { S, W, g } = frame(el, [680, 506], [360, 506], 'Three lines show how sure Gemma is of very, important and questionable after every floor. Below, the ten bets on one floor.');
    const r = row(el), say = note(el), x = S ? 40 : 54, w = W - x - (S ? 104 : 130);
    const of = (t) => LENS.map((l) => l.find(([q]) => q === t)?.[1]), three = [['very', C.muted, 5], ['important', C.blue, 3], ['questionable', C.teal, 4]].map(([t, c, k]) => ({ t, c, w: k, v: of(t) }));
    const draw = (f) => {
      g.clear();
      g.rect(x + (f / 26) * w - 9, 26, 18, 182, { fill: TEAL_WASH, r: 4 });
      const a = axes(g, { x, y: 28, w, h: 178, xs: [0, 26], ys: [0, 1], xt: S ? [0, 13, 21, 26] : [0, 5, 10, 13, 17, 21, 26], yl: 'how sure it is' });
      for (const t of [0, 0.25, 0.5, 0.75, 1]) g.line(x, a.Y(t), x + w, a.Y(t), { color: C.line, w: 1 }), g.text(x - 7, a.Y(t) + 4, `${t * 100}%`, { at: 'end', size: 12, color: C.muted });
      for (const q of three) {
        let d = '', off = '';
        q.v.forEach((v, i) => {
          if (v != null) d += `${q.v[i - 1] != null ? 'L' : 'M'}${a.X(i)} ${a.Y(v)}`;
          if (i && (v == null) !== (q.v[i - 1] == null)) off += `M${a.X(i - 1)} ${a.Y(q.v[i - 1] || 0)}L${a.X(i)} ${a.Y(v || 0)}`;
        });
        g.path(off, { color: q.c, w: 2, dash: '2 5' });
        g.path(d, { color: q.c, w: q.w });
        if (q.v[f] != null) g.circle(a.X(f), a.Y(q.v[f]), 6, { fill: q.c, color: C.card, w: 2 });
      }
      g.text(a.X(5.4), a.Y(0.62), 'very', { at: 'end', size: 14, bold: true, color: C.ink2 });
      g.text(a.X(26) + 14, a.Y(0.25), 'important', { size: 14, bold: true, color: C.blue });
      g.text(a.X(26) + 14, a.Y(0.09), 'questionable', { size: S ? 13.5 : 14, bold: true, color: C.teal });
      g.text(4, 274, `The ten best bets on floor ${f}`, { size: 14, bold: true });
      const bx = S ? 100 : 130, bw = W - bx - 50;
      LENS[f].forEach(([t, p], i) => {
        const y = 286 + i * 22, twin = LENS[f].findIndex(([q]) => q === t) < i, c = (!twin && three.find((q) => q.t === t)?.c) || GREY;
        g.text(bx - 10, y + 13, twin ? `${t}*` : t, { at: 'end', size: 13.5, bold: c !== GREY });
        g.rect(bx, y, Math.max(2, p * bw), 16, { fill: c, r: 3 });
        g.text(bx + Math.max(2, p * bw) + 7, y + 13, pc(p), { size: 12.5, color: C.ink2 });
      });
      say(`<b>Floor ${f}.</b> ${f < 6 ? 'It spreads its bets over many forms of <i>very</i>, and trusts none of them much.' : f === 6 ? '<i>Very</i> starts to win. (&lt;bos&gt; is the start-of-text token.)' : f < 18 ? 'It mostly repeats the word it read.' : f < 21 ? 'Letting go of <i>very</i>.' : f === 21 ? '<i>Questionable</i> jumps from 2% to 9% in one floor.' : 'Settling on <i>important</i>. The doubt stays.'}${LENS[f].some(([q], i) => LENS[f].findIndex(([z]) => z === q) < i) ? ' <span style="color:var(--muted)">* The same word as a second token: one has a space in front, the other doesn\'t.</span>' : ''}`);
    };
    slider(r, { label: 'Floor', min: 0, max: 26, step: 1, value: 13 }, draw);
    draw(13);
  },

  'hold-lamp': (el) => {
    const { S, W, g } = frame(el, [680, 330], [360, 330], 'Five words, each with a line over three settings of lamp 1393. High falls, low, questionable and poor rise.');
    const r = row(el), say = note(el), x = 44, w = S ? 176 : 480, stops = ['−160', '−41.4', '+160'], X = (i) => x + 14 + (i * (w - 28)) / 2, Y = (p) => 262 - (p / 0.25) * 226;
    const S5 = [['important', C.faint, '1 6', 2.5], ['high', C.blue, null, 4], ['low', C.teal, '10 6', 3], ['questionable', C.teal, null, 4], ['poor', C.teal, '3 6', 3]].map(([t, c, dash, k]) => ({ t, c, dash, w: k, v: NEURON.bets.map((b) => b.find(([q]) => q === t)[1]) }));
    let at = 1, view = 0;
    const chart = () => {
      g.rect(X(at) - 22, 26, 44, 240, { fill: TEAL_WASH, r: 8 });
      for (const t of [0, 0.05, 0.1, 0.15, 0.2, 0.25]) g.line(x, Y(t), x + w, Y(t), { color: C.line, w: 1 }), g.text(x - 6, Y(t) + 4, `${Math.round(t * 100)}%`, { at: 'end', size: 12, color: C.muted });
      stops.forEach((t, i) => g.text(X(i), 286, t, { at: 'middle', size: 14, bold: i === at }));
      g.text(X(1), 303, 'as it was', { at: 'middle', size: 12.5, color: C.muted });
      g.text(x + w, 325, 'lamp 1393 held at (not to scale)', { at: 'end', size: 12.5, color: C.ink2 });
      g.text(4, 16, 'how likely each next word is', { size: 13, color: C.ink2 });
      for (const q of S5) {
        g.path(q.v.map((p, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(p)}`).join(''), { color: q.c, w: q.w, dash: q.dash });
        g.circle(X(at), Y(q.v[at]), 5.5, { fill: q.c, color: C.card, w: 2 });
      }
      let last = -99;
      for (const q of [...S5].sort((a, b) => b.v[2] - a.v[2])) {
        const y = Math.max(Y(q.v[2]) + 5, last + 19);
        last = y;
        g.line(X(2) + 8, Y(q.v[2]), x + w + 8, y - 5, { color: C.line, w: 1.5 });
        g.text(x + w + 12, y, q.t, { size: S ? 13 : 14, bold: q.c !== C.faint, color: q.c === C.faint ? C.muted : q.c });
      }
    };
    const texts = () => {
      g.text(S ? 6 : 40, 22, 'Six of the texts that light lamp 1393 up most', { size: S ? 13.5 : 15, bold: true });
      PROUD.forEach((t, i) => {
        const [, a, b, c] = t.match(/(.*)\[(.*)\](.*)/), y = 64 + i * 46, n = node('text', { x: S ? 6 : 40, y, 'font-size': S ? 13.5 : 16, fill: C.ink2, 'font-family': 'var(--sans)', style: 'white-space:pre' });
        const bit = (s, at) => { const q = node('tspan', at); q.textContent = s; n.append(q); };
        bit(a, {}), bit(b, { fill: C.teal, 'font-weight': 700, 'text-decoration': 'underline' }), bit(c, {});
        g.el.append(n);
        if (i < 5) g.line(S ? 6 : 40, y + 17, W - (S ? 6 : 40), y + 17, { color: C.line, w: 1 });
      });
    };
    const draw = () => {
      g.clear();
      view ? texts() : chart();
      stop.el.style.visibility = view ? 'hidden' : '';
      const v = (t) => pc(S5.find((q) => q.t === t).v[at]);
      say(view ? '<b>Test two.</b> Capital letters inside names. Not one doubt in the whole list.' : `<b>Test one, lamp at ${stops[at]}.</b> ${at === 1 ? 'This is where it stood by itself.' : at ? 'Pushed up: <i>high</i> sinks, the doubting words rise.' : 'Pushed down: <i>high</i> rises, the doubting words sink.'} Important ${v('important')}, high ${v('high')}, low ${v('low')}, questionable ${v('questionable')}, poor ${v('poor')}.`);
    };
    pick(r, ['What it does', 'What lights it'], (k) => ((view = k), draw()));
    const stop = pick(r, stops, (k) => ((at = k), draw()), 1);
    draw();
  },
  'poly-four': (el) => {
    const { S, W, g } = frame(el, [680, 392], [360, 392], 'Four words and one lamp. The words you choose switch the lamp on. A bar shows the average loss.');
    const say = note(el), on = [true, false, false, false], xs = [0, 1, 2, 3].map((i) => (S ? 48 + i * 88 : 145 + i * 130)), mid = W / 2;
    const draw = () => {
      g.clear();
      const names = (v) => ['A', 'B', 'C', 'D'].filter((_, i) => on[i] === v), k = on.filter(Boolean).length, L = [k, 4 - k].reduce((s, n) => s + (n ? n * Math.log(n) : 0), 0) / 4;
      xs.forEach((x, i) => g.path(`M${x} 112C${x} 78 ${mid} 92 ${mid} 56`, { color: on[i] ? C.teal : C.line, w: on[i] ? 3 : 1.5, dash: on[i] ? null : '3 5' }));
      if (k) for (let a = 200; a <= 340; a += 28) g.line(mid + Math.cos(rad(a)) * 31, 38 + Math.sin(rad(a)) * 31, mid + Math.cos(rad(a)) * 38, 38 + Math.sin(rad(a)) * 38, { color: C.teal, w: 2.5 });
      g.circle(mid, 38, 22, { fill: k ? C.teal : C.card, color: k ? C.teal : C.faint, w: 2.5 });
      g.text(mid + (S ? 48 : 52), 43, 'the lamp', { size: 14, color: C.ink2 });
      xs.forEach((x, i) => {
        const q = tap(g, `word ${'ABCD'[i]}`, () => ((on[i] = !on[i]), draw()), on[i]);
        q.circle(x, 136, 26, { fill: on[i] ? C.teal : C.card, color: on[i] ? C.teal : C.faint, w: 2 });
        q.text(x, 143, 'ABCD'[i], { at: 'middle', size: 20, bold: true, color: on[i] ? '#fff' : C.ink2 });
        q.text(x, 180, on[i] ? '✓ lights it' : 'does not', { at: 'middle', size: 12.5, color: on[i] ? C.teal : C.muted });
      });
      const bw = S ? 172 : 280;
      [['Lamp on means', names(true)], ['Lamp off means', names(false)]].forEach(([t, list], i) => {
        const x = i ? W / 2 + 6 : W / 2 - 6 - bw, n = list.length;
        g.rect(x, 200, bw, 80, { fill: i ? C.wash : TEAL_WASH, r: 10 });
        g.text(x + 14, 222, t, { size: 13, color: C.ink2 });
        g.text(x + 14, 246, n ? list.join(' or ') : 'nothing, ever', { size: 17, bold: true });
        g.text(x + 14, 268, n ? `best bet: ${['', '100% sure', '50% each', '33% each', '25% each'][n]}` : 'no bet to make', { size: 13, color: C.ink2 });
      });
      const x0 = S ? 8 : 54, w = S ? 330 : 572, X = (v) => x0 + (v / 1.5) * w;
      g.text(x0, 312, 'average loss', { size: 14, bold: true });
      g.text(X(1.5), 312, 'lower is better', { at: 'end', size: 13, color: C.muted });
      g.rect(x0, 324, w, 26, { fill: C.wash, r: 5 });
      g.rect(x0, 324, X(L) - x0, 26, { fill: C.teal, r: 5 });
      for (const v of [0.69, 0.82, 1.39]) {
        const here = Math.abs(v - L) < 0.02;
        g.line(X(v), 320, X(v), 356, { color: here ? C.ink : C.faint, w: here ? 2.5 : 1.5 });
        g.text(X(v) + (v === 0.69 ? -4 : v === 0.82 ? 4 : 0), 374, v.toFixed(2), { at: v === 0.69 ? 'end' : v === 0.82 ? 'start' : 'middle', size: 13.5, bold: here, color: here ? C.ink : C.muted });
      }
      say(k % 4 === 0 ? '<b>The lamp says nothing.</b> It never changes, so every word is still possible: 1.39.' : k === 2 ? '<b>Two words share the lamp.</b> Messy, and the loss is lower: 0.69.' : k === 1 ? '<b>One word has its own lamp.</b> Clean, and the loss is 0.82. Switch on a second word.' : '<b>Three share, one is left alone.</b> The same as a clean lamp turned around: 0.82.');
    };
    draw();
  },

  'super-angles': (el) => {
    const { S, W, H, g } = frame(el, [680, 420], [360, 410], 'A fan of arrows and, below it, bars that count the angles between random pairs. With more dimensions both pile up at 90 degrees.');
    const r = row(el), say = note(el), stops = [2, 3, 8, 24, 100, 500, 2304], mid = W / 2, R = S ? 130 : 150, w = S ? 320 : 560, X = (a) => mid + ((a - 90) / 180) * w, base = H - 42, N = 61;
    const made = {};
    const work = (n) => (made[n] ??= (() => {
      const q = dice(n), list = [];
      for (let k = 0; k < 1500; k++) {
        let cos;
        // For very long lists adding up the products is slow. Their cosine is a bell curve of width 1/√n, so it is drawn from that.
        if (n > 100) cos = q.normal() / Math.sqrt(n);
        else { let uv = 0, uu = 0, vv = 0; for (let i = 0; i < n; i++) { const u = q.normal(), v = q.normal(); uv += u * v; uu += u * u; vv += v * v; } cos = uv / Math.sqrt(uu * vv); }
        list.push((Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI);
      }
      // The middle 68% without luck: the share of pairs at angle a goes with sin(a)^(n-2).
      let all = 0, part = 0, half = 90;
      const f = (a) => Math.sin(rad(a)) ** (n - 2), d = 0.01;
      for (let a = d / 2; a < 90; a += d) all += f(a);
      for (let a = 90 - d / 2; a > 0; a -= d) if ((part += f(a)) >= 0.68 * all) { half = 90 - a; break; }
      return { list, half };
    })());
    const draw = (k) => {
      const n = stops[k], { list, half } = work(n), bins = new Array(N).fill(0);
      g.clear();
      const cy = 176;
      g.path(`M${mid - R} ${cy}A${R} ${R} 0 0 1 ${mid + R} ${cy}`, { color: C.line, w: 1.5 });
      list.slice(0, 70).forEach((a) => g.line(mid, cy, mid - R * Math.cos(rad(a)), cy - R * Math.sin(rad(a)), { color: C.teal, w: 1.8, opacity: 0.38 }));
      g.arrow(mid, cy, mid - R - 6, cy, { w: 4, head: 14 });
      g.text(mid - R, cy + 20, 'one arrow', { size: 13, bold: true });
      g.text(mid + R, cy + 20, '70 others', { at: 'end', size: 13, bold: true, color: C.teal });
      list.forEach((a) => bins[Math.min(N - 1, Math.floor((a / 180) * N))]++);
      const top = Math.max(...bins), h = 130;
      const lo = X(90 - half), hi = X(90 + half);
      g.rect(lo, base - h - 12, hi - lo, h + 12, { fill: TEAL_WASH, r: 3 });
      bins.forEach((b, i) => b && g.rect(X((i * 180) / N) + 0.5, base - (b / top) * h, w / N - 1, (b / top) * h, { fill: C.teal, r: 1.5 }));
      g.line(X(90), cy + 8, X(90), base, { color: C.ink, w: 1.3, dash: '4 5' });
      g.line(X(0), base, X(180), base, { color: C.faint });
      for (const a of [0, 45, 90, 135, 180]) g.text(X(a), base + 17, `${a}°`, { at: a === 0 ? 'start' : a === 180 ? 'end' : 'middle', size: 13, bold: a === 90, color: a === 90 ? C.ink : C.muted });
      g.text(mid, base + 32, 'angle between the two arrows', { at: 'middle', size: 12.5, color: C.ink2 });
      say(`<b>${n.toLocaleString('en')} numbers in each arrow.</b> ${n === 2 ? 'On paper, every angle is equally likely.' : n === 3 ? 'In a room, two arrows can stand at nearly any angle.' : n === 2304 ? 'Gemma\'s size. Nearly every pair is at a right angle.' : 'They begin to crowd around 90 degrees.'} Two out of three pairs lie between ${(90 - half).toFixed(half < 10 ? 1 : 0)}° and ${(90 + half).toFixed(half < 10 ? 1 : 0)}°${half < 3 ? '' : ', in the pale band'}.`);
    };
    slider(r, { label: S ? 'Numbers' : 'Numbers per arrow', min: 0, max: 6, step: 1, value: 1, fmt: (v) => stops[v].toLocaleString('en') }, draw);
    draw(1);
  },

  'fog-read': (el) => {
    const { S, W, g } = frame(el, [680, 300], [360, 300], 'Two rows of dots on a number line: readings of an idea that is on, and of an idea that is off. With more other ideas on, the two rows spread until they cannot be told apart.');
    const r = row(el), say = note(el), stops = [0, 10, 100, 1000, 4000, 16384], x0 = 16, w = W - 32, X = (v) => x0 + ((v + 6) / 13) * w, q = dice(21), N = 60;
    // One draw per dot. Turning up the others only stretches it, so each dot can be followed.
    const luck = [0, 1].map(() => Array.from({ length: N }, () => [q.normal(), q()]));
    const draw = (k) => {
      g.clear();
      const fog = Math.sqrt(stops[k]) / 48;
      let wrong = 0;
      g.rect(X(0.5), 34, x0 + w - X(0.5), 212, { fill: TEAL_WASH, r: 0 });
      g.text(X(0.5) - 8, 24, 'says “off”', { at: 'end', size: 13.5, bold: true, color: C.ink2 }), g.text(X(0.5) + 8, 24, 'says “on”', { size: 13.5, bold: true, color: C.teal });
      [[S ? 'It\'s on. Truth: 1' : 'The idea is on: it should read 1', 1], [S ? 'It\'s off. Truth: 0' : 'The idea is off: it should read 0', 0]].forEach(([t, truth], i) => {
        const y = 86 + i * 104;
        luck[i].forEach(([z, u]) => {
          const v = Math.max(-5.9, Math.min(6.9, truth + fog * z)), bad = v > 0.5 !== !!truth, cx = X(v), cy = y + (u - 0.5) * 46;
          if (bad) wrong++, g.line(cx - 4, cy - 4, cx + 4, cy + 4, { color: C.red, w: 2.5 }), g.line(cx - 4, cy + 4, cx + 4, cy - 4, { color: C.red, w: 2.5 });
          else g.circle(cx, cy, 4.5, { fill: truth ? C.teal : C.muted, opacity: 0.7 });
        });
        g.text(x0, y - 32, t, { size: 13.5, bold: true, color: truth ? C.teal : C.ink2 });
      });
      g.line(X(0.5), 34, X(0.5), 246, { color: C.ink, w: 2 });
      g.line(x0, 246, x0 + w, 246, { color: C.faint });
      for (const v of [-6, -4, -2, 0, 1, 2, 4, 6]) g.line(X(v), 246, X(v), 251, { color: C.faint }), g.text(X(v), 268, minus(String(v)), { at: 'middle', size: 13, bold: v === 0 || v === 1, color: v === 0 || v === 1 ? C.ink : C.muted });
      g.text(x0 + w, 290, 'what the machine reads', { at: 'end', size: 13, color: C.ink2 });
      say(`<b>${stops[k].toLocaleString('en')} others on. The fog is ${fog.toFixed(2)} thick.</b> ${wrong ? `${wrong} of 120 readings are wrong (the red crosses).` : stops[k] ? 'Every reading is still right.' : 'No fog. Every reading is exact.'}${k === 5 ? ' You could nearly flip a coin.' : ''} <span style="color:var(--muted)">(The leftovers are drawn by chance, for Gemma's 2,304 numbers.)</span>`);
    };
    slider(r, { label: S ? 'Others on' : 'Other ideas that are on', min: 0, max: 5, step: 1, value: 2, fmt: (v) => stops[v].toLocaleString('en') }, draw);
    draw(2);
  },

  'star-bump': (el) => {
    const { S, W, g } = frame(el, [680, 350], [360, 572], 'A star of five arrows on two lamps. Bars show which ideas went in and what came out.');
    const r = row(el), say = note(el), on = [1, 0, 0, 0, 0], cx = S ? 180 : 165, cy = S ? 146 : 182, R = S ? 80 : 92;
    const D = [0, 1, 2, 3, 4].map((i) => [Math.cos(rad(90 + 72 * i)), Math.sin(rad(90 + 72 * i))]), s = 1 / (1 - Math.cos(rad(72))), b = 1 - s;
    const bars = (x, y, v, ok, title) => {
      const w = S ? 330 : 290, h = ok ? 84 : 46, unit = 42;
      g.text(x, y, title, { size: 14, bold: true });
      g.line(x, y + 24 + h, x + w, y + 24 + h, { color: C.faint, w: 1.5 });
      v.forEach((p, i) => {
        const bx = x + (i + 0.5) * (w / 5), top = y + 24 + h - p * unit, good = !ok || ok[i];
        g.rect(bx - 17, top, 34, p * unit, { fill: !ok ? C.muted : good ? C.teal : C.red, r: 3 });
        g.text(bx, top - 5, `${p === 0 || p === 1 ? p : p.toFixed(2)}${good ? '' : ' ✗'}`, { at: 'middle', size: 13, bold: !good, color: good ? C.ink2 : C.red });
        g.text(bx, y + 40 + h, i + 1, { at: 'middle', size: 13, color: C.ink2, bold: !!on[i] });
      });
    };
    const draw = () => {
      g.clear();
      const h = [0, 1].map((j) => D.reduce((q, d, i) => q + on[i] * d[j], 0));
      const out = D.map((d) => { const v = Math.max(0, s * (d[0] * h[0] + d[1] * h[1]) + b); return Math.abs(v - Math.round(v)) < 1e-6 ? Math.round(v) : v; }), ok = out.map((v, i) => Math.abs(v - on[i]) < 0.1), wrong = ok.filter((q) => !q).length;
      g.circle(cx, cy, R, { fill: 'none', color: C.line, w: 1.5 });
      D.forEach(([x, y], i) => {
        g.arrow(cx, cy, cx + x * R, cy - y * R, { color: on[i] ? C.teal : GREY, w: on[i] ? 5 : 2.5, head: on[i] ? 15 : 10 });
      });
      const px = cx + h[0] * R, py = cy - h[1] * R;
      g.line(cx, cy, px, py, { w: 2, dash: '2 5' });
      D.forEach(([x, y], i) => halo(g.text(cx + x * (R + 17), cy - y * (R + 17) + 5, i + 1, { at: 'middle', size: 15, bold: true, color: on[i] ? C.teal : C.muted })));
      g.circle(px, py, 8, { color: C.card, w: 2.5 });
      g.text(cx, S ? 300 : 344, 'black dot: what the two lamps hold', { at: 'middle', size: 13, color: C.ink2 });
      bars(S ? 15 : 372, S ? 332 : 48, on, null, 'went in');
      bars(S ? 15 : 372, S ? 444 : 176, out, ok, 'came out');
      const k = on.filter(Boolean).length, id = on.map((v, i) => v && i).filter((v) => v !== 0 || on[0]).filter((v, i, a) => a.indexOf(v) === i && on[v]);
      const far = k === 2 && ![1, 4].includes(id[1] - id[0]), ghost = out.findIndex((v, i) => v > 0.1 && !on[i]);
      say(!k ? 'Nothing went in, and nothing comes out. Right.' : k === 1 ? '<b>One idea alone: perfect.</b> All five are right.' : far ? `<b>Both vanished, and a ghost appeared at ${ghost + 1}.</b> Three wrong.` : k === 2 ? '<b>Neighbours.</b> The right two came out, both too loud.' : `<b>${k} at once: ${wrong} of 5 are wrong.</b> Too crowded for two lamps.`);
    };
    const w = html('div', 'b-pick', '<span style="align-self:center;font-size:15px">Ideas on</span>');
    r.append(w);
    [0, 1, 2, 3, 4].forEach((i) => { const q = button(w, i + 1, () => ((on[i] = 1 - on[i]), q.setAttribute('aria-pressed', !!on[i]), draw())); q.setAttribute('aria-pressed', !!on[i]); q.setAttribute('aria-label', `idea ${i + 1}`); });
    draw();
  },

  'sae-pipe': (el) => {
    const { S, W, g } = frame(el, [680, 296], [360, 548], 'A row of lamps goes through an encoder into a large grid of ideas, where only four stay on, and through a decoder back to a copy of the lamps.');
    const r = row(el), say = note(el), rnd = dice(11), n = 12, dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
    // A small dictionary that really works: four arrows at right angles, and many others that hardly match this row.
    const unit = (v) => { const l = Math.sqrt(dot(v, v)); return v.map((x) => x / l); }, any = () => unit(Array.from({ length: n }, () => rnd.normal()));
    const four = [];
    while (four.length < 4) { let v = any(); four.forEach((q) => { const k = dot(v, q); v = v.map((x, i) => x - k * q[i]); }); four.push(unit(v)); }
    const amount = [3.2, 2.6, 2.1, 1.7], a = four[0].map((_, j) => four.reduce((s, d, i) => s + amount[i] * d[j], 0) + 0.12 * rnd.normal());
    const place = [37, 90, 150, 219], bias = -1.2, D = Array.from({ length: 256 }, (_, i) => { const k = place.indexOf(i); if (k >= 0) return four[k]; let v; do v = any(); while (dot(v, a) > 1.1); return v; });
    const score = D.map((d) => dot(d, a)), f = score.map((z) => (z + bias > 0 ? z : 0)), copy = a.map((_, j) => D.reduce((s, d, i) => s + f[i] * d[j], 0)), miss = a.map((v, j) => v - copy[j]);
    // u runs along the flow, v across it: to the right on a computer, downwards on a phone.
    const U = S ? { a: 24, enc: 66, grid: 142, dec: 350, copy: 426, miss: 500, deep: 60 } : { a: 16, enc: 62, grid: 196, dec: 404, copy: 538, miss: 622, deep: 118 }, cv = S ? 180 : 134, cell = 12;
    const box = (q, u, v, du, dv, o) => (S ? q.rect(cv + v, u, dv, du, o) : q.rect(u, cv + v, du, dv, o));
    const trap = (q, u, w1, w2, o) => { const P = [[u, -w1], [u + U.deep, -w2], [u + U.deep, w2], [u, w1]].map(([x, y]) => (S ? `${cv + y} ${x}` : `${x} ${cv + y}`)); q.path(`M${P.join('L')}Z`, o); };
    const tint = (v, k) => (v > 0 ? `rgba(13,148,136,${Math.min(1, 0.12 + v * 0.42) * k})` : `rgba(37,99,235,${Math.min(1, 0.12 - v * 0.42) * k})`);
    const about = {
      'the lamps': '<b>The lamps, a.</b> 2,304 numbers. All that the machine gets to see.',
      encoder: '<b>Encoder, 16,384 × 2,304.</b> For each idea it asks: how well does this row match?',
      'the ideas': '<b>The ideas, f.</b> 16,384 strengths, nearly all of them 0. Each little square stands for 64 ideas.',
      decoder: '<b>Decoder, 2,304 × 16,384.</b> It keeps an arrow for each idea, and adds up the arrows of the ideas that are on.',
      'the copy': '<b>The copy, â.</b> 2,304 numbers again, rebuilt from a few ideas.',
      'the miss': '<b>Off by.</b> The lamps minus the copy. Training makes this small.',
    };
    const step = ['Press Run, or press any part. (Numbers invented; the sums are really worked out.)', '<b>1. Encoder.</b> Every idea gets a score: how well the row matches it.', '<b>2. Bias and ReLU.</b> Weak scores become 0. Four ideas are left.', '<b>3. Decoder.</b> The arrows of those four are added up. Out comes a copy.', '<b>4. Compare.</b> Lamps minus copy: only a little is missing.'];
    let t = 0, sel = null, stop = null;
    const draw = () => {
      g.clear();
      const k = (i) => Math.max(0, Math.min(1, t - i)), part = (name) => tap(g, name, () => ((sel = name), draw(), say(about[name])), sel === name);
      const strip = (name, u, v, amt, big, sub) => {
        const q = part(name), h = 11;
        box(q, u - 6, -n * h / 2 - 6, 38, n * h + 12, { fill: C.card, color: sel === name ? C.ink : 'none', w: 2, r: 7 });
        v.forEach((x, j) => (box(q, u, -n * h / 2 + j * h + 0.7, 26, h - 1.4, { fill: C.wash, r: 2 }), box(q, u, -n * h / 2 + j * h + 0.7, 26, h - 1.4, { fill: name === 'the miss' ? `rgba(220,38,38,${Math.min(1, Math.abs(x) * 1.6) * amt})` : tint(x, amt), r: 2 })));
        if (S) q.text(cv + 84, u + 11, big, { size: 14, bold: true }), q.text(cv + 84, u + 28, sub, { size: 12.5, color: C.muted });
        else q.text(u + 13, 228, big, { at: 'middle', size: 14, bold: true }), q.text(u + 13, 246, sub, { at: 'middle', size: 12.5, color: C.muted });
      };
      const table = (name, u, w1, w2, live, sub) => {
        const q = part(name), m = u + U.deep / 2;
        trap(q, u, w1, w2, { fill: live ? C.tealSoft : C.wash, color: sel === name ? C.ink : live ? C.teal : GREY, w: 2 });
        q.text(S ? cv : m, S ? m - 1 : cv + 1, name, { at: 'middle', size: 15, bold: true });
        q.text(S ? cv : m, S ? m + 17 : cv + 19, sub, { at: 'middle', size: 12.5, color: C.ink2 });
      };
      strip('the lamps', U.a, a, 1, 'lamps a', '2,304');
      table('encoder', U.enc, 66, 96, t > 0 && t < 1.2, S ? '16,384 × 2,304' : '16,384 × 2,304');
      const q = part('the ideas');
      box(q, U.grid - 5, -101, 202, 202, { fill: C.card, color: sel === 'the ideas' ? C.ink : GREY, w: sel === 'the ideas' ? 2 : 1.5, r: 6 });
      score.forEach((z, i) => {
        const win = f[i] > 0, x = i % 16, y = Math.floor(i / 16), grey = (0.05 + 0.3 * Math.min(1, Math.max(0, z) / 1.6)) * k(0) * (1 - k(1));
        box(q, U.grid + x * cell + 1, -96 + y * cell + 1, cell - 2, cell - 2, { fill: C.wash, r: 2 });
        if (grey && !win) box(q, U.grid + x * cell + 1, -96 + y * cell + 1, cell - 2, cell - 2, { fill: `rgba(24,24,27,${grey})`, r: 2 });
      });
      place.forEach((i) => box(q, U.grid + (i % 16) * cell - k(1) * 2, -96 + Math.floor(i / 16) * cell - k(1) * 2, cell + k(1) * 4, cell + k(1) * 4, { fill: C.teal, r: 3, opacity: k(0) * (0.35 + 0.65 * k(1)) }));
      if (S) q.text(cv - 108, U.grid + 92, 'ideas f', { at: 'end', size: 14, bold: true }), q.text(cv - 108, U.grid + 110, '16,384', { at: 'end', size: 12.5, color: C.muted });
      else q.text(U.grid + 96, 262, 'ideas f', { at: 'middle', size: 14, bold: true }), q.text(U.grid + 96, 280, '16,384, each square is 64', { at: 'middle', size: 12.5, color: C.muted });
      table('decoder', U.dec, 96, 66, t > 2 && t < 3.2, '2,304 × 16,384');
      strip('the copy', U.copy, copy, k(2), 'copy â', '2,304');
      strip('the miss', U.miss, miss, k(3), 'off by', 'a − â');
    };
    button(r, 'Run', () => {
      stop?.();
      sel = null;
      let last = -1;
      stop = play(6400, (_, k = 1) => {
        const x = k * 4, i = Math.floor(x + 1e-9), into = x - i; // each step moves for its first half and then rests
        t = i + Math.min(1, into * 2);
        const now = Math.min(4, i + 1);
        if (now !== last) say(step[(last = now)]);
        draw();
      });
    });
    button(r, 'Back to start', () => (stop?.(), (t = 0), (sel = null), draw(), say(step[0])));
    say(step[0]);
    draw();
    return () => stop?.();
  },

  'sae-learn': (el) => {
    const { S, W, g } = frame(el, [680, 400], [360, 560], 'Dots lie along five hidden directions. Five dark arrows turn, step by step, until each lies on one of them.');
    const r1 = row(el), r2 = row(el), say = note(el), cx = S ? 180 : 200, cy = S ? 178 : 200, R = S ? 140 : 160, TRY = 6000;
    const secret = [0, 1, 2, 3, 4].map((k) => [Math.cos(rad(72 * k)), Math.sin(rad(72 * k))]), q = dice(4), rowOf = (rnd) => { const k = Math.floor(rnd() * 5), s = 0.4 + 0.6 * rnd(); return [s * secret[k][0], s * secret[k][1]]; }, dots = Array.from({ length: 300 }, () => rowOf(q));
    let lam = 0.3, from = 0, D, E, b, t, rnd, show = false, id = 0;
    const say1 = (a) => E.map((e, i) => Math.max(0, e[0] * a[0] + e[1] * a[1] + b[i]));
    const reset = () => {
      cancelAnimationFrame(id);
      D = [[20, 100, 170, 230, 310], [100, 110, 120, 130, 140]][from].map((d) => [Math.cos(rad(d)), Math.sin(rad(d))]);
      E = D.map((d) => [...d]), b = [0, 0, 0, 0, 0], t = 0, rnd = dice(5);
      draw();
    };
    // Exactly the program on the page.
    const learn = () => {
      const a = rowOf(rnd), f = say1(a), m = [0, 1].map((j) => D.reduce((s, d, i) => s + f[i] * d[j], 0) - a[j]);
      for (let i = 0; i < 5; i++) if (f[i] > 0) {
        const grad = 2 * (m[0] * D[i][0] + m[1] * D[i][1]) + lam;
        for (const j of [0, 1]) (E[i][j] -= 0.05 * grad * a[j]), (D[i][j] -= 0.05 * 2 * m[j] * f[i]);
        b[i] -= 0.05 * grad;
        const l = Math.hypot(...D[i]);
        D[i] = [D[i][0] / l, D[i][1] / l];
      }
      t++;
    };
    const draw = () => {
      g.clear();
      const P = (v, k = 1) => [cx + v[0] * R * k, cy - v[1] * R * k], all = dots.map(say1), dead = D.map((_, i) => t > 0 && all.every((f) => f[i] <= 0)), lit = secret.map(say1);
      const two = D.map((_, i) => lit.filter((f) => f[i] > 0.05 && f[i] > Math.max(...lit.map((q) => q[i])) / 2).length > 1), found = secret.filter((s) => D.some((d, i) => !dead[i] && d[0] * s[0] + d[1] * s[1] > Math.cos(rad(3)))).length;
      const off = dots.reduce((s, a, k) => s + [0, 1].reduce((z, j) => z + (D.reduce((y, d, i) => y + all[k][i] * d[j], 0) - a[j]) ** 2, 0), 0) / dots.reduce((s, a) => s + a[0] ** 2 + a[1] ** 2, 0);
      g.circle(cx, cy, R, { fill: 'none', color: C.line, w: 1.5 });
      dots.forEach((a) => g.circle(...P(a), 3, { fill: C.faint, opacity: 0.45 }));
      if (show) secret.forEach((s) => g.line(cx, cy, ...P(s, 1.1), { color: C.teal, w: 6, dash: '1 10' }));
      D.forEach((d, i) => {
        const [x, y] = P(d), [lx, ly] = P(d, 1.13);
        g.arrow(cx, cy, x, y, { color: dead[i] ? C.faint : C.ink, w: 3.5, head: 15 });
        if (dead[i]) g.circle(x, y, 6, { fill: C.card, color: C.faint, w: 2 });
        halo(g.text(lx, ly + 5, i + 1, { at: 'middle', size: 15, bold: true, color: dead[i] ? C.muted : C.ink }));
      });
      const bx = S ? 14 : 420, by = S ? 388 : 74, w = S ? 230 : 160;
      lines(g, bx, by - 34, S ? ['The secret that points right comes in,', 'strength 1. How loud is each learned idea?'] : ['The secret that points right', 'comes in, strength 1. How', 'loud is each learned idea?'], { size: 14, bold: true });
      const y0 = by + (S ? 0 : 24);
      lit[0].forEach((v, i) => {
        const y = y0 + i * 32;
        g.text(bx + 6, y + 16, i + 1, { at: 'middle', size: 15, bold: true, color: dead[i] ? C.muted : C.ink });
        g.rect(bx + 22, y, w, 22, { fill: C.wash, r: 4 });
        g.rect(bx + 22, y, Math.min(1.1, v) / 1.1 * w, 22, { fill: C.teal, r: 4 });
        g.text(bx + 30 + w, y + 16, dead[i] ? 'dead' : v.toFixed(2), { size: 13.5, color: dead[i] ? C.red : C.ink2, bold: dead[i] });
      });
      if (!S) g.text(bx, 300, `step ${t.toLocaleString('en')} of 6,000`, { size: 13, color: C.muted });
      else g.text(W - 6, 14, `step ${t.toLocaleString('en')}`, { at: 'end', size: 13, color: C.muted });
      const n = two.filter(Boolean).length, gone = dead.filter(Boolean).length;
      if (!t) say('<b>Dark arrows: its first guess.</b> They miss the lines of dots. Press Learn.');
      else if (t < TRY) say('Learning. Each step moves the arrows a tiny bit.');
      else if (found === 5) say('<b>Found 5 of 5.</b> Each answers to one secret, a little too quietly: that is the price.');
      else if (!lam) say(`<b>Found ${found} of 5, and the copy is ${off < 0.002 ? 'as good as perfect' : 'not perfect'}.</b> ${n} of its arrows answer to two secrets at once. A good copy, and wrong ideas.`);
      else say(`<b>Found ${found} of 5.</b> ${gone ? `Arrow ${dead.map((v, i) => v && i + 1).filter(Boolean).join(' and ')} is dead: it never lights up again. ` : ''}${n ? `Arrow ${two.map((v, i) => v && i + 1).filter(Boolean).join(' and ')} got stuck between two secrets and answers to both.` : ''}`);
    };
    const go = () => { for (let k = 0; k < 40 && t < TRY; k++) learn(); draw(); if (t < TRY) id = requestAnimationFrame(go); };
    button(r1, 'Learn', () => { if (t >= TRY) reset(); cancelAnimationFrame(id); id = requestAnimationFrame(go); });
    button(r1, 'Start again', reset);
    const see = button(r1, 'Show the secret', () => ((show = !show), (see.textContent = show ? 'Hide the secret' : 'Show the secret'), draw()));
    const tag = (t) => { const q = html('span', 'b-pick', `<span style="align-self:center;font-size:15px;min-width:38px">${t}</span>`); r2.append(q); return q; };
    pick(tag('Price'), ['0', '0.3'], (k) => ((lam = [0, 0.3][k]), reset()), 1);
    pick(tag('Start'), ['spread out', 'all on one side'], (k) => ((from = k), reset()));
    reset();
    return () => cancelAnimationFrame(id);
  },

  // One row, one arrow: the numbers of the page, live.
  'step-arrow': (el) => {
    const { S, W, g } = frame(el, [680, 330], [360, 470], 'An arrow learns from one row of lamps. With every step it turns towards the truth and the miss gets smaller.');
    const r = row(el), say = note(el), a = [1, 0], lam = 0.3, u = S ? 268 : 310, x0 = S ? 40 : 56, y0 = 268, P = (v, k = 1) => [x0 + v[0] * k * u, y0 - v[1] * k * u];
    let d, e, b, t, first;
    const run = () => { const f = Math.max(0, e[0] * a[0] + e[1] * a[1] + b), m = [0, 1].map((j) => f * d[j] - a[j]); return { f, m, loss: m[0] ** 2 + m[1] ** 2 + lam * f }; };
    const step = () => {
      const { f, m } = run(), grad = 2 * (m[0] * d[0] + m[1] * d[1]) + lam;
      for (const j of [0, 1]) (d[j] -= 0.05 * 2 * m[j] * f), (e[j] -= 0.05 * grad * a[j]);
      b -= 0.05 * grad;
      const l = Math.hypot(...d);
      d = [d[0] / l, d[1] / l];
      t++;
    };
    const draw = () => {
      g.clear();
      const { f, m, loss } = run(), [cx, cy] = P(d, f), [ax, ay] = P(a), [dx, dy] = P(d), deg = Math.round((Math.atan2(d[1], d[0]) * 180) / Math.PI);
      g.line(x0, y0, x0 + u * 1.08, y0, { color: C.faint }), g.line(x0, y0, x0, y0 - u * 0.75, { color: C.faint });
      g.text(x0, y0 + 24, 'lamp 1 →', { size: 13, color: C.ink2 }), g.text(x0 - 8, y0 - u * 0.75 - 10, 'lamp 2', { size: 13, color: C.ink2 });
      const [fx, fy] = P(first);
      if (t) g.line(x0, y0, fx, fy, { color: C.faint, dash: '5 6' });
      g.arrow(x0, y0, dx, dy, { w: 4, head: 15 });
      const up = deg < 12 ? 20 : 0; // when the arrow lies on the truth, the miss is drawn above it
      g.arrow(ax, ay - up, cx + (ax - cx) * 0.06, cy + (ay - cy) * 0.06 - up, { color: C.red, w: 3.5, head: 12 });
      g.circle(ax, ay, 9, { fill: C.teal, color: C.card, w: 2 });
      g.circle(cx, cy, 9, { fill: C.blue, color: C.card, w: 2 });
      g.text(ax, ay + 26, 'the truth', { at: 'middle', size: 14, bold: true, color: C.teal });
      halo(deg > 12 ? g.text(cx - 12, cy - 12, 'the copy', { at: 'end', size: 14, bold: true, color: C.blue }) : g.text(cx, cy + 26, 'the copy', { at: 'end', size: 14, bold: true, color: C.blue }));
      halo(deg > 12 ? g.text(dx - 14, dy - 10, 'the arrow d', { at: 'end', size: 14, bold: true }) : g.text(x0 + u * 0.35, y0 - u * 0.35 * Math.tan(rad(deg)) - 14, 'the arrow d', { at: 'middle', size: 14, bold: true }));
      const rows = [['Step', t.toLocaleString('en'), C.ink], ['Angle of the arrow', `${deg}°`, C.ink], ['Strength f', f.toFixed(2), C.blue], ['Miss, lamp 1', minus(m[0].toFixed(2)), C.red], ['Miss, lamp 2', minus(m[1].toFixed(2)), C.red], ['Loss', loss.toFixed(2), C.ink]], bx = S ? 20 : 450, by = S ? 344 : 60, gap = S ? 23 : 36, bw = S ? 320 : 200;
      rows.forEach(([n, v, c], i) => { g.text(bx, by + i * gap, n, { size: 14, color: C.ink2 }), g.text(bx + bw, by + i * gap, v, { at: 'end', size: S ? 15 : 17, bold: true, color: c }); if (i < 5) g.line(bx, by + i * gap + (S ? 7 : 11), bx + bw, by + i * gap + (S ? 7 : 11), { color: C.line, w: 1 }); });
      say(!t ? 'These are the numbers of the box above. Press “One step”.' : t === 1 ? '<b>One step.</b> The arrow turned a little, and the loss fell from 0.60 to 0.57.' : loss > 0.2785 ? `<b>${t} steps.</b> The arrow turns towards the truth, and the loss falls.` : '<b>It has settled.</b> The arrow points at the truth. But the copy stops short, at 0.85. The price holds it back.');
    };
    const reset = () => { d = [0.8, 0.6], first = [0.8, 0.6], e = [0.8, 0.6], b = -0.3, t = 0; draw(); };
    button(r, 'One step', () => (step(), draw()));
    button(r, '50 steps', () => { for (let k = 0; k < 50; k++) step(); draw(); });
    button(r, 'Back to start', reset);
    reset();
  },

  'few-shrink': (el) => {
    const { S, W, g } = frame(el, [680, 366], [360, 356], 'The loss for one idea. The lowest point of the curve moves away from the true strength as the price rises.');
    const r = row(el), say = note(el);
    let lam = 0.6, count = 0;
    const draw = () => {
      g.clear();
      const a = axes(g, { x: S ? 34 : 52, y: 34, w: W - (S ? 44 : 74), h: S ? 268 : 278, xs: [0, 1.5], ys: [0, 1.7], xt: [0, 0.5, 1, 1.5], yt: [0, 0.5, 1, 1.5], xl: 'the strength the SAE says, f', yl: 'loss' });
      const L = (f) => (1 - f) ** 2 + (count ? lam : lam * f), best = count ? (lam < 1 ? 1 : 0) : Math.max(0, 1 - lam / 2), low = best || !count ? L(best) : 1;
      g.line(a.X(1), 34, a.X(1), a.Y(0), { color: C.muted, dash: '5 6', w: 1.5 });
      halo(g.text(a.X(1), 28, 'the truth', { at: 'middle', size: 13, bold: true, color: C.ink2 }));
      a.curve((f) => (1 - f) ** 2, { color: C.faint, w: 2 });
      a.curve((f) => (count ? lam : lam * f), { color: C.blue, w: 2, dash: '7 6' });
      a.curve(L, { color: C.ink, w: 4 });
      if (count) L(0) <= 1.7 && g.circle(a.X(0), a.Y(L(0)), 6, { fill: C.card, color: C.ink, w: 2.5 }), g.circle(a.X(0), a.Y(1), 6);
      const y = a.Y(low), x = a.X(best);
      if (best < 1 && best > 0) g.arrow(a.X(1), a.Y(0) - 9, x + 3, a.Y(0) - 9, { color: C.red, w: 3 });
      if (best) g.line(x, y, x, a.Y(0), { color: C.teal, w: 2, dash: '3 4' });
      g.circle(x, y, 9, { fill: C.teal, color: C.card, w: 2.5 });
      say(!best && count ? `<b>It costs more than it\'s worth.</b> Being on costs at least ${lam.toFixed(2)}${lam > 1.7 ? ' (off the chart)' : ''}, being off costs 1. So: switched off.` : !best ? '<b>It costs more than it\'s worth.</b> The lowest point is at 0: switched off.' : count ? '<b>Lowest at 1.</b> The count costs the same however strong it is, so nothing shrinks.' : lam ? `<b>Lowest at ${best.toFixed(2)}.</b> Too small by ${(1 - best).toFixed(2)}, half the price.` : '<b>Lowest at 1.</b> No price, and it says the truth. But then nothing asks for few ideas.');
    };
    const key = html('div', 'b-row', [['ink', '━ the loss'], ['muted', '━ how far off the copy is'], ['blue', '╍ the price paid'], ['teal', '● lowest point']].map(([c, t]) => `<span style="font-size:14px;white-space:nowrap;color:${C[c]}">${t}</span>`).join(''));
    r.before(key);
    slider(r, { label: 'Price λ', min: 0, max: 2.2, step: 0.05, value: 0.6, fmt: (v) => v.toFixed(2) }, (v) => ((lam = v), draw()));
    pick(r, ['Pay per strength (L1)', 'Pay per idea (L0)'], (k) => ((count = k), draw()));
    draw();
  },

  'few-step': (el) => {
    const { S, W, g } = frame(el, [680, 270], [360, 270], 'A sharp step from 0 to 1 at a score of 2, and a short dashed ramp over it. Only the ramp has a slope, and only near the step.');
    const r = row(el), say = note(el), x0 = S ? 34 : 60, w = W - x0 - (S ? 14 : 40), X = (v) => x0 + (v / 4) * w, Y = (v) => 206 - v * 140, half = 0.5;
    const draw = (z) => {
      g.clear();
      const near = Math.abs(z - 2) < half - 1e-9, on = z > 2, ramp = Math.max(0, Math.min(1, (z - 2 + half) / (2 * half)));
      g.rect(X(2 - half), 40, X(2 + half) - X(2 - half), 166, { fill: TEAL_WASH, r: 0 });
      g.line(x0, Y(0), x0 + w, Y(0), { color: C.line }), g.line(x0, Y(1), x0 + w, Y(1), { color: C.line });
      g.text(x0 - 10, Y(0) + 5, '0', { at: 'end', size: 14 }), g.text(x0 - 10, Y(1) + 5, '1', { at: 'end', size: 14 });
      g.text(4, 20, 'does this idea count?', { size: 13, color: C.ink2 });
      g.path(`M${X(0)} ${Y(0)}H${X(2)}V${Y(1)}H${X(4)}`, { w: 4 });
      g.path(`M${X(0)} ${Y(0) - 5}H${X(2 - half)}L${X(2 + half)} ${Y(1) - 5}H${X(4)}`, { color: C.teal, w: 3, dash: '7 6' });
      g.circle(X(z), Y(on ? 1 : 0), 9, { color: C.card, w: 2.5 });
      if (near) g.circle(X(z), Y(ramp) - 5, 8, { fill: C.teal, color: C.card, w: 2.5 });
      for (const v of [0, 1, 2, 3, 4]) g.text(X(v), 228, v, { at: 'middle', size: 13, bold: v === 2, color: v === 2 ? C.ink : C.muted });
      g.text(X(2), 248, 'threshold', { at: 'middle', size: 13, bold: true });
      g.text(x0 + w, 262, 'score', { at: 'end', size: 13, color: C.ink2 });
      say(`<b>Score ${z.toFixed(1)}: ${on ? 'it counts' : 'it doesn\'t count'}.</b> Slope of the real step: 0. Slope of the ramp: <b>${near ? '1' : '0'}</b>. ${near ? 'Near the threshold, the ramp says which way is up. The step says nothing.' : 'Too far from the threshold. Neither says anything.'}`);
    };
    slider(r, { label: 'Score', min: 0, max: 4, step: 0.1, value: 1.8, fmt: (v) => v.toFixed(1) }, draw);
    draw(1.8);
  },

  'marks-squares': (el) => {
    const { S, W, g } = frame(el, [680, 400], [360, 380], 'Red squares show the squared mistakes of a lazy machine and of an SAE on three rows.');
    const r = row(el), say = note(el), truth = [1, 2, 6], u = S ? 21 : 26, X = (i) => (S ? 38 + i * 84 : 100 + i * 150), num = (v) => String(+v.toFixed(2));
    const draw = (v) => {
      g.clear();
      const sum = [['The lazy machine', [3, 3, 3]], ['The SAE', [1, 2, v]]].map(([name, says], k) => {
        const top = k * (S ? 188 : 198), base = top + (S ? 142 : 150), miss = says.map((s, i) => Math.abs(s - truth[i])), all = miss.reduce((s, m) => s + m * m, 0);
        if (k) g.line(4, top - 2, W - 4, top - 2, { color: C.line });
        g.text(4, top + 22, name, { size: 15, bold: true });
        miss.forEach((m, i) => {
          const side = m * u;
          if (m) g.rect(X(i) - side / 2, base - side, side, side, { fill: C.redSoft, color: C.red, w: 2, r: 2 });
          else g.text(X(i), base - 6, '✓', { at: 'middle', size: 20, bold: true, color: C.teal });
          g.text(X(i), base + 18, `says ${num(says[i])}`, { at: 'middle', size: 13, bold: true });
          g.text(X(i), base + 34, `truth ${truth[i]}`, { at: 'middle', size: 13, color: C.muted });
        });
        const tx = W - (S ? 42 : 90);
        g.text(tx, base - 44, 'all red', { at: 'middle', size: 13, color: C.ink2 });
        g.text(tx, base - 12, num(all), { at: 'middle', size: 26, bold: true, color: all ? C.red : C.teal });
        return all;
      });
      const q = 1 - sum[1] / sum[0];
      say(`<b>Variance explained: 1 − ${num(sum[1])}/14 = ${minus(q.toFixed(2))}.</b> ${q === 1 ? 'A perfect copy.' : q < 0 ? 'Below 0: worse than the lazy machine.' : q > 0.7 ? 'Most of the lazy machine\'s mistake is gone.' : 'A good part of the mistake is still there.'}`);
    };
    slider(r, { label: 'SAE\'s answer for row 3', min: 2, max: 8, step: 0.5, value: 5 }, draw);
    draw(5);
  },

  'name-cut': (el) => {
    const { S, W, g } = frame(el, [680, 436], [360, 436], 'Twelve short texts with a bar for how strongly one idea answers, a movable line, and two bars for precision and recall.');
    const r = row(el), say = note(el), T = [['nobody could confirm it', 9.1, 1], ['the claim is contested', 8.4, 1], ['experts disagree', 7.6, 1], ['it may well be false', 6.2, 1], ['is it raining?', 5.1, 0], ['he hesitated at the door', 4.4, 0], ['supposedly fresh fish', 3.7, 1], ['the results were mixed', 2.8, 1], ['ask me again later', 2.1, 0], ['the train leaves at six', 0.6, 0], ['sure, if you say so', 0.4, 1], ['two eggs and some flour', 0, 0]];
    const x0 = S ? 160 : 190, w = S ? 136 : 390, X = (v) => x0 + (v / 10) * w;
    const draw = (cut) => {
      g.clear();
      const on = T.filter(([, v]) => v > cut), hit = on.filter(([, , d]) => d).length, all = T.filter(([, , d]) => d).length;
      T.forEach(([t, v, d], i) => {
        const y = 24 + i * 26, q = g.group({ opacity: v > cut ? 1 : 0.38 });
        q.text(x0 - 10, y + 14, t, { at: 'end', size: S ? 12.5 : 14 });
        q.rect(x0, y, X(v) - x0, 19, { fill: d ? C.teal : C.muted, r: 3 });
        const bx = X(10) + (S ? 6 : 14);
        q.add('rect', { x: bx, y, width: 54, height: 19, rx: 9.5, fill: d ? C.teal : C.card, stroke: d ? C.teal : C.faint, 'stroke-width': 1.2 });
        q.text(bx + 27, y + 14, d ? 'doubt' : 'other', { at: 'middle', size: 12.5, bold: !!d, color: d ? '#fff' : C.ink2 });
      });
      g.line(x0, 20, x0, 334, { color: C.faint, w: 1 });
      g.line(X(cut), 18, X(cut), 334, { color: C.ink, w: 3 });
      g.text(Math.max(x0 + 40, Math.min(X(10) - 30, X(cut))), 13, 'on from here →', { at: 'middle', size: 12.5, bold: true });
      const bx = S ? 94 : 190, bw = S ? 200 : 390, bar = (y, name, k, n, t) => {
        g.text(bx - 10, y + 17, name, { at: 'end', size: 14, bold: true });
        g.rect(bx, y, bw, 24, { fill: C.wash, r: 4 });
        if (n) g.rect(bx, y, (bw * k) / n, 24, { fill: C.blue, r: 4 }), g.text(bx + bw + 8, y + 17, `${Math.round((100 * k) / n)}%`, { size: 14, bold: true });
        const s = g.text(bx + 8, y + 17, n ? t : 'nothing is on', { size: 12.5, color: n && k / n > 0.45 ? '#fff' : C.ink2 });
        if (n && k / n <= 0.45) s.setAttribute('x', bx + (bw * k) / n + 8);
      };
      bar(360, 'precision', hit, on.length, `${hit} of ${on.length} lit are doubt`);
      bar(396, 'recall', hit, all, `${hit} of ${all} doubts lit`);
      say(`${!on.length ? '<b>Nothing is on.</b> It makes no mistakes, and it finds nothing.' : cut >= 5.1 ? '<b>Always right, but it misses many.</b>' : hit === all ? '<b>Misses nothing, and is wrong more often.</b>' : '<b>In between.</b> It finds more doubts and makes some mistakes.'} <span style="color:var(--muted)">(Texts and strengths are invented.)</span>`);
    };
    slider(r, { label: 'Counts as on above', min: 0, max: 10, step: 0.1, value: 5.5, fmt: (v) => v.toFixed(1) }, draw);
    draw(5.5);
  },

  'steer-push': (el) => {
    const { S, W, g } = frame(el, [680, 372], [360, 540], 'A note drawn as an arrow with two parts: everything else, and doubt. Turning up doubt tips the arrow over. Three bars show the bets.');
    const r = row(el), say = note(el), own = [['important', 1, 0.2], ['questionable', 0.6, 0.9], ['question', 0, 1.2]];
    const draw = (t) => {
      g.clear();
      const far = t > 7, top = far ? 21 : 7.4, h = 300, u = h / top, x0 = S ? 74 : 90, y0 = 330, X = (v) => x0 + v * u, Y = (v) => y0 - v * u, w = S ? 270 : 290;
      for (const v of far ? [5, 10, 15, 20] : [1, 3, 5, 7]) g.line(x0, Y(v), x0 + w, Y(v), { color: C.line, w: 1 }), g.text(x0 - 8, Y(v) + 4, v, { at: 'end', size: 12, color: C.muted });
      g.line(x0, y0, x0 + w, y0, { color: C.faint }), g.line(x0, y0, x0, 24, { color: C.faint });
      g.text(x0 - 30, 18, 'doubt', { size: 13.5, bold: true, color: C.teal });
      g.text(x0 + w, y0 + 20, 'everything else', { at: 'end', size: 13.5, bold: true, color: C.ink2 });
      if (t > 1) g.arrow(X(3), Y(1), X(3), Y(t), { color: C.teal, w: 5, head: 14 });
      g.arrow(X(0), Y(0), X(3), Y(1), { w: 4, head: far ? 11 : 14 });
      if (t > 1) g.arrow(X(0), Y(0), X(3), Y(t), { color: C.blue, w: 4, head: 14 });
      halo(g.text(X(3) + 12, Y(1) + 5, 'the note as it was', { size: 13.5, bold: true }));
      if (t >= (far ? 0 : 1.5)) halo(g.text(X(3) + 12, Y((t + 1) / 2) + 5, `+ ${(t - 1).toFixed(t % 1 ? 1 : 0)} doubt`, { size: 13.5, bold: true, color: C.teal }));
      if (t > 2) halo(g.text(X(3) + 12, Y(t) + 9, 'the note now', { size: 13.5, bold: true, color: C.blue }));
      const p = softmax(own.map(([, a, b]) => 3 * a + t * b)), bx = S ? 108 : 510, by = S ? 384 : 90, bw = S ? 200 : 120, win = p.indexOf(Math.max(...p));
      if (!S) g.text(bx - 98, by - 24, 'The next word', { size: 15, bold: true });
      own.forEach(([name], i) => {
        const y = by + i * (S ? 46 : 54);
        g.text(bx - 10, y + 20, name, { at: 'end', size: 14.5, bold: i === win });
        g.rect(bx, y, bw, 28, { fill: C.wash, r: 4 });
        g.rect(bx, y, p[i] * bw, 28, { fill: i === win ? C.teal : C.faint, r: 4 });
        g.text(bx + bw + 6, y + 20, pc(p[i]), { size: 13.5, bold: i === win });
      });
      const long = t.toFixed(t % 1 ? 1 : 0);
      say(`<b>Doubt is ${long} long. Everything else is still 3 long.</b> ${t === 1 ? 'Turn the knob.' : t < 2 ? 'Hardly a change yet.' : t <= 6 ? 'It doubts, and it still talks about the subject.' : t < 12 ? 'The doubt is drowning the rest.' : 'Only one word is left, whatever the sentence was.'} <span style="color:var(--muted)">(Made-up numbers.)</span>`);
    };
    slider(r, { label: 'Doubt held at', min: 1, max: 20, step: 0.5, value: 1, fmt: (v) => v.toFixed(1) }, draw);
    draw(1);
  },

  'dark-rare': (el) => {
    const { S, W, g } = frame(el, [680, 408], [360, 424], 'Five ideas with how often each was seen in training. Below, 120 dots, most of them rare, few of them seen often enough.');
    const r = row(el), say = note(el), x = S ? 22 : 60, w = W - 2 * x, X = (u) => x + ((u - 3) / 9) * w;
    // How rare each of 120 ideas is, as a power of ten. There are 2.5 times more for each step to the right: a guess.
    const rare = Array.from({ length: 120 }, (_, j) => 3 + Math.log(1 + ((j + 0.5) / 120) * (2.5 ** 9 - 1)) / Math.log(2.5));
    const names = [['the word “very”', 3], ['doubt', 4], ['a small town', 7], ['one of its streets', 8], ['one street corner', 9]];
    const big = (v) => { const [d, t] = v >= 9.95e11 ? [1e12, ' trillion'] : v >= 9.95e8 ? [1e9, ' billion'] : v >= 9.95e5 ? [1e6, ' million'] : [1, '']; const q = +(v / d).toPrecision(2); return `${q < 0.1 ? 'less than 0.1' : q.toLocaleString('en')}${t}`; };
    const draw = (e) => {
      g.clear();
      const edge = e - 3, lit = rare.filter((u) => u <= edge).length, tx = S ? W - 28 : W - 136;
      g.text(x, 18, 'idea', { size: 13, color: C.muted }), g.text(tx - 24, 18, 'times seen in training', { at: 'end', size: 13, color: C.muted });
      names.forEach(([t, u], i) => {
        const y = 28 + i * 33, on = e - u >= 3;
        g.rect(x - 10, y, w + 20, 28, { fill: on ? TEAL_WASH : C.wash, r: 7 });
        g.text(x, y + 19, t, { size: 14.5, bold: on, color: on ? C.teal : C.ink2 });
        g.text(tx - 24, y + 19, big(10 ** (e - u)), { at: 'end', size: 14.5, bold: true, color: on ? C.teal : C.ink2 });
        g.text(tx - 8, y + 19, on ? (S ? '✓' : '✓ enough') : S ? '✗' : '✗ too few', { size: 14, bold: true, color: on ? C.teal : C.red });
      });
      const base = S ? 366 : 356, n = S ? 3 : 4, gap = S ? 5.4 : 7.8, cols = {};
      g.text(x, 224, '120 ideas, one dot each', { size: 14, bold: true });
      g.rect(X(3), 236, X(Math.min(12, edge)) - X(3), base - 236, { fill: TEAL_WASH, r: 0 });
      if (edge < 12) g.line(X(edge), 236, X(edge), base, { color: C.teal, w: 2 });
      rare.forEach((u) => {
        const b = Math.min(17, Math.floor((u - 3) * 2)), k = (cols[b] = (cols[b] ?? -1) + 1), on = u <= edge;
        g.circle(X(3 + b / 2) + (X(3.5) - X(3)) / 2 + ((k % n) - (n - 1) / 2) * gap, base - Math.floor(k / n) * gap - 5, S ? 2.4 : 3.4, { fill: on ? C.teal : C.faint });
      });
      halo(g.text(X(3) + 6, 256, S ? 'enough' : 'seen often enough', { size: 13, bold: true, color: C.teal }), TEAL_WASH);
      g.line(x, base + 1, x + w, base + 1, { color: C.faint });
      for (const [u, t] of [[3, 'thousand'], [6, 'million'], [9, 'billion'], [12, 'trillion']]) g.line(X(u), base + 1, X(u), base + 6, { color: C.faint }), g.text(X(u), base + 21, t, { at: u === 12 ? 'end' : u === 3 ? 'start' : 'middle', size: 13, color: C.muted });
      g.text(x + w, base + 44, 'turns up once in a … words (rarer →)', { at: 'end', size: 13, color: C.ink2 });
      say(`<b>Text read: ${big(10 ** e)} tokens. Seen often enough: ${lit} of 120 ideas.</b> ${Math.abs(e - 9.6) < 0.06 ? 'That\'s about what Gemma Scope\'s small SAEs read. ' : ''}<span style="color:var(--muted)">“Enough” means 1,000 times here. That, and how rare each idea is, is a guess.</span>`);
    };
    slider(r, { label: 'Text read', min: 9, max: 13, step: 0.1, value: 9.6, fmt: (v) => big(10 ** v).replace(' trillion', 'T').replace(' billion', 'B') }, draw);
    draw(9.6);
  },

  'debate-line': (el) => {
    const { S, W, H, g } = frame(el, [680, 350], [360, 560], 'A time line from January 2024 to December 2026. Good news on one side, doubts on the other.');
    const r = row(el), say = note(el);
    // months since January 2024; side 1 worked, -1 doubt, 0 change of plan; lane = how far from the line on a computer
    const E = [
      { d: 'May 2024', m: 4.7, side: 1, lane: 1, t: ['34 million ideas', 'in Claude 3 Sonnet'], s: 'Anthropic finds a Golden Gate Bridge idea, and one for inner conflict. Turning them up changes what the model says.' },
      { d: '26 March 2025', m: 14.8, side: -1, lane: 1, t: ['A simple probe wins'], s: 'DeepMind\'s team tests its own tool. To notice harmful requests, one trained arrow on the plain row beats the SAE. They put research on SAEs lower on their list.' },
      { d: '1 December 2025', m: 23, side: 0, lane: 1, t: ['DeepMind turns', 'pragmatic'], s: 'The doubters win a point. Pick a real safety problem, start with the simplest method, and measure whether it helps.' },
      { d: 'February 2026', m: 25.5, side: -1, lane: 2, t: ['Half-random SAEs', 'score nearly as well'], s: 'A control with parts that were never trained gets almost the same marks. So the usual exams can hardly tell them apart.' },
      { d: '7 May 2026', m: 28.2, side: 1, lane: 2, t: ['Lamps turned', 'into sentences'], s: 'One model describes a row of lamps in English, a second one rebuilds the row from that. Useful, and sometimes wrong.' },
      { d: '3 December 2026', m: 35, side: 0, lane: 1, t: ['Back to the', 'model\'s own parts'], s: 'Anthropic\'s team will work with the model\'s own messy lamps and other parts again, instead of training stand-ins for them.' },
    ];
    let at = 0;
    const mid = S ? 180 : 168, P = (m) => (S ? 40 + m * 14 : 34 + m * 17.4);
    const mark = (q, e, x, y, on) => {
      const c = e.side > 0 ? C.teal : e.side ? C.red : C.ink2, k = on ? 11 : 8;
      if (on) q.circle(x, y, 18, { fill: 'none', color: c, w: 2 });
      if (e.side > 0) q.circle(x, y, k, { fill: c });
      else if (e.side) q.path(`M${x} ${y - k * 1.25}L${x + k * 1.25} ${y}L${x} ${y + k * 1.25}L${x - k * 1.25} ${y}Z`, { fill: c });
      else q.rect(x - k, y - k, 2 * k, 2 * k, { fill: c, r: 2 });
    };
    const draw = () => {
      g.clear();
      if (S) {
        g.line(mid, 34, mid, H - 8, { color: C.faint, w: 3 });
        g.text(8, 14, '◆ does it?', { size: 13.5, bold: true, color: C.red }), g.text(W - 8, 14, '● it works', { at: 'end', size: 13.5, bold: true, color: C.teal }), g.text(mid, 14, '■ change of plan', { at: 'middle', size: 13, bold: true, color: C.ink2 });
        for (const [m, t] of [[0, '2024'], [12, '2025'], [24, '2026']]) g.line(mid - 7, P(m), mid + 7, P(m), { color: C.faint, w: 3 }), halo(g.text(mid + (m ? 14 : -14), P(m) + 5, t, { at: m ? 'start' : 'end', size: 13, color: C.muted }));
      } else {
        g.line(P(0), mid, P(36), mid, { color: C.faint, w: 3 });
        for (const [m, t] of [[0, '2024'], [12, '2025'], [24, '2026']]) g.line(P(m), mid - 7, P(m), mid + 7, { color: C.faint, w: 3 }), g.text(P(m) - 5, mid + 34, t, { at: m ? 'end' : 'start', size: 13, color: C.muted });
        g.text(8, 20, '● it works', { size: 14, bold: true, color: C.teal }), g.text(8, 330, '◆ does it?', { size: 14, bold: true, color: C.red }), g.text(100, 330, '■ change of plan', { size: 14, bold: true, color: C.ink2 });
      }
      E.forEach((e, i) => {
        const on = i === at, q = tap(g, e.d, () => ((at = i), draw()), on), c = e.side > 0 ? C.teal : e.side ? C.red : C.ink2;
        if (S) {
          const right = e.side > 0 || (e.side === 0 && i === 5), y = P(e.m), dy = 0, x = mid + (e.side === 0 ? 0 : e.side > 0 ? 24 : -24), tx = right ? mid + 46 : mid - 46;
          if (e.side) q.line(mid, y, x, y + dy, { color: c, w: 2 });
          q.rect(right ? mid + 10 : 0, y + dy - 18, 170, 40, { fill: 'transparent' });
          mark(q, e, x, y + dy, on);
          lines(q, e.side ? tx : right ? mid + 24 : mid - 24, y + dy + (e.t.length > 1 ? -4 : 5), e.t, { at: right ? 'start' : 'end', size: 13, gap: 16, bold: on, color: on ? C.ink : C.ink2 });
        } else {
          const x = P(e.m), y = e.side ? mid - e.side * (e.lane === 1 ? 46 : 104) : mid, n = e.t.length;
          if (e.side) q.line(x, mid, x, y, { color: c, w: 2 });
          const flip = 0, tx = x + (e.side ? (flip ? -20 : 20) : 0);
          if (e.side) q.rect(flip ? x - 140 : x - 20, y - 22, 160, 44, { fill: 'transparent' });
          else q.rect(x - 60, i === 5 ? y - 20 : y - 56, 120, 76, { fill: 'transparent' });
          mark(q, e, x, y, on);
          if (e.side) lines(q, tx, y + (n > 1 ? -3 : 5), e.t, { at: flip ? 'end' : 'start', size: 13.5, gap: 17, bold: on, color: on ? C.ink : C.ink2 });
          else lines(q, i === 5 ? W - 4 : x, y + (i === 5 ? 36 : -38), e.t, { at: i === 5 ? 'end' : 'middle', size: 13.5, gap: 17, bold: on, color: on ? C.ink : C.ink2 });
        }
      });
      const e = E[at];
      say(`<b>${e.d}. ${e.t.join(' ')}.</b> ${e.s}`);
      back.disabled = !at, next.disabled = at === E.length - 1;
    };
    const back = button(r, 'Back', () => (at--, draw())), next = button(r, 'Next', () => (at++, draw()));
    draw();
  },

  'two-paths': (el) => {
    const { S, W, g } = frame(el, [680, 304], [360, 316], 'Two paths work on one sum. One marks a band of ten numbers, the other marks a last digit. They agree on one number.');
    const r1 = row(el), r2 = row(el), say = note(el), v = [36, 59], open = [true, true];
    const draw = () => {
      g.clear();
      const sum = v[0] + v[1], rough = sum - 3, digit = (v[0] + v[1]) % 10, lo = rough - 4, hi = rough + 5, from = sum - 15, x0 = S ? 14 : 40, w = W - 2 * x0, X = (n) => x0 + ((n - from) / 25) * w, y = S ? 252 : 240, m = W / 2;
      g.text(m, 26, `${v[0]} + ${v[1]}`, { at: 'middle', size: 24, bold: true });
      const bw = S ? 168 : 250, bx = [S ? 6 : 70, W - (S ? 6 : 70) - bw];
      [['Path one', 'roughly how big?', `about ${rough}`, C.teal, TEAL_WASH], ['Path two', 'which last digit?', `${v[0] % 10} and ${v[1] % 10}: ends in ${digit}`, C.blue, BLUE_WASH]].forEach(([a, b, c, col, wash], i) => {
        const cx = bx[i] + bw / 2, on = open[i];
        g.path(`M${m} 34C${m} 48 ${cx} 40 ${cx} 54`, { color: on ? col : GREY, w: 2.5, dash: on ? null : '4 5' });
        g.rect(bx[i], 56, bw, 78, { fill: on ? wash : C.card, color: on ? col : GREY, w: 2, r: 10 });
        g.text(cx, 76, a, { at: 'middle', size: 13, color: on ? col : C.muted, bold: true });
        g.text(cx, 96, b, { at: 'middle', size: 14, color: on ? C.ink : C.muted });
        g.text(cx, 121, on ? c : 'blocked', { at: 'middle', size: 17, bold: true, color: on ? col : C.muted });
      });
      if (open[0]) {
        const a = X(lo - 0.5), b = X(hi + 0.5);
        g.path(`M${bx[0] + bw / 2} 138C${bx[0] + bw / 2} 160 ${(a + b) / 2} ${y - 96} ${(a + b) / 2} ${y - 74}`, { color: C.teal, w: 2 });
        g.rect(a, y - 48, b - a, 60, { fill: C.tealSoft, r: 6, opacity: 0.75 });
        g.text((a + b) / 2, y - 56, `${lo} to ${hi}`, { at: 'middle', size: 13.5, bold: true, color: C.teal }).setAttribute('paint-order', 'stroke');
      }
      if (open[1]) g.path(`M${bx[1] + bw / 2} 138C${bx[1] + bw / 2} 170 ${X(sum)} ${y - 80} ${X(sum)} ${y - 32}`, { color: C.blue, w: 2 });
      g.line(x0 - 4, y, x0 + w + 4, y, { color: C.faint, w: 2 });
      for (let n = from; n <= from + 25; n++) {
        const last = n % 10 === digit;
        g.line(X(n), y - 4, X(n), y + 4, { color: C.faint, w: 1.5 });
        if (last && open[1]) g.line(X(n), y - 30, X(n), y + 6, { color: C.blue, w: 5 });
        if (open[1] ? last : open[0] ? n === lo || n === hi : n === from || n === from + 25) g.text(X(n), y + 25, n, { at: 'middle', size: 14, bold: last && open[1], color: last && open[1] ? C.blue : C.muted });
      }
      if (open[0] && open[1]) g.circle(X(sum), y - 15, 14, { fill: C.ink, color: C.card, w: 3 }), g.text(X(sum), y + 52, `answer ${sum}`, { at: 'middle', size: 19, bold: true });
      else g.text(m, y + 56, open[0] ? 'ten numbers fit' : open[1] ? 'endless numbers fit' : 'no idea', { at: 'middle', size: 16, color: C.muted });
      const free = 1000 + digit;
      say(open[0] && open[1] ? `<b>${sum}.</b> It's the only number in the band that ends in ${digit}. Nobody carried a one.` : open[1] ? `<b>It ends in ${digit}.</b> It could be ${digit}, or ${free.toLocaleString('en')}. This path can't tell.` : open[0] ? `<b>About ${rough}.</b> Somewhere from ${lo} to ${hi}. This path can't say which.` : '<b>Both blocked.</b> Nothing is left to go on.');
    };
    slider(r1, { label: 'First', min: 10, max: 99, step: 1, value: 36 }, (q) => ((v[0] = q), draw()));
    slider(r1, { label: 'Second', min: 10, max: 99, step: 1, value: 59 }, (q) => ((v[1] = q), draw()));
    ['the rough path', 'the last-digit path'].forEach((t, i) => { const b = button(r2, `Block ${t}`, () => { open[i] = !open[i]; b.textContent = `${open[i] ? 'Block' : 'Open'} ${t}`; draw(); }); });
    draw();
  },

  'graph-dallas': (el) => {
    const { S, W, g } = frame(el, [680, 468], [360, 468], 'Three words at the bottom push two ideas in the middle, which push three possible answers at the top.');
    const r = row(el), say = note(el), relu = (v) => Math.max(0, v), off = new Set(), yb = 430, ym = 278, yt = 128;
    let swap = false;
    const px = (k) => k * W;
    const draw = () => {
      g.clear();
      const is = (n) => !off.has(n), dallas = is('Dallas') ? 2 : 0, state = is('state') ? 1 : 0, capital = is('capital') ? 2 : 0;
      const texas = swap || !is('Texas') ? 0 : relu(0.8 * dallas + 0.9 * state - 0.5), cali = swap && is('California') ? 2 : 0, cap = is('say a capital') ? relu(capital) : 0;
      const score = { Texas: 1.2 * texas, Austin: texas + cap + 0.3 * dallas, Sacramento: cali + cap }, names = Object.keys(score), p = softmax(Object.values(score)), win = p.indexOf(Math.max(...p)), tie = p.filter((q) => Math.abs(q - p[win]) < 1e-9).length > 1;
      const at = { state: [px(0.13), yb], Dallas: [px(0.42), yb], capital: [px(0.79), yb], mid: [px(0.24), ym], cap: [px(0.76), ym], t0: [px(0.15), yt], t1: [px(0.5), yt], t2: [px(0.85), yt] };
      const edges = [['state', 'mid', swap ? 0 : 0.9 * state, 0.45], ['Dallas', 'mid', swap ? 0 : 0.8 * dallas, 0.45], ['capital', 'cap', capital, 0.5], ['Dallas', 't1', 0.3 * dallas, 0.4], ['mid', 't0', 1.2 * texas, 0.5], ['mid', 't1', texas, 0.42], ['mid', 't2', cali, 0.3], ['cap', 't1', cap, 0.42], ['cap', 't2', cap, 0.5]].filter(([a, b]) => (swap ? !(b === 't0' || (a === 'mid' && b === 't1') || b === 'mid') : !(a === 'mid' && b === 't2')));
      const tags = [];
      for (const [a, b, v, k] of edges) {
        const [x1, y1] = at[a], [x2, y2] = at[b], c = a === 'mid' && swap ? C.blue : C.teal;
        if (v > 0) g.arrow(x1, y1 - 24, x2 + (x1 - x2) * 0.06, y2 + 25, { color: c, w: 1 + v * 2.4, head: 11 + v * 2, opacity: 0.65 });
        else g.line(x1, y1 - 24, x2 + (x1 - x2) * 0.06, y2 + 25, { color: GREY, w: 1.5, dash: '4 6' });
        if (v > 0) tags.push([x1 + (x2 - x1) * k, y1 - 24 + (y2 + 25 - y1 + 24) * k + 5, v]);
      }
      tags.forEach(([x, y, v]) => halo(g.text(x, y, v.toFixed(1), { at: 'middle', size: 13.5, bold: true })));
      const box = (name, [x, y], w, v, label, col = C.teal) => {
        const out = off.has(name), q = tap(g, name, () => { out ? off.delete(name) : off.add(name); draw(); }, out), on = v > 0;
        q.rect(x - w / 2, y - 22, w, 44, { fill: on ? col : C.card, color: on ? col : C.faint, w: 2, r: 22 });
        q.text(x, y - 1, label, { at: 'middle', size: S && label.length > 11 ? 13 : 14.5, bold: true, color: on ? '#fff' : C.muted });
        q.text(x, y + 14, out ? 'taken out' : `strength ${v.toFixed(1)}`, { at: 'middle', size: 12, color: on ? '#fff' : C.muted });
        if (out) q.line(x - w / 2 + 12, y - 6, x + w / 2 - 12, y - 6, { color: C.red, w: 2.5 });
      };
      const bw = S ? 92 : 124;
      box('state', at.state, bw, state, '“state”'), box('Dallas', at.Dallas, bw, dallas, '“Dallas”'), box('capital', at.capital, bw, capital, '“capital”');
      if (swap) box('California', at.mid, S ? 112 : 150, cali, 'California', C.blue); else box('Texas', at.mid, S ? 112 : 150, texas, 'Texas');
      box('say a capital', at.cap, S ? 124 : 160, cap, 'say a capital');
      names.forEach((n, i) => {
        const [x, y] = at[`t${i}`], best = i === win && !tie, w = S ? 104 : 136;
        g.rect(x - w / 2, y - 20, w, 42, { fill: C.card, color: best ? C.ink : GREY, w: best ? 3 : 2, r: 8 });
        g.text(x, y - 2, n, { at: 'middle', size: 15, bold: best });
        g.text(x, y + 14, `score ${score[n].toFixed(1)}`, { at: 'middle', size: 12, color: C.muted });
        g.rect(x - 22, y - 26 - p[i] * 64, 44, p[i] * 64, { fill: best ? C.ink : C.faint, r: 3 });
        g.text(x, y - 32 - p[i] * 64, pc(p[i]), { at: 'middle', size: 13.5, bold: best });
      });
      const gone = [...off].filter((n) => (swap ? n !== 'Texas' : n !== 'California'));
      say(tie ? '<b>A tie.</b> Too little is left to choose.' : swap && !gone.length ? '<b>Sacramento wins.</b> One idea was swapped, and the answer followed. In the real Claude the same swap gave the same word.' : !gone.length ? '<b>Austin wins.</b> Thick lines push harder. Press an idea to take it out.' : `<b>${names[win]} ${gone.length === 1 && gone[0] === 'Texas' ? 'still wins, but less surely.</b> The direct line from Dallas is left.' : `wins.</b> Taken out: ${gone.join(', ')}. Press again to put it back.`}`);
    };
    const b = button(r, 'Swap Texas for California', () => { swap = !swap; b.textContent = swap ? 'Put Texas back' : 'Swap Texas for California'; draw(); });
    button(r, 'As it was', () => { off.clear(); swap = false; b.textContent = 'Swap Texas for California'; draw(); });
    draw();
  },

  'lab-hook': (el) => {
    const { S, g: page } = frame(el, [680, 510], [360, 510], 'One floor of Gemma. The stream runs up, attention and the MLP each add a note. Three hooks mark the places where one can listen.');
    const say = note(el), sx = S ? 56 : 190, bx = S ? 158 : 330, bw = S ? 190 : 230, m = bx + bw / 2;
    const info = [
      '<b>1. The MLP\'s note, 2,304 numbers.</b> Taken after “rescale” and before it\'s added. <b>Our SAE listens here.</b> In names: <code>mlp</code>. In the code: <code>post_feedforward_layernorm</code>.',
      '<b>2. The card after the whole floor, 2,304 numbers.</b> In names: <code>res</code>. It needs another SAE, one that was trained at this spot.',
      '<b>3. The hidden neurons inside the MLP, 9,216 numbers.</b> No SAE of ours fits here.',
    ];
    const g = page.group({ transform: 'translate(0 42)' }); // the room above is for the second hook
    let at = 0;
    const box = (y, h, t, sub) => { g.rect(bx, y, bw, h, { fill: C.card, color: C.ink, w: 2, r: 12 }); g.text(sub && S ? m + 20 : m, y + (sub ? h / 2 - 3 : h / 2 + 5), t, { at: 'middle', size: 16, bold: true }); if (sub) g.text(sub && S ? m + 20 : m, y + h / 2 + 17, sub, { at: 'middle', size: 13, color: C.muted }); };
    const plus = (y) => (g.circle(sx, y, 15, { fill: C.card, color: C.teal, w: 3 }), g.line(sx - 7, y, sx + 7, y, { color: C.teal, w: 3 }), g.line(sx, y - 7, sx, y + 7, { color: C.teal, w: 3 }));
    const wire = (d, x, y, x2, y2) => (g.path(d, { color: C.ink2, w: 2 }), g.arrow(x, y, x2, y2, { color: C.ink2 }));
    const hook = (i, x, y, side) => {
      const on = i === at, c = on ? C.teal : C.muted, q = tap(g, `hook ${i + 1}`, () => ((at = i), draw()), on), k = on ? 1.25 : 1, d = side;
      // an eye, a shaft and a bend that ends in a point, hanging from the wire
      q.rect(x - 34, y - 12, 68, 66, { fill: 'transparent' });
      q.circle(x, y, 6 * k, { fill: C.card, color: c, w: 3.5 });
      q.path(`M${x} ${y + 6 * k}V${y + 22 * k}A${9 * k} ${9 * k} 0 1 ${d > 0 ? 0 : 1} ${x + d * 18 * k} ${y + 22 * k}L${x + d * 13 * k} ${y + 25 * k}`, { color: c, w: on ? 5 : 3.5 });
      q.circle(x - d * 22, y + 26, 12, { fill: c });
      q.text(x - d * 22, y + 31, i + 1, { at: 'middle', size: 14, bold: true, color: '#fff' });
    };
    const draw = () => {
      g.clear();
      g.arrow(sx, 462, sx, -36, { color: C.teal, w: 7, head: 20 });
      box(338, 58, 'attention');
      wire(`M${sx} 428H${m}V408`, m, 410, m, 398);
      wire(`M${m} 338V310H${sx + 30}`, sx + 34, 310, sx + 17, 310);
      plus(310);
      box(182, 86, 'MLP', '9,216 inside');
      wire(`M${sx} 288H${m}V280`, m, 282, m, 270);
      box(124, 34, 'rescale');
      wire(`M${m} 182V168`, m, 170, m, 158);
      wire(`M${m} 124V84H${sx + 30}`, sx + 34, 84, sx + 17, 84);
      plus(84);
      g.text(sx + 16, 456, 'the card, from floor 20', { size: 13, color: C.ink2 });
      g.text(sx + 18, -22, 'on to floor 22', { size: 13, color: C.ink2 });
      hook(0, (sx + bx) / 2 + (S ? 2 : 10), 84, 1);
      hook(1, sx, 8, -1);
      hook(2, bx + (S ? 40 : 44), 192, 1);
      say(info[at]);
    };
    draw();
  },

  'recap-road': (el) => {
    const { S, W, g } = frame(el, [680, 178], [360, 270], 'A winding road with seven stops: stream, lens, lamp, arrows, SAE, knob, circuit.');
    const say = note(el), P = S ? [[46, 50], [136, 50], [226, 50], [314, 50], [270, 180], [170, 180], [70, 180]] : [0, 1, 2, 3, 4, 5, 6].map((i) => [52 + i * 96, i % 2 ? 104 : 54]);
    const stops = [
      ['Stream', 'What travels through?', 'A sum. You can take it apart.', 'It says nothing about meaning.'],
      ['Lens', 'What would it say now?', 'Bets on every floor.', 'Early floors may write in another language.'],
      ['Lamp', 'What does one number do?', 'Cause (hold it) and meaning (what lights it).', 'One lamp has several jobs at once.'],
      ['Arrows', 'How can so many ideas fit?', 'As directions, a few at a time.', 'For big models it is still a hypothesis.'],
      ['SAE', 'Which directions?', 'A list of ideas.', 'No proof that it\'s the model\'s own list.'],
      ['Knob', 'Does the idea matter?', 'Turn it, and the answer changes.', 'Far from normal use, it breaks.'],
      ['Circuit', 'Who caused what?', 'A map of one answer.', 'It\'s drawn on a stand-in.'],
    ];
    const icon = [
      (q, x, y, c) => (q.rect(x - 11, y - 14, 22, 28, { fill: 'none', color: c, w: 2.5, r: 3 }), q.line(x - 5, y, x + 5, y, { color: c, w: 2.5 }), q.line(x, y - 5, x, y + 5, { color: c, w: 2.5 })),
      (q, x, y, c) => (q.circle(x - 3, y - 3, 9, { fill: 'none', color: c, w: 2.5 }), q.line(x + 4, y + 4, x + 12, y + 12, { color: c, w: 3.5 })),
      (q, x, y, c) => [-1, 0, 1].forEach((i) => [-1, 0, 1].forEach((j) => q.circle(x + i * 10, y + j * 10, i || j ? 2.6 : 5.5, { fill: c, opacity: i || j ? 0.45 : 1 }))),
      (q, x, y, c) => [0, 1, 2, 3, 4].forEach((i) => q.arrow(x, y, x + 15 * Math.cos(rad(72 * i - 90)), y + 15 * Math.sin(rad(72 * i - 90)), { color: c, w: 2, head: 6 })),
      (q, x, y, c) => (q.rect(x - 15, y - 7, 5, 14, { fill: c, r: 1.5 }), q.rect(x - 4, y - 15, 8, 30, { fill: c, r: 1.5 }), q.rect(x + 10, y - 7, 5, 14, { fill: c, r: 1.5 })),
      (q, x, y, c) => (q.path(`M${x - 11} ${y + 9}A14 14 0 1 1 ${x + 11} ${y + 9}`, { color: c, w: 3 }), q.line(x, y, x + 7, y - 7, { color: c, w: 3 }), q.circle(x, y, 3, { fill: c })),
      (q, x, y, c) => (q.line(x - 11, y + 9, x, y - 10, { color: c }), q.line(x, y - 10, x + 11, y + 9, { color: c }), [[-11, 9], [0, -10], [11, 9]].forEach(([a, b]) => q.circle(x + a, y + b, 4.5, { fill: c }))),
    ];
    const road = S ? 'M10 50H314C362 50 362 180 314 180H40' : P.reduce((d, [x, y], i) => (i ? `${d}C${P[i - 1][0] + 48} ${P[i - 1][1]} ${x - 48} ${y} ${x} ${y}` : `M8 ${y + 14}Q30 ${y} ${x} ${y}`), '');
    let at = 0;
    const draw = () => {
      g.clear();
      g.path(road, { color: C.line, w: 16 });
      g.path(road, { color: C.card, w: 2, dash: '7 9' });
      stops.forEach(([name], i) => {
        const on = i === at, [x, y] = P[i], q = tap(g, name, () => ((at = i), draw()), on);
        q.circle(x, y, 27, { fill: on ? C.teal : C.card, color: on ? C.teal : C.faint, w: 2 });
        icon[i](q, x, y, on ? '#fff' : C.ink2);
        q.text(x, y + 46, `${i + 1} ${name}`, { at: 'middle', size: 14, bold: on, color: on ? C.teal : C.ink2 });
      });
      const [n, a, b, c] = stops[at], line = (k, v, col) => `<span style="display:grid;grid-template-columns:${S ? 92 : 150}px 1fr;gap:12px;padding:7px 0;border-top:1px solid var(--border)"><span style="color:${col};font-weight:600">${k}</span><span>${v}</span></span>`;
      say(`<b style="display:block;padding-bottom:8px;font-size:18px">${n}</b>${line('Question', a, C.ink2)}${line('It gives you', b, C.teal)}${line('Weak spot', c, C.red)}`);
    };
    draw();
  },
};
