// A recording studio at night: a wall of lamps, a screen, a mixing desk with one big brass knob, and an electric piano.
// The room is imagined, modelled and lit in Blender (tools/stage/booth.py). The lamps, the screen, the knob with its
// scale and the 61 keys are drawn live, and the lamps and the screen really light the room.
//
//   put({ lamps, pick, dial, stop, screen, k, keys })
//     lamps    '' off, 'neurons' the 2,304 numbers on floor 21, 'ideas' the 16,384 sliders of the untangler
//     pick     the lamp the camera cares about: it gets a ring, and it follows the big knob
//     dial     '' a plain knob, 'neuron' or 'feature': what is written round it. stop: which of its three clicks it is on
//     screen   a drawing (g, w, h, s) for the screen. s.k runs 0 to 1 (or further)
//     keys     which of the twelve notes are held down in the middle of the keyboard

import * as THREE from 'three';
import { add, ease, lerp, tex, V } from '../kit.js';
import { DOUBT, FEATURE, LAMPS, NEURON, STRONG, SUSPECT } from '../mind7.js';
import { MONO, SANS } from './ink.js';
import { dark, loadRoom, mirrorRoom, roomMaterial } from './stage.js';

let got;
const load = () => (got ||= import('./booth/data.js').then((d) => loadRoom({ bin: d.booth, colour: d.boothC, lights: [d.boothL0, d.boothL1] })));
const S10 = 10, TURN = [-2.1, 0, 2.1];
const DIALS = { neuron: NEURON, feature: FEATURE };
export const LAMP_OF = { neuron: SUSPECT, feature: DOUBT };

export function boothSet(scene, { changed, R, sfx }) {
  dark(scene);
  scene.background = new THREE.Color(0x020203);
  const G = new THREE.Group(), S = { busy: false, k: 1, lamps: '', pick: -1, dial: '', stop: 1, keys: [], turned: new Set() };
  scene.add(G);
  let room, skin, tall = null, t = 0;
  const C = (x, y, z) => V(x * S10, z * S10, -y * S10), up = () => tall ?? innerWidth / innerHeight < 0.95;
  const lampL = new THREE.PointLight(0xffd9a0, 0, 0, 2), keyL = new THREE.PointLight(0xffe0b0, 0, 0, 2), face = new THREE.DirectionalLight(0xcfe0ff, 0);
  G.add(lampL, keyL, face, face.target);

  // ---------------------------------------------------------------- the wall of lamps
  // One square of little bulbs. Bright amber says a big plus, bright blue a big minus, a dull bulb says nearly nothing.
  const grid = { neurons: 48, ideas: 128 }, data = new Float32Array(128 * 128), field = new THREE.DataTexture(data, 128, 128, THREE.RedFormat, THREE.FloatType);
  field.minFilter = field.magFilter = THREE.NearestFilter;
  const wallM = new THREE.ShaderMaterial({
    uniforms: { uV: { value: field }, uN: { value: 48 }, uOn: { value: 0 }, uPick: { value: new THREE.Vector2(-9, -9) }, uT: { value: 0 }, uIdeas: { value: 0 } },
    vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);\n#include <logdepthbuf_vertex>\n}',
    fragmentShader: `#include <common>
      #include <logdepthbuf_pars_fragment>
      uniform sampler2D uV; uniform float uN, uOn, uT, uIdeas; uniform vec2 uPick; varying vec2 vU;
      void main() {
        #include <logdepthbuf_fragment>
        vec2 q = vec2(vU.x, 1. - vU.y) * uN, c = floor(q), f = fract(q) - .5; float v = texture2D(uV, (c + .5) / 128.).r * uOn, a = abs(v), d = length(f);
        float px = fwidth(q.x), bulb = 1. - smoothstep(.36 - px, .36 + px, d), core = exp(-d * d * 9.);
        vec3 tint = v > 0. ? vec3(1., .60, .18) : vec3(.20, .48, 1.);
        vec3 glass = vec3(.020, .021, .024) + vec3(.03) * smoothstep(.2, 0., length(f + vec2(.12, .14)));
        vec3 col = mix(vec3(.006), glass, bulb) + tint * a * (bulb * .55 + core * 1.1) + vec3(1., .9, .75) * bulb * core * max(0., a - .55) * 1.3;
        // Light spills on the neighbours of a very bright one.
        for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { if (i == 0 && j == 0) continue; vec2 n = c + vec2(float(i), float(j)); if (n.x < 0. || n.y < 0. || n.x >= uN || n.y >= uN) continue;
          float w = texture2D(uV, (n + .5) / 128.).r * uOn, r = length(q - n - .5); col += (w > 0. ? vec3(1., .55, .15) : vec3(.18, .42, 1.)) * max(0., abs(w) - .30) * .34 * exp(-r * r * .75); }
        float ring = length((q - uPick - .5) / (uIdeas > .5 ? 2.6 : 1.15)); col = mix(col, vec3(1.), .85 * smoothstep(.10, .04, abs(ring - .82)) * (.72 + .28 * sin(uT * 3.)));
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }`,
  });
  let on = 0, glow = 0;
  // Lamp brightness: the number's size against 40, bent so that small ones can still be told apart.
  const bright = (v, top) => Math.sign(v) * Math.min(1.5, Math.pow(Math.abs(v) / top, 1.05));
  const valueOf = () => (DIALS[S.dial] ? DIALS[S.dial].stops[S.stop] : null);
  function lamps() {
    const n = grid[S.lamps] || 48;
    data.fill(0);
    if (S.lamps === 'neurons') LAMPS.forEach((v, i) => { data[Math.floor(i / 48) * 128 + (i % 48)] = bright(v, 34); });
    if (S.lamps === 'ideas') STRONG.forEach((i) => { data[i] = 0.62; });
    if (S.lamps && S.pick >= 0) { const at = Math.floor(S.pick / n) * 128 + (S.pick % n); if (S.dial && LAMP_OF[S.dial] === S.pick) data[at] = S.dial === 'neuron' ? bright(valueOf(), 34) : [0.62, 1, 1.5][S.stop]; }
    glow = S.lamps === 'neurons' ? 0.55 : S.lamps === 'ideas' ? 0.10 + (S.dial === 'feature' ? S.stop * 0.22 : 0) : 0;
    wallM.uniforms.uN.value = n;
    wallM.uniforms.uIdeas.value = S.lamps === 'ideas' ? 1 : 0;
    wallM.uniforms.uPick.value.set(S.pick >= 0 && S.lamps ? S.pick % n : -99, S.pick >= 0 ? Math.floor(S.pick / n) : -99);
    field.needsUpdate = true;
  }

  // ---------------------------------------------------------------- the screen
  let draw_ = null, kGo = null, wasK = NaN, wasF = null;
  const screen = tex(1520, 940, (g, w, h) => { g.fillStyle = '#040506'; g.fillRect(0, 0, w, h); });
  function draw(force) {
    if (!force && S.k === wasK && draw_ === wasF) return;
    wasK = S.k; wasF = draw_;
    screen.redraw((g, w, h) => {
      const v = g.createLinearGradient(0, 0, 0, h);
      v.addColorStop(0, draw_ ? '#0b0f12' : '#050607'); v.addColorStop(1, draw_ ? '#07090b' : '#030405');
      g.fillStyle = v; g.fillRect(0, 0, w, h);
      draw_?.(g, w, h, { k: S.k, tall: up(), t });
    });
  }

  // ---------------------------------------------------------------- the big knob and its scale
  const knob = new THREE.Group(), plate = tex(900, 900, () => {});
  let turn = 0;
  const say = (v) => String(v).replace('-', '−');
  function scale() {
    const D = DIALS[S.dial];
    plate.redraw((g, w, h) => {
      g.fillStyle = '#0d0e10'; g.fillRect(0, 0, w, h);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const c = w / 2, r = 300;
      g.strokeStyle = 'rgba(236,230,214,.5)'; g.lineWidth = 5; g.beginPath(); g.arc(c, c, r, -Math.PI / 2 + TURN[0], -Math.PI / 2 + TURN[2]); g.stroke();
      TURN.forEach((a, i) => {
        const q = a - Math.PI / 2, hot = i === S.stop && D;
        g.strokeStyle = hot ? '#ffc46b' : 'rgba(236,230,214,.8)'; g.lineWidth = hot ? 12 : 8;
        g.beginPath(); g.moveTo(c + Math.cos(q) * (r - 14), c + Math.sin(q) * (r - 14)); g.lineTo(c + Math.cos(q) * (r + 26), c + Math.sin(q) * (r + 26)); g.stroke();
        if (!D) return;
        g.fillStyle = hot ? '#ffc46b' : '#e9e3d2'; g.font = `600 74px ${MONO}`;
        g.fillText(say(D.stops[i]), i === 1 ? c : c + Math.cos(q) * (r + 10) + (i ? 30 : -30), i === 1 ? c - r - 78 : c + Math.sin(q) * (r + 10) + 92);
      });
      g.fillStyle = 'rgba(236,230,214,.75)'; g.font = `600 46px ${SANS}`;
      g.fillText(S.dial === 'neuron' ? 'LAMP 1393' : S.dial === 'feature' ? 'IDEA 8249' : '', c, h - 62);
    });
  }
  {
    const brass = new THREE.MeshStandardMaterial({ color: 0xb98a3e, roughness: 0.24, metalness: 1 }), black = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.4, metalness: 0.1 });
    const skirt = [[0, 0], [1.02, 0], [1.05, 0.05], [1.02, 0.12], [0.86, 0.17], [0.80, 0.22], [0.78, 0.86], [0.74, 0.93], [0.66, 0.95], [0, 0.95]].map(([a, b]) => new THREE.Vector2(a, b));
    add(knob, new THREE.LatheGeometry(skirt, 96), brass, 0, 0, 0, false);
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, r = add(knob, new THREE.BoxGeometry(0.045, 0.56, 0.05), brass, Math.sin(a) * 0.785, 0.53, Math.cos(a) * 0.785, false); r.rotation.y = a; }
    add(knob, new THREE.CylinderGeometry(0.56, 0.56, 0.02, 64), black, 0, 0.956, 0, false);
    add(knob, new THREE.BoxGeometry(0.075, 0.03, 0.40), new THREE.MeshStandardMaterial({ color: 0xfff6e2, roughness: 0.4, emissive: 0xffd9a0, emissiveIntensity: 0.5 }), 0, 0.965, -0.38, false);
    knob.userData = { kind: 'knob' };
  }

  // ---------------------------------------------------------------- the keys: C to C, five octaves
  const keys = [], WHITE = [0, 2, 4, 5, 7, 9, 11], piano = new THREE.Group();
  const press = new Float32Array(61);
  let held = [], tapped = new Map();
  function makeKeys() {
    const [kx, ky, kz, kw] = room.keys, w = kw / 36, ivory = () => new THREE.MeshStandardMaterial({ color: 0xe9e4d6, roughness: 0.28, emissive: 0x0d9488, emissiveIntensity: 0 }), ebony = () => new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.3, emissive: 0x0d9488, emissiveIntensity: 0 });
    for (let i = 0; i < 61; i++) {
      const o = Math.floor(i / 12), n = i % 12, white = WHITE.indexOf(n), g = new THREE.Group();
      const x = white >= 0 ? (o * 7 + white + 0.5) * w : (o * 7 + WHITE.indexOf(n - 1) + 1 + { 1: -0.10, 3: 0.10, 6: -0.13, 8: 0, 10: 0.13 }[n]) * w;
      const [sx, sy, sz] = white >= 0 ? [w * 0.94, 0.022, 0.150] : [w * 0.54, 0.020, 0.095];
      g.position.copy(C(kx - kw / 2 + x, ky + 0.158, kz)); // hinged at the back
      add(g, new THREE.BoxGeometry(sx * S10, sy * S10, sz * S10), white >= 0 ? ivory() : ebony(), 0, (white >= 0 ? -0.011 : 0.001) * S10, (0.158 - (white >= 0 ? 0.079 : 0.107)) * S10 + (white >= 0 ? 0 : 0), false);
      g.children[0].userData = { kind: 'key', i };
      keys.push(g);
      piano.add(g);
    }
    G.add(piano);
  }

  const api = {
    G, full: true, near: 0.2, far: 160, s: S, tags: [], shots: {}, ready: null, pick: [knob, piano],
    floor: () => 0,
    put({ lamps: l = '', pick = -1, dial = '', stop = DIALS[dial]?.home ?? 1, screen: f = null, k = 1, keys: h = [] } = {}) {
      api.onStop = api.onKey = null;
      const dialled = dial !== S.dial || stop !== S.stop;
      Object.assign(S, { lamps: l, pick, dial, stop, k, busy: false });
      draw_ = f; kGo = null; held = h; tapped.clear();
      if (l) lamps(); else glow = 0;
      if (dialled) scale();
      draw(true);
    },
    screen(f, k = S.k) { draw_ = f; S.k = k; kGo = null; S.busy = false; draw(true); },
    go(k, ms = 1600, lin = false) { kGo = { from: S.k, to: k, t: 0, ms, lin }; S.busy = true; },
    redraw: () => draw(true),
    hold(h) { held = h; },
    // Click the knob on to one of its three stops.
    stop(i) {
      i = Math.max(0, Math.min(2, i));
      if (!DIALS[S.dial] || i === S.stop) return;
      S.stop = i;
      sfx?.('detent', 1);
      lamps(); scale();
      api.onStop?.(i);
      changed();
    },
    valueOf: () => S.stop,
    grab(u, dy, from) { if (u.kind === 'knob') api.stop(Math.round(from + dy / 60)); },
    click(u) {
      if (u.kind === 'knob') api.stop((S.stop + 1) % 3);
      if (u.kind === 'key') { tapped.set(u.i, t + 0.5); sfx?.('note', 1, u.i); api.onKey?.(u.i % 12); changed(); }
    },
    snap() {
      if (kGo) (S.k = kGo.to), (kGo = null);
      S.busy = false; on = S.lamps ? 1 : 0; turn = TURN[S.stop];
      for (let i = 0; i < 61; i++) press[i] = held.includes(i % 12) && i >= 24 && i < 36 ? 1 : 0;
      draw(); place();
    },
    tick(dt, reduce) {
      t += reduce ? 0 : dt;
      if (kGo) {
        kGo.t += dt * 1000;
        const q = Math.min(1, kGo.t / kGo.ms);
        S.k = lerp(kGo.from, kGo.to, kGo.lin ? q : ease(q));
        if (q >= 1) (S.k = kGo.to), (kGo = null), (S.busy = false), changed();
        draw();
      }
      const f = reduce ? 1 : Math.min(1, dt * 4);
      on = lerp(on, S.lamps ? 1 : 0, f);
      turn = lerp(turn, TURN[S.stop], reduce ? 1 : Math.min(1, dt * 12));
      for (let i = 0; i < 61; i++) {
        const down = (held.includes(i % 12) && i >= 24 && i < 36) || (tapped.get(i) || 0) > t;
        press[i] = lerp(press[i], +down, reduce ? 1 : Math.min(1, dt * 22));
      }
      place();
    },
  };
  let shine = 0;
  function place() {
    wallM.uniforms.uOn.value = on;
    wallM.uniforms.uT.value = t;
    knob.children.length && (knob.userData.turn = turn);
    if (inner) inner.rotation.y = -turn;
    keys.forEach((g, i) => { g.rotation.x = press[i] * 0.055; g.children[0].material.emissiveIntensity = press[i] * (WHITE.includes(i % 12) ? 0.55 : 1.4); });
    if (!skin) return;
    shine = lerp(shine, glow * on, 0.12);
    const g = skin.glow;
    g[0].setRGB(1, 0.78, 0.46).multiplyScalar(1.0);
    g[1].setRGB(1, 0.80, 0.52).multiplyScalar(0.95);
    g[2].setRGB(1, 0.72, 0.42).multiplyScalar(0.62);
    g[3].setRGB(0.95, 0.66, 0.42).multiplyScalar(0.9 * shine);
    g[4].setRGB(0.62, 0.86, 0.95).multiplyScalar(draw_ ? 0.34 : 0.03);
    g[5].setRGB(0.24, 0.72, 0.70).multiplyScalar(0.55);
  }
  let inner = null;
  const shot = (p, q, pq = q, ms = 2600, pp = p) => (a) => { tall = a < 0.95; return { t: C(...(up() ? pp : p)), p: C(...(up() ? pq : q)), ms }; };
  Object.assign(api.shots, {
    wide: shot([0.02, -0.4, 1.42], [0.30, -5.0, 1.66], [0.12, -5.25, 1.75], 2800, [-0.05, -0.6, 1.40]),
    lamps: shot([-0.74, 0, 1.80], [-0.66, -3.0, 1.76], [-0.74, -3.9, 1.80]),
    pair: shot([0.10, 0, 1.72], [0.12, -3.9, 1.74], [0.10, -5.2, 1.76]),
    suspect: shot([-1.38, 0, 1.63], [-1.32, -0.95, 1.64], [-1.38, -1.15, 1.66]),
    idea: shot([-0.82, 0, 1.79], [-0.80, -0.62, 1.79], [-0.82, -0.72, 1.80]),
    screen: shot([1.02, 0, 1.80], [1.02, -2.34, 1.80], [1.02, -4.00, 1.80], 2400, [1.02, 0, 1.66]),
    room: shot([1.00, 0, 1.72], [0.72, -2.9, 1.72], [1.02, -3.8, 1.72]),
    knob: shot([1.12, -1.20, 0.90], [1.10, -2.02, 1.62], [1.12, -2.25, 1.90]),
    desk: shot([1.0, -0.6, 1.31], [0.92, -4.90, 2.30], [1.05, -5.1, 2.35], 2600, [1.05, -0.6, 1.52]),
    piano: shot([-1.06, -3.18, 0.83], [-1.04, -3.86, 1.26], [-1.06, -3.98, 1.48]),
    keys: shot([-1.06, -3.22, 0.80], [-1.06, -3.62, 1.09], [-1.06, -3.70, 1.18]),
    corner: shot([-0.3, -1.2, 1.15], [2.0, -4.4, 1.85], [1.3, -4.9, 1.9], 3000),
  });
  api.ready = load().then((r) => {
    room = r;
    skin = roomMaterial(room);
    add(G, room.parts.still, skin, 0, 0, 0, false).scale.setScalar(S10);
    const quad = (corners, m) => {
      const [a, b, c] = corners.map((p) => C(...p)), d = b.clone().add(c).sub(a), q = new THREE.BufferGeometry().setFromPoints([a, b, d, c]);
      q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); q.setIndex([0, 1, 2, 0, 2, 3]); q.computeVertexNormals();
      return add(G, q, m, 0, 0, 0, false);
    };
    const [px, py, pz, ps] = room.panel, h = ps / 2;
    quad([[px - h, py, pz - h], [px + h, py, pz - h], [px - h, py, pz + h]], wallM);
    quad(room.screen, new THREE.MeshBasicMaterial({ map: screen, toneMapped: false }));
    quad(room.plate, new THREE.MeshStandardMaterial({ map: plate, roughness: 0.55, metalness: 0.1, emissive: 0xffffff, emissiveMap: plate, emissiveIntensity: 0.35 }));
    const [x, y, z, a] = room.knob;
    inner = new THREE.Group();
    while (knob.children.length) inner.add(knob.children[0]);
    knob.add(inner);
    knob.position.copy(C(x, y, z)); knob.rotation.x = a; knob.scale.setScalar(1.02);
    G.add(knob);
    makeKeys();
    lampL.position.copy(C(0.75, -1.05, 1.32)); lampL.intensity = 130;
    keyL.position.copy(C(-1.06, -3.10, 1.22)); keyL.intensity = 42;
    face.position.copy(C(0.4, -4, 2.4)); face.target.position.copy(C(0, -1, 0.9)); face.intensity = 0.22;
    place();
    mirrorRoom(R, scene, V(6, 14, 20), { blur: 0.05 });
    scene.environmentIntensity = 0.6;
    scale(); lamps(); draw(true);
    document.fonts?.ready.then(() => (scale(), draw(true)));
    api.snap();
    changed();
  });
  return api;
}
