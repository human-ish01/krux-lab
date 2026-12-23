// Spruce trees. The branches are pictures of modelled ones (tools/forest/spruce.py), hung on a trunk.
import * as THREE from 'three';
import { rng } from '../../kit.js';

// Where each branch sits on the sheet, and how big it is next to the branch's own length of 1.
const TOP = 573 / 1024, SIDE = 430 / 1024, ROW = 590 / 1024;

export function spruce(seed, { whorls = 25, each = 6, fine = true, snowy = 0.5, fat = 1 } = {}) {
  const r = rng(seed), pos = [], nor = [], uv = [], col = [], idx = [];
  const at = new THREE.Vector3(), out = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), n = new THREE.Vector3();
  const strip = (y, a, L, lift, bend, roll, kind, v, segs, dark) => {
    const base = pos.length / 3, w = (kind ? SIDE : TOP) * 1.06;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, x = (t * 1.06 - 0.03) * L, e = lift - bend * t;
      // Walk along the branch as it bends down.
      const px = x * Math.cos(lift - bend * t * 0.5), py = y + x * Math.sin(lift - bend * t * 0.5);
      out.set(Math.cos(a), 0, Math.sin(a));
      at.copy(out).multiplyScalar(px).setY(py);
      side.set(-Math.sin(a), 0, Math.cos(a));
      up.copy(out).multiplyScalar(-Math.sin(e)).setY(Math.cos(e));
      const wide = kind ? up : side, lo = kind ? -0.3526 : -w / 2, hi = kind ? 0.0926 : w / 2;
      for (const [q, s] of [[lo, 0], [hi, 1]]) {
        const lean = kind ? 0 : q * roll;
        pos.push(at.x + wide.x * q * L + up.x * lean * L, at.y + wide.y * q * L + up.y * lean * L, at.z + wide.z * q * L + up.z * lean * L);
        // Light it like a round tree, not like a flat card.
        n.copy(out).multiplyScalar(0.62).addScaledVector(up, kind ? 0.35 : 0.8).addScaledVector(side, kind ? 0 : q * 0.8).normalize();
        nor.push(n.x, n.y, n.z);
        uv.push(v * 0.5 + t * 0.5, 1 - ((kind ? ROW : 0) + (1 - s) * (kind ? SIDE : TOP)));
        const c = (0.32 + 0.68 * Math.min(1, t * 1.5)) * (0.55 + 0.45 * y) * dark;
        col.push(c, c, c);
      }
    }
    for (let i = 0; i < segs; i++) idx.push(base + i * 2, base + i * 2 + 2, base + i * 2 + 1, base + i * 2 + 1, base + i * 2 + 2, base + i * 2 + 3);
  };
  for (let k = 0; k < whorls; k++) {
    const y = 0.07 + 0.90 * ((k + r() * 0.6) / whorls) ** 0.92, size = (0.25 * (1 - y) ** 0.82 * (0.72 + 0.28 * Math.min(1, y * 6)) + 0.018) * fat, turn = k * 2.4 + r();
    const m = y > 0.9 ? 4 : each;
    for (let j = 0; j < m; j++) {
      const a = turn + (j / m) * 6.283 + (r() - 0.5) * 0.5, L = size * (0.75 + r() * 0.5), lift = -0.42 + y * 1.15 + (r() - 0.5) * 0.22, bend = 0.25 + r() * 0.35;
      strip(y, a, L, lift, bend, (r() - 0.5) * 0.5, 0, r() < snowy ? 0 : 1, fine ? 3 : 1, 0.85 + r() * 0.3);
      strip(y, a + 0.12, L * 0.95, lift, bend, 0, 1, r() < snowy * 0.8 ? 0 : 1, fine ? 2 : 1, 0.7 + r() * 0.25);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}
