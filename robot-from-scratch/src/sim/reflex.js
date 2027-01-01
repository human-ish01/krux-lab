// The thing the reader trains: a balance reflex for a duck standing on a tray that tips.
//
// The duck feels two things, the two an MPU6050 gives it: how far it leans, and how fast it
// is tipping. Ten numbers turn those into small changes of its leg angles. They start at
// zero (a duck that does nothing) and are found by trial and error.

export const KNOBS = [
  ['hip', 'lean'], ['hip', 'speed'], ['knee', 'lean'], ['knee', 'speed'], ['ankle', 'lean'], ['ankle', 'speed'], // front and back
  ['hip roll', 'lean'], ['hip roll', 'speed'], ['long leg', 'lean'], ['long leg', 'speed'], // side to side
];

export const TRAY_UP = 0.22; // the tray stands this far above the floor, metres
export const TRAY_HALF = 0.17;

export function trayWorld(xml) { // the same duck, but its floor is a tray on two hinges
  return xml
    .replace(/<geom name="floor"[^>]*>/, `<geom name="floor" type="plane" size="0 0 0.1" pos="0 0 -${TRAY_UP}"/>`)
    .replace('</worldbody>', `<body name="tray"><joint name="tray_x" axis="1 0 0" damping="2"/><joint name="tray_y" axis="0 1 0" damping="2"/>
      <geom name="tray" type="box" size="0.17 0.17 0.006" pos="0 0 -0.006" mass="4"/></body></worldbody>`)
    .replace('</actuator>', '<position name="tray_x" joint="tray_x" kp="900" kv="40"/><position name="tray_y" joint="tray_y" kp="900" kv="40"/></actuator>');
}

export class Reflex {
  constructor(sim) {
    this.sim = sim;
    this.p = new Float64Array(KNOBS.length);
    const j = (n) => sim.j(n);
    this.legs = [['left', 1], ['right', -1]].map(([s, q]) => ({ q, hip: j(`${s}_hip_pitch`), knee: j(`${s}_knee`), ankle: j(`${s}_ankle`), roll: j(`${s}_hip_roll`) }));
  }
  think(sim) {
    const { p, legs } = this, [fx, fy] = sim.up(), g = sim.sensor('gyro'), wy = g[1] * 0.1, wx = g[0] * 0.1, { home, d } = sim;
    const hip = p[0] * fx + p[1] * wy, knee = p[2] * fx + p[3] * wy, ankle = p[4] * fx + p[5] * wy;
    const roll = p[6] * fy + p[7] * wx, long = p[8] * fy + p[9] * wx;
    for (const l of legs) { // a longer leg is a straighter knee, shared between hip and ankle
      d.ctrl[l.hip] = home[l.hip] + hip - 0.5 * l.q * long;
      d.ctrl[l.knee] = home[l.knee] + knee + l.q * long;
      d.ctrl[l.ankle] = home[l.ankle] + ankle - 0.5 * l.q * long;
      d.ctrl[l.roll] = home[l.roll] + roll;
    }
  }
}

// Repeatable random numbers, so an exam is the same exam every time.
export function dice(seed) {
  let a = seed | 0;
  const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.bell = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  return r;
}

// One tipping of the tray: which way, how far (degrees), how fast (degrees a second).
export const tip = (r, lo = 12, hi = 26) => ({ way: 2 * Math.PI * r(), deg: lo + (hi - lo) * r(), speed: 40 + 60 * r() });
export const TRY_SECONDS = 2.2;

export function setTray(sim, x, y) { sim.d.ctrl[sim.tray] = x; sim.d.ctrl[sim.tray + 1] = y; }

export function attempt(sim, reflex, t, watch) { // one try, as fast as the computer can: how long does it stay up?
  sim.reset();
  sim.brains.clear();
  sim.brains.add((s) => reflex.think(s));
  const full = (t.deg * Math.PI) / 180, up = full / ((t.speed * Math.PI) / 180), N = Math.round(TRY_SECONDS / 0.005);
  let good = 0;
  for (let i = 0; i < N; i++) {
    const k = Math.min(1, Math.max(0, (i * 0.005 - 0.2) / up)), a = full * k * k * (3 - 2 * k);
    setTray(sim, Math.sin(t.way) * a, Math.cos(t.way) * a);
    sim.step();
    if (sim.upright < 0.6) break;
    good += sim.upright;
    watch?.(i);
  }
  return good / N; // 1 = stood straight the whole time
}

// Trial and error. Every round: nudge all ten numbers at random, try the nudge and its exact opposite
// on the same three tips, then move a little towards the nudges that stood longer.
export class Learner {
  constructor(seed = 1, { pairs = 8, tips = 3, nudge = 0.3, step = 0.35, keep = 5 } = {}) {
    Object.assign(this, { pairs, tips, nudge, step, keep });
    this.r = dice(seed);
    this.p = new Float64Array(KNOBS.length);
    this.round = 0;
    this.tries = 0;
  }
  ask() { // the tries of one round
    const ways = Array.from({ length: this.tips }, () => tip(this.r));
    this.nudges = Array.from({ length: this.pairs }, () => Array.from(this.p, () => this.r.bell()));
    const jobs = [];
    this.nudges.forEach((e, i) => { for (const q of [1, -1]) for (const t of ways) jobs.push({ i, q, p: Array.from(this.p, (v, k) => v + q * this.nudge * e[k]), tip: t }); });
    this.jobs = jobs;
    return jobs;
  }
  tell(scores) { // how long each try stood -> better numbers
    const D = this.nudges.map((e) => ({ e, a: 0, b: 0 }));
    this.jobs.forEach((j, n) => { D[j.i][j.q > 0 ? 'a' : 'b'] += scores[n] / this.tips; });
    const best = D.sort((u, v) => Math.max(v.a, v.b) - Math.max(u.a, u.b)).slice(0, this.keep), all = best.flatMap((q) => [q.a, q.b]);
    const mean = all.reduce((u, v) => u + v) / all.length, sd = Math.sqrt(all.reduce((u, v) => u + (v - mean) ** 2, 0) / all.length) + 0.02;
    this.p = this.p.map((v, k) => v + (this.step / (this.keep * sd)) * best.reduce((q, o) => q + (o.a - o.b) * o.e[k], 0));
    this.round++;
    this.tries += scores.length;
  }
}
export const PASS = 0.8;
export const examTips = (n = 40) => { const r = dice(99); return Array.from({ length: n }, () => tip(r)); };
