// Small canvas widgets that make a brain's inputs and outputs visible.

import { OBS_LAYOUT } from './observation.js';

// A heat strip: one cell per number, grouped and labelled.
export class VectorStrip {
  constructor({ groups = OBS_LAYOUT, size = 96, height = 54, range = 2 } = {}) {
    this.groups = groups;
    this.size = size;
    this.range = range;
    this.h = height;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'plot';
    this.canvas.style.height = height + 'px';
    this.values = new Float32Array(size);
  }
  set(values) {
    this.values.set(values.subarray ? values.subarray(0, this.size) : values.slice(0, this.size));
  }
  draw() {
    const c = this.canvas;
    const dpr = window.devicePixelRatio || 1;
    const w = c.clientWidth || 300;
    const h = this.h;
    if (c.width !== Math.round(w * dpr)) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    const g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const cw = w / this.size;
    const top = 4;
    const ch = h - 20;
    for (let i = 0; i < this.size; i++) {
      const v = Math.max(-1, Math.min(1, this.values[i] / this.range));
      // light theme: positive = teal, negative = charcoal, zero = faint grey
      g.fillStyle = v >= 0 ? `rgba(13,148,136,${0.08 + 0.92 * v})` : `rgba(24,24,27,${0.08 + 0.85 * -v})`;
      g.fillRect(i * cw + 0.5, top, Math.max(1, cw - 1), ch);
    }
    g.font = '9px "Geist Mono", monospace';
    g.fillStyle = '#71717a';
    for (const grp of this.groups) {
      const x0 = grp.from * cw;
      const x1 = grp.to * cw;
      g.fillRect(x0, h - 14, 1, 10);
      const label = (x1 - x0) > 46 ? grp.name : grp.name.split(' ')[0];
      if (x1 - x0 > 18) g.fillText(label, x0 + 3, h - 5, x1 - x0 - 4);
    }
  }
}
