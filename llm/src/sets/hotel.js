// A hotel room at Lake Tahoe, December 2012. A laptop on an upside-down waste bin, and four companies
// sending in what they will pay for three people. The room is imagined, modelled and lit in Blender
// (tools/stage/hotel.py). The rules are reported: bids by email, at least a million more each time,
// and it stopped at 44 million dollars.
//
//   put({ bid, left, done })    millions, how many companies are still in, and whether it is over

import * as THREE from 'three';
import { add, lerp, tex, V } from '../kit.js';
import { MONO, SANS } from './ink.js';
import { dark, loadRoom, mirrorRoom, roomMaterial } from './stage.js';

let got;
const load = () => (got ||= import('./hotel/data.js').then((d) => loadRoom({ bin: d.hotel, colour: d.hotelC, lights: [d.hotelL0, d.hotelL1] })));
const S10 = 10;

export function hotelSet(scene, { changed, R }) {
  dark(scene);
  scene.background = new THREE.Color(0x030304);
  const G = new THREE.Group(), S = { bid: 0, left: 4, done: false, busy: false };
  scene.add(G);
  let room, skin, tall = null, t = 0, flash = 0, sky;
  const page = tex(1236, 816, () => {});
  function screen() {
    page.redraw((g, w, h) => {
      g.fillStyle = '#f4f5f6'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#e3e6e8'; g.fillRect(0, 0, w, 92);
      g.fillStyle = '#52606a'; g.font = `600 40px ${SANS}`; g.fillText('Inbox', 60, 60);
      g.textAlign = 'right'; g.font = `500 36px ${SANS}`; g.fillText(S.done ? 'closed' : `${S.left} still bidding`, w - 60, 60);
      g.textAlign = 'center';
      g.fillStyle = S.done ? '#0f766e' : '#15191c';
      if (!S.bid) { g.font = `500 62px ${SANS}`; g.fillText('No bids yet.', w / 2, h * 0.58); }
      else {
        g.font = `700 230px ${MONO}`; g.fillText(`$${S.bid}M`, w / 2, h * 0.60);
        g.fillStyle = '#6b7780'; g.font = `500 50px ${SANS}`; g.fillText(S.done ? 'Stopped here.' : 'New bid. One hour to beat it.', w / 2, h * 0.78);
      }
      g.textAlign = 'left';
    });
  }
  // The lake at night: mountains, two casino towers, and their lights in the water.
  const view = tex(1400, 960, (g, w, h) => {
    const v = g.createLinearGradient(0, 0, 0, h * 0.6);
    v.addColorStop(0, '#04070f'); v.addColorStop(1, '#1a2136');
    g.fillStyle = v; g.fillRect(0, 0, w, h);
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 160; k++) (g.fillStyle = `rgba(255,255,255,${0.1 + r() * 0.5})`), g.fillRect(r() * w, r() * h * 0.42, 1.6, 1.6);
    for (const [y, c, a] of [[0.50, '#10172a', 70], [0.56, '#0a0f1c', 44]]) {
      g.fillStyle = c; g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x += 14) g.lineTo(x, h * y - a * (Math.sin(x / 170 + a) * 0.6 + Math.sin(x / 61 + a * 2) * 0.28 + Math.sin(x / 23) * 0.08 + 0.5));
      g.lineTo(w, h); g.fill();
    }
    g.fillStyle = '#060a13'; g.fillRect(0, h * 0.60, w, h);
    const lamp = (x, y, c, q) => { const o = g.createRadialGradient(x, y, 0, x, y, q); o.addColorStop(0, c); o.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = o; g.fillRect(x - q, y - q, q * 2, q * 2); };
    for (const [x, ww, hh, c] of [[330, 78, 176, '255,196,120'], [462, 58, 132, '255,120,96'], [980, 88, 198, '255,206,140']]) {
      g.fillStyle = '#0b0d16'; g.fillRect(x, h * 0.60 - hh, ww, hh);
      const nx = Math.round(ww / 7.5);
      for (let i = 0; i < nx; i++) for (let j = 0; j < hh / 8 - 1; j++) if (r() > 0.45) (g.fillStyle = `rgba(${c},${0.2 + r() * 0.7})`), g.fillRect(x + 3 + i * 7.4, h * 0.60 - hh + 5 + j * 8, 3.6, 4.2);
      lamp(x + ww / 2, h * 0.60 - hh - 4, `rgba(${c},.5)`, 54);
      lamp(x + ww / 2, h * 0.60 - hh * 0.4, `rgba(${c},.16)`, 150);
      // its light in the water: thin broken streaks that spread as they come closer
      for (let k = 0; k < 520; k++) {
        const q = r() ** 1.5, wide = ww * (0.5 + q * 0.7), L = 5 + r() * 26 * (0.4 + q);
        g.fillStyle = `rgba(${c},${0.17 * (1 - q) * (0.4 + r())})`;
        g.fillRect(x + ww / 2 + (r() + r() - 1) * wide * 0.8 - L / 2, h * 0.604 + q * h * 0.32, L, 1 + q * 1.6);
      }
    }
    for (let k = 0; k < 90; k++) lamp(r() * w, h * (0.585 + r() * 0.02), `rgba(255,${190 + r() * 50},${110 + r() * 80},.8)`, 4 + r() * 6);
  });

  const api = {
    G, full: true, near: 0.3, far: 200, s: S, tags: [], shots: {}, ready: null,
    floor: () => 0.5,
    put({ bid = 0, left = 4, done = false } = {}) { Object.assign(S, { bid, left, done, busy: false }); screen(); place(1); },
    raise(bid, left = S.left, done = false) { Object.assign(S, { bid, left, done }); flash = 1; screen(); },
    snap() { flash = 0; place(1); },
    tick(dt, reduce) { t += reduce ? 0 : dt; flash *= Math.exp(-dt * 3); place(); },
  };
  function place() {
    if (!skin) return;
    const g = skin.glow;
    g[0].setRGB(0.80, 0.92, 1).multiplyScalar(0.80 + 0.8 * flash);
    g[1].setRGB(1, 0.72, 0.42).multiplyScalar(0.78);
    g[2].setRGB(1, 0.74, 0.46).multiplyScalar(1.05);
    g[3].setRGB(0.34, 0.40, 0.72).multiplyScalar(0.46).add(new THREE.Color(1, 0.45, 0.22).multiplyScalar(0.05 + 0.02 * Math.sin(t * 1.7)));
    g[4].setRGB(1, 0.80, 0.58).multiplyScalar(0.36);
  }
  const C = (x, y, z) => V(x * S10, z * S10, -y * S10), up = () => tall ?? innerWidth / innerHeight < 0.95;
  const shot = (p, q, pq = q, ms = 2600, pp = p) => (a) => { tall = a < 0.95; return { t: C(...(up() ? pp : p)), p: C(...(up() ? pq : q)), ms }; };
  Object.assign(api.shots, {
    wide: shot([0.12, -0.8, 1.05], [-0.62, -4.5, 1.55], [-0.1, -6.2, 1.7]),
    table: shot([0.10, -1.0, 1.06], [0.02, -2.42, 1.40], [0.06, -2.9, 1.42]),
    screen: shot([0.10, -0.95, 1.145], [0.10, -1.72, 1.29], [0.09, -1.98, 1.32]),
  });
  api.ready = load().then((r) => {
    room = r;
    skin = roomMaterial(room);
    add(G, room.parts.still, skin, 0, 0, 0, false).scale.setScalar(S10);
    add(G, room.parts.shade, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.75, 1.22, 0.70), side: THREE.DoubleSide }), 0, 0, 0, false).scale.setScalar(S10);
    const [a, b, c] = room.screen.map((p) => C(...p)), d = b.clone().add(c).sub(a), q = new THREE.BufferGeometry().setFromPoints([a, b, d, c]);
    q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
    q.setIndex([0, 1, 2, 0, 2, 3]);
    add(G, q, new THREE.MeshBasicMaterial({ map: page, toneMapped: false, side: THREE.DoubleSide, color: 0xdfe6ea }), 0, 0, 0, false);
    const [wx, wy, wz, ww, wh] = room.window;
    sky = add(G, new THREE.PlaneGeometry(ww * S10 * 2.4, ww * S10 * 2.4 * 0.686), new THREE.MeshBasicMaterial({ map: view, toneMapped: false }), wx * S10, wz * S10 + 2, -wy * S10 - 14, false);
    void wh; void sky;
    place();
    mirrorRoom(R, scene, V(0, 13, 22), { blur: 0.05 });
    scene.environmentIntensity = 0.7;
    screen();
    document.fonts?.ready.then(screen);
    changed();
  });
  screen();
  return api;
}
