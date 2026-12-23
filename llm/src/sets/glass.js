// Inside AlexNet. A photo stands at the door. Behind it, five walls of glass: 64 panes, 192, 384, 256
// and 256, one for every window the network has. A pane shows what its window says about every part of
// the photo: dark is nothing, teal is something, white is loud. All of it is computed from the photo by
// AlexNet's own knobs, here in the browser (src/eye). Every wall has a gap in the middle, so the camera
// can walk through. After the last wall come the 4,096 lamps, and the answer.
//
//   put({ pic, upTo, focus, cover, answer })    focus: [row, pane]. cover: [x, y, w, h] in dots, a card on the photo
//   go(row, ms)                                  light up the walls as far as `row`

import * as THREE from 'three';
import { add, lerp, tex, V } from '../kit.js';
import { enter, pic, see, SIDE, square } from '../eye/index.js';
import { glow } from './lamps.js';
import { SANS } from './ink.js';

// How the panes of each row stand: columns, rows, and the size of the gap in the middle.
export const WALLS = [
  { n: 64, c: 10, r: 7, gc: 2, gr: 3, side: 55 }, { n: 192, c: 16, r: 13, gc: 4, gr: 4, side: 27 }, { n: 384, c: 20, r: 20, gc: 4, gr: 4, side: 13 },
  { n: 256, c: 16, r: 17, gc: 4, gr: 4, side: 13 }, { n: 256, c: 16, r: 17, gc: 4, gr: 4, side: 13 },
];
const P = 5, STEP = 5.7, GAP = 62, Z0 = -84;
const zOf = (r) => Z0 - r * GAP, BASE = 3.2;

export function glassSet(scene, { changed, R, sfx }) {
  scene.children.filter((o) => o.isLight).forEach((l) => ((l.intensity = 0), (l.castShadow = false)));
  scene.background = new THREE.Color(0x020404);
  scene.fog = new THREE.Fog(0x020404, 90, 330);
  const G = new THREE.Group(), M = new THREE.Group(), S = { pic: '', upTo: 0, focus: null, level: 0, cover: null, busy: false, thinking: false, ms: 0 };
  scene.add(G, M);
  M.scale.y = -1; // the floor is a mirror: everything is drawn once more, upside down
  let lit = [0, 0, 0, 0, 0], end = 0, run = null, token = 0, t = 0, dim = 0, answer = [], hold = null, cov = 0;

  // ---------- the photo at the door ----------
  const front = tex(448, 448, () => {}), PH = 26;
  const frameM = new THREE.MeshStandardMaterial({ color: 0x1a1d20, roughness: 0.4, metalness: 0.7 });
  const photoAt = V(0, BASE + PH / 2 + 1.2, 0);
  function door(g, mirror) {
    add(g, new THREE.PlaneGeometry(PH, PH), new THREE.MeshBasicMaterial({ map: front, toneMapped: false, side: THREE.DoubleSide, color: mirror ? 0x3a3a3a : 0xffffff }), 0, photoAt.y, 0, false);
    for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(PH + 1.2, 0.6, 0.8), frameM, 0, photoAt.y + s * (PH / 2 + 0.3), -0.1, false), add(g, new THREE.BoxGeometry(0.6, PH + 1.2, 0.8), frameM, s * (PH / 2 + 0.3), photoAt.y, -0.1, false);
  }
  door(G); door(M, true);
  let img = null;
  const card = tex(160, 160, (g) => ((g.fillStyle = '#d9d2c0'), g.fillRect(0, 0, 160, 160), (g.fillStyle = 'rgba(0,0,0,.05)'), g.fillRect(0, 150, 160, 10)));
  const patch = add(G, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: card, toneMapped: false, color: 0xe8e2d2 }), 0, 0, 0.12, false);
  patch.visible = false;

  // ---------- the walls ----------
  const walls = WALLS.map((w, r) => {
    const across = Math.ceil(Math.sqrt(w.n)), down = Math.ceil(w.n / across), T = new THREE.DataTexture(new Uint8Array(across * down * w.side * w.side * 4), across * w.side, down * w.side);
    T.colorSpace = THREE.SRGBColorSpace;
    T.magFilter = THREE.NearestFilter;
    const geo = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(P, P);
    geo.setAttribute('position', q.attributes.position); geo.setAttribute('uv', q.attributes.uv); geo.setIndex(q.index);
    const at = new Float32Array(w.n * 3), id = new Float32Array(w.n);
    const g0 = Math.floor((w.c - w.gc) / 2), h = w.r * STEP;
    let k = 0;
    for (let y = 0; y < w.r; y++) for (let x = 0; x < w.c; x++) {
      const inGap = x >= g0 && x < g0 + w.gc && y >= w.r - w.gr - (w.r > 9 ? 0 : 1) && y < w.r - (w.r > 9 ? 0 : 1);
      if (inGap || k >= w.n) continue;
      at.set([(x - (w.c - 1) / 2) * STEP, BASE + h - (y + 0.5) * STEP, zOf(r)], k * 3);
      id[k] = k++;
    }
    geo.setAttribute('at', new THREE.InstancedBufferAttribute(at, 3));
    geo.setAttribute('id', new THREE.InstancedBufferAttribute(id, 1));
    geo.instanceCount = k;
    geo.boundingSphere = new THREE.Sphere(V(0, h / 2, zOf(r)), 90);
    const make = (mirror) => new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide, toneMapped: false,
      uniforms: { uT: { value: T }, uGrid: { value: new THREE.Vector2(across, down) }, uOn: { value: 0 }, uPick: { value: -1 }, uDim: { value: 0 }, uFog: { value: new THREE.Vector2(80, 330) }, uM: { value: mirror ? 1 : 0 }, uSide: { value: w.side } },
      vertexShader: `attribute vec3 at; attribute float id; varying vec2 vUv, vCell; varying float vId, vZ, vH;\n#include <common>\n#include <logdepthbuf_pars_vertex>\nuniform vec2 uGrid; void main() { vUv = uv; vId = id; vCell = vec2(mod(id, uGrid.x), uGrid.y - 1. - floor(id / uGrid.x)); vec3 p = position + at; vH = p.y; vec4 m = modelViewMatrix * vec4(p, 1.); vZ = -m.z; gl_Position = projectionMatrix * m;\n#include <logdepthbuf_vertex>\n}`,
      fragmentShader: `varying vec2 vUv, vCell; varying float vId, vZ, vH; uniform sampler2D uT; uniform vec2 uGrid, uFog; uniform float uOn, uPick, uDim, uM, uSide;\n#include <common>\n#include <logdepthbuf_pars_fragment>
        void main() {\n#include <logdepthbuf_fragment>
          vec2 e = min(vUv, 1. - vUv); float edge = 1. - smoothstep(.0, .022, min(e.x, e.y)), rim = 1. - smoothstep(.0, .10, min(e.x, e.y));
          vec2 inn = (vUv - .045) / .91; vec3 c = vec3(0.); if (inn.x > 0. && inn.y > 0. && inn.x < 1. && inn.y < 1.) c = texture2D(uT, (vCell + clamp(inn, .002, .998)) / uGrid).rgb;
          float me = step(abs(vId - uPick), .5), d = mix(1., mix(.10, 1., me), uDim);
          float f = 1. - smoothstep(uFog.x, uFog.y, vZ), l = dot(c, vec3(.3, .5, .2));
          vec3 col = c * 1.7 * uOn * d + vec3(.12, .24, .25) * edge * (.35 + .65 * uOn) * d + vec3(.010, .020, .022) + vec3(.02, .05, .05) * rim * d + me * uDim * edge * vec3(.7, 1.1, 1.);
          float a = clamp(.66 + l * 1.6 * uOn + edge * .3, 0., .98);
          if (uM > .5) { col *= .32 * exp(-vH * .035); a *= .8; }
          gl_FragColor = vec4(col * f, a * f);\n#include <colorspace_fragment>\n}`,
    });
    const mesh = new THREE.Mesh(geo, make(false)), twin = new THREE.Mesh(geo, make(true));
    mesh.frustumCulled = twin.frustumCulled = false;
    mesh.renderOrder = 10 - r; twin.renderOrder = 2 - r * 0.1;
    G.add(mesh); M.add(twin);
    return { ...w, T, at, across, down, mesh, twin, all: [mesh.material, twin.material], h };
  });

  // ---------- 4,096 lamps, and the answer ----------
  const zE = zOf(5) + 6, lampsT = new THREE.DataTexture(new Uint8Array(64 * 64 * 4), 64, 64);
  lampsT.colorSpace = THREE.SRGBColorSpace;
  lampsT.magFilter = THREE.NearestFilter;
  const lampMat = (mirror) => new THREE.ShaderMaterial({
    transparent: true, toneMapped: false, uniforms: { uT: { value: lampsT }, uOn: { value: 0 }, uM: { value: mirror ? 1 : 0 } },
    vertexShader: 'varying vec2 vUv; varying float vH;\n#include <common>\n#include <logdepthbuf_pars_vertex>\nvoid main() { vUv = uv; vH = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);\n#include <logdepthbuf_vertex>\n}',
    fragmentShader: 'varying vec2 vUv; varying float vH; uniform sampler2D uT; uniform float uOn, uM;\n#include <common>\n#include <logdepthbuf_pars_fragment>\nvoid main() {\n#include <logdepthbuf_fragment>\nvec2 g = vUv * 64., f = fract(g) - .5; float r = length(f), px = fwidth(g.x); vec3 c = texture2D(uT, (floor(g) + .5) / 64.).rgb; float b = 1. - smoothstep(.30 - px, .34 + px, r); vec3 col = c * uOn * (b * 1.5 + .22 * exp(-r * 4.)) + vec3(.020, .026, .028) * b; if (uM > .5) col *= .22; gl_FragColor = vec4(col, 1.);\n#include <colorspace_fragment>\n}',
  });
  const lamps = [G, M].map((g, k) => add(g, new THREE.PlaneGeometry(44, 44), lampMat(k), 0, BASE + 24, zE, false));
  const words = tex(1400, 700, () => {});
  const sign = add(G, new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ map: words, transparent: true, toneMapped: false }), 0, BASE + 24, zE + 4, false);
  sign.visible = false;

  // the floor: black, wet, and see-through enough to show the mirror world
  const floor = add(G, new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x020404, transparent: true, opacity: 0.72 }), 0, 0, -120, false);
  floor.renderOrder = 5;

  function paint(rows) {
    rows.forEach(({ y, side }, r) => {
      const w = walls[r], d = w.T.image.data, W = w.across * side, one = side * side;
      for (let i = 0; i < w.n; i++) {
        let top = 1e-6;
        for (let k = 0; k < one; k++) top = Math.max(top, y[i * one + k]);
        const ref = S.level && S.focus?.[0] === r && S.focus[1] === i ? S.level : Math.max(top, w.loud?.[i] || 0), cx = (i % w.across) * side, cy = (w.down - 1 - Math.floor(i / w.across)) * side;
        for (let v = 0; v < side; v++) for (let u = 0; u < side; u++) {
          const c = glow((y[i * one + v * side + u] / ref) ** 1.15), at = ((cy + side - 1 - v) * W + cx + u) * 4;
          d[at] = c[0]; d[at + 1] = c[1]; d[at + 2] = c[2]; d[at + 3] = 255;
        }
        if (!w.keep) (w.loud ||= new Float32Array(w.n))[i] = top;
      }
      w.keep = true;
      w.T.needsUpdate = true;
    });
  }
  function photo() {
    if (!img) return null;
    const q = square(img), g = q.canvas.getContext('2d');
    if (S.cover) (g.fillStyle = '#cfc8b6'), g.fillRect(...S.cover);
    front.redraw((o, w, h) => ((o.imageSmoothingQuality = 'high'), o.drawImage(q.canvas, 0, 0, w, h)));
    return enter(g.getImageData(0, 0, SIDE, SIDE).data);
  }
  async function think() {
    const me = ++token, x = photo();
    S.thinking = true;
    const got = await see(x);
    if (!got || me !== token) return;
    S.thinking = false;
    S.ms = got.ms;
    S.rows = got.rows;
    paint(got.rows);
    changed();
  }

  const api = {
    G, full: true, near: 0.6, far: 700, s: S, tags: [], shots: {}, ready: Promise.resolve(),
    floor: () => 1,
    put({ pic: name = 'cat', upTo = 0, focus = null, level = 0, cover = null, lamps: lp = 0, says = null, seven = null } = {}) {
      const same = S.pic === name && String(S.cover) === String(cover) && S.rows;
      Object.assign(S, { pic: name, upTo, focus, level, cover, lamps: lp, busy: false });
      run = null;
      patch.visible = false;
      if (seven) api.numbers(seven);
      api.say(says);
      if (!same) {
        if (!cover) walls.forEach((w) => (w.keep = false));
        api.ready = pic(name).then((i) => ((img = i), think()));
      }
      else if (S.rows && !S.thinking) paint(S.rows);
      settle(1);
    },
    // Lay a card on the photo, and look again.
    async hide(box) {
      S.cover = box;
      S.busy = true;
      await think();
      S.busy = false;
      changed();
    },
    numbers(v) {
      let top = 1e-6;
      for (const q of v) top = Math.max(top, q);
      for (let i = 0; i < 4096; i++) lampsT.image.data.set([...glow((v[i] / top) * 1.6), 255], i * 4);
      lampsT.needsUpdate = true;
    },
    say(list) {
      answer = list;
      sign.visible = !!list;
      if (!list) return;
      words.redraw((g, w, h) => {
        g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `700 150px ${SANS}`;
        g.fillText(list[0][0], w / 2, h * 0.46, w - 60);
        g.fillStyle = '#5eead4'; g.font = `600 96px ${SANS}`;
        g.fillText(list[0][1], w / 2, h * 0.68);
      });
    },
    get src() { return img?.src; },
    // How loud one window shouts, all its lamps together.
    sum(r, i) { const q = S.rows?.[r]; let s = 0; if (q) for (let k = i * q.side ** 2; k < (i + 1) * q.side ** 2; k++) s += q.y[k]; return s; },
    focus(r, i) { S.focus = r === null ? null : [r, i]; changed(); },
    go(upTo, ms = 1400) { run = { a: S.upTo, b: upTo, t: 0, ms }; S.busy = true; },
    touch(ray) {
      if (!api.open) return null;
      const w = walls[api.open - 1], z = zOf(api.open - 1), k = (z - ray.ray.origin.z) / ray.ray.direction.z;
      if (k < 0) return null;
      const p = ray.ray.at(k, V(0, 0, 0));
      for (let i = 0; i < w.n; i++) if (Math.abs(p.x - w.at[i * 3]) < P / 2 && Math.abs(p.y - w.at[i * 3 + 1]) < P / 2) return { kind: 'pane', r: api.open - 1, i };
      return null;
    },
    click(u) { api.focus(u.r, u.i); sfx('ding', 0.4); },
    snap() { if (run) (S.upTo = run.b), (run = null); S.busy = false; settle(1); },
    tick(dt, reduce, cam) {
      t += reduce ? 0 : dt;
      // From high up the whole machine must show; from inside, the far walls fall into the dark.
      if (cam) for (const w of walls) for (const m of w.all) m.uniforms.uFog.value.set(...(cam.position.y > 60 ? [260, 900] : [80, 330]));
      if (run) {
        run.t += dt * 1000;
        const k = reduce ? 1 : Math.min(1, run.t / run.ms);
        S.upTo = lerp(run.a, run.b, k);
        if (k >= 1) (S.upTo = run.b), (run = null), (S.busy = false), changed();
      }
      settle(reduce ? 1 : Math.min(1, dt * 3.2));
    },
  };
  function settle(k) {
    dim = lerp(dim, S.focus ? 1 : 0, k);
    end = lerp(end, S.lamps || 0, k);
    walls.forEach((w, r) => {
      lit[r] = lerp(lit[r], Math.max(0, Math.min(1, S.upTo - r)), k);
      for (const m of w.all) (m.uniforms.uOn.value = lit[r] * (S.thinking ? 0.55 + 0.25 * Math.sin(t * 9 - r) : 1)), (m.uniforms.uPick.value = S.focus?.[0] === r ? S.focus[1] : -1), (m.uniforms.uDim.value = dim);
    });
    lamps.forEach((l) => (l.material.uniforms.uOn.value = end * (sign.visible ? 0.16 : 1)));
    cov = lerp(cov, S.cover ? 1 : 0, k);
    void cov; void hold; void answer; void patch;
  }

  const tall = (a) => a < 0.95, eyeY = 12;
  const S_ = (t_, p, pq = p, ms = 3000, fit = 0) => (a) => ({ t: V(...t_), p: V(...(tall(a) ? pq : p)), ms, fit });
  const face = (r, ms = 3600) => (a) => { const w = WALLS[r], z = zOf(r), wide = w.c * STEP + 3, h = w.r * STEP; return { t: V(0, BASE + h / 2, z), p: V(tall(a) ? 0 : 6, BASE + h / 2 - 2, z + Math.min(GAP - 5 + (r === 0 ? 18 : 0), (h + 5) / 0.65)), ms, fit: Math.min(wide, r === 0 ? wide : 70) }; };
  Object.assign(api.shots, {
    photo: S_([0, photoAt.y, 0], [0, photoAt.y, 52], [0, photoAt.y, 60], 2600, 32),
    door: S_([4, 23, -84], [40, 19, 46], [20, 30, 92], 3400),
    row1: face(0), row2: face(1), row3: face(2), row4: face(3), row5: face(4),
    walk1: S_([0, eyeY, zOf(1)], [0, eyeY, zOf(0) + 8], undefined, 3200), walk2: S_([0, eyeY, zOf(2)], [0, eyeY, zOf(1) + 10], undefined, 3200),
    walk3: S_([0, eyeY, zOf(3)], [0, eyeY, zOf(2) + 10], undefined, 3200), walk4: S_([0, eyeY, zOf(4)], [0, eyeY, zOf(3) + 10], undefined, 3200),
    end: S_([0, BASE + 21, zE], [4, BASE + 18, zE + 48], [0, BASE + 21, zE + 54], 3600),
    high: S_([0, 30, -150], [150, 120, 90], [70, 150, 190], 4200),
    one: (a) => { const f = S.focus || [0, 0], w = walls[f[0]], p = V(w.at[f[1] * 3], w.at[f[1] * 3 + 1], w.at[f[1] * 3 + 2]); return { t: p, p: p.clone().add(V(tall(a) ? 0 : 1.2, 0.3, 15)), ms: 2600, fit: 8 }; },
  });
  void R;
  return api;
}
