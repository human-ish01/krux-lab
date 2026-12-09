// Hand Lab sounds, all synthesised with WebAudio (no files).
// Also exposes `ctx`, `dry`, `enabled` and `sfx()` so the film's PhysicsSound
// (motor hum, footsteps, falls driven by the live simulation) can play through it.

function noiseBuffer(ctx, secs = 2) {
  const b = ctx.createBuffer(1, ctx.sampleRate * secs, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
function impulse(ctx, secs, decay) {
  const len = ctx.sampleRate * secs;
  const b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return b;
}

export class LabSound {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  start() {
    if (this.ctx) return this.ctx.resume();
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 3;
    comp.connect(this.master);
    this.master.connect(ctx.destination);
    this.dry = ctx.createGain();
    this.dry.connect(comp);
    this.verb = ctx.createConvolver();
    this.verb.buffer = impulse(ctx, 3.2, 2.6);
    const wet = ctx.createGain();
    wet.gain.value = 0.4;
    this.verb.connect(wet);
    wet.connect(comp);
    this.space = ctx.createGain(); // sends to reverb as well as dry
    this.space.connect(this.dry);
    this.space.connect(this.verb);
    this.noise = noiseBuffer(ctx);
    this.startAmbience();
    this.startMotion();
  }

  setEnabled(on) {
    this.enabled = on;
    if (this.master) this.master.gain.setTargetAtTime(on ? 0.9 : 0, this.ctx.currentTime, 0.2);
  }

  // A low room tone: two detuned saws under a slowly breathing filter, plus a faint high air.
  startAmbience() {
    const ctx = this.ctx;
    const out = ctx.createGain();
    out.gain.value = 0;
    out.gain.setTargetAtTime(0.05, ctx.currentTime, 2);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    lp.Q.value = 4;
    for (const f of [55, 55.4, 82.5]) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.connect(lp);
      o.start();
    }
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoAmt = ctx.createGain();
    lfoAmt.gain.value = 120;
    lfo.connect(lfoAmt);
    lfoAmt.connect(lp.frequency);
    lfo.start();
    lp.connect(out);
    const air = ctx.createBufferSource();
    air.buffer = this.noise;
    air.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 6000;
    bp.Q.value = 0.6;
    const ag = ctx.createGain();
    ag.gain.value = 0.05;
    air.connect(bp);
    bp.connect(ag);
    ag.connect(out);
    air.start();
    out.connect(this.space);
    this.ambience = out;
  }

  // Continuous sounds that follow your hands: a wind for turning, a tone for zooming.
  startMotion() {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.2;
    bp.frequency.value = 800;
    const g = ctx.createGain();
    g.gain.value = 0;
    src.connect(bp);
    bp.connect(g);
    g.connect(this.space);
    src.start();
    const zo = ctx.createOscillator();
    zo.type = 'sine';
    zo.frequency.value = 220;
    const zo2 = ctx.createOscillator();
    zo2.type = 'triangle';
    zo2.frequency.value = 331;
    const zg = ctx.createGain();
    zg.gain.value = 0;
    zo.connect(zg);
    zo2.connect(zg);
    zg.connect(this.space);
    zo.start();
    zo2.start();
    this.motion = { bp, g, zo, zo2, zg };
    // Strain: a rough buzz that rises when any motor nears its limit.
    const so = ctx.createOscillator();
    so.type = 'sawtooth';
    so.frequency.value = 70;
    const sf = ctx.createBiquadFilter();
    sf.type = 'bandpass';
    sf.frequency.value = 900;
    sf.Q.value = 3;
    const sg = ctx.createGain();
    sg.gain.value = 0;
    so.connect(sf);
    sf.connect(sg);
    sg.connect(this.dry);
    so.start();
    this.strain = { so, sf, sg };
  }

  // f: the hardest-working motor's twist as a share of its limit (0..1)
  setStrain(f) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const x = Math.max(0, (f - 0.6) / 0.4);
    this.strain.sg.gain.setTargetAtTime(this.enabled ? x * x * 0.06 : 0, t, 0.05);
    this.strain.so.frequency.setTargetAtTime(60 + x * 60, t, 0.05);
    this.strain.sf.frequency.setTargetAtTime(700 + x * 1400, t, 0.05);
  }

  // speed: how fast the view turns (rad/s); zoom: radius change rate; radius: camera distance
  setMotion(speed, zoomRate, radius) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const m = this.motion;
    m.g.gain.setTargetAtTime(Math.min(0.22, Math.abs(speed) * 0.09), t, 0.05);
    m.bp.frequency.setTargetAtTime(500 + Math.min(4, Math.abs(speed)) * 700, t, 0.05);
    m.zg.gain.setTargetAtTime(Math.min(0.05, Math.abs(zoomRate) * 0.05), t, 0.05);
    const f = 140 + 900 / Math.max(0.5, radius);
    m.zo.frequency.setTargetAtTime(f, t, 0.05);
    m.zo2.frequency.setTargetAtTime(f * 1.5, t, 0.05);
  }

  // --- one-shot sounds -------------------------------------------------------------
  tone(type, f0, f1, dur, vol, when = 0, dest = this.dry) {
    const ctx = this.ctx;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  hiss(dur, vol, fromHz, toHz, when = 0, dest = this.dry, q = 1) {
    const ctx = this.ctx;
    const t = ctx.currentTime + when;
    const s = ctx.createBufferSource();
    s.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(fromHz, t);
    f.frequency.exponentialRampToValueAtTime(toHz, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(dest);
    s.start(t, Math.random());
    s.stop(t + dur + 0.05);
  }

  play(name, k = 1) {
    if (!this.ctx || !this.enabled) return;
    switch (name) {
      case 'hover': // a tiny glassy tick; pitch set by which part
        this.tone('sine', 1800 + k * 900, 1800 + k * 900, 0.05, 0.045);
        this.tone('sine', 3600 + k * 1800, 3600 + k * 1800, 0.025, 0.015);
        break;
      case 'pinch': // fingers touch: a soft tactile click
        this.hiss(0.03, 0.12, 4000, 2500, 0, this.dry, 2);
        this.tone('sine', 900, 500, 0.05, 0.08);
        break;
      case 'release':
        this.tone('sine', 600, 900, 0.04, 0.04);
        break;
      case 'select': // a part locks on: rising two-note chime with a shimmer
        this.tone('sine', 660, 660, 0.5, 0.1, 0, this.space);
        this.tone('sine', 990, 990, 0.6, 0.09, 0.07, this.space);
        this.tone('triangle', 1980, 1980, 0.35, 0.03, 0.07, this.space);
        this.hiss(0.35, 0.05, 2000, 9000, 0, this.space, 0.8);
        break;
      case 'deselect':
        this.tone('sine', 880, 440, 0.25, 0.07, 0, this.space);
        break;
      case 'explode': // pieces sliding apart: a rising whoosh, a deep drop, small clinks
        this.hiss(0.9, 0.3, 250, 5000, 0, this.space, 0.9);
        this.tone('sine', 90, 38, 0.9, 0.35);
        for (let i = 0; i < 10; i++) this.tone('square', 2200 + Math.random() * 2600, 1800, 0.04, 0.018, 0.12 + i * 0.045 + Math.random() * 0.03, this.space);
        break;
      case 'assemble': // pieces sliding back, then a heavy mechanical lock
        this.hiss(0.7, 0.25, 5000, 300, 0, this.space, 0.9);
        this.tone('sine', 140, 50, 0.35, 0.4, 0.62);
        this.hiss(0.06, 0.3, 3000, 1500, 0.62, this.dry, 1.5);
        this.tone('square', 1400, 1200, 0.03, 0.05, 0.66);
        break;
      case 'charge': // fist held: a rising tone while it charges
        this.tone('sawtooth', 120 + k * 260, 130 + k * 280, 0.09, 0.025);
        break;
      case 'hand-in':
        this.tone('sine', 520, 780, 0.18, 0.05, 0, this.space);
        break;
      case 'hand-out':
        this.tone('sine', 780, 520, 0.18, 0.04, 0, this.space);
        break;
      case 'snap': // heard a snap: a bright answer
        this.tone('sine', 1320, 1320, 0.25, 0.08, 0, this.space);
        this.tone('sine', 1980, 1980, 0.3, 0.06, 0.05, this.space);
        break;
      case 'mode':
        this.tone('sine', 520, 520, 0.08, 0.06);
        this.tone('sine', 780, 780, 0.12, 0.05, 0.05);
        this.hiss(0.2, 0.05, 1500, 5000, 0, this.space);
        break;
      case 'push': // a shove: a punchy whoosh
        this.hiss(0.35, 0.3 * k, 300, 2500, 0, this.space, 0.8);
        this.tone('sine', 110, 45, 0.25, 0.35 * k);
        break;
      case 'scan':
        this.hiss(1.2, 0.08, 200, 8000, 0, this.space, 2);
        this.tone('sine', 220, 880, 1.2, 0.04, 0, this.space);
        break;
      case 'reset':
        this.hiss(0.5, 0.15, 400, 3000, 0, this.space);
        this.tone('sine', 330, 660, 0.4, 0.08, 0, this.space);
        break;
    }
  }

  // Names used by the film's PhysicsSound.
  sfx(name, k = 1) {
    if (!this.ctx || !this.enabled) return;
    if (name === 'step') {
      this.tone('sine', 120, 60, 0.12, 0.2 * k);
      this.hiss(0.05, 0.08 * k, 1500, 600);
    } else if (name === 'thud' || name === 'impact') {
      this.tone('sine', 80, 32, 0.6, 0.6 * k);
      this.hiss(0.25, 0.3 * k, 900, 150, 0, this.space);
    }
  }
}
