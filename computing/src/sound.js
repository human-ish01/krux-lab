// Small sounds, made in the browser: a punch, a relay click, a soft tick, the hum of the room.
let ctx, hum, on = true;
const go = () => { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); } if (ctx.state === 'suspended') ctx.resume(); return ctx; };
function noise(len, freq, vol, q = 1) {
  if (!on) return;
  const c = go(), b = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = b.getChannelData(0);
  for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / d.length) ** 3;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
  s.connect(f).connect(g).connect(c.destination); s.start();
}
export const punch = () => (noise(0.09, 260, 1.3), noise(0.04, 2100, 0.5));
export const click = () => noise(0.03, 2600, 0.45, 2);
export const tick = () => noise(0.012, 4200, 0.12, 3);
export const slide = () => noise(0.35, 1300, 0.16, 0.7);
export function room(level) {
  if (!on || !ctx && level === 0) return;
  const c = go();
  if (!hum) { hum = c.createGain(); hum.gain.value = 0; for (const [f, v] of [[60, 0.5], [120, 0.32], [181, 0.12]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = v; o.connect(g).connect(hum); o.start(); } hum.connect(c.destination); }
  hum.gain.setTargetAtTime(level * 0.045, c.currentTime, 0.8);
}
export function toggle() { on = !on; if (!on) hum?.gain.setTargetAtTime(0, ctx.currentTime, 0.05); return on; }
