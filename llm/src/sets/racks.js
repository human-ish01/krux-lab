// A data hall full of graphics cards. One aisle is modelled and lit in Blender (tools/stage/racks.py): twelve
// racks a side, every sixth one for the network. The page lays copies of it side by side, as many as the
// story needs, and far away they become plain blocks. In this hall a rack holds six servers of eight cards.
// The cart at the front of the aisle holds loose cards, drawn live.
//
//   put({ cards, aisles })    cards on the cart (up to 33), and how many aisles of racks there are
//   grow(aisles, ms)          more aisles, appearing one after another

import * as THREE from 'three';
import { add, lerp, tex, V } from '../kit.js';
import { MONO, SANS } from './ink.js';
import { dark, loadRoom, mirrorRoom, roomMaterial } from './stage.js';

let got;
const load = () => (got ||= import('./racks/data.js').then((d) => loadRoom({ bin: d.racks, colour: d.racksC, lights: [d.racksL0] })));
const S10 = 10, REAL = 12; // aisles drawn in full; the rest are blocks
export const PER_RACK = 48, PER_AISLE = 20 * PER_RACK; // 24 racks an aisle, 4 of them for the network

export function racksSet(scene, { changed, R }) {
  dark(scene);
  scene.background = new THREE.Color(0x010102);
  const G = new THREE.Group(), S = { busy: false, cards: 0, aisles: 1 };
  scene.add(G);
  let room, skin, tall = null, t = 0, grow = null, shown = 1, copies = [], pitch = 4.8, len = 7.2, deep = 1;
  const amb = new THREE.HemisphereLight(0x8fa8c8, 0x101014, 0), key = new THREE.PointLight(0xe8f0ff, 0, 0, 2);
  // From high up, the far blocks need light from above to read as rows. Off while only real aisles show.
  const top = new THREE.DirectionalLight(0xd6e2ff, 0);
  G.add(amb, key, top, top.target);
  const C = (x, y, z) => V(x * S10, z * S10, -y * S10), up = () => tall ?? innerWidth / innerHeight < 0.95;

  // Where aisle number i stands: rows of COLS aisles side by side, then the next row further back.
  const COLS = 40, BACK = 10.5;
  const at = (i) => [(i % COLS) * pitch, Math.floor(i / COLS) * BACK];

  // ---------------------------------------------------------------- the far blocks
  const MAXB = 2000;
  const blockM = new THREE.MeshStandardMaterial({ color: 0x3a3f47, roughness: 0.6, metalness: 0.2, emissive: 0x0b0d11 });
  const trayM = new THREE.MeshStandardMaterial({ color: 0x9a7608, roughness: 0.6, emissive: 0x4a3804 });
  const stripM = new THREE.MeshBasicMaterial({ color: 0xdfe9ff, toneMapped: false });
  const rows = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), blockM, MAXB * 2);
  const trays = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), trayM, MAXB * 2);
  const strips = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), stripM, MAXB);
  [rows, trays, strips].forEach((m) => ((m.count = 0), (m.frustumCulled = false), G.add(m)));
  const floor = add(G, new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.85 }), 0, -0.25, 0, false);
  floor.rotation.x = -Math.PI / 2;
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Sc = new THREE.Vector3();
  function blocks(n) {
    const from = Math.min(n, REAL), k = Math.max(0, n - from);
    rows.count = trays.count = k * 2; strips.count = k;
    for (let j = 0; j < k; j++) {
      const [x, y] = at(from + j);
      for (const s of [-1, 1]) {
        const q = j * 2 + (s > 0);
        rows.setMatrixAt(q, M4.compose(P.copy(C(x + s * 1.5, y + len / 2, 1.1)), Q.identity(), Sc.set(1.8 * S10, 2.2 * S10, len * S10)));
        trays.setMatrixAt(q, M4.compose(P.copy(C(x + s * 1.2, y + len / 2, 2.62)), Q.identity(), Sc.set(0.3 * S10, 0.12, len * S10)));
      }
      strips.setMatrixAt(j, M4.compose(P.copy(C(x, y + len / 2, 3.07)), Q.identity(), Sc.set(3.2, 0.3, len * S10 * 0.92)));
    }
    [rows, trays, strips].forEach((m) => (m.instanceMatrix.needsUpdate = true));
    const [fx, fy] = at(Math.max(0, n - 1)), wx = Math.max(COLS, 1) * pitch, wy = Math.max(fy + BACK, BACK);
    floor.scale.set((Math.min(n, COLS) * pitch + 40) * S10, (wy + 40) * S10, 1);
    floor.position.copy(C((Math.min(n, COLS) * pitch) / 2 - pitch / 2, wy / 2 - 3, -0.025));
    void fx; void wx;
  }
  function real(n) {
    copies.forEach((c, i) => (c.visible = i + 1 < Math.min(n, REAL)));
  }

  // ---------------------------------------------------------------- the lights on the servers
  const LED = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshBasicMaterial({ toneMapped: false }), REAL * 240);
  LED.count = 0; LED.frustumCulled = false;
  G.add(LED);
  const ledAt = [];
  for (let a = 0; a < REAL; a++) for (const s of [-1, 1]) for (let k = 0; k < 12; k++) {
    if (k % 6 === 5) continue;
    for (let m = 0; m < 6; m++) ledAt.push([a, s, k, m]);
  }
  const ledC = new THREE.Color();
  function leds(n) {
    let q = 0;
    for (const [a, s, k, m] of ledAt) {
      if (a >= Math.min(n, REAL)) continue;
      const [x, y] = at(a), z = 0.15 + m * 0.271 + 0.24;
      LED.setMatrixAt(q, M4.compose(P.copy(C(x + s * 0.606, y + 0.30 + k * 0.6 + s * 0.235, z)), Q.identity(), Sc.setScalar(1)));
      q++;
    }
    LED.count = q;
    LED.instanceMatrix.needsUpdate = true;
  }
  function blink() {
    for (let q = 0; q < LED.count; q++) {
      const v = Math.sin(t * (3 + (q % 7)) + q * 1.7) > 0.2 ? 1 : 0.15;
      LED.setColorAt(q, (q % 11 === 0 ? ledC.setRGB(0.3, 1.6, 0.6) : ledC.setRGB(0.5, 1.0, 2.2)).multiplyScalar(v));
    }
    if (LED.instanceColor) LED.instanceColor.needsUpdate = true;
  }

  // ---------------------------------------------------------------- the cart: loose cards
  const card = new THREE.Group(), pcb = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x0f3b26, roughness: 0.55 }), 33);
  const lid = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xb8a46a, roughness: 0.28, metalness: 0.9 }), 33);
  [pcb, lid].forEach((m) => ((m.count = 0), (m.frustumCulled = false), card.add(m)));
  G.add(card);
  const sign = tex(900, 300, () => {});
  let signN = -1;
  function signDraw() {
    if (signN === S.cards) return;
    signN = S.cards;
    sign.redraw((g, w, h) => {
      g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#18181b'; g.textAlign = 'center';
      g.font = `700 120px ${MONO}`; g.fillText(String(S.cards), w / 2, 150);
      g.font = `500 52px ${SANS}`; g.fillStyle = '#52525b'; g.fillText(S.cards === 1 ? 'card' : 'cards', w / 2, 240);
    });
  }
  let cardT = 0, cardsFrom = 0;
  function cards() {
    if (!room) return;
    const [cx, cy, cz] = room.cart, n = S.cards;
    pcb.count = lid.count = n;
    for (let i = 0; i < n; i++) {
      const a = i % 6, b = Math.floor(i / 6), g = Math.max(0.001, Math.min(1, (cardT - (i < cardsFrom ? -9 : (i - cardsFrom) * 0.06)) / 0.25));
      const x = cx - 0.375 + a * 0.15, y = cy - 0.25 + b * 0.10, drop = (1 - g) * 0.25;
      pcb.setMatrixAt(i, M4.compose(P.copy(C(x, y, cz + 0.004 + drop)), Q.identity(), Sc.set(1.3, 0.06, 0.82).multiplyScalar(g)));
      lid.setMatrixAt(i, M4.compose(P.copy(C(x - 0.005, y, cz + 0.022 + drop)), Q.identity(), Sc.set(0.95, 0.28, 0.66).multiplyScalar(g)));
    }
    pcb.instanceMatrix.needsUpdate = lid.instanceMatrix.needsUpdate = true;
  }

  const api = {
    G, full: true, near: 0.3, far: 9000, s: S, tags: [], shots: {}, ready: null,
    floor: () => 0,
    put({ cards: n = 0, aisles = 1 } = {}) {
      Object.assign(S, { cards: n, aisles, busy: false });
      grow = null; shown = aisles; cardsFrom = n; cardT = 0;
      real(aisles); blocks(aisles); leds(aisles); cards(); signDraw();
    },
    load(n) { cardsFrom = S.cards; S.cards = n; cardT = 0; S.busy = true; signDraw(); },
    snap() {
      if (grow) (shown = grow.to), (grow = null), real(shown), blocks(shown), leds(shown);
      cardT = 99; cards(); cardsFrom = S.cards; S.busy = false;
    },
    grow(n, ms = 2600) { grow = { from: shown, to: n, t: 0, ms }; S.busy = true; S.aisles = n; },
    tick(dt, reduce) {
      t += reduce ? 0 : dt;
      if (grow) {
        grow.t += dt * 1000;
        const q = reduce ? 1 : Math.min(1, grow.t / grow.ms), n = Math.round(lerp(grow.from, grow.to, q * q));
        if (n !== shown) (shown = n), real(n), blocks(n), leds(n);
        if (q >= 1) (grow = null), (S.busy = false), changed();
      }
      if (S.busy && !grow) {
        cardT += dt;
        cards();
        if (cardT > (S.cards - cardsFrom) * 0.06 + 0.3) (S.busy = false), (cardsFrom = S.cards), changed();
      }
      blink();
      place();
    },
  };
  function place() {
    if (!skin) return;
    skin.glow[0].setRGB(0.92, 0.96, 1).multiplyScalar(1.7);
    skin.glow[1].setRGB(0.55, 0.75, 1).multiplyScalar(1.4 + 0.08 * Math.sin(t * 0.7));
    top.intensity = shown > REAL ? 1.6 : 0;
  }
  const shot = (p, q, pq = q, ms = 2600, pp = p) => (a) => { tall = a < 0.95; return { t: C(...(up() ? pp : p)), p: C(...(up() ? pq : q)), ms }; };
  Object.assign(api.shots, {
    aisle: shot([0, 5, 1.1], [0.15, -2.4, 1.55], [0.05, -3.4, 1.6]),
    cart: shot([1.35, -0.55, 0.92], [1.05, -3.0, 1.85], [1.2, -3.6, 2.2]),
    racks: shot([0.6, 1.2, 1.2], [-0.35, -0.6, 1.45], [-0.3, -1.4, 1.5]),
    high: shot([14, 12, 0], [-10, -16, 22], [-12, -24, 34], 3400),
    sky: shot([95, 110, 0], [8, -105, 125], [20, -190, 230], 4200),
  });
  api.ready = load().then((r) => {
    room = r;
    pitch = room.pitch; len = room.n * room.rack[0]; deep = room.rack[1];
    skin = roomMaterial(room);
    const hero = add(G, room.parts.still, skin, 0, 0, 0, false);
    hero.scale.setScalar(S10);
    for (let i = 1; i < REAL; i++) {
      const m = new THREE.Mesh(hero.geometry, skin), [x, y] = at(i);
      m.scale.setScalar(S10); m.position.copy(C(x, y, 0));
      G.add(m); copies.push(m);
    }
    const [cx, cy, cz] = room.cart;
    const s = add(G, new THREE.PlaneGeometry(2.4, 0.8), new THREE.MeshBasicMaterial({ map: sign, color: 0xc9c6bd, toneMapped: false }), ...C(cx, cy + 0.31, cz + 0.33).toArray(), false);
    s.rotation.y = 0;
    amb.intensity = 0.9;
    key.position.copy(C(1.55, -1.6, 2.6)); key.intensity = 160;
    top.position.copy(C(-60, -120, 300)); top.target.position.copy(C(95, 150, 0));
    place();
    mirrorRoom(R, scene, V(0, 14, 10), { blur: 0.05 });
    scene.environmentIntensity = 0.5;
    api.put({ cards: S.cards, aisles: S.aisles });
    document.fonts?.ready.then(() => ((signN = -1), signDraw()));
    void deep;
    changed();
  });
  return api;
}
