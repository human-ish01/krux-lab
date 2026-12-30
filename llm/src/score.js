// A generative score made entirely with WebAudio: no audio files.
// Cues crossfade; sound effects are synthesised on demand.

const NOTES = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const hz = (n) => {
  const m = n.match(/^([A-G]#?)(\d)$/);
  return 440 * Math.pow(2, (NOTES[m[1]] + (parseInt(m[2], 10) - 4) * 12 - 9) / 12);
};

const CUES = {
  // chord tones, base filter, pulse rate (0 = none), volume
  dark: { chord: ['D2', 'A2', 'D3', 'F3'], cutoff: 500, pulse: 0, vol: 0.5 },
  wonder: { chord: ['D3', 'A3', 'E4', 'F#4', 'A4'], cutoff: 1800, pulse: 0, vol: 0.42 },
  warm: { chord: ['G2', 'D3', 'B3', 'D4', 'F#4'], cutoff: 1400, pulse: 0, vol: 0.4 },
  curious: { chord: ['E3', 'B3', 'D4', 'G4'], cutoff: 1500, pulse: 0.5, vol: 0.36 },
  tension: { chord: ['C2', 'G2', 'C#3', 'G3'], cutoff: 700, pulse: 2, vol: 0.5 },
  sorrow: { chord: ['A2', 'E3', 'C4', 'E4'], cutoff: 900, pulse: 0, vol: 0.42 },
  night: { chord: ['F2', 'C3', 'G3', 'A3', 'E4'], cutoff: 1100, pulse: 0.25, vol: 0.38 },
  resolve: { chord: ['D3', 'A3', 'D4', 'F#4', 'A4', 'E5'], cutoff: 2600, pulse: 1, vol: 0.45 },
  triumph: { chord: ['D2', 'D3', 'A3', 'D4', 'F#4', 'A4', 'D5'], cutoff: 4200, pulse: 4, vol: 0.6 },
  silence: { chord: [], cutoff: 400, pulse: 0, vol: 0 },
};

export class Score {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.current = null;
    this.layers = [];
  }

  start() {
    if (this.ctx) return;
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.enabled ? 0.8 : 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = impulse(ctx, 4.5, 2.2);
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    this.bus = ctx.createGain();
    this.bus.connect(comp);
    this.dry = ctx.createGain();
    this.dry.connect(comp);
    this.bus.connect(this.reverb);
    this.reverb.connect(wet);
    wet.connect(comp);
    comp.connect(this.master);
    this.master.connect(ctx.destination);
  }

  setEnabled(on) {
    this.enabled = on;
    if (this.master) this.master.gain.setTargetAtTime(on ? 0.8 : 0, this.ctx.currentTime, 0.3);
  }

  cue(name, fade = 3) {
    if (!this.ctx || this.current === name) return;
    this.current = name;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    for (const l of this.layers) {
      l.gain.gain.cancelScheduledValues(now);
      l.gain.gain.setTargetAtTime(0, now, fade / 3);
      const stopAt = now + fade * 2;
      l.oscs.forEach((o) => o.stop(stopAt));
      if (l.lfo) l.lfo.stop(stopAt);
    }
    this.layers = [];
    const c = CUES[name];
    if (!c || !c.chord.length) return;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(c.vol * 0.12, now, fade / 3);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = c.cutoff;
    filter.Q.value = 0.7;
    filter.connect(gain);
    gain.connect(this.bus);
    const oscs = [];
    c.chord.forEach((n, i) => {
      for (const det of [-6, 5]) {
        const o = ctx.createOscillator();
        o.type = i === 0 ? 'sine' : 'sawtooth';
        o.frequency.value = hz(n);
        o.detune.value = det + (Math.random() - 0.5) * 4;
        const g = ctx.createGain();
        g.gain.value = i === 0 ? 1.4 : 0.35;
        o.connect(g);
        g.connect(filter);
        o.start(now);
        oscs.push(o);
      }
    });
    let lfo = null;
    if (c.pulse) {
      // rhythmic swell on the filter
      lfo = ctx.createOscillator();
      lfo.frequency.value = c.pulse;
      const lg = ctx.createGain();
      lg.gain.value = c.cutoff * 0.6;
      lfo.connect(lg);
      lg.connect(filter.frequency);
      lfo.start(now);
    } else {
      lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07;
      const lg = ctx.createGain();
      lg.gain.value = c.cutoff * 0.3;
      lfo.connect(lg);
      lg.connect(filter.frequency);
      lfo.start(now);
    }
    this.layers.push({ gain, oscs, lfo });
  }

  // --- sound effects ----------------------------------------------------------------
  sfx(name, intensity = 1, key = 24) {
    if (!this.ctx || !this.enabled) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const out = ctx.createGain();
    out.connect(this.dry || this.bus);
    // UI sounds go to a dry bus (no reverb) so they feel close and physical.
    if (name === 'key') {
      // a tactile keycap: low thock + tiny click
      blip(ctx, out, now, 'sine', 180, 90, 0.07, 0.16 * intensity);
      noiseBurst(ctx, out, now, 0.025, 0.05 * intensity, 3200);
      return;
    }
    if (name === 'click') {
      blip(ctx, out, now, 'triangle', 1400, 700, 0.03, 0.05 * intensity);
      return;
    }
    if (name === 'note') {
      // the electric piano: a soft hammer, a long tone that dies away, and a little bell on top. `key` counts up from C2
      const f = 65.406 * 2 ** (key / 12);
      blip(ctx, this.bus, now, 'sine', f, f, 2.4, 0.15 * intensity);
      blip(ctx, this.bus, now, 'triangle', f * 1.002, f * 1.002, 1.5, 0.05 * intensity);
      blip(ctx, this.bus, now, 'sine', f * 4, f * 4, 0.5, 0.018 * intensity);
      noiseBurst(ctx, out, now, 0.015, 0.03 * intensity, 1800);
      return;
    }
    if (name === 'twang') {
      // a tight string, plucked: two notes a hair apart, dying away
      blip(ctx, out, now, 'triangle', 196, 192, 0.5, 0.10 * intensity);
      blip(ctx, out, now, 'sine', 393, 389, 0.3, 0.05 * intensity);
      return;
    }
    if (name === 'tear') {
      // paper, ripped by hand: a run of small cracks, getting quicker
      for (let k = 0, at = 0; k < 16; k++) {
        noiseBurst(ctx, out, now + at, 0.035 + Math.random() * 0.03, (0.05 + Math.random() * 0.07) * intensity, 2400 + k * 160 + Math.random() * 1200);
        at += 0.045 - k * 0.0018;
      }
      return;
    }
    if (name === 'fold') {
      // paper, creased with a thumb: a soft slide, then a crisp edge
      noiseBurst(ctx, out, now, 0.26, 0.07 * intensity, 1500, true);
      for (let k = 0; k < 5; k++) noiseBurst(ctx, out, now + 0.16 + k * 0.022, 0.02, 0.07 * intensity, 3600 + k * 500);
      return;
    }
    if (name === 'snip') {
      // long scissors, one slow bite: steel on steel, then the tips meet
      for (let k = 0; k < 11; k++) {
        blip(ctx, out, now + k * 0.055, 'triangle', 3100 + k * 130, 2700 + k * 120, 0.03, 0.022 * intensity);
        noiseBurst(ctx, out, now + k * 0.055, 0.045, 0.06 * intensity, 5200);
      }
      blip(ctx, out, now + 0.62, 'triangle', 4200, 2400, 0.09, 0.07 * intensity);
      return;
    }
    if (name === 'ding') {
      // the bell of an old lift
      [[1318, 0.10], [2637, 0.045], [3951, 0.02]].forEach(([f, v]) => blip(ctx, out, now, 'sine', f, f * 0.998, 1.5, v * intensity));
      return;
    }
    if (name === 'detent') {
      blip(ctx, out, now, 'square', 2400, 2000, 0.012, 0.018 * intensity);
      return;
    }
    if (name === 'type') {
      noiseBurst(ctx, out, now, 0.018, 0.022 * intensity * (0.7 + Math.random() * 0.6), 2500 + Math.random() * 2500);
      return;
    }
    if (name === 'page') {
      noiseBurst(ctx, out, now, 0.32, 0.07 * intensity, 1800, true);
      return;
    }
    if (name === 'title') {
      ['D3', 'A3', 'E4'].forEach((n, i) => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = hz(n);
        const g = ctx.createGain();
        const t = now + i * 0.04;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.07 * intensity, t + 0.6);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
        o.connect(g);
        g.connect(this.bus);
        o.start(t);
        o.stop(t + 3.3);
      });
      return;
    }
    if (name === 'shutter') {
      // a roller shutter: a fast rattle of slats plus a metallic sweep
      const n = 22;
      for (let i = 0; i < n; i++) {
        const t = now + i * 0.042 + Math.random() * 0.01;
        blip(ctx, out, t, 'square', 900 + Math.random() * 500, 300, 0.02, 0.035 * intensity);
        noiseBurst(ctx, out, t, 0.03, 0.03 * intensity, 4000);
      }
      noiseBurst(ctx, out, now, 1.0, 0.04 * intensity, 1200, true, true);
      return;
    }
    if (name === 'pencil' || name === 'pencil-tick') {
      // graphite on paper: short bursts of filtered noise
      const strokes = name === 'pencil' ? 9 : 1;
      for (let i = 0; i < strokes; i++) {
        const t = now + i * (0.09 + Math.random() * 0.07);
        noiseBurst(ctx, out, t, 0.05 + Math.random() * 0.07, (name === 'pencil' ? 0.05 : 0.025) * intensity, 5000 + Math.random() * 2500);
      }
      return;
    }
    if (name === 'step') {
      blip(ctx, out, now, 'sine', 110, 60, 0.09, 0.22 * intensity);
      noiseBurst(ctx, out, now, 0.05, 0.08 * intensity, 700);
      return;
    }
    if (name === 'fail') {
      ['E3', 'C3'].forEach((n, i) => blip(ctx, out, now + i * 0.16, 'triangle', hz(n), hz(n) * 0.98, 0.35, 0.08 * intensity));
      return;
    }
    out.disconnect();
    out.connect(this.bus);
    if (name === 'thud' || name === 'impact') {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(name === 'impact' ? 90 : 120, now);
      o.frequency.exponentialRampToValueAtTime(35, now + 0.4);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.9 * intensity, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      o.connect(g);
      g.connect(out);
      o.start(now);
      o.stop(now + 0.7);
      noiseBurst(ctx, out, now, 0.15, 0.35 * intensity, 900);
    } else if (name === 'whoosh') {
      noiseBurst(ctx, out, now, 1.2, 0.25 * intensity, 2400, true);
    } else if (name === 'power') {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(60, now);
      o.frequency.exponentialRampToValueAtTime(420, now + 1.4);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(200, now);
      f.frequency.exponentialRampToValueAtTime(3000, now + 1.4);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.18 * intensity, now + 1.0);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      o.connect(f);
      f.connect(g);
      g.connect(out);
      o.start(now);
      o.stop(now + 1.9);
    } else if (name === 'tick' || name === 'click') {
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.value = name === 'tick' ? 1800 : 900;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.06 * intensity, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      o.connect(g);
      g.connect(out);
      o.start(now);
      o.stop(now + 0.06);
    } else if (name === 'reveal' || name === 'chime') {
      ['A4', 'E5', 'A5'].forEach((n, i) => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = hz(n);
        const g = ctx.createGain();
        const t = now + i * 0.09;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.12 * intensity, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
        o.connect(g);
        g.connect(out);
        o.start(t);
        o.stop(t + 1.7);
      });
    } else if (name === 'heartbeat') {
      [0, 0.28].forEach((dt) => {
        const o = ctx.createOscillator();
        o.frequency.setValueAtTime(70, now + dt);
        o.frequency.exponentialRampToValueAtTime(40, now + dt + 0.15);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + dt);
        g.gain.exponentialRampToValueAtTime(0.6 * intensity, now + dt + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.25);
        o.connect(g);
        g.connect(out);
        o.start(now + dt);
        o.stop(now + dt + 0.3);
      });
    } else if (name === 'riser') {
      noiseBurst(ctx, out, now, 3.2 * intensity, 0.22, 6000, true, true);
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(110, now);
      o.frequency.exponentialRampToValueAtTime(880, now + 3.2 * intensity);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.05, now + 3 * intensity);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.3 * intensity);
      o.connect(g);
      g.connect(out);
      o.start(now);
      o.stop(now + 3.4 * intensity);
    }
  }
}

function blip(ctx, out, t, type, f0, f1, dur, vol) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noiseBurst(ctx, out, t, dur, vol, freq, sweep = false, rise = false) {
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(sweep ? (rise ? 300 : freq) : freq, t);
  if (sweep) f.frequency.exponentialRampToValueAtTime(rise ? freq : 300, t + dur);
  const g = ctx.createGain();
  if (rise) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.95);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  } else {
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  src.connect(f);
  f.connect(g);
  g.connect(out);
  src.start(t);
}

function impulse(ctx, seconds, decay) {
  const rate = ctx.sampleRate;
  const len = rate * seconds;
  const buf = ctx.createBuffer(2, len, rate);
  for (let c = 0; c < 2; c++) {
    const ch = buf.getChannelData(c);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}
