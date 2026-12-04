// A tiny neural network in plain JavaScript: layers of weighted sums squashed by
// tanh. Used for the random "brains" in Act VI. Keeps its activations so the
// film can draw them lighting up.

export function rng(seed = 1) {
  // mulberry32: small, fast, repeatable random numbers
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gaussian(rand) {
  const u = Math.max(1e-9, rand());
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export class MLP {
  // sizes: e.g. [96, 64, 64, 29]
  constructor(sizes, seed = 1, gain = 1) {
    this.sizes = sizes;
    const rand = rng(seed);
    this.W = [];
    this.b = [];
    for (let l = 0; l < sizes.length - 1; l++) {
      const nin = sizes[l];
      const nout = sizes[l + 1];
      const w = new Float32Array(nin * nout);
      const std = gain / Math.sqrt(nin); // keeps signals from exploding or vanishing
      for (let i = 0; i < w.length; i++) w[i] = gaussian(rand) * std;
      this.W.push(w);
      this.b.push(new Float32Array(nout));
    }
    this.acts = sizes.map((n) => new Float32Array(n));
  }
  get paramCount() {
    return this.W.reduce((s, w) => s + w.length, 0) + this.b.reduce((s, b) => s + b.length, 0);
  }
  forward(x) {
    this.acts[0].set(x);
    for (let l = 0; l < this.W.length; l++) {
      const inp = this.acts[l];
      const out = this.acts[l + 1];
      const w = this.W[l];
      const nin = inp.length;
      for (let j = 0; j < out.length; j++) {
        let s = this.b[l][j];
        const row = j * nin;
        for (let i = 0; i < nin; i++) s += w[row + i] * inp[i];
        out[j] = Math.tanh(s); // every layer squashed to -1..1, including the action
      }
    }
    return this.acts[this.acts.length - 1];
  }
}
