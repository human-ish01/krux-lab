// The wiring table: drag from pin to pin. Every pin belongs to one net (things that must be joined).
// A wrong wire does what it would do on a real bench: nothing, or smoke. Pin numbers are the duck's own.
const NS = 'http://www.w3.org/2000/svg';
const W = 1040, H = 470;
// net -> [volts, colour of the wire]
const NET = {
  BAT: [7.4, '#dc2626'], SW: [7.4, '#dc2626'], V6: [6, '#ea580c'], V5: [5, '#dc2626'], V3: [3.3, '#b91c1c'], GND: [0, '#27272a'],
  SDA: ['s', '#0d9488'], SCL: ['s', '#2563eb'], PIR: ['s', '#7c3aed'], TX: ['s', '#0d9488'], RX: ['s', '#2563eb'], S: ['s', '#ca8a04'],
};
// a box: [name, x, y, w, h, pins on the left, pins on the right]; a pin: [label, net]
export const ROUNDS = {
  power: {
    title: 'First, food', boxes: {
      bat: ['Battery', 40, 130, 170, 150, [], [['+', 'BAT'], ['−', 'GND']]],
      sw: ['Switch', 310, 50, 150, 90, [['in', 'BAT']], [['out', 'SW']]],
      buck: ['Buck converter, set to 6.0 V', 560, 110, 210, 180, [['IN +', 'SW'], ['IN −', 'GND']], [['OUT +', 'V6'], ['OUT −', 'GND']]],
      pca: ['Servo driver', 880, 130, 140, 150, [['V+', 'V6'], ['GND', 'GND']], []],
    },
  },
  brain: {
    title: 'Then the brain', boxes: {
      sw: ['Switch', 50, 70, 140, 90, [], [['out', 'SW']]],
      bat: ['Battery', 50, 250, 140, 90, [], [['−', 'GND']]],
      buck: ['Small buck, 5 V', 400, 120, 210, 180, [['IN +', 'SW'], ['IN −', 'GND']], [['OUT +', 'V5'], ['OUT −', 'GND']]],
      esp: ['ESP32', 830, 110, 170, 230, [['VIN (5 V)', 'V5'], ['3V3', 'V3'], ['GND', 'GND'], ['GPIO 21', 'SDA']], []],
    },
  },
  talk: {
    title: 'One pair of wires, three listeners', boxes: {
      esp: ['ESP32', 180, 100, 190, 270, [], [['3V3', 'V3'], ['GND', 'GND'], ['21 · SDA', 'SDA'], ['22 · SCL', 'SCL']]],
      mpu: ['Motion sensor', 640, 28, 200, 128, [['VCC', 'V3'], ['GND', 'GND'], ['SDA', 'SDA'], ['SCL', 'SCL']], []],
      pca: ['Servo driver', 640, 182, 200, 128, [['VCC', 'V3'], ['GND', 'GND'], ['SDA', 'SDA'], ['SCL', 'SCL']], []],
      oled: ['Display', 640, 336, 200, 128, [['VCC', 'V3'], ['GND', 'GND'], ['SDA', 'SDA'], ['SCL', 'SCL']], []],
    }, auto: ['pca', 'oled'],
  },
  senses: {
    title: 'Senses and a voice', boxes: {
      pir: ['Motion detector', 60, 40, 190, 150, [], [['VCC', 'V5'], ['OUT', 'PIR'], ['GND', 'GND']]],
      esp: ['ESP32', 430, 60, 190, 330, [['VIN (5 V)', 'V5'], ['GPIO 27', 'PIR'], ['GND', 'GND']], [['VIN (5 V)', 'V5'], ['GND', 'GND'], ['GPIO 16 hears', 'TX'], ['GPIO 17 speaks', 'RX']]],
      vc: ['Voice board', 800, 90, 190, 210, [['5V', 'V5'], ['GND', 'GND'], ['TX speaks', 'TX'], ['RX hears', 'RX']], []],
    },
  },
};

export class WiringLab {
  constructor(ctx) {
    this.ctx = ctx;
    this.el = ctx.card('wide wiring', '<div class="row" style="justify-content:space-between"><h2 style="margin:0"></h2><div class="row"><button class="btn-secondary auto">Wire the rest for me</button></div></div><div class="board"></div><p class="msg" style="min-height:22px;margin:6px 0 0"></p>');
    this.board = this.el.querySelector('.board');
    this.msg = this.el.querySelector('.msg');
    this.el.querySelector('.auto').onclick = () => { ctx.sfx('click'); this.finishFor(); };
    ctx.on(window, 'pointermove', (e) => this.move(e));
    ctx.on(window, 'pointerup', (e) => this.up(e));
    this.mistakes = 0;
  }
  svg(tag, a = {}, parent = this.s) { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); parent.append(e); return e; }
  async round(id) {
    const R = ROUNDS[id];
    this.R = R;
    this.el.querySelector('h2').textContent = R.title;
    this.board.innerHTML = '';
    this.s = this.svg('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', style: 'display:block;touch-action:none;max-height:52vh' }, this.board);
    this.wires = [];
    this.pins = [];
    this.parent = new Map();
    for (const [k, [name, x, y, w, h, l, r]] of Object.entries(R.boxes)) {
      this.svg('rect', { x, y, width: w, height: h, rx: 12, fill: '#fff', stroke: '#d4d4d8', 'stroke-width': 1.5 });
      const t = this.svg('text', { x: x + w / 2, y: y - 10, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 600, fill: '#18181b', 'font-family': 'Geist, sans-serif' });
      t.textContent = name;
      for (const [side, list] of [[0, l], [1, r]]) list.forEach(([label, net], i) => {
        const px = x + side * w, py = y + ((i + 1) * h) / (list.length + 1), p = { id: `${k}.${side}.${label}`, box: k, net, label, name, x: px, y: py, side };
        const lab = this.svg('text', { x: px + (side ? -16 : 16), y: py + 4.5, 'text-anchor': side ? 'end' : 'start', 'font-size': 12.5, fill: '#3f3f46', 'font-family': 'Geist Mono, monospace' });
        lab.textContent = label;
        p.dot = this.svg('circle', { cx: px, cy: py, r: 8, fill: '#fafafa', stroke: '#71717a', 'stroke-width': 2 });
        const hit = this.svg('circle', { cx: px, cy: py, r: Math.min(19, h / (list.length + 1) / 2), fill: 'transparent', style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-label': `${name}, ${label}` });
        hit.addEventListener('pointerdown', (e) => { e.preventDefault(); this.pick(p, e); });
        hit.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); this.from ? this.join(p) : this.pick(p); } });
        this.pins.push(p);
      });
    }
    this.layer = this.svg('g');
    this.s.insertBefore(this.layer, this.s.firstChild.nextSibling);
    this.layer.style.pointerEvents = 'none';
    this.s.append(this.layer);
    this.say(this.left(), '');
    const d = this.ctx.deferred();
    this.done = d.done;
    await d.promise;
    this.ctx.sfx('reveal');
    this.say('All joined up, and nothing burnt.', 'ok');
    await this.ctx.wait(1.1);
  }
  mine() { const a = this.R.auto || []; return this.missing().filter((m) => !m.some((p) => a.includes(p.box))); } // the wires the reader does by hand
  left() { const n = this.mine().length; return n ? `Drag from one pin to another. ${n} ${n === 1 ? 'wire' : 'wires'} to go.` : ''; }
  say(t, cls = '') { this.msg.textContent = t; this.msg.className = `msg ${cls}`; }
  root(p) { let q = p.id; while (this.parent.get(q)) q = this.parent.get(q); return q; }
  // pairs still to be joined: in each net, everything has to hang together
  missing() {
    const out = [], first = {};
    for (const p of this.pins) {
      if (this.pins.filter((q) => q.net === p.net).length < 2) continue; // nothing to join it to here
      const seen = (first[p.net] ||= new Map());
      const r = this.root(p);
      if (!seen.has(r)) { seen.set(r, p); if (seen.size > 1) out.push([[...seen.values()][0], p]); }
    }
    return out;
  }
  at(e) { const r = this.s.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; }
  path(a, b) { const dx = Math.max(50, Math.abs(b.x - a.x) * 0.45), sa = a.side === undefined ? 0 : a.side ? 1 : -1, sb = b.side === undefined ? 0 : b.side ? 1 : -1; return `M${a.x} ${a.y} C${a.x + sa * dx} ${a.y} ${b.x + sb * dx} ${b.y} ${b.x} ${b.y}`; }
  pick(p, e) {
    if (this.from && this.from !== p) return this.join(p); // click one pin, then another, works too
    this.from = p;
    this.clicked = false;
    this.ctx.sfx('click');
    p.dot.setAttribute('fill', '#0d9488');
    this.loose = this.svg('path', { d: '', fill: 'none', stroke: NET[p.net][1], 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.75 }, this.layer);
    if (e) this.move(e);
  }
  near(x, y) { const d = (q) => Math.hypot(q.x - x, q.y - y); return this.pins.filter((q) => q !== this.from && d(q) < 26).sort((a, b) => d(a) - d(b))[0]; }
  move(e) { if (this.from && this.loose) { const [x, y] = this.at(e), q = this.near(x, y); this.loose.setAttribute('d', this.path(this.from, q || { x, y })); } }
  up(e) {
    if (!this.from) return;
    const [x, y] = this.at(e), q = this.near(x, y);
    if (q) this.join(q);
    else if (Math.hypot(x - this.from.x, y - this.from.y) > 26) this.cancel(); // a plain click keeps the wire in hand
  }
  cancel() { this.loose?.remove(); this.loose = null; if (this.from) this.from.dot.setAttribute('fill', this.from.on ? NET[this.from.net][1] : '#fafafa'); this.from = null; }
  join(b) {
    const a = this.from;
    this.cancel();
    if (a.net !== b.net) return this.wrong(a, b);
    if (this.root(a) === this.root(b)) return this.say('Those two are already joined, through the other wires.');
    this.wire(a, b);
    this.ctx.sfx('detent');
    this.say(this.left(), '');
    if (!this.missing().length) this.done?.();
    else if (!this.mine().length) { this.say('Got it. Same four wires again, twice.', 'ok'); this.finishFor(); }
  }
  wire(a, b) {
    const c = NET[a.net][1];
    this.parent.set(this.root(a), this.root(b));
    this.svg('path', { d: this.path(a, b), fill: 'none', stroke: c, 'stroke-width': 5, 'stroke-linecap': 'round' }, this.layer);
    for (const p of [a, b]) { p.on = true; p.dot.setAttribute('fill', c); p.dot.setAttribute('stroke', c); }
  }
  wrong(a, b) {
    const va = NET[a.net][0], vb = NET[b.net][0], hot = [va, vb].filter((v) => v > 0);
    this.mistakes++;
    let text, smoke = null;
    if (hot.length && [va, vb].includes(0)) { text = 'Short circuit. Plus straight to minus, nothing in between. A battery empties itself through that wire as fast as it can, and the wire gets hot enough to burn you.'; smoke = va > 0 ? b : a; }
    else if (hot.length === 2) { const hi = Math.max(...hot), lo = Math.min(...hot); text = hi === lo ? 'Same voltage, but that skips a part. Follow the power: battery, switch, converter, then the board.' : `${hi} volts into a pin made for ${lo}. The part on the low side would be gone before you could smell it.`; if (hi !== lo) smoke = va < vb ? a : b; }
    else if (hot.length) { const v = hot[0]; text = v > 3.6 ? `${v} volts into a signal pin. The brain's pins take 3.6 at most. That one would be dead.` : 'That holds the signal wire at 3.3 volts for ever. Nobody could talk on it.'; if (v > 3.6) smoke = va === 's' ? a : b; }
    else if (va === 0 || vb === 0) text = 'Harmless, but silent. A signal wire tied to ground can never say anything.';
    else if (new Set([a.net, b.net]).has('TX') && new Set([a.net, b.net]).has('RX')) text = 'Mouth to mouth. The one who speaks has to be joined to the one who hears.';
    else text = 'Nothing burns, but they are on different lines, so neither will hear the other.';
    this.say(text, 'bad');
    this.ctx.sfx(smoke ? 'impact' : 'fail', 0.6);
    if (smoke) this.puff(smoke);
  }
  puff(p) {
    for (let i = 0; i < 9; i++) {
      const c = this.svg('circle', { cx: p.x + (Math.random() - 0.5) * 20, cy: p.y, r: 5, fill: '#71717a', opacity: 0.5 }, this.layer), x = +c.getAttribute('cx');
      let t = -i * 0.07;
      const off = this.ctx.every((dt) => { t += dt; if (t < 0) return; c.setAttribute('cy', p.y - t * 70); c.setAttribute('cx', x + Math.sin(t * 5 + i) * 9); c.setAttribute('r', 5 + t * 20); c.setAttribute('opacity', Math.max(0, 0.5 - t * 0.4)); if (t > 1.3) { off(); c.remove(); } });
    }
  }
  async finishFor() {
    if (this.busy) return;
    this.busy = true;
    this.cancel();
    for (;;) { const m = this.missing()[0]; if (!m) break; this.wire(...m); this.ctx.sfx('detent', 0.6); await this.ctx.wait(0.16); }
    this.busy = false;
    this.done?.();
  }
  close() { this.el.remove(); }
}
