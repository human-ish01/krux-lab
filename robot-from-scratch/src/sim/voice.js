// The duck's voice: a few chirps made on the spot, the kind a 40 mm speaker can manage.
const LINES = {
  hello: [[520, 780, 0.11], [780, 1040, 0.16]],
  ok: [[880, 1040, 0.09]],
  happy: [[660, 880, 0.08], [880, 1100, 0.08], [1100, 1480, 0.16]],
  sad: [[560, 420, 0.22], [420, 300, 0.32]],
  wow: [[500, 1500, 0.22]],
  hmm: [[420, 470, 0.14], [430, 400, 0.16]],
  oops: [[700, 260, 0.26]],
  quack: [[430, 330, 0.12], [430, 300, 0.17]],
};
export function chirp(score, name = 'ok', loud = 1) {
  const { ctx, bus } = score;
  if (!ctx || !bus) return;
  let t = ctx.currentTime + 0.01;
  for (const [a, b, d] of LINES[name] || LINES.ok) {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = name === 'quack' ? 'sawtooth' : 'square';
    o.frequency.setValueAtTime(a, t);
    o.frequency.exponentialRampToValueAtTime(b, t + d);
    f.type = 'bandpass'; f.frequency.value = name === 'quack' ? 950 : 1500; f.Q.value = 1.2;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.09 * loud, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(f).connect(g).connect(score.dry || bus);
    o.start(t);
    o.stop(t + d + 0.02);
    t += d + 0.025;
  }
}
