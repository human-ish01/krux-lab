// A student's bedroom at his parents' house, 2012. The computer on the floor is open, and two gaming
// cards go in. Then it stays on for six days and nights: the sun really crosses the room, because the
// room was lit once for each lamp and once for the sun (tools/stage/bedroom.py).
// The film does not know what the room looked like. The machine is right: two GTX 580s, 90 rounds, five to six days.
//
//   put({ cards, on, day, note })    cards: 0 to 2, day: 0 to 6      plug()    push in the next card
//   run(ms)                          leave it on for six days

import * as THREE from 'three';
import { add, lerp, tex, V } from '../kit.js';
import { MONO, SANS } from './ink.js';
import { dark, loadRoom, mirrorRoom, roomMaterial } from './stage.js';

let got;
const load = () => (got ||= import('./bedroom/data.js').then((d) => loadRoom({ bin: d.bedroom, colour: d.bedroomC, lights: [d.bedroomL0, d.bedroomL1] })));
export const DAYS = 6.36; // it starts one evening, and it is done on a morning, five and a half days later
const S10 = 10, ROUNDS = 90;
const bump = (x) => Math.max(0, Math.min(1, x));

export function bedroomSet(scene, { changed, R, sfx }) {
  dark(scene);
  scene.background = new THREE.Color(0x030304);
  const G = new THREE.Group(), S = { cards: 0, on: 0, day: 0.86, busy: false, note: '' };
  scene.add(G);
  let room, skin, cards = [], fans = [], tall = null, t = 0, run = null, plug = null, spin = 0, on = 0, sky, shown = '';
  const inside = new THREE.PointLight(0x9fc4ff, 0, 14, 1.6), key = new THREE.DirectionalLight(0xffe6c8, 0.5);
  key.position.set(20, 30, 40);
  scene.add(inside, key, key.target);

  const page = tex(1280, 730, () => {});
  function screen() {
    const r = Math.min(ROUNDS, Math.floor((S.day - 0.86) / (DAYS - 0.86) * ROUNDS)), id = `${S.on}|${r}|${S.note}`;
    if (id === shown) return;
    shown = id;
    page.redraw((g, w, h) => {
      g.fillStyle = S.on ? '#0b0f12' : '#020203';
      g.fillRect(0, 0, w, h);
      if (!S.on) return;
      g.fillStyle = '#5eead4';
      g.font = `600 44px ${MONO}`;
      g.fillText(r >= ROUNDS ? 'done.' : r > 0 || S.busy ? 'training…' : 'ready.', 70, 120);
      g.fillStyle = '#e8eef0';
      g.font = `700 190px ${MONO}`;
      g.fillText(String(Math.max(0, r)), 62, 360);
      const wide = g.measureText(String(Math.max(0, r))).width;
      g.fillStyle = '#7b8a90';
      g.font = `500 60px ${SANS}`;
      g.fillText(`of ${ROUNDS} rounds`, 90 + wide, 356);
      g.fillStyle = '#1c2629';
      g.fillRect(70, 450, w - 140, 26);
      g.fillStyle = '#14b8a6';
      g.fillRect(70, 450, (w - 140) * (r / ROUNDS), 26);
      g.fillStyle = '#7b8a90';
      g.font = `500 46px ${SANS}`;
      g.fillText('1.2 million photos, every round', 70, 570);
    });
  }
  // What is outside: houses across the street, and a sky that follows the clock.
  const view = tex(1024, 780, () => {});
  let seen = -1;
  const clock = () => S.day % 1; // 0 is midnight, 0.5 noon
  const sun = () => bump(Math.sin((clock() - 0.25) * 2 * Math.PI) * 1.5 + 0.12);
  function outside() {
    const s = sun(), id = Math.round(s * 24) + (clock() > 0.5 ? 100 : 0);
    if (id === seen) return;
    seen = id;
    const mix = (a, b, k) => a.map((v, i) => Math.round(lerp(v, b[i], k))), css = (c) => `rgb(${c})`, warm = bump(1 - Math.abs(s - 0.28) * 4);
    view.redraw((g, w, h) => {
      const v = g.createLinearGradient(0, 0, 0, h * 0.72);
      v.addColorStop(0, css(mix([7, 11, 26], [112, 160, 214], s)));
      v.addColorStop(1, css(mix(mix([22, 26, 44], [196, 214, 230], s), [244, 164, 104], warm * 0.75)));
      g.fillStyle = v;
      g.fillRect(0, 0, w, h);
      if (s < 0.1) for (let k = 0; k < 60; k++) (g.fillStyle = `rgba(255,255,255,${0.15 + (k % 5) * 0.1})`), g.fillRect((k * 197) % w, (k * 71) % (h * 0.5), 2, 2);
      const roof = css(mix([9, 10, 15], [92, 78, 74], s)), house = css(mix([13, 14, 21], [170, 152, 136], s)), tree = css(mix([5, 8, 9], [62, 84, 56], s));
      for (let k = 0; k < 5; k++) {
        const x = k * 236 - 70, y = h * 0.60 + (k % 2) * 16;
        g.fillStyle = house; g.fillRect(x, y, 190, h);
        g.fillStyle = roof; g.beginPath(); g.moveTo(x - 16, y); g.lineTo(x + 95, y - 82); g.lineTo(x + 206, y); g.fill();
        for (let i = 0; i < 2; i++) {
          const lit = (k * 3 + i) % 4 !== 0;
          g.fillStyle = s < 0.35 && lit ? `rgba(255,205,130,${0.95 - s})` : css(mix([18, 20, 30], [110, 130, 146], s));
          g.fillRect(x + 28 + i * 86, y + 38, 46, 56);
        }
      }
      g.fillStyle = tree;
      for (const [x, y, r] of [[110, 0.60, 88], [560, 0.63, 74], [960, 0.58, 110]]) for (let k = 0; k < 9; k++) (g.beginPath(), g.arc(x + Math.cos(k * 2.1) * r * 0.55, h * y + Math.sin(k * 1.7) * r * 0.45, r * 0.55, 0, 7), g.fill());
      g.fillRect(100, h * 0.6, 14, h); g.fillRect(556, h * 0.6, 12, h); g.fillRect(950, h * 0.6, 18, h);
      // The street is out of focus: we are looking at the room.
      g.filter = 'blur(9px) saturate(.8)';
      g.drawImage(g.canvas, 0, 0);
      g.filter = 'none';
    });
  }

  const api = {
    G, full: true, near: 0.3, far: 200, s: S, tags: [], shots: {}, ready: null,
    floor: () => 0.5,
    get round() { return Math.max(0, Math.min(ROUNDS, Math.floor((S.day - 0.86) / (DAYS - 0.86) * ROUNDS))); },
    put({ cards: n = 0, on: o = 0, day = 0.86, note = '' } = {}) {
      Object.assign(S, { cards: n, on: o, day, note, busy: false });
      run = plug = null;
      on = o;
      shown = '';
      place();
    },
    plug() {
      if (S.cards >= 2) return;
      plug = { k: S.cards, t: 0, hit: false };
      S.busy = true;
      place();
    },
    power(v) { S.on = v; shown = ''; },
    run(ms = 12000) { run = { t: 0, ms, a: S.day }; S.busy = true; },
    snap() {
      if (plug) (plug = null), S.cards++;
      if (run) (run = null), (S.day = DAYS);
      S.busy = false;
      on = S.on;
      place();
    },
    tick(dt, reduce) {
      t += reduce ? 0 : dt;
      if (plug) {
        plug.t += dt * 1000;
        if (plug.t > 900 && !plug.hit) (plug.hit = true), sfx('impact', 0.5);
        if (plug.t >= 1300 || reduce) (S.cards = plug.k + 1), (plug = null), (S.busy = false), changed();
      }
      if (run) {
        run.t += dt * 1000;
        const k = reduce ? 1 : Math.min(1, run.t / run.ms);
        S.day = lerp(run.a, DAYS, k);
        if (k >= 1) (run = null), (S.busy = false), changed();
      }
      on = lerp(on, S.on, reduce ? 1 : Math.min(1, dt * 3));
      spin += dt * (run ? 34 : 13) * on;
      place();
    },
  };

  function place() {
    screen();
    outside();
    if (!skin) return;
    cards.forEach((c, k) => {
      const p = plug?.k === k ? Math.min(1, plug.t / 900) : k < S.cards ? 1 : 0, e = p * p * (3 - 2 * p), out = 1 - e;
      c.visible = p > 0;
      const s = room.slots[k], a = room.turn;
      // It comes in from the open side, straight along its slot.
      const q = V(s[0] * S10, s[2] * S10, -s[1] * S10), dir = V(-Math.sin(-a), 0, Math.cos(-a));
      c.position.copy(q).addScaledVector(dir, out * 4.2).add(V(0, out * 0.5, 0));
      c.rotation.set(Math.PI / 2, a, 0, 'YXZ');
      fans[k].rotation.y = spin * (1 + k * 0.07);
    });
    const s = sun(), low = bump(1 - Math.abs(s - 0.42) * 2.1) * (clock() < 0.5 ? 1 : 0.55), g = skin.glow;
    g[0].setRGB(0.55, 0.86, 0.92).multiplyScalar(0.42 * on);
    g[1].setRGB(1, 0.72, 0.42).multiplyScalar(1.75 * (1 - bump(s * 1.6)));
    g[2].setRGB(0.45, 0.95, 0.88).multiplyScalar((0.55 + 0.10 * Math.sin(t * 3.1)) * on * Math.min(1, S.cards) + 0.62);
    g[3].setRGB(1, 0.80, 0.56).multiplyScalar(0.95 * low);
    g[4].setRGB(lerp(0.10, 0.86, s), lerp(0.15, 0.93, s), lerp(0.34, 1, s)).multiplyScalar(0.46 + 0.59 * s);
    g[5].setRGB(1, 0.72, 0.45).multiplyScalar(1.05 * (1 - s));
    inside.intensity = 2.2 * on + 0.9;
    key.intensity = 0.25 + 0.9 * s;
    sky.material.color.setScalar(0.55 + 0.5 * s);
  }

  const C = (x, y, z) => V(x * S10, z * S10, -y * S10), up = () => tall ?? innerWidth / innerHeight < 0.95;
  const shot = (p, q, pq = q, ms = 2600, pp = p) => (a) => { tall = a < 0.95; return { t: C(...(up() ? pp : p)), p: C(...(up() ? pq : q)), ms }; };
  Object.assign(api.shots, {
    wide: shot([-0.02, -0.4, 0.92], [1.15, -3.5, 1.50], [1.75, -4.9, 1.75]),
    box: shot([-0.95, -0.80, 0.29], [-1.17, -1.46, 0.47], [-1.15, -1.47, 0.52]),
    cards: shot([-0.94, -0.77, 0.31], [-1.12, -1.26, 0.43], [-1.12, -1.34, 0.46]),
    screen: shot([0.15, -0.28, 1.06], [0.32, -1.48, 1.22], [0.20, -1.62, 1.44]),
    night: shot([0.05, -0.35, 1.12], [0.85, -3.0, 1.42], [1.35, -3.95, 1.62]),
  });

  api.ready = load().then((r) => {
    room = r;
    skin = roomMaterial(room, { skin: 'if (tag == 1.) diffuseColor.rgb = vec3(0.);' });
    add(G, room.parts.still, skin, 0, 0, 0, false).scale.setScalar(S10);
    const metal = roomMaterial(room, { plain: true, side: THREE.DoubleSide });
    cards = [0, 1].map(() => {
      const g = new THREE.Group(), turn = new THREE.Group();
      turn.add(g);
      add(g, room.parts.card, metal, 0, 0, 0, false).scale.setScalar(S10);
      const f = add(g, room.parts.fan, metal, room.fan[0] * S10, room.fan[2] * S10, -room.fan[1] * S10, false);
      f.scale.setScalar(S10);
      const hold = new THREE.Group();
      hold.add(f);
      f.position.set(0, 0, 0);
      hold.position.set(room.fan[0] * S10, room.fan[2] * S10, -room.fan[1] * S10);
      hold.rotation.x = Math.PI / 2;
      f.rotation.set(-Math.PI / 2, 0, 0);
      const spinner = new THREE.Group();
      hold.add(spinner);
      spinner.add(f);
      g.add(hold);
      fans.push(spinner);
      g.rotation.z = 0;
      G.add(turn);
      const yaw = new THREE.Group();
      yaw.rotation.y = room.turn;
      G.add(yaw);
      yaw.add(turn);
      return turn;
    });
    // The cards live in a frame that is turned like the computer, so their places are turned back.
    cards.forEach((c, k) => {
      const inv = new THREE.Matrix4().makeRotationY(-room.turn), s = room.slots[k], p = V(s[0] * S10, s[2] * S10, -s[1] * S10).applyMatrix4(inv);
      room.slots[k] = [p.x / S10, -p.z / S10, p.y / S10];
    });
    room.turn = 0;
    const [sx, sy, sz, sw, sh] = room.screen, [wx, wy, wz, ww, wh] = room.window;
    add(G, new THREE.PlaneGeometry(sw * S10, sh * S10), new THREE.MeshBasicMaterial({ map: page, toneMapped: false }), sx * S10, sz * S10, -sy * S10 + 0.01, false);
    sky = add(G, new THREE.PlaneGeometry(ww * S10 * 2.3, wh * S10 * 2.3), new THREE.MeshBasicMaterial({ map: view, toneMapped: false }), wx * S10, wz * S10 + 1.2, -wy * S10 - 9, false);
    inside.position.copy(C(-0.84, -1.05, 0.40));
    place();
    mirrorRoom(R, scene, V(0, 12, 20), { blur: 0.05 });
    scene.environmentIntensity = 0.7;
    document.fonts?.ready.then(() => ((shown = ''), screen()));
    changed();
  });
  return api;
}
