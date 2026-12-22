// Shared drawing kit for the film's 3D sets: canvas textures, materials, wires,
// labels. The first board (rig.js) has its own copy of these because it came first.

import * as THREE from 'three';

export const FOV = 36; // the lens of the shared camera, in degrees
export const TEAL = 0x0d9488;
export const INK = 0x18181b;
export const RED = 0xdc2626;
export const MONO = '"Geist Mono", ui-monospace, monospace';
export const SANS = 'Geist, system-ui, sans-serif';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const M = (o) => new THREE.MeshStandardMaterial(o);

export function tex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.redraw = (fn = draw) => {
    g.clearRect(0, 0, w, h);
    fn(g, w, h);
    t.needsUpdate = true;
  };
  return t;
}

export function add(parent, geo, mat, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// A small seeded generator, so every visitor sees the same machine.
export function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
}

export const woodTex = (seed = 3) =>
  tex(1024, 640, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = '#b48a58';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const y = r() * h;
      g.strokeStyle = `rgba(${(90 + r() * 40) | 0},${(55 + r() * 30) | 0},25,${0.08 + r() * 0.18})`;
      g.lineWidth = 1 + r() * 3;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 140 + i) * 6 + Math.sin(x / 37) * 1.5);
      g.stroke();
    }
  });

export function wire(parent, a, b, color, lift = 5, r = 0.2) {
  const m = a.clone().lerp(b, 0.5);
  m.y = Math.max(a.y, b.y) + lift;
  const q1 = a.clone().lerp(m, 0.45);
  q1.y = a.y + lift * 0.75;
  const q2 = m.clone().lerp(b, 0.55);
  q2.y = b.y + lift * 0.75;
  const mat = M({ color, roughness: 0.5, emissive: TEAL, emissiveIntensity: 0 });
  const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, q1, m, q2, b]), 44, r, 7), mat);
  t.castShadow = true;
  parent.add(t);
  return mat;
}

export const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const lerp = (a, b, k) => a + (b - a) * k;

// Where to put a label so it isn't cut by the edge of the picture. If the thing itself
// is out of the picture, its label stays out too.
export function inside(x, w, el) {
  const half = el.textContent.length * 3.35 + 14;
  return x < 0 || x > w ? x : Math.max(half, Math.min(w - half, x));
}
