// Three small boards wired together: the smallest network that can do XOR.
// Boards A and B read the same two switches. Each one ends in a snap switch:
// it sends +1 if its needle is right of zero and −1 if not. Board C reads those
// two answers. All arithmetic is live; one notch is 1 µA.

import * as THREE from 'three';
import { add, INK, M, MONO, SANS, TEAL, tex, V, wire, woodTex } from '../kit.js';

export const CORNERS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
export const XOR = [-1, 1, 1, -1];
// What each board is asked to answer at the four switch settings above.
export const JOBS = {
  A: { t: [1, 1, 1, -1], say: 'yes, unless both switches are down' },
  B: { t: [-1, 1, 1, 1], say: 'yes, unless both switches are up' },
  C: { t: XOR, say: 'yes, only when A and B both say yes' },
};
const MAX = 30;
const clamp = (v) => Math.max(-MAX, Math.min(MAX, Math.round(v)));
const snap1 = (v) => (v > 0 ? 1 : -1);

export function trioSet(scene, { changed, stats }) {
  const G = new THREE.Group();
  scene.add(G);
  const black = M({ color: 0x111214, roughness: 0.45, metalness: 0.1 });
  const chrome = M({ color: 0xdddddd, roughness: 0.18, metalness: 1 });
  add(G, new THREE.BoxGeometry(136, 3, 84), M({ map: woodTex(9), roughness: 0.62 }), 0, -1.5, 0, false);

  const lampOff = new THREE.Color(0xa1a1aa), lampOn = new THREE.Color(TEAL);
  const S = { x: [-1, -1], A: { w: [0, 0], b: 0 }, B: { w: [0, 0], b: 0 }, C: { w: [0, 0], b: 0 }, on: 'ABC' };
  const pick = [];

  // two switches
  const levers = [];
  add(G, new THREE.BoxGeometry(11, 2.4, 22), black, -56, 1.2, 0);
  [-5, 5].forEach((z, i) => {
    const g = new THREE.Group();
    g.position.set(-56, 2.4, z);
    G.add(g);
    add(g, new THREE.CylinderGeometry(1.7, 1.7, 0.6, 6), chrome, 0, 0.3, 0);
    const lev = new THREE.Group();
    lev.position.y = 0.8;
    g.add(lev);
    add(lev, new THREE.CylinderGeometry(0.38, 0.6, 4.6, 16), chrome, 0, 2.3, 0);
    add(lev, new THREE.SphereGeometry(0.62, 16, 12), chrome, 0, 4.6, 0);
    g.userData = { kind: 'sw', i };
    pick.push(g);
    levers.push(lev);
  });

  function board(id, x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    G.add(g);
    const PW = 42, PD = 21;
    add(g, new THREE.BoxGeometry(PW, 2.4, PD), black, 0, 1.2, 0);
    const knobAt = [[-14.5, -3.6], [-5, -3.6], [-9.75, 5.6]];
    const names = id === 'C' ? ['from A', 'from B', 'bias'] : ['switch 1', 'switch 2', 'bias'];
    const face = tex(PW * 20, PD * 20, (c) => {
      c.fillStyle = '#0d0d0f';
      c.fillRect(0, 0, PW * 20, PD * 20);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      knobAt.forEach(([kx, kz], i) => {
        const cx = (kx + PW / 2) * 20, cy = (kz + PD / 2) * 20;
        c.strokeStyle = c.fillStyle = '#eee';
        for (let v = -30; v <= 30; v += 5) {
          const a = (v / 30) * 2.356;
          c.lineWidth = v % 15 === 0 ? 3 : 1.6;
          c.beginPath();
          c.moveTo(cx + Math.sin(a) * 58, cy - Math.cos(a) * 58);
          c.lineTo(cx + Math.sin(a) * 69, cy - Math.cos(a) * 69);
          c.stroke();
        }
        c.font = `500 15px ${MONO}`;
        c.fillStyle = '#a1a1aa';
        c.fillText(names[i], cx, cy + 73);
      });
      c.fillStyle = '#fafafa';
      c.font = `600 44px ${SANS}`;
      c.fillText(id, 36, 38);
    });
    add(g, new THREE.PlaneGeometry(PW - 0.3, PD - 0.3), M({ map: face, roughness: 0.5 }), 0, 2.42, 0, false).rotation.x = -Math.PI / 2;
    const knobs = knobAt.map(([kx, kz], i) => {
      const kg = new THREE.Group();
      kg.position.set(kx, 2.4, kz);
      g.add(kg);
      const k = new THREE.Group();
      kg.add(k);
      add(k, new THREE.CylinderGeometry(2.25, 2.4, 2.4, 32), M({ color: 0x1b1b1f, roughness: 0.35, metalness: 0.2 }), 0, 1.4, 0);
      add(k, new THREE.BoxGeometry(0.4, 0.14, 2), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 2.66, -1.1, false);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(3, 0.22, 8, 40, Math.PI * 1.3), new THREE.MeshBasicMaterial({ color: TEAL, transparent: true, opacity: 0 }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.4;
      kg.add(ring);
      kg.userData = { kind: 'knob', id, i };
      pick.push(kg);
      return { k, ring };
    });
    // meter
    const mt = tex(600, 440, (c) => {
      c.fillStyle = '#fbf9f4';
      c.fillRect(0, 0, 600, 440);
      c.strokeStyle = c.fillStyle = '#222';
      c.lineWidth = 5;
      c.beginPath();
      c.arc(300, 400, 290, -Math.PI / 2 - 0.8, -Math.PI / 2 + 0.8);
      c.stroke();
      c.font = `600 56px ${MONO}`;
      c.textAlign = 'center';
      c.fillText('−', 130, 330);
      c.fillStyle = '#0d9488';
      c.fillText('+', 470, 330);
    });
    add(g, new THREE.BoxGeometry(15, 1.6, 11.6), M({ color: 0x27272a, roughness: 0.4 }), 11, 3, -3.2);
    add(g, new THREE.PlaneGeometry(13.8, 10.2), M({ map: mt, roughness: 0.7 }), 11, 3.84, -3.2, false).rotation.x = -Math.PI / 2;
    const piv = new THREE.Group();
    piv.position.set(11, 4, -3.2 + 4.3);
    g.add(piv);
    add(piv, new THREE.BoxGeometry(0.22, 0.1, 6.6), M({ color: INK }), 0, 0, -3.3, false);
    // the snap switch: a lamp that is either on or off
    const lampM = M({ color: 0xf4f4f5, roughness: 0.2, emissive: TEAL, emissiveIntensity: 0 });
    add(g, new THREE.CylinderGeometry(2, 2, 0.8, 24), chrome, 14, 2.8, 7);
    add(g, new THREE.SphereGeometry(1.7, 28, 18), lampM, 14, 4, 7);
    const lt = tex(320, 80, (c) => {
      c.fillStyle = '#0d0d0f';
      c.fillRect(0, 0, 320, 80);
      c.fillStyle = '#a1a1aa';
      c.font = `500 34px ${MONO}`;
      c.fillText(id === 'C' ? 'final answer' : 'snap: yes/no', 8, 52);
    });
    add(g, new THREE.PlaneGeometry(9.6, 2.4), new THREE.MeshBasicMaterial({ map: lt, toneMapped: false }), 6.2, 2.46, 7, false).rotation.x = -Math.PI / 2;
    return { g, knobs, piv, lampM, x, z, wd: [0, 0, 0], needle: 0 };
  }
  const B = { A: board('A', -18, -22), B: board('B', -18, 22), C: board('C', 40, 0) };

  const W = { x1: [], x2: [], A: [], B: [] };
  for (const id of ['A', 'B']) {
    const b = B[id];
    W.x1.push(wire(G, V(-50.5, 1.8, -5), V(b.x - 14.5, 2.6, b.z - 9.8), 0x3f3f46, 7));
    W.x2.push(wire(G, V(-50.5, 1.8, 5), V(b.x - 5, 2.6, b.z - 9.8), 0x71717a, 8));
  }
  W.A.push(wire(G, V(B.A.x + 16, 3.4, B.A.z + 7), V(B.C.x - 14.5, 2.6, B.C.z - 9.8), 0x3f3f46, 9, 0.28));
  W.B.push(wire(G, V(B.B.x + 16, 3.4, B.B.z + 7), V(B.C.x - 5, 2.6, B.C.z - 9.8), 0x71717a, 12, 0.28));

  const needleOf = (id, x = S.x) => {
    if (id === 'C') {
      const a = snap1(needleOf('A', x)), b = snap1(needleOf('B', x));
      return S.C.w[0] * a + S.C.w[1] * b + S.C.b;
    }
    const q = S[id];
    return q.w[0] * x[0] + q.w[1] * x[1] + q.b;
  };
  const spin = (id, i, d) => {
    const r = B[id].knobs[i].ring;
    r.material.color.set(d > 0 ? TEAL : 0x71717a);
    r.material.opacity = 1;
    r.scale.x = d > 0 ? -1 : 1;
  };
  // Boards that are not on stage yet, and the wires that would lead to them.
  const showBoards = () => {
    for (const id of 'ABC') B[id].g.visible = S.on.includes(id);
    ['A', 'B'].forEach((id, k) => {
      W.x1[k].visible = W.x2[k].visible = S.on.includes(id);
      W[id].forEach((m) => (m.visible = S.on.includes(id) && S.on.includes('C')));
    });
  };
  const api = {
    G,
    near: 1,
    far: 600,
    pick,
    tags: [
      ['Two switches', () => V(-56, 10, -8), 'switches'],
      ['Board A', () => V(-18, 7, -34), 'A'],
      ['Board B', () => V(-18, 7, 10), 'B'],
      ['Board C reads A and B', () => V(40, 7, -12), 'C'],
    ],
    shots: {
      wide: () => ({ t: V(0, 0, 4), p: V(0, 104, 88), fit: 142 }),
      A: () => ({ t: V(-24, 0, -18), p: V(-24, 56, 28), fit: 78 }),
      B: () => ({ t: V(-24, 0, 16), p: V(-24, 56, 62), fit: 78 }),
      C: () => ({ t: V(26, 0, 2), p: V(26, 60, 52), fit: 88 }),
    },
    state: () => ({ x: [...S.x], A: S.A, B: S.B, C: S.C, on: S.on }),
    needle: needleOf,
    out: (id, x) => snap1(needleOf(id, x)),
    score: () => CORNERS.map((x, k) => needleOf('C', x) * XOR[k] > 0),
    setX(x) {
      S.x = [...x];
      changed();
    },
    set(id, w, b) {
      S[id] = { w: w.map(clamp), b: clamp(b) };
      changed();
    },
    reset() {
      S.x = [-1, -1];
      for (const id of 'ABC') S[id] = { w: [0, 0], b: 0 };
      changed();
    },
    only(ids) {
      S.on = ids;
      showBoards();
      changed();
    },
    // One lesson for one board: the same four-case rule as before.
    learn(id, k) {
      const x = CORNERS[k], t = JOBS[id].t[k];
      S.x = [...x];
      const inp = id === 'C' ? [snap1(needleOf('A', x)), snap1(needleOf('B', x))] : x;
      const wrong = needleOf(id, x) * t <= 0;
      if (wrong) {
        S[id].w = S[id].w.map((w, i) => (spin(id, i, t * inp[i]), clamp(w + 10 * t * inp[i])));
        S[id].b = clamp(S[id].b + 10 * t);
        spin(id, 2, t);
      }
      changed();
      return wrong;
    },
    // Does this board answer its own job at all four switch settings?
    good: (id) => CORNERS.every((x, k) => snap1(needleOf(id, x)) === JOBS[id].t[k]),
    // A finished network, with every knob well away from its edge.
    solve() {
      S.on = 'ABC';
      showBoards();
      S.A = { w: [20, 20], b: 20 };
      S.B = { w: [-20, -20], b: 20 };
      S.C = { w: [20, 20], b: -20 };
      changed();
    },
    teachNow(id) {
      for (let r = 0; r < 12; r++) if (!CORNERS.filter((_, k) => api.learn(id, k)).length) break;
    },
    grab(u, dy, from) {
      if (u.kind !== 'knob') return;
      const q = S[u.id], v = clamp(from + dy * 0.3), old = u.i === 2 ? q.b : q.w[u.i];
      if (v === old) return;
      if (u.i === 2) q.b = v;
      else q.w[u.i] = v;
      stats.turns++;
      changed();
    },
    valueOf: (u) => (u.i === 2 ? S[u.id].b : S[u.id].w[u.i]),
    click(u) {
      if (u.kind !== 'sw') return;
      S.x[u.i] *= -1;
      stats.flips++;
      changed();
    },
    snap() {
      for (const id of 'ABC') B[id].wd = [...S[id].w, S[id].b];
    },
    tick(dt) {
      levers.forEach((l, i) => (l.rotation.z += ((S.x[i] > 0 ? 0.42 : -0.42) - l.rotation.z) * Math.min(1, dt * 16)));
      W.x1.forEach((m) => (m.emissiveIntensity = S.x[0] > 0 ? 0.5 : 0));
      W.x2.forEach((m) => (m.emissiveIntensity = S.x[1] > 0 ? 0.5 : 0));
      for (const id of 'ABC') {
        const b = B[id], q = [...S[id].w, S[id].b];
        b.knobs.forEach((kn, i) => {
          b.wd[i] += (q[i] - b.wd[i]) * Math.min(1, dt * 7);
          kn.k.rotation.y = (-b.wd[i] / MAX) * 2.356;
          if (kn.ring.material.opacity > 0) {
            kn.ring.material.opacity = Math.max(0, kn.ring.material.opacity - dt * 0.8);
            kn.ring.rotation.z += dt * (kn.ring.scale.x < 0 ? -1 : 1);
          }
        });
        const n = needleOf(id), to = Math.max(-1, Math.min(1, n / 40)) * 0.8;
        b.needle += (to - b.needle) * Math.min(1, dt * 9);
        b.piv.rotation.y = -b.needle;
        b.lampM.emissiveIntensity += ((n > 0 ? 1 : 0) - b.lampM.emissiveIntensity) * Math.min(1, dt * 14);
        b.lampM.color.copy(lampOff).lerp(lampOn, Math.min(1, b.lampM.emissiveIntensity));
      }
      const show = (id) => (S.on.includes(id) && S.on.includes('C') && needleOf(id) > 0 ? 0.6 : 0);
      W.A.forEach((m) => (m.emissiveIntensity = show('A')));
      W.B.forEach((m) => (m.emissiveIntensity = show('B')));
    },
  };
  return api;
}
