// Canvas drawings for Act VI: the observation strip and a live neural network.
// Drawn for the light design: teal for positive, charcoal for negative.

import { OBS_LAYOUT } from '../../policy/observation.js';

// Light palette: positive = teal, negative = charcoal, near zero = pale grey.
const POS = '13,148,136'; // #0d9488
const NEG = '24,24,27'; // #18181b
const LABEL = '#71717a';
function colorFor(v) {
  const t = Math.max(-1, Math.min(1, v));
  if (Math.abs(t) < 0.02) return '#e4e4e7';
  if (t >= 0) return `rgba(${POS},${0.12 + 0.88 * t})`;
  return `rgba(${NEG},${0.12 + 0.88 * -t})`;
}

function fitCanvas(c, h) {
  const dpr = window.devicePixelRatio || 1;
  const w = c.clientWidth || 300;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
  }
  const g = c.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  return { g, w };
}

// 96 cells in groups, each squashed with tanh so large values stay readable.
export class ObsStrip {
  constructor(height = 150) {
    this.h = height;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'plot';
    this.canvas.style.height = height + 'px';
    this.values = new Float32Array(96);
  }
  draw(obs) {
    if (obs) this.values.set(obs);
    const { g, w } = fitCanvas(this.canvas, this.h);
    const rowH = (this.h - 6) / OBS_LAYOUT.length;
    g.font = '10px "Geist Mono", monospace';
    const labelW = 132;
    OBS_LAYOUT.forEach((grp, r) => {
      const y = 3 + r * rowH;
      g.fillStyle = LABEL;
      g.fillText(grp.name, 4, y + rowH * 0.65);
      const n = grp.to - grp.from;
      const cw = (w - labelW - 6) / 29;
      for (let i = 0; i < n; i++) {
        g.fillStyle = colorFor(Math.tanh(this.values[grp.from + i]));
        g.fillRect(labelW + i * cw, y + 2, Math.max(1, cw - 1.5), rowH - 4);
      }
    });
  }
}

// Columns of neurons with the strongest connections drawn between them.
export class NetView {
  constructor(net, height = 190) {
    this.net = net;
    this.h = height;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'plot';
    this.canvas.style.height = height + 'px';
    this.pickEdges();
  }
  setNet(net) {
    this.net = net;
    this.pickEdges();
  }
  pickEdges(perLayer = 90) {
    this.edges = this.net.W.map((w, l) => {
      const nin = this.net.sizes[l];
      const idx = Array.from({ length: w.length }, (_, k) => k);
      idx.sort((a, b) => Math.abs(w[b]) - Math.abs(w[a]));
      return idx.slice(0, perLayer).map((k) => ({ i: k % nin, j: Math.floor(k / nin), w: w[k] }));
    });
  }
  draw() {
    const { g, w } = fitCanvas(this.canvas, this.h);
    const sizes = this.net.sizes;
    const L = sizes.length;
    const top = 14;
    const usable = this.h - top - 6;
    const x = (l) => 18 + (l * (w - 36)) / (L - 1);
    const y = (l, i) => top + ((i + 0.5) * usable) / sizes[l];
    // connections
    this.edges.forEach((list, l) => {
      const a = this.net.acts[l];
      for (const e of list) {
        const strength = Math.min(1, Math.abs(a[e.i] * e.w) * 1.5);
        g.strokeStyle = e.w > 0 ? `rgba(${POS},${0.05 + 0.55 * strength})` : `rgba(${NEG},${0.04 + 0.4 * strength})`;
        g.lineWidth = 0.7;
        g.beginPath();
        g.moveTo(x(l), y(l, e.i));
        g.lineTo(x(l + 1), y(l + 1, e.j));
        g.stroke();
      }
    });
    // neurons
    const labels = ['senses', 'layer 1', 'layer 2', 'motors'];
    g.font = '10px "Geist Mono", monospace';
    for (let l = 0; l < L; l++) {
      const a = this.net.acts[l];
      const r = Math.max(1.2, Math.min(3.2, usable / sizes[l] / 2.2));
      for (let i = 0; i < sizes[l]; i++) {
        g.fillStyle = colorFor(l === 0 ? Math.tanh(a[i]) : a[i]);
        g.beginPath();
        g.arc(x(l), y(l, i), r, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = LABEL;
      const lab = `${labels[l] ?? ''} ${sizes[l]}`;
      g.fillText(lab, Math.min(w - g.measureText(lab).width - 2, Math.max(2, x(l) - g.measureText(lab).width / 2)), 10);
    }
  }
}
