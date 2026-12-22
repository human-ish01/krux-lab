// True-scale cubes: one small cube per knob. The side is the cube root of the
// count, so the volume is honest and the camera has to do the work.

import * as THREE from 'three';
import { add, M, tex, V } from '../kit.js';

export const SIZES = [
  { id: 'board', n: 17, name: 'Our board', year: '', count: '17 knobs' },
  { id: 'lenet', n: 60e3, name: 'LeNet-5', year: '1998', count: '60 thousand' },
  { id: 'alexnet', n: 60e6, name: 'AlexNet', year: '2012', count: '60 million' },
  { id: 'gpt3', n: 175e9, name: 'GPT-3', year: '2020', count: '175 billion' },
];

export function cubesSet(scene) {
  const G = new THREE.Group();
  scene.add(G);
  const colors = [0x18181b, 0x0d9488, 0x52525b, 0x2f9c91];
  let x = 0;
  const items = SIZES.map((s, k) => {
    const side = Math.cbrt(s.n);
    const reps = Math.min(40, Math.round(side));
    const t = tex(256, 256, (g, w, h) => {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(24,24,27,.28)';
      g.lineWidth = 10;
      g.strokeRect(0, 0, w, h);
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(reps, reps);
    x += side / 2 + (k ? side * 0.12 + 1 : 0);
    const m = add(G, new THREE.BoxGeometry(side, side, side), M({ color: colors[k], map: t, roughness: 0.6 }), x, side / 2, -side / 2, false);
    m.receiveShadow = false;
    const at = x;
    x += side / 2;
    return { s, m, side, at };
  });
  let upto = 0;
  return {
    G,
    near: 0.5,
    far: 40000,
    tags: items.map((it, k) => [`${it.s.name}${it.s.year ? ' · ' + it.s.year : ''} · ${it.s.count}`, () => (k <= upto && k >= upto - 1 ? V(it.at, it.side * 1.03 + 0.4, 0) : null), it.s.id]),
    shots: Object.fromEntries(
      items.map((it) => [it.s.id, () => ({ t: V(it.at * 0.96, it.side * 0.48, 0), p: V(it.at + it.side * 0.7, it.side * 1.15, it.side * 2.5 + 3), fit: it.side * 1.9, ms: 2600 })]),
    ),
    upto(k) {
      upto = k;
      items.forEach((it, j) => (it.m.visible = j <= k));
    },
    snap() {},
    tick() {},
  };
}
