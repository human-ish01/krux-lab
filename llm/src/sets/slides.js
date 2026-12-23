// A small lab at night. On the desk, a light table with 64 slides: the 64 windows of a network's first
// row. They are real knobs. 'own' is a small network of ours, saved while it learned from this film's
// photographs (tools/alexnet/windows.py). 'alex' is AlexNet's first row.
// Beside it, the experiment of 1958: a projector, a screen, and one cell of a cat's brain on an
// oscilloscope. The cell here is a model with the behaviour Hubel and Wiesel wrote down: it only
// answers a moving edge, and only at one angle.
// The room is modelled and lit in Blender (tools/stage/slides.py).
//
//   put({ show, at, pick, table, screen, angle, push, scope })    lay out the lab
//   train(ms)         let 'own' learn, from static     lift(i)     pick up one slide
//   pushIn(ms)        push a glass slide into the projector. Its edge crosses the screen

import * as THREE from 'three';
import { add, lerp, tex, V } from '../kit.js';
import { firstRow, portrait } from '../eye/index.js';
import { dark, loadRoom, mirrorRoom, roomMaterial } from './stage.js';

let got, grown;
const loadLab = () => (got ||= import('./slides/data.js').then((d) => loadRoom({ bin: d.slides, colour: d.slidesC, lights: [d.slidesL0, d.slidesL1] })));
export const ownWindows = () => (grown ||= import('../eye/own.js').then((m) => m.own()));
const S10 = 10, N = 8, GAP = 0.1, HOLE = 0.060;
export const BEST = 58; // degrees. The one angle this cell likes

export function slidesSet(scene, { changed, R, sfx }) {
  dark(scene);
  scene.background = new THREE.Color(0x020303);
  const G = new THREE.Group(), S = { show: 'alex', at: 1, pick: -1, table: 1, screen: 0, angle: 0, push: 0, busy: false, fired: 0 };
  scene.add(G);
  let room, skin, tall = null, t = 0, own = null, alex = null, run = null, pushing = null, lift = 0, table = 0, light = 0, rate = 0, trace = new Float32Array(180), acc = 0, mounts, prints, up, beam, gate, heat = 0;
  const atlas = new THREE.DataTexture(new Uint8Array(88 * 88 * 4).fill(255), 88, 88);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.magFilter = THREE.NearestFilter;
  const single = new THREE.DataTexture(new Uint8Array(11 * 11 * 4).fill(255), 11, 11);
  single.colorSpace = THREE.SRGBColorSpace;

  // Blend between two saved moments of the real training run.
  function windows() {
    if (S.show === 'alex') return alex?.w;
    if (!own) return null;
    const p = S.at * (own.steps.length - 1), a = Math.floor(p), b = Math.min(own.steps.length - 1, a + 1), f = p - a, w = new Float32Array(64 * 363);
    for (let i = 0; i < w.length; i++) w[i] = own.w[a][i] * (1 - f) + own.w[b][i] * f;
    return w;
  }
  function draw() {
    const w = windows(), d = atlas.image.data;
    if (!w) return;
    for (let i = 0; i < 64; i++) {
      const p = portrait(w, i), r = Math.floor(i / N), c = i % N;
      for (let y = 0; y < 11; y++) d.set(p.subarray(y * 44, y * 44 + 44), ((87 - r * 11 - y) * 88 + c * 11) * 4);
      if (i === S.pick) for (let y = 0; y < 11; y++) single.image.data.set(p.subarray(y * 44, y * 44 + 44), (10 - y) * 44);
    }
    atlas.needsUpdate = single.needsUpdate = true;
  }

  // The screen: a round of light, and the shadow of the edge of a glass slide on its way in.
  const U = { uOn: { value: 0 }, uAng: { value: 0 }, uAt: { value: -1 }, uDots: { value: 0 } };
  const cloth = new THREE.ShaderMaterial({
    uniforms: U, toneMapped: false,
    vertexShader: 'varying vec2 q;\n#include <common>\n#include <logdepthbuf_pars_vertex>\nvoid main() { q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);\n#include <logdepthbuf_vertex>\n}',
    fragmentShader: `varying vec2 q; uniform float uOn, uAng, uAt, uDots;\n#include <common>\n#include <logdepthbuf_pars_fragment>
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {\n#include <logdepthbuf_fragment>
        float r = length(q), spot = 1. - smoothstep(.80, .86, r);
        vec2 n = vec2(cos(uAng), sin(uAng));
        float d = dot(q, n) - uAt, glass = smoothstep(.012, -.012, d), edge = exp(-pow(d / .017, 2.)) + .35 * exp(-pow((d - .035) / .02, 2.));
        float v = spot * (1. - .10 * glass) * (1. - .86 * edge * step(-.99, uAt)) * (.90 + .10 * (1. - r));
        if (uDots > 0.) v *= 1. - .88 * (1. - smoothstep(.060, .075, length(q - vec2(.22, -.12))));
        v = v * uOn + .012;
        v *= .97 + .03 * h(floor(gl_FragCoord.xy * .5));
        gl_FragColor = vec4(vec3(1., .95, .84) * v * .92, 1.);\n#include <colorspace_fragment>\n}`,
  });
  // The green trace. Every spike is one time the cell fires.
  const face = tex(256, 256, () => {});
  function scope() {
    face.redraw((g, w, h) => {
      g.fillStyle = '#04100a';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(90,200,140,.16)';
      g.lineWidth = 1;
      for (let k = 1; k < 8; k++) (g.beginPath(), g.moveTo((k * w) / 8, 0), g.lineTo((k * w) / 8, h), g.moveTo(0, (k * h) / 8), g.lineTo(w, (k * h) / 8), g.stroke());
      for (const [lw, a] of [[9, 0.16], [4, 0.4], [1.8, 1]]) {
        g.strokeStyle = `rgba(120,255,170,${a})`;
        g.lineWidth = lw;
        g.beginPath();
        trace.forEach((v, k) => g[k ? 'lineTo' : 'moveTo']((k / (trace.length - 1)) * w, h * 0.62 - v * h * 0.44));
        g.stroke();
      }
    });
  }

  const api = {
    G, full: true, near: 0.3, far: 220, s: S, tags: [], shots: {}, ready: null, pick: null,
    floor: () => 0.6,
    get right() { return own ? lerp(own.right[Math.floor(S.at * (own.right.length - 1))], own.right[Math.min(own.right.length - 1, Math.floor(S.at * (own.right.length - 1)) + 1)], (S.at * (own.right.length - 1)) % 1) : 0.25; },
    get step() { return own ? own.steps[Math.round(S.at * (own.steps.length - 1))] : 0; },
    put({ show = 'alex', at = 1, pick = -1, table: tb = 1, screen = 0, angle = 0, push = 0, dots = 0, loop = false } = {}) {
      Object.assign(S, { loop, show, at, pick, table: tb, screen, angle, push, busy: false });
      run = pushing = null;
      U.uDots.value = dots;
      trace.fill(0);
      rate = 0;
      api.ready.then(draw);
      draw();
      place();
      settle(1);
      scope();
    },
    lift(i) {
      S.pick = i;
      lift = 0;
      draw();
      changed();
    },
    train(ms = 9000) { run = { t: 0, ms }; S.busy = true; },
    turn(deg) { S.angle = deg; place(); changed(); },
    pushIn(ms = 2600) { pushing = { t: 0, ms }; S.busy = true; S.fired = 0; },
    // How much the cell likes this angle: 1 is best.
    likes: (deg = S.angle) => Math.exp(-1 * ((((((deg - BEST) % 180) + 270) % 180) - 90) / 15) ** 2),
    touch(ray) {
      if (!prints || !api.open) return null;
      const h = ray.intersectObject(prints)[0];
      if (!h) return null;
      const c = Math.floor(h.uv.x * N), r = N - 1 - Math.floor(h.uv.y * N);
      return { kind: 'slide64', i: r * N + c };
    },
    click(u) { api.lift(u.i); sfx('page', 0.6); return 'picked'; },
    snap() {
      if (run) (run = null), (S.at = 1), draw();
      if (pushing) (pushing = null), (S.push = 1);
      S.busy = false;
      lift = 1;
      place();
      settle(1);
    },
    tick(dt, reduce) {
      t += reduce ? 0 : dt;
      if (run) {
        run.t += dt * 1000;
        const k = reduce ? 1 : Math.min(1, run.t / run.ms);
        S.at = k;
        draw();
        if (k >= 1) (run = null), (S.busy = false), changed();
      }
      if (pushing) {
        pushing.t += dt * 1000;
        const k = reduce ? 1 : Math.min(1, pushing.t / pushing.ms);
        S.push = k;
        // The cell only fires while the edge is moving through its little patch.
        rate = 55 * api.likes() * Math.exp(-(((k - 0.52) / 0.20) ** 2)) + 0.6;
        if (k >= 1) (pushing = null), (S.busy = false), changed();
      } else if (S.loop) {
        // Back and forth, for as long as the reader turns it.
        if (!reduce) S.push = 0.52 + 0.36 * Math.sin(t * 3.4);
        rate = 55 * api.likes() * Math.exp(-(((S.push - 0.52) / 0.24) ** 2)) + 0.6;
      } else rate = 0.5;
      acc += dt;
      while (acc > 1 / 60) {
        acc -= 1 / 60;
        trace.copyWithin(0, 1);
        trace[trace.length - 1] = (Math.sin(t * 91) + Math.sin(t * 57.3)) * 0.012;
        if (Math.random() < rate / 60) {
          trace[trace.length - 1] = 0.75 + Math.random() * 0.25;
          trace[trace.length - 2] = -0.16;
          heat = 1;
          S.fired++;
          if (!reduce && (pushing || S.loop)) sfx('key', 0.9);
        }
      }
      if (S.screen) scope();
      heat *= Math.exp(-dt * 7);
      lift = Math.min(1, lift + dt * 3);
      place();
      settle(reduce ? 1 : Math.min(1, dt * 4));
    },
  };

  function place() {
    U.uAng.value = (S.angle * Math.PI) / 180;
    U.uAt.value = S.push > 0 ? -1.05 + S.push * 1.05 : -9;
    if (!mounts) return;
    const [tx, ty, tz] = room.table, e = lift * lift * (3 - 2 * lift);
    up.visible = S.pick >= 0;
    if (S.pick >= 0) {
      const c = S.pick % N, r = Math.floor(S.pick / N);
      up.position.set((tx + (c - 3.5) * GAP) * S10, (tz + 0.003 + 0.17 * e) * S10, (-ty + (r - 3.5) * GAP + 0.03 * e) * S10);
      up.rotation.set(0.13 * e, 0.02 * Math.sin(t), 0);
    }
    const [gx, gy, gz] = room.gate;
    gate.position.set((0.045 * (pushing || S.push ? Math.min(1, S.push * 1.6) : 0)) * S10, 0, 0);
    void gx; void gy; void gz;
  }
  function settle(k) {
    table = lerp(table, S.table, k);
    light = lerp(light, S.screen, k);
    U.uOn.value = light;
    if (!skin) return;
    skin.glow[0].setRGB(0.90, 0.97, 1).multiplyScalar(0.85 * table);
    skin.glow[1].setRGB(1, 0.94, 0.80).multiplyScalar(0.75 * light);
    skin.glow[2].setRGB(1, 0.72, 0.42).multiplyScalar(0.62);
    skin.glow[3].setRGB(0.35, 1, 0.55).multiplyScalar(0.10 * light + 0.7 * heat);
    skin.glow[4].setRGB(0.42, 0.58, 1).multiplyScalar(0.34);
    skin.uniforms.uTable.value = table;
    skin.uniforms.uLens.value = light;
    prints.material.color.setScalar(0.22 + 0.86 * table);
    beam.material.uniforms.uOn.value = light;
  }

  const C = (x, y, z) => V(x * S10, z * S10, -y * S10), isUp = () => tall ?? innerWidth / innerHeight < 0.95;
  const shot = (p, q, pq = q, ms = 2400, pp = p) => (a) => { tall = a < 0.95; return { t: C(...(isUp() ? pp : p)), p: C(...(isUp() ? pq : q)), ms }; };
  Object.assign(api.shots, {
    wide: shot([-0.05, -0.8, 1.15], [0.35, -4.95, 1.75], [0.0, -7.4, 2.0], 2800),
    table: shot([-1.03, -1.78, 0.80], [-1.03, -2.42, 2.30], [-1.03, -2.50, 2.72]),
    top: shot([-1.03, -1.765, 0.80], [-1.03, -2.02, 2.32], [-1.03, -2.10, 3.00]),
    few: shot([-1.03, -1.75, 0.82], [-0.93, -2.36, 1.44], [-1.03, -2.36, 1.52], 2600),
    // The slide in the hand, wherever it was on the table.
    picked: (a) => { const c = S.pick % N, r = Math.floor(Math.max(0, S.pick) / N), x = -1.03 + (c - 3.5) * GAP, y = -1.78 - (r - 3.5) * GAP - 0.03; return shot([x, y, 0.93], [x + 0.03, y - 0.30, 1.19], [x, y - 0.36, 1.26], 1600)(a); },
    desk: shot([-0.95, -1.7, 0.86], [0.55, -3.7, 1.72], [0.1, -4.8, 1.9]),
    rig: shot([0.98, -0.5, 1.33], [0.10, -4.35, 1.62], [0.75, -6.6, 1.75], 2800),
    screen: shot([0.95, -0.4, 1.42], [0.62, -3.3, 1.45], [0.85, -4.9, 1.5]),
    scope: shot([0.17, -0.85, 1.14], [0.30, -1.75, 1.24], [0.20, -1.95, 1.22]),
  });

  api.ready = Promise.all([loadLab(), firstRow(), ownWindows().catch(() => null)]).then(([r, a, o]) => {
    room = r;
    alex = a;
    own = o;
    skin = roomMaterial(room, {
      head: 'uniform float uTable, uLens;', uniforms: { uTable: { value: 1 }, uLens: { value: 0 } },
      late: 'if (tag == 3.) outgoingLight += vec3(.80, .86, .90) * uTable * (.93 + .07 * sN(vWR * .7)); if (tag == 5.) outgoingLight += vec3(2.6, 2.3, 1.8) * uLens; if (tag == 7.) outgoingLight = vec3(.020, .030, .055);',
    });
    add(G, room.parts.still, skin, 0, 0, 0, false).scale.setScalar(S10);
    gate = add(G, room.parts.gate, roomMaterial(room, { plain: true }), 0, 0, 0, false);
    gate.scale.setScalar(S10);
    const [tx, ty, tz] = room.table;
    // the 64 slides: card mounts with a square hole, and one picture cut into 64 windows
    const o2 = 0.039, h2 = HOLE / 2, ring = new THREE.Shape([[-o2, -o2], [o2, -o2], [o2, o2], [-o2, o2]].map(([x, y]) => new THREE.Vector2(x * S10, y * S10)));
    ring.holes.push(new THREE.Path([[-h2, -h2], [-h2, h2], [h2, h2], [h2, -h2]].map(([x, y]) => new THREE.Vector2(x * S10, y * S10))));
    const card = new THREE.ExtrudeGeometry(ring, { depth: 0.022, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }).rotateX(-Math.PI / 2);
    const cardMat = new THREE.MeshStandardMaterial({ color: 0x8f8b80, roughness: 0.85 });
    mounts = new THREE.InstancedMesh(card, cardMat, 64);
    const at = new THREE.Matrix4(), uv = [], pos = [], idx = [];
    for (let i = 0; i < 64; i++) {
      const c = i % N, r = Math.floor(i / N), x = (c - 3.5) * GAP * S10, z = (r - 3.5) * GAP * S10, h = h2 * S10;
      mounts.setMatrixAt(i, at.makeTranslation(x, 0, z));
      pos.push(x - h, 0.012, z + h, x + h, 0.012, z + h, x + h, 0.012, z - h, x - h, 0.012, z - h);
      const u0 = c / N, u1 = (c + 1) / N, v1 = 1 - r / N, v0 = 1 - (r + 1) / N;
      uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    }
    const q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    q.setIndex(idx);
    prints = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ map: atlas, toneMapped: false }));
    for (const m of [mounts, prints]) m.position.set(tx * S10, (tz + 0.0015) * S10, -ty * S10), G.add(m);
    up = new THREE.Group();
    add(up, card, cardMat.clone(), 0, 0, 0, false);
    single.magFilter = THREE.NearestFilter;
    add(up, new THREE.PlaneGeometry(HOLE * S10, HOLE * S10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: single, toneMapped: false }), 0, 0.012, 0, false);
    G.add(up);
    // the screen, the trace, the beam
    const [sx, sy, sz, ss] = room.screen, [ox, oy, oz, or] = room.scope, [lx, ly, lz] = room.lens;
    add(G, new THREE.PlaneGeometry(ss * S10 * 0.985, ss * S10 * 0.985), cloth, sx * S10, sz * S10, -sy * S10 + 0.05, false);
    add(G, new THREE.CircleGeometry(or * S10, 48), new THREE.MeshBasicMaterial({ map: face, toneMapped: false }), ox * S10, oz * S10, -oy * S10 + 0.09, false);
    const a0 = C(lx, ly, lz), b0 = C(sx, sy, sz), len = a0.distanceTo(b0), cone = new THREE.CylinderGeometry(ss * S10 * 0.42, 0.25, len, 48, 1, true);
    beam = add(G, cone, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uOn: { value: 0 } },
      vertexShader: 'varying vec3 n, e; varying float k;\n#include <common>\n#include <logdepthbuf_pars_vertex>\nvoid main() { k = uv.y; vec4 m = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; e = m.xyz; gl_Position = projectionMatrix * m;\n#include <logdepthbuf_vertex>\n}',
      fragmentShader: 'varying vec3 n, e; varying float k; uniform float uOn;\n#include <common>\n#include <logdepthbuf_pars_fragment>\nvoid main() {\n#include <logdepthbuf_fragment>\nfloat f = pow(abs(dot(normalize(n), normalize(e))), 1.6); gl_FragColor = vec4(vec3(1., .93, .78) * uOn * f * mix(.20, .018, k), 1.); }',
    }), 0, 0, 0, false);
    beam.position.copy(a0).lerp(b0, 0.5);
    beam.quaternion.setFromUnitVectors(V(0, 1, 0), b0.clone().sub(a0).normalize());
    settle(1);
    mirrorRoom(R, scene, V(0, 15, 30), { blur: 0.05, hide: [mounts, prints, up, beam] });
    scene.environmentIntensity = 0.6;
    draw();
    place();
    scope();
    changed();
  });
  return api;
}
