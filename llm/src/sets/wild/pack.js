// Reads the small mesh files that tools/forest/pack.py writes.
import * as THREE from 'three';

export function unpack(uri) {
  const s = atob(uri.slice(uri.indexOf(',') + 1)), u8 = new Uint8Array(s.length);
  for (let k = 0; k < s.length; k++) u8[k] = s.charCodeAt(k);
  const n = new DataView(u8.buffer).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(u8.subarray(4, 4 + n))), at = 4 + n;
  const parts = {};
  for (const h of head.parts) {
    const g = new THREE.BufferGeometry(), read = (T, o, len) => new T(u8.buffer, at + o, len);
    // Back to plain numbers: the shaders then need to know nothing about the packing.
    const q = read(Int16Array, h.v, h.n * 4), p = new Float32Array(h.n * 3);
    for (let k = 0; k < h.n; k++) for (let a = 0; a < 3; a++) p[k * 3 + a] = (q[k * 4 + a] / 32767) * h.s + h.c[a];
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(read(Int8Array, h.nrm, h.n * 4), 4, true));
    // Colours are stored the way screens show them, and light needs them linear.
    const c = read(Uint8Array, h.col, h.n * 4), l = new Float32Array(h.n * 4);
    for (let k = 0; k < l.length; k++) l[k] = k % 4 === 3 ? c[k] / 255 : (c[k] / 255) ** 2.2;
    g.setAttribute('color', new THREE.BufferAttribute(l, 4));
    // Rooms (tools/stage) keep their colours in a picture. These four numbers then say how rough, how metal, and which thing it is.
    if (h.uv !== undefined) {
      g.setAttribute('aUv', new THREE.BufferAttribute(read(Uint16Array, h.uv, h.n * 2), 2, true));
      g.setAttribute('aM', new THREE.BufferAttribute(c, 4, true));
    }
    if (h.bi !== undefined) {
      g.setAttribute('skinIndex', new THREE.BufferAttribute(read(Uint8Array, h.bi, h.n * 4), 4));
      g.setAttribute('skinWeight', new THREE.BufferAttribute(read(Uint8Array, h.bw, h.n * 4), 4, true));
    }
    g.setIndex(new THREE.BufferAttribute(read(h.wide ? Uint32Array : Uint16Array, h.i, h.k), 1));
    parts[h.name] = g;
  }
  return { ...head, parts };
}
