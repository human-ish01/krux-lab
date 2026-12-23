// An old hotel lift, seen from inside. Every floor it passes is one row of an AI. The cabin and one
// landing are modelled and lit in Blender (tools/stage/lift.py); the landing is used again for every
// floor, and its light really sweeps through the cabin as it goes by.
//
//   put({ at, top, word, note, mood })    stand still on a floor. mood: '' or 'blame'
//   go(floor, ms)                         ride there
//   tag(word, note)                       what the passenger's card says. note 'folds' counts the floors

import * as THREE from 'three';
import { add, lerp, V } from '../kit.js';
import { INK, line, MONO, paperTex, RED, SANS, SOFT } from './ink.js';
import { dark, loadRoom, mirrorRoom, roomMaterial } from './stage.js';

let got;
export const loadLift = () => (got ||= import('./lift/data.js').then((d) => Promise.all([
  loadRoom({ bin: d.cabin, colour: d.cabinC, lights: [d.cabinL0, d.cabinL1] }), loadRoom({ bin: d.landing, colour: d.landingC, lights: [d.landingL0] }),
])));
const S10 = 10, tri = (x) => Math.max(0, 1 - Math.abs(x));
const smooth = (k) => k * k * k * (k * (6 * k - 15) + 10); // starts and stops gently

export function liftSet(scene, { changed, R }) {
  dark(scene);
  const G = new THREE.Group(), S = { at: 1, top: 4, word: '', note: '', mood: '', busy: false };
  scene.add(G);
  scene.background = new THREE.Color(0x020202);
  let t = 0, ride = null, open = 0, swing = 0, pull = 0, was = 0, red = 0, room, hall, cabin, floors = [], needle, gates = [], shades = [], tall = null;
  const lamp = new THREE.PointLight(0xffe2b8, 0, 0, 0), front = new THREE.DirectionalLight(0xffd9a4, 0);
  lamp.position.set(0, 23, 14);
  front.position.set(0, 16, -30);
  scene.add(lamp, front, front.target);

  // ---------- the passenger's card, on two strings ----------
  const hang = new THREE.Group(), W = 0.50, H = 0.30;
  const face = paperTex(W, H, (g, w, h) => paint(g, w, h), '#f1e6cb');
  const card = add(hang, new THREE.PlaneGeometry(W * S10, H * S10), new THREE.MeshStandardMaterial({ map: face, roughness: 0.9, side: THREE.DoubleSide, envMapIntensity: 0.3 }), 0, -5.0, 0, false);
  for (const s of [-1, 1]) add(hang, new THREE.CylinderGeometry(0.018, 0.018, 3.62, 6), new THREE.MeshStandardMaterial({ color: 0xcdbb94, roughness: 1 }), s * 2.0, -1.75, 0, false);
  hang.position.set(0, 19.2, 1.4);
  G.add(hang);
  function paint(g, w, h) {
    g.strokeStyle = S.mood ? 'rgba(179,33,27,.8)' : 'rgba(60,42,24,.7)';
    g.lineWidth = 5;
    g.strokeRect(18, 18, w - 36, h - 36);
    for (const s of [0.1, 0.9]) (g.fillStyle = '#2a211a'), g.beginPath(), g.arc(w * s, 34, 9, 0, 7), g.fill();
    if (!S.word) return;
    const n = S.note === 'folds' ? Math.round(S.at) : 0, note = S.note === 'folds' ? (n ? `folded ${n} time${n === 1 ? '' : 's'}` : 'not folded yet') : S.note;
    line(g, w / 2, note ? h * 0.57 : h * 0.66, [[S.word, { f: 'sans', s: 118, w: 700, c: S.mood ? RED : INK }]], { align: 'center', fit: w - 90 });
    if (note) line(g, w / 2, h * 0.84, [[note, { f: 'sans', s: 46, w: 550, c: SOFT }]], { align: 'center', fit: w - 80 });
  }

  const api = {
    G, full: true, near: 0.4, far: 260, s: S, tags: [], shots: {}, ready: null,
    floor: () => 0.6,
    put({ at = 1, top = 4, word = '', note = '', mood = '', gate = 0 } = {}) {
      Object.assign(S, { at, top, word, note, mood, busy: false });
      ride = null;
      open = gate;
      was = 0;
      face.redraw();
      show();
    },
    tag(word, note = '', mood = S.mood) {
      Object.assign(S, { word, note, mood });
      face.redraw();
    },
    gate(v) { S.gate = v; },
    go(to, ms = 2600) {
      ride = { a: S.at, b: to, t: 0, ms };
      S.busy = true;
    },
    snap() {
      if (ride) (S.at = ride.b), (ride = null);
      S.busy = false;
      swing = pull = 0;
      red = +!!S.mood;
      show();
    },
    tick(dt, reduce) {
      t += reduce ? 0 : dt;
      if (ride) {
        ride.t += dt * 1000;
        const k = reduce ? 1 : Math.min(1, ride.t / ride.ms);
        S.at = lerp(ride.a, ride.b, smooth(k));
        if (S.note === 'folds') face.redraw();
        if (k >= 1) (S.at = ride.b), (ride = null), (S.busy = false), changed();
      }
      // The card swings when the lift starts and stops.
      const v = dt ? Math.min(6, Math.max(-6, (S.at - was) / dt)) : 0;
      was = S.at;
      pull += (-swing * 34 - pull * 1.6 + (ride ? v * 0.35 : 0) * Math.sin(t * 9)) * Math.min(dt, 0.04);
      swing += pull * Math.min(dt, 0.04);
      red = lerp(red, +!!S.mood, Math.min(1, dt * 2.5));
      show();
    },
  };

  function show() {
    if (!room) return;
    const mid = Math.round(S.at), sweep = [0, 0, 0];
    floors.forEach((f, k) => {
      const n = mid + k - 1, up = (n - S.at) * hall.storey;
      f.g.position.y = up * S10;
      f.g.visible = n >= 1 && n <= S.top;
      if (f.n !== n) (f.n = n), f.plate.redraw(), f.edge.redraw();
      if (!f.g.visible) return;
      sweep[0] += tri((up + 1.3) / 1.3);
      sweep[1] += tri(up / 1.3);
      sweep[2] += tri((up - 1.3) / 1.3);
      f.m.glow[1].setRGB(1, 0.80, 0.55).multiplyScalar(0.35 * tri(up / 1.8));
    });
    const hum = 1 + (ride ? 0.05 * Math.sin(t * 31) * Math.sin(t * 17) : 0), c = new THREE.Color(1, 0.80, 0.55).lerp(new THREE.Color(1, 0.10, 0.06), red);
    cabin.glow[0].copy(c).multiplyScalar(0.52 * hum);
    sweep.forEach((w, k) => cabin.glow[k + 1].setRGB(1, 0.80, 0.56).multiplyScalar(w * 0.60));
    lamp.color.copy(c);
    lamp.intensity = 1.9 * hum;
    front.intensity = sweep[1] * 0.5;
    needle.rotation.z = (0.5 - (S.at - 0.5) / Math.max(1, S.top)) * Math.PI * 0.96;
    const wide = room.open[0] * S10 * (1 - 0.74 * open);
    gates[0].scale.set(wide, S10, S10);
    gates[1].scale.set(-wide, S10, S10);
    hang.rotation.set(swing * 0.05, 0, swing * 0.10 + 0.006 * Math.sin(t * 1.1));
    hang.visible = !!S.word;
  }

  const up = () => tall ?? innerWidth / innerHeight < 0.95;
  const C = (x, y, z) => V(x * S10, z * S10, -y * S10), shot = (p, q, pq, ms = 2400) => (a) => { tall = a < 0.95; const f = up() ? pq : q; return { t: C(...p), p: C(...f), ms }; };
  Object.assign(api.shots, {
    wide: shot([0, 0, 1.18], [0.10, -3.2, 1.34], [0.02, -4.6, 1.34]),
    tag: shot([0, -0.12, 1.42], [0.10, -1.65, 1.44], [0.02, -2.4, 1.44]),
    dial: shot([0.02, 0, 1.92], [0.34, -1.9, 1.42], [0.16, -2.7, 1.42]),
    corner: shot([0.10, 0, 1.20], [-0.72, -2.7, 1.62], [-0.60, -4.0, 1.60], 3000),
    out: shot([0, 2, 1.18], [0.02, -1.1, 1.30], [0.0, -2.0, 1.30], 3000),
  });

  api.ready = loadLift().then(([r2, h2]) => {
    room = r2;
    hall = h2;
    cabin = roomMaterial(room, { skin: 'if (tag == 1.) diffuseColor.rgb = vec3(.86, .80, .66);' });
    add(G, room.parts.still, cabin, 0, 0, 0, false).scale.setScalar(S10);
    const metal = roomMaterial(room, { plain: true, side: THREE.DoubleSide });
    const [dx, dy, dz] = room.dial, [ox] = room.open;
    needle = add(G, room.parts.needle, metal, dx * S10, dz * S10, -dy * S10 + 0.16, false);
    needle.scale.setScalar(S10);
    gates = [-1, 1].map((s) => add(G, room.parts.gate, metal, s * ox * S10, 0, 0.10, false));
    const shade = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.35, 0.75) });
    floors = [0, 1, 2].map(() => {
      const g = new THREE.Group(), f = { g, n: NaN };
      f.m = roomMaterial(hall, { skin: 'if (tag == 2.) diffuseColor.rgb *= vec3(1.1, .96, .72);', late: 'if (floor(vMR.z * 255. + .5) == 2.) outgoingLight += vec3(.72, .46, .20) * .55 * (.75 + .5 * sN(vWR * 1.3));' });
      f.m.glow[0].setRGB(1, 0.74, 0.44).multiplyScalar(0.92);
      add(g, hall.parts.still, f.m, 0, 0, 0, false).scale.setScalar(S10);
      add(g, hall.parts.shade, shade, 0, 0, 0, false).scale.setScalar(S10);
      const [px, py, pz] = hall.plate, [ex, ey, ez] = hall.edge;
      f.plate = paperTex(0.44, 0.21, (q, w, h) => ((q.fillStyle = '#1c1712'), q.fillRect(0, 0, w, h), (q.fillStyle = '#f2d58c'), (q.font = `700 190px ${SANS}`), (q.textAlign = 'center'), q.fillText(f.n > 0 ? f.n : '', w / 2, h / 2 + 68)), '#1c1712');
      f.edge = paperTex(0.9, 0.24, (q, w, h) => (q.clearRect(0, 0, w, h), (q.fillStyle = 'rgba(240,226,190,.82)'), (q.font = `700 210px ${MONO}`), (q.textAlign = 'center'), q.fillText(f.n > 0 ? 'ROW ' + f.n : '', w / 2, h / 2 + 74)));
      add(g, new THREE.PlaneGeometry(4.4, 2.1), new THREE.MeshBasicMaterial({ map: f.plate, color: 0xd8d0c0 }), px * S10, pz * S10, -py * S10, false);
      add(g, new THREE.PlaneGeometry(9, 2.4), new THREE.MeshBasicMaterial({ map: f.edge, transparent: true, color: 0x8d8574 }), ex * S10, ez * S10, -ey * S10 + 0.02, false);
      G.add(g);
      document.fonts?.ready.then(() => (f.plate.redraw(), f.edge.redraw()));
      return f;
    });
    show();
    mirrorRoom(R, scene, V(0, 14, 12), { blur: 0.03, hide: [hang] });
    scene.environmentIntensity = 0.8;
    document.fonts?.ready.then(() => face.redraw());
    face.redraw();
    changed();
  });
  return api;
}
