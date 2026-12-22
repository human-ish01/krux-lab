// The practice set: a laptop on the same table, and the inside of its chip.
//
// The inside is a floor of thousands of switches, all alike, drawn as the ones on the
// first board. Real ones are far too small to see and have no levers, but they do the
// same thing: up or down. One row of eight has a name plate. It holds a real number,
// written the way a computer writes it, and you can flip it by hand.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { add, INK, M, MONO, rng, SANS, TEAL, tex, V, woodTex } from '../kit.js';

const BYTES = 11, ROWS = 46, PX = 1.5, GAP = 1.3, PZ = 2.5;
const BW = 8 * PX + GAP; // one group of eight, with the gap after it
const COLS = BYTES * 8;
const HOME = { byte: 5, row: 27 }; // the row with the plate
const xAt = (c) => (c - (COLS - 1) / 2) * PX + (Math.floor(c / 8) - (BYTES - 1) / 2) * GAP;
const zAt = (r) => (r - HOME.row) * PZ;
const C0 = HOME.byte * 8, MID = V((xAt(C0) + xAt(C0 + 7)) / 2, 0, zAt(HOME.row));

export function chipSet(scene, { changed, stats }) {
  // ---------- the laptop ----------
  const desk = new THREE.Group();
  scene.add(desk);
  add(desk, new THREE.BoxGeometry(136, 3, 84), M({ map: woodTex(5), roughness: 0.62 }), 0, -1.5, 0, false);
  const shell = M({ color: 0xc9ccd1, roughness: 0.32, metalness: 0.75 }), dark = M({ color: 0x17171a, roughness: 0.5 });
  const lap = new THREE.Group();
  desk.add(lap);
  add(lap, new RoundedBoxGeometry(46, 1.5, 31, 4, 0.7), shell, 0, 0.75, 6);
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(2.35, 0.5, 2.3, 2, 0.2), dark, 15 * 5);
  keys.castShadow = true;
  const m4 = new THREE.Matrix4();
  for (let r = 0, k = 0; r < 5; r++) for (let c = 0; c < 15; c++, k++) keys.setMatrixAt(k, m4.makeTranslation((c - 7) * 2.8, 1.62, -5.4 + r * 2.75));
  lap.add(keys);
  add(lap, new RoundedBoxGeometry(15, 0.12, 8, 2, 0.05), M({ color: 0xb6b9bf, roughness: 0.4, metalness: 0.6 }), 0, 1.5, 15.2, false);
  const CODE = [
    ['needle = 0', '#f4f4f5'],
    ['for i in range(16):', '#5eead4'],
    ['    needle = needle + switches[i] * knobs[i]', '#f4f4f5'],
    ['', ''],
    ['if needle > 0:', '#5eead4'],
    ['    answer = "T"', '#f4f4f5'],
  ];
  const screen = tex(1280, 800, (g, w, h) => {
    g.fillStyle = '#18181b';
    g.fillRect(0, 0, w, h);
    ['#52525b', '#52525b', '#52525b'].forEach((c, k) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(52 + k * 40, 48, 12, 0, 7);
      g.fill();
    });
    g.font = `500 42px ${MONO}`;
    CODE.forEach(([t, c], k) => {
      g.fillStyle = '#52525b';
      if (t) g.fillText(String(k + 1), 48, 170 + k * 78);
      g.fillStyle = c;
      g.fillText(t, 110, 170 + k * 78);
    });
  });
  const lid = new THREE.Group();
  lid.position.set(0, 1.4, -9.2);
  lid.rotation.x = -0.32;
  lap.add(lid);
  add(lid, new RoundedBoxGeometry(46, 30, 1, 4, 0.5), shell, 0, 15, 0);
  add(lid, new THREE.PlaneGeometry(43.6, 27.2), new THREE.MeshBasicMaterial({ map: screen, toneMapped: false }), 0, 15.3, 0.56, false);

  // ---------- the floor of switches ----------
  const field = new THREE.Group();
  scene.add(field);
  add(field, new THREE.PlaneGeometry(COLS * PX * 1.6, ROWS * PZ * 1.5).rotateX(-Math.PI / 2), M({ color: 0x1b1d21, roughness: 0.75, metalness: 0.15 }), 0, 0, 0, false);
  const N = COLS * ROWS, chrome = M({ color: 0xd8dade, roughness: 0.22, metalness: 0.95 });
  // Every switch is the same three meshes, near or far.
  const lever = (() => {
    const a = new THREE.CylinderGeometry(0.075, 0.13, 0.95, 7, 1, true).translate(0, 0.475, 0).toNonIndexed();
    const b = new THREE.SphereGeometry(0.125, 8, 6).translate(0, 0.95, 0).toNonIndexed();
    const g = new THREE.BufferGeometry();
    for (const k of ['position', 'normal']) {
      const x = new Float32Array(a.attributes[k].array.length + b.attributes[k].array.length);
      x.set(a.attributes[k].array);
      x.set(b.attributes[k].array, a.attributes[k].array.length);
      g.setAttribute(k, new THREE.BufferAttribute(x, 3));
    }
    return g;
  })();
  const nuts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.36, 0.36, 0.2, 6).translate(0, 0.1, 0), chrome, N);
  const levers = new THREE.InstancedMesh(lever, chrome, N);
  const lights = new THREE.InstancedMesh(new THREE.CircleGeometry(0.17, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ toneMapped: false }), N);
  for (const m of [nuts, levers, lights]) {
    m.frustumCulled = false;
    field.add(m);
  }
  const lit = new THREE.Color(0x2dd4bf), unlit = new THREE.Color(0x3f3f46);
  const r = rng(77), up = new Uint8Array(N), tilt = new Float32Array(N), q = new THREE.Quaternion(), X = V(1, 0, 0), one = V(1, 1, 1), p = V(0, 0, 0);
  const underPlate = (k) => {
    const c = k % COLS, row = Math.floor(k / COLS);
    return row === HOME.row + 1 && c >= C0 - 4 && c < C0 + 12;
  };
  const place = (k) => {
    p.set(xAt(k % COLS), 0.18, zAt(Math.floor(k / COLS)));
    levers.setMatrixAt(k, m4.compose(p, q.setFromAxisAngle(X, tilt[k]), one));
  };
  const paint = (k) => lights.setColorAt(k, up[k] ? lit : unlit);
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let k = 0; k < N; k++) {
    up[k] = r() > 0.5 ? 1 : 0;
    tilt[k] = up[k] ? -0.5 : 0.5;
    if (underPlate(k)) {
      for (const m of [nuts, levers, lights]) m.setMatrixAt(k, zero);
      continue;
    }
    const x = xAt(k % COLS), z = zAt(Math.floor(k / COLS));
    nuts.setMatrixAt(k, m4.makeTranslation(x, 0, z));
    lights.setMatrixAt(k, m4.makeTranslation(x, 0.02, z + 0.78));
    place(k);
    paint(k);
  }
  const moving = new Set();
  const flip = (k, v) => {
    if (up[k] === v) return;
    up[k] = v;
    paint(k);
    lights.instanceColor.needsUpdate = true;
    moving.add(k);
  };

  // ---------- the plate ----------
  const S = { name: '', v: 0, signed: false, edit: false, busy: true, opened: false };
  const kAt = (i) => HOME.row * COLS + C0 + i;
  const bits = () => Array.from({ length: 8 }, (_, i) => up[kAt(i)]);
  const worth = (i) => (i === 0 && S.signed ? -128 : 128 >> i);
  const value = () => bits().reduce((s, b, i) => s + b * worth(i), 0);
  const PW = 8 * PX + 9.4, PH = 2.3;
  const plateTex = tex(1712, 184, () => {});
  const drawPlate = () =>
    plateTex.redraw((g, w, h) => {
      const u = w / PW, on = bits();
      g.beginPath();
      g.roundRect(3, 3, w - 6, h - 6, 26);
      g.fillStyle = '#fff';
      g.fill();
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      g.fillStyle = '#18181b';
      g.font = `500 62px ${MONO}`;
      g.fillText(S.name, 34, h / 2 + 4, 4.1 * u);
      for (let i = 0; i < 8; i++) {
        const x = (PW / 2 - 0.0 + (i - 3.5) * PX) * u;
        g.textAlign = 'center';
        g.font = `600 74px ${MONO}`;
        g.fillStyle = on[i] ? '#0d9488' : '#a1a1aa';
        g.fillText(on[i], x, 66);
        g.font = `500 36px ${MONO}`;
        g.fillStyle = on[i] ? '#0f766e' : '#a1a1aa';
        g.fillText(String(worth(i)).replace('-', '−'), x, 142);
      }
      g.textAlign = 'right';
      g.fillStyle = '#18181b';
      g.font = `600 84px ${SANS}`;
      g.fillText('= ' + String(value()).replace('-', '−'), w - 34, h / 2 + 6);
    });
  const plate = add(field, new THREE.PlaneGeometry(PW, PH).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: plateTex, transparent: true, toneMapped: false }), MID.x, 0.4, MID.z + PZ - 0.05, false);
  plate.castShadow = plate.receiveShadow = false;
  const ringM = new THREE.MeshBasicMaterial({ color: TEAL, transparent: true, opacity: 0, toneMapped: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.6, 40).rotateX(-Math.PI / 2), ringM);
  ring.position.y = 0.03;
  field.add(ring);

  const put = (v) => {
    const b = ((v % 256) + 256) % 256;
    for (let i = 0; i < 8; i++) flip(kAt(i), (b >> (7 - i)) & 1);
    drawPlate();
  };
  const flat = new THREE.Plane(V(0, 1, 0), -0.5), hitAt = V(0, 0, 0), box = new THREE.Box3();

  const where = (w) => {
    desk.visible = w === 'desk';
    field.visible = w === 'floor';
  };
  where('desk');
  let clock = 0;

  const api = {
    near: 0.2,
    far: 700,
    tags: [],
    shots: {
      laptop: () => ({ t: V(0, 11, 0), p: V(24, 44, 92), fit: 70 }),
      into: () => ({ t: V(0, 1.6, 0), p: V(0.2, 3.4, 1.4), zoom: true, ms: 1900 }),
      sky: () => ({ t: V(MID.x, 0, MID.z - 14), p: V(MID.x, 44, MID.z + 30), fit: 52, ms: 2600, zoom: true }),
      row: () => ({ t: V(MID.x, 0, MID.z + 0.9), p: V(MID.x, 16.5, MID.z + 11.5), fit: 23.5, ms: 2400, zoom: true }),
    },
    where,
    get value() {
      return value();
    },
    get opened() {
      return S.opened;
    },
    // Put a name and a number on the row of eight. `edit` lets the reader flip it.
    row({ name = '', v = 0, signed = false, edit = false, busy = true }) {
      where('floor');
      Object.assign(S, { name, signed, edit, busy });
      plate.visible = !!name;
      put(v);
      changed();
    },
    close: () => (S.opened = false),
    put(v) {
      put(v);
      changed();
    },
    touch(ray) {
      if (desk.visible) return ray.ray.intersectsBox(box.setFromObject(lap)) ? { kind: 'laptop' } : null;
      if (!S.edit || !ray.ray.intersectPlane(flat, hitAt)) return null;
      const i = Math.round((hitAt.x - xAt(C0)) / PX);
      return i >= 0 && i < 8 && hitAt.z > MID.z - 1.4 && hitAt.z < MID.z + PZ + 1 ? { kind: 'sw', i } : null;
    },
    hover(u) {
      ringM.opacity = u?.kind === 'sw' ? 1 : 0;
      if (u?.kind === 'sw') ring.position.set(xAt(C0 + u.i), 0.03, MID.z);
    },
    click(u) {
      if (u.kind === 'laptop') {
        S.opened = true;
        changed();
        return 'into';
      }
      flip(kAt(u.i), up[kAt(u.i)] ? 0 : 1);
      stats.flips++;
      drawPlate();
      changed();
    },
    snap() {
      for (const k of moving) {
        tilt[k] = up[k] ? -0.5 : 0.5;
        place(k);
      }
      moving.clear();
      levers.instanceMatrix.needsUpdate = true;
    },
    tick(dt, reduce) {
      if (!field.visible) return;
      clock += dt;
      // A working chip never sits still.
      if (S.busy && !reduce && clock > 0.09) {
        clock = 0;
        for (let j = 0; j < 26; j++) {
          const k = Math.floor(r() * N);
          if (Math.floor(k / COLS) !== HOME.row && !underPlate(k)) flip(k, up[k] ? 0 : 1);
        }
      }
      if (!moving.size) return;
      for (const k of moving) {
        const to = up[k] ? -0.5 : 0.5;
        tilt[k] += (to - tilt[k]) * Math.min(1, dt * 16);
        if (Math.abs(to - tilt[k]) < 0.004) (tilt[k] = to), moving.delete(k);
        place(k);
      }
      levers.instanceMatrix.needsUpdate = true;
    },
  };
  drawPlate();
  return api;
}
