// The coding lab. The reader's own program runs on the live duck, one line at a time.
import { Sketch, CodeError } from '../sim/sketch.js';

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
function paint(src) { // colours for a small C dialect
  return esc(src).replace(/(\/\/[^\n]*)|("[^"\n]*")|\b(void|int|float|bool|if|else|while|for|return|const|String)\b|\b(\d+\.?\d*)\b|\b([A-Z][A-Z_]+)\b|\b([a-z]\w*)(?=\()/g,
    (m, cm, str, kw, num, up, fn) => `<span class="${cm ? 'cm' : str ? 'str' : kw ? 'kw' : num ? 'num' : up ? 'str' : 'fn'}">${m}</span>`);
}

const FACES = { CALM: 'calm', HAPPY: 'happy', LOVE: 'love', SLEEPY: 'sleepy', WOW: 'wow', SAD: 'sad', THINK: 'think', FOCUS: 'focus' };
const SOUNDS = { HELLO: 'hello', OK: 'ok', QUACK: 'quack', OOPS: 'oops', HMM: 'hmm' };
const JOINTS = { HEAD: 'head_yaw', NOD: 'head_pitch', NECK: 'neck_pitch', LEFT_KNEE: 'left_knee', RIGHT_KNEE: 'right_knee', LEFT_ANKLE: 'left_ankle', RIGHT_ANKLE: 'right_ankle', LEFT_HIP: 'left_hip_pitch', RIGHT_HIP: 'right_hip_pitch' };
const RAD = Math.PI / 180;

// Runs a sketch on the duck. onLine(n) says which line it is on.
export class Runner {
  constructor(ctx, src, { onLine = () => {}, onError = () => {}, pace = 0.05, legs = true } = {}) {
    const { duck, sim } = ctx;
    Object.assign(this, { ctx, duck, sim, onLine, onError, pace });
    this.wait = 0;
    this.t = 0;
    this.pose = {}; // joint -> angle asked for, radians
    this.calls = []; // what the program has done, newest last
    this.heardAt = {};
    this.moving = 0;
    const did = (name, ...args) => { this.calls.push({ name, args, t: this.t }); if (this.calls.length > 200) this.calls.shift(); };
    const lib = {
      ...FACES, ...SOUNDS, ...JOINTS, YOU: 'you', AWAY: 'away', DANCE: 'dance',
      face: (m) => { const ok = Object.values(FACES).includes(m); if (!ok) throw new CodeError(this.line, `face() needs one of these: ${Object.keys(FACES).join(', ')}.`); duck.mood = m; duck.face.text = ''; did('face', m); },
      text: (s) => { duck.face.text = String(typeof s === 'number' ? Math.round(s * 10) / 10 : s).slice(0, 12); did('text', s); },
      say: (s) => { duck.say(s); did('say', s); },
      servo: (j, deg) => {
        const a = sim.j(j);
        if (a < 0) throw new CodeError(this.line, `servo() needs a joint first: ${Object.keys(JOINTS).slice(0, 3).join(', ')} and friends.`);
        if (deg === undefined) throw new CodeError(this.line, 'servo() needs two things: which joint, and how many degrees.');
        const [lo, hi] = sim.range[a];
        this.pose[j] = Math.max(lo, Math.min(hi, deg * RAD));
        did('servo', j, deg);
      },
      look: (w) => { this.watch = w === 'you'; for (const j of ['head_yaw', 'head_pitch', 'neck_pitch']) delete this.pose[j]; did('look', w); },
      motion: () => +(this.moving > 0),
      tilt: () => Math.acos(Math.max(-1, Math.min(1, sim.upright))) / RAD,
      heard: (w) => { const on = this.t - (this.heardAt[w] ?? -9) < 1.5; if (on) this.heardAt[w] = -9; if (on) did('heard', w); return +on; },
      random: (a, b) => (b === undefined ? Math.floor(Math.random() * a) : a + Math.floor(Math.random() * (b - a))),
      millis: () => Math.round(this.t * 1000), sin: Math.sin, abs: Math.abs, min: Math.min, max: Math.max,
    };
    try { this.gen = new Sketch(src, lib).run(); } catch (e) { this.fail(e); return; }
    this.off = [
      ctx.every((dt) => this.frame(dt)),
      ctx.on(window, 'pointermove', (e) => { const p = ctx.stage.onScreenPlane(e, [0.5, 0, 0.3]); if (p) this.you = p; if (Math.hypot(e.movementX || 0, e.movementY || 0) > 2) this.moving = 1.2; }),
    ];
    duck.headBy = null;
    duck.mood = 'calm';
    duck.gaze = () => (this.watch ? this.you || [1, 0, 0.3] : null);
    this.brain = (s) => this.drive(s);
    sim.brains.add(this.brain); // after the duck's own habits, so the program has the last word
    this.legs = legs;
  }
  hear(w) { this.heardAt[w] = this.t; }
  drive(s) {
    for (const [j, a] of Object.entries(this.pose)) if (this.legs || /head|neck/.test(j)) s.d.ctrl[s.j(j)] = a;
    // a head joint that is told where to go keeps the other head joints still
    if (!this.watch && Object.keys(this.pose).some((j) => /head|neck/.test(j))) for (const j of ['head_yaw', 'head_pitch', 'neck_pitch']) if (!(j in this.pose)) s.d.ctrl[s.j(j)] = 0;
  }
  frame(dt) {
    if (!this.gen || this.ctx.sim.paused) return;
    this.t += dt;
    this.moving = Math.max(0, this.moving - dt);
    this.wait -= dt;
    try {
      for (let n = 0; this.wait <= 0 && n < 400; n++) {
        const r = this.gen.next().value;
        if (r.sleep !== undefined) this.wait += r.sleep / 1000;
        else { this.line = r.line; this.onLine(r.line); if (r.lap) this.laps = (this.laps || 0) + 1; else this.wait += this.pace; }
      }
    } catch (e) { this.fail(e); }
  }
  fail(e) { this.stop(); if (!(e instanceof CodeError)) { console.error(e); e = new CodeError(this.line || 1, 'Something in this line went wrong.'); } this.error = e; this.onError(e); }
  stop() {
    this.gen = null;
    for (const f of this.off || []) f();
    this.off = null;
    this.sim.brains.delete(this.brain);
  }
}

export const WORDS = [
  ['face(HAPPY);', 'Eyes. Also CALM, LOVE, SLEEPY, WOW, SAD, THINK, FOCUS.'],
  ['say(HELLO);', 'A chirp. Also OK, QUACK, OOPS, HMM, or any face word.'],
  ['text("HI");', 'Write on the display. text("") brings the eyes back.'],
  ['servo(HEAD, 40);', 'Turn a joint, in degrees. HEAD, NOD, NECK, LEFT_KNEE and the other leg joints.'],
  ['look(YOU);', 'Follow you with its head. look(AWAY) stops.'],
  ['delay(500);', 'Do nothing for 500 milliseconds. That is half a second.'],
  ['if (motion()) { }', 'True while something warm moves. Here: your mouse.'],
  ['if (heard(HELLO)) { }', 'True once after you say it. Also DANCE.'],
  ['tilt()', 'How far it leans, in degrees.'],
  ['random(10)', 'A surprise number from 0 to 9.'],
];

export class CodeLab {
  constructor(ctx, { title = '{Duck}\'s program' } = {}) {
    this.ctx = ctx;
    this.el = ctx.card('left coder', `<div class="row" style="justify-content:space-between"><div class="eyebrow">${title}</div><div class="row"><button class="btn-secondary stop" disabled>Stop</button><button class="btn-primary go">Run</button></div></div>
      <div class="editor"><div class="nums"></div><div class="pane"><div class="now" hidden></div><pre></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Program"></textarea></div></div>
      <div class="err"></div>
      <div class="row ears"><span class="eyebrow">Talk to it</span><button class="pill" data-w="hello">"Hello"</button><button class="pill" data-w="dance">"Dance"</button></div>
      <details><summary>Words {duck} knows</summary><div class="words"></div></details>`);
    const $ = (s) => this.el.querySelector(s);
    this.ta = $('textarea'); this.pre = $('pre'); this.nums = $('.nums'); this.now = $('.now'); this.err = $('.err');
    $('.words').innerHTML = WORDS.map(([c, t]) => `<code>${esc(c)}</code><span>${t}</span>`).join('');
    this.ta.addEventListener('input', () => { this.show(); this.err.textContent = ''; });
    this.ta.addEventListener('scroll', () => this.sync());
    this.ta.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Tab') { e.preventDefault(); this.ta.setRangeText('  ', this.ta.selectionStart, this.ta.selectionEnd, 'end'); this.show(); }
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this.run(); }
    });
    $('.go').onclick = () => { ctx.sfx('power', 0.5); this.run(); };
    $('.stop').onclick = () => { ctx.sfx('key'); this.stop(); };
    this.el.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => { ctx.sfx('click'); this.r?.hear(b.dataset.w); this.said = b.dataset.w; }));
    ctx.later(() => this.stop());
  }
  get src() { return this.ta.value; }
  set src(v) { this.ta.value = v; this.show(); }
  show() {
    this.pre.innerHTML = `${paint(this.src)}\n`;
    this.nums.innerHTML = this.src.split('\n').map((_, i) => i + 1).join('<br>');
    this.sync();
  }
  sync() { this.pre.style.transform = `translate(${-this.ta.scrollLeft}px, ${-this.ta.scrollTop}px)`; this.nums.style.transform = `translateY(${-this.ta.scrollTop}px)`; this.at(this.line); }
  at(n) { this.line = n; this.now.hidden = !n || !this.r; if (n) this.now.style.transform = `translateY(${10 + (n - 1) * 20 - this.ta.scrollTop}px)`; }
  run() {
    this.stop();
    const { duck } = this.ctx;
    if (this.ctx.sim.fallen) duck.pickUp();
    this.err.textContent = '';
    this.runs = (this.runs || 0) + 1;
    this.r = new Runner(this.ctx, this.src, {
      onLine: (n) => this.at(n),
      onError: (e) => { this.r = null; this.at(e.line); this.now.hidden = false; this.now.classList.add('wrong'); this.err.textContent = `Line ${e.line}: ${e.message}`; this.ctx.sfx('fail', 0.6); this.buttons(); },
    });
    if (this.r?.error) this.r = null;
    if (this.r) this.now.classList.remove('wrong');
    this.buttons();
  }
  buttons() { const on = !!this.r; this.el.querySelector('.stop').disabled = !on; this.el.querySelector('.go').textContent = on ? 'Run again' : 'Run'; }
  stop() {
    if (!this.r) { this.now.classList.remove('wrong'); this.now.hidden = true; return; }
    this.r.stop(); this.r = null; this.now.hidden = true;
    const { duck } = this.ctx;
    duck.mood = null; duck.gaze = null; duck.face.text = '';
    this.buttons();
  }
  // has the program done this since it was started?
  did(name, test = () => true) { return !!this.r && this.r.calls.some((c) => c.name === name && test(...c.args)); }
}
