// The room where knobs get asked questions. Modelled and lit in Blender (tools/stage/room.py);
// the lamp is live, so its shadows swing with it.
//
//   bring(k)     sit knob number k on the chair      nudge()    turn it a hair and read the meter
//   line(list)   a line-up on the shelf              ask(n)     the two questions, one card at a time
//   meter(v, words)   point the needle

import * as THREE from 'three';
import { add, lerp, rng, tex, V } from '../kit.js';
import { halo } from './wild/look.js';
import { dark, loadRoom, mirrorRoom, roomMaterial, spotShadows } from './stage.js';

let got;
export const loadInterview = () => (got ||= import('./room/data.js').then((d) => loadRoom({ bin: d.bin, colour: d.colour, lights: [d.l0] })));
const S10 = 10, BIG = 2.5, MONO = '"Geist Mono", ui-monospace, monospace';
const num = (n) => Math.round(n).toLocaleString('en-US');
const C = (x, y, z) => V(x * S10, y * S10, -z * S10); // metres, z towards the back wall

export function roomSet(scene, { changed, R }) {
  dark(scene);
  const G = new THREE.Group(), S = { who: 0, asked: 0, lined: 0, meter: 0, words: ['HOW WRONG', ''], turn: 0, sweat: 0 };
  scene.add(G);
  const swing = new THREE.Group(), spot = new THREE.SpotLight(0xffdca8, 0, 0, 1.08, 0.32, 1.7), fill = new THREE.PointLight(0xffd6a0, 0, 40, 1.6), rim = new THREE.PointLight(0x9fc4ff, 0, 60, 1.5);
  spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048);
  spot.shadow.bias = -0.0012;
  spot.shadow.normalBias = 0.05;
  spot.shadow.radius = 4;
  spot.shadow.camera.near = 1;
  scene.add(fill, rim);
  let room, parts = {}, t = 0, needle = 0, push = 0, turnNow = 0, cardUp = [0, 0, 0], lineUp = 0;

  // ---------- the meter's face ----------
  const face = tex(640, 352, (g, w, h) => {
    g.fillStyle = '#efe6cf';
    g.fillRect(0, 0, w, h);
    const v = g.createRadialGradient(w / 2, h * 0.3, 40, w / 2, h / 2, w * 0.62);
    v.addColorStop(0, 'rgba(255,236,190,.35)');
    v.addColorStop(1, 'rgba(70,48,18,.55)');
    g.fillStyle = v;
    g.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h * 1.12, q = 268, A = (k) => -Math.PI / 2 + (k - 0.5) * 1.75;
    g.lineWidth = 16;
    g.strokeStyle = 'rgba(185,28,28,.9)';
    g.beginPath();
    g.arc(cx, cy, q + 12, A(0.72), A(1));
    g.stroke();
    g.strokeStyle = g.fillStyle = '#1c1917';
    for (let k = 0; k <= 20; k++) {
      const a = A(k / 20), l = k % 5 ? 14 : 28;
      g.lineWidth = k % 5 ? 3 : 5;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q);
      g.lineTo(cx + Math.cos(a) * (q + l), cy + Math.sin(a) * (q + l));
      g.stroke();
    }
    g.textAlign = 'center';
    g.font = `700 27px ${MONO}`;
    g.fillText(S.words[0], cx, 206);
    if (S.words[1]) (g.font = `700 50px ${MONO}`), g.fillText(S.words[1], cx, 262);
    const a = A(Math.max(0.01, Math.min(0.99, needle)));
    g.strokeStyle = '#b91c1c';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60);
    g.lineTo(cx + Math.cos(a) * (q + 8), cy + Math.sin(a) * (q + 8));
    g.stroke();
    g.fillStyle = '#1c1917';
    g.beginPath();
    g.arc(cx, h + 12, 44, 0, 7);
    g.fill();
  });
  // A card with a few words on it, standing on the table.
  const paper = (w, h, draw) => tex(w, h, (g, W, H) => {
    g.fillStyle = '#e9dfc6';
    g.fillRect(0, 0, W, H);
    const r = rng(W + H);
    for (let k = 0; k < 900; k++) (g.fillStyle = `rgba(${90 + r() * 60},${70 + r() * 40},30,${r() * 0.07})`), g.fillRect(r() * W, r() * H, 1 + r() * 26, 1);
    draw(g, W, H);
  });
  const tag = paper(420, 150, (g, w, h) => {
    g.fillStyle = '#1c1917';
    g.textAlign = 'center';
    g.font = `700 66px ${MONO}`;
    g.fillText(S.who ? 'No. ' + num(S.who) : '', w / 2, h / 2 + 24);
  });
  const Q = [['What came', 'into you?'], ['How wrong was', 'the one after you?'], ['Multiply.', '']];
  let said = ['', '', ''];
  const cards = Q.map((q, k) => paper(520, 340, (g, w, h) => {
    g.textAlign = 'center';
    g.fillStyle = '#44403c';
    g.font = '500 44px Geist, system-ui, sans-serif';
    g.fillText(q[0], w / 2, q[1] ? 74 : 98);
    g.fillText(q[1], w / 2, 126);
    g.fillStyle = k ? '#b91c1c' : '#0f766e';
    g.font = `700 112px ${MONO}`;
    g.fillText(said[k], w / 2, 270);
  }));
  // The height chart, painted on the wall behind the shelf.
  const chart = tex(1024, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.font = `600 30px ${MONO}`;
    for (let k = 0; k < 8; k++) {
      const y = h - 14 - k * 68;
      g.fillStyle = `rgba(225,220,205,${k % 2 ? 0.34 : 0.62})`;
      g.fillRect(0, y, w, k % 2 ? 2 : 4);
      if (k % 2 === 0 && k) g.fillText(k * 5 + ' cm', 14, y - 10), g.fillText(k * 5 + ' cm', w - 110, y - 10);
    }
  });

  const line = [];
  const ready = loadInterview().then((d) => {
    room = d;
    const still = roomMaterial(d, { shine: 1.1 }), hard = roomMaterial(d, { plain: true });
    parts.m = still;
    const shell = add(G, d.parts.still, still, 0, 0, 0, true);
    shell.scale.setScalar(S10);
    // The lamp hangs from the ceiling and swings about that point.
    const L = d.lamp, top = 2.75;
    swing.position.copy(C(L[0], top, L[1]));
    G.add(swing);

    const hang = (g, m, sh) => {
      const o = add(swing, g, m, 0, (L[2] - top) * S10, 0, sh);
      o.scale.setScalar(S10);
      return o;
    };
    // These two were modelled in place at the origin, so they only need hanging.
    parts.lamp = hang(d.parts.lamp, hard, false);
    parts.tin = hang(d.parts.tin, new THREE.MeshStandardMaterial({ color: 0xffe9c4, emissive: 0xffc46a, emissiveIntensity: 1.5, roughness: 0.5, side: THREE.DoubleSide }), false);
    parts.bulb = hang(d.parts.bulb, new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.9, 2.3) }), false);
    const glow = halo(0xffc070, 9, 0.5);
    glow.position.y = (L[2] - top) * S10 - 0.3;
    swing.add(glow);
    spot.position.set(0, (L[2] - top) * S10 + 0.1, 0);
    spot.target.position.set(0, -top * S10, 0);
    swing.add(spot, spot.target);
    // Dust in the lamp's light.
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 15.5, 17.5, 64, 1, true), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: (parts.air = { value: 0 }) },
      vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vP, vN, vE; void main() { vP = position; vN = normalMatrix * normal; vec4 e = modelViewMatrix * vec4(position, 1.); vE = -e.xyz; gl_Position = projectionMatrix * e;\n#include <logdepthbuf_vertex>\n}',
      fragmentShader: `#include <common>
        #include <logdepthbuf_pars_fragment>
        uniform float uT; varying vec3 vP, vN, vE;
        float h(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float n(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h(i), h(i + vec3(1, 0, 0)), f.x), mix(h(i + vec3(0, 1, 0)), h(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h(i + vec3(0, 0, 1)), h(i + vec3(1, 0, 1)), f.x), mix(h(i + vec3(0, 1, 1)), h(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
        void main() {
          #include <logdepthbuf_fragment>
          float face = pow(abs(dot(normalize(vN), normalize(vE))), 1.6), y = (vP.y + 8.75) / 17.5; float s = n(vP * .45 + vec3(uT * .12, uT * -.05, 0.)) * .7 + n(vP * 1.4 - uT * .1) * .3;
          gl_FragColor = vec4(vec3(1., .78, .46) * face * smoothstep(0., .5, y) * (.35 + .9 * y * y) * (.35 + s) * .085, 1.); }`,
    }));
    cone.position.y = (L[2] - top) * S10 - 9;
    cone.frustumCulled = false;
    swing.add(cone);
    // Light behind the door.
    parts.pane = add(G, d.parts.pane, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 0.86, 0.5) }), 0, 0, 0, false);
    parts.mirror = add(G, d.parts.mirror, new THREE.MeshStandardMaterial({ color: 0x0b0f10, roughness: 0.12, metalness: 0.85, envMapIntensity: 0.8 }), 0, 0, 0, false);
    [parts.pane, parts.mirror].forEach((o) => o.scale.setScalar(S10));
    // The suspect.
    const seat = d.seat;
    parts.who = new THREE.Group();
    const k = add(parts.who, d.parts.knob, hard, 0, 0, 0, true);
    k.scale.setScalar(S10 * BIG);
    parts.who.position.copy(C(...[seat[0], seat[2], seat[1]]));
    G.add(parts.who);
    // The line-up on the shelf.
    for (let j = 0; j < 7; j++) {
      const o = add(G, d.parts.knob, hard, 0, 0, 0, true);
      o.scale.setScalar(S10 * 1.7);
      o.position.copy(C(d.shelf[0] + (j - 3) * 0.215, d.shelf[2], d.shelf[1]));
      line.push(o);
    }
    const w = add(G, new THREE.PlaneGeometry(15.6, 7.2), new THREE.MeshStandardMaterial({ map: chart, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), d.shelf[0] * S10, d.shelf[2] * S10 + 3.65, -(d.back - 0.004) * S10, false);
    parts.chart = w;
    // Meter, name card, the two questions.
    const [mx, my, mt, mr] = d.meter, M = new THREE.Group();
    M.position.copy(C(mx, mt, my));
    M.rotation.y = mr;
    add(M, new THREE.PlaneGeometry(2.05, 1.13), new THREE.MeshStandardMaterial({ map: face, roughness: 0.6, emissive: 0xffffff, emissiveMap: face, emissiveIntensity: 0.30 }), 0, 0.98, 0.725, false);
    G.add(M);
    const card = (map, w2, h2, x, z, lean) => {
      const o = new THREE.Group(), a = add(o, new THREE.BoxGeometry(w2, h2, 0.02), [0, 1, 2, 3, 4, 5].map((s) => new THREE.MeshStandardMaterial(s === 4 ? { map, roughness: 0.95 } : { color: 0xcabf9f, roughness: 0.95 })), 0, h2 / 2, 0, true), b = add(o, new THREE.BoxGeometry(w2, h2, 0.02), new THREE.MeshStandardMaterial({ color: 0xcabf9f, roughness: 0.95 }), 0, h2 / 2, -0.42, true);
      a.rotation.x = -lean;
      b.rotation.x = lean;
      o.position.copy(C(x, d.table + 0.001, z));
      G.add(o);
      return o;
    };
    parts.tag = card(tag, 1.55, 0.56, 0.015, 0.30, 0.28);
    parts.cards = cards.map((m, j) => card(m, 1.95, 1.28, [-0.27, -0.045, 0.18][j], [-0.02, -0.06, -0.10][j], 0.24));
    G.updateMatrixWorld(true);
    G.traverse((o) => o.isMesh && (o.frustumCulled = false));
    spotShadows(G);
    document.fonts?.ready.then(() => [face, tag, chart, ...cards].forEach((m) => m.redraw()));
    lit();
    show();
    // The lamp was modelled at the origin with its wire going up: check it hangs right, then let the room reflect itself.
    mirrorRoom(R, scene, C(0, 1.25, -0.4), { blur: 0.02, hide: [parts.who, cone] });
    scene.environmentIntensity = 0.9;
    changed();
  });
  function lit() {
    const g = parts.m.glow, f = S.sweat;
    g[0].setRGB(1, 0.80, 0.56).multiplyScalar(1.9);
    g[1].setRGB(1, 0.76, 0.44).multiplyScalar(0.75);
    g[2].setRGB(0.55, 0.74, 1).multiplyScalar(0.22 + 0.9 * lineUp);
    spot.intensity = 760 * (1 + f * 0.25);
    fill.position.copy(C(0, 0.95, -0.9));
    fill.intensity = 2.4;
    rim.position.copy(C(-0.5, 1.75, 1.5));
    rim.intensity = 5 + 30 * lineUp;
  }
  function show() {
    if (!room) return;
    parts.who.visible = S.who > 0;
    parts.tag.visible = S.who > 0 && !S.asked;
    line.forEach((o, k) => (o.visible = k < S.lined));
    parts.chart.visible = S.lined > 0;
    parts.cards.forEach((c, k) => (c.visible = S.asked > k));
    tag.redraw();
    face.redraw();
  }
  const api = {
    G,
    full: true,
    near: 0.2,
    far: 200,
    ready,
    s: S,
    tags: [],
    shots: {
      wide: (a) => (a < 1 ? { t: C(0.02, 0.98, 0.3), p: C(0.62, 1.55, -2.45), ms: 2600 } : { t: C(0.12, 0.98, 0.3), p: C(0.78, 1.45, -1.95), ms: 2600 }),
      seat: (a) => (a < 1 ? { t: C(0.08, 0.86, 0.35), p: C(0.06, 1.12, -1.45) } : { t: C(0.12, 0.85, 0.35), p: C(0.10, 1.08, -0.78) }),
      face: (a) => (a < 1 ? { t: C(0, 0.83, 0.7), p: C(-0.10, 1.0, -0.55) } : { t: C(0.03, 0.83, 0.7), p: C(-0.10, 0.96, -0.12) }),
      meter: (a) => (a < 1 ? { t: C(0.2, 0.86, 0.1), p: C(0.18, 1.02, -1.15) } : { t: C(0.24, 0.85, 0.1), p: C(0.16, 0.99, -0.62) }),
      line: (a) => (a < 1 ? { t: C(-0.30, 1.10, 1.7), p: C(-0.25, 1.22, -1.85) } : { t: C(-0.28, 1.12, 1.7), p: C(-0.10, 1.25, -0.35) }),
      desk: (a) => (a < 1 ? { t: C(-0.12, 0.86, 0.1), p: C(-0.10, 1.14, -1.75) } : { t: C(-0.03, 0.85, 0.1), p: C(-0.02, 1.08, -0.80) }),
      cards: (a) => (a < 1 ? { t: C(-0.04, 0.86, 0.1), p: C(-0.02, 1.12, -1.5) } : { t: C(-0.13, 0.84, 0.1), p: C(-0.12, 1.10, -0.98) }),
    },
    bring(k, words, v) {
      Object.assign(S, { who: k, asked: 0, lined: 0, turn: 0 });
      push = 1;
      if (words) api.meter(v ?? S.meter, words);
      show();
    },
    // A hair of a turn. The needle moves by what really happened, drawn bigger so you can see it.
    nudge(by = 1) {
      S.turn += 0.5 * by;
      S.sweat = 1;
    },
    meter(v, words) {
      S.meter = v;
      if (words) S.words = words;
      if (room) face.redraw();
    },
    line(n) {
      Object.assign(S, { lined: n, who: 0, asked: 0 });
      show();
    },
    // answers: what each card says. n of them are on the table.
    ask(n, answers = said) {
      said = answers;
      S.asked = n;
      cards.forEach((c) => c.redraw());
      show();
    },
    snap() {
      needle = S.meter;
      turnNow = S.turn;
      cardUp = cardUp.map((_, k) => +(S.asked > k));
      lineUp = +(S.lined > 0);
      push = 0;
      if (room) face.redraw(), lit();
    },
    tick(dt, reduce) {
      t += reduce ? 0 : dt;
      if (!room) return;
      const was = needle, k = Math.min(1, dt * 4);
      swing.rotation.z = Math.sin(t * 1.25) * 0.055 * (reduce ? 0 : 1);
      swing.rotation.x = Math.sin(t * 1.03 + 1) * 0.028 * (reduce ? 0 : 1);
      parts.air.value = t;
      needle = lerp(needle, S.meter, k);
      if (Math.abs(needle - was) > 0.0006) face.redraw();
      turnNow = lerp(turnNow, S.turn, Math.min(1, dt * 6));
      push = lerp(push, 0, Math.min(1, dt * 5));
      lineUp = lerp(lineUp, +(S.lined > 0), Math.min(1, dt * 3));
      S.sweat = lerp(S.sweat, 0, dt * 1.2);
      parts.who.rotation.y = turnNow + Math.sin(t * 31) * 0.012 * S.sweat;
      parts.who.position.y = room.seat[2] * S10 + push * 2.2;
      cardUp = cardUp.map((v, j) => lerp(v, +(S.asked > j), Math.min(1, dt * 6)));
      parts.cards.forEach((c, j) => (c.position.y = room.table * S10 + (1 - cardUp[j]) * 1.6));
      line.forEach((o, j) => (o.rotation.y = Math.sin(j * 2.4) * 0.5 + Math.sin(t * 0.8 + j) * 0.03));
      lit();
    },
  };
  return api;
}
