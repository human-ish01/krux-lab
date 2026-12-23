// A split-flap board, like the ones in old stations. Every letter is a stack of small black cards that
// really fall, one after another, until the right one is up. Used wherever a machine gives an answer.
//
//   put(lines)            show at once. Up to ROWS lines, COLS letters. A line can be [text, colour]
//   turn(lines, ms)       let the cards fall

import * as THREE from 'three';
import { add, lerp, tex, V } from '../kit.js';

const COLS = 24, ROWS = 6, CW = 2.05, CH = 3.15, GX = 0.16, GY = 0.62;
const GLYPHS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,%$?!-+\'&:/()';
const TINT = { '': 0, white: 0, teal: 1, red: 2, dim: 3 };

export function flapSet(scene, { changed, R, sfx }) {
  scene.children.filter((o) => o.isLight).forEach((l) => ((l.intensity = 0), (l.castShadow = false)));
  scene.background = new THREE.Color(0x040505);
  const G = new THREE.Group(), n = COLS * ROWS, S = { busy: false, lines: [] };
  scene.add(G);
  const W = COLS * (CW + GX) + 2.2, H = ROWS * (CH + GY) + 1.7, Y = 24;

  // the letters, drawn once
  const N = 8, cell = 128, atlas = tex(N * cell, N * Math.round(cell * 1.5), () => {});
  const drawAtlas = () => atlas.redraw((g, w) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, atlas.image.height);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '600 150px "Geist Mono", ui-monospace, monospace';
    [...GLYPHS].forEach((c, i) => { g.save(); g.translate((i % N + 0.5) * cell, (Math.floor(i / N) + 0.5) * cell * 1.5 + 6); g.scale(0.98, 1); g.fillText(c, 0, 0); g.restore(); });
  });
  drawAtlas();
  document.fonts?.ready.then(drawAtlas);
  atlas.colorSpace = THREE.NoColorSpace;

  // One cell is four half cards: the next top, the old bottom, and the one that falls (old top, next bottom).
  const pos = [], uv = [], part = [], idx = [], h = CH / 2, w = CW / 2, gap = 0.035;
  const half = (p, top, z) => {
    const k = pos.length / 3, y0 = top ? gap : -h, y1 = top ? h : -gap;
    pos.push(-w, y0, z, w, y0, z, w, y1, z, -w, y1, z);
    uv.push(0, top ? 0.5 + gap / CH : 0, 1, top ? 0.5 + gap / CH : 0, 1, top ? 1 : 0.5 - gap / CH, 0, top ? 1 : 0.5 - gap / CH);
    for (let i = 0; i < 4; i++) part.push(p);
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  };
  half(0, true, 0); half(1, false, 0); half(2, true, 0.04); half(3, false, 0.04);
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('part', new THREE.Float32BufferAttribute(part, 1));
  geo.setIndex(idx);
  const now = new Float32Array(n), next = new Float32Array(n), fall = new Float32Array(n).fill(1), tint = new Float32Array(n), spot = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) (spot[i * 2] = (i % COLS - (COLS - 1) / 2) * (CW + GX)), (spot[i * 2 + 1] = ((ROWS - 1) / 2 - Math.floor(i / COLS)) * (CH + GY));
  const A = (name, a, k = 1) => { const q = new THREE.InstancedBufferAttribute(a, k); q.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, q); return q; };
  A('spot', spot, 2);
  const at = [A('now', now), A('next', next), A('fall', fall), A('tint', tint)];
  geo.instanceCount = n;
  geo.boundingSphere = new THREE.Sphere(V(0, 0, 0), 60);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0, side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uAtlas = { value: atlas };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 spot; attribute float part, now, next, fall, tint; varying vec2 vG; varying float vT, vSh;')
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        float ang = fall * 3.14159265; bool mine = part > 1.5; float turn_ = part < 2.5 ? ang : ang - 3.14159265;
        if (mine) { objectNormal = vec3(0., sin(turn_) * -1., cos(turn_)); }`)
      .replace('#include <begin_vertex>', `vec3 transformed = position;
        if (mine) { float y = position.y; transformed.y = y * cos(turn_); transformed.z = position.z + abs(y) * sin(ang) ; if ((part < 2.5 && fall > .5) || (part > 2.5 && fall <= .5)) transformed *= 0.; }
        transformed.xy += spot;
        float g = (part < .5 || part > 2.5) ? next : now; vG = (vec2(mod(g, ${N}.), ${N - 1}. - floor(g / ${N}.)) + uv) / ${N}.; vT = tint;
        vSh = part < .5 ? smoothstep(0., .5, fall) : part < 1.5 ? 1. - .55 * smoothstep(.45, .9, fall) * step(fall, .999) : 1.;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uAtlas; varying vec2 vG; varying float vT, vSh;')
      .replace('#include <map_fragment>', `float ink = texture2D(uAtlas, vG).r; vec3 tone = vT < .5 ? vec3(.93, .91, .84) : vT < 1.5 ? vec3(.16, .86, .76) : vT < 2.5 ? vec3(.96, .22, .17) : vec3(.36, .37, .37);
        diffuseColor.rgb = mix(vec3(.022, .023, .025), tone, smoothstep(.30, .62, ink)) * mix(.35, 1., vSh);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += tone * smoothstep(.30, .62, ink) * .10 * vSh;');
  };
  const cards = new THREE.Mesh(geo, mat);
  cards.position.set(0, Y, 0.42);
  cards.frustumCulled = false;
  G.add(cards);

  // the case, its two steel ropes, and a concrete wall behind
  const shell = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.5, metalness: 0.55 }), dark_ = new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.85 });
  add(G, new THREE.BoxGeometry(W, H, 0.5), dark_, 0, Y, 0);
  for (const s of [-1, 1]) add(G, new THREE.BoxGeometry(W + 1.4, 0.7, 2.6), shell, 0, Y + s * (H / 2 + 0.35), 0), add(G, new THREE.BoxGeometry(0.7, H + 1.4, 2.6), shell, s * (W / 2 + 0.35), Y, 0), add(G, new THREE.CylinderGeometry(0.09, 0.09, 40, 8), shell, s * W * 0.36, Y + H / 2 + 20.5, 0);
  for (let r = 1; r < ROWS; r++) add(G, new THREE.BoxGeometry(W, GY * 0.62, 0.75), shell, 0, Y + (ROWS / 2 - r) * (CH + GY), 0.05);
  for (let i = 0; i < n; i++) if (i < COLS * ROWS) for (const s of [-1, 1]) if (i % 6 === 0) void s;
  const conc = new THREE.MeshStandardMaterial({ color: 0x3a3c3e, roughness: 0.95 });
  conc.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW9;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW9 = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW9;
      float c1(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float c2(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(c1(i), c1(i + vec2(1, 0)), f.x), mix(c1(i + vec2(0, 1)), c1(i + 1.), f.x), f.y); }`)
      .replace('#include <map_fragment>', `vec2 q = vW9.xy; float m = .5 * c2(q * .11) + .25 * c2(q * .31) + .15 * c2(q * .9) + .10 * c2(q * 3.1);
        vec2 j = abs(fract(vec2(q.x / 26., (q.y + 3.) / 15.)) - .5); float seam = smoothstep(.4965, .4985, max(j.x, j.y)); vec2 hole = (abs(fract(vec2(q.x / 26., (q.y + 3.) / 15.)) - .5) - vec2(.38, .30)) * vec2(26., 15.);
        diffuseColor.rgb *= (.55 + .75 * m) * (1. - .55 * seam) * (1. - .7 * (1. - smoothstep(.16, .24, length(hole))));`);
  };
  add(G, new THREE.PlaneGeometry(260, 150), conc, 0, 40, -7);
  const a = new THREE.SpotLight(0xffe9c8, 2600, 130, 0.62, 0.75, 1.75), b = new THREE.SpotLight(0x9fc3ff, 900, 130, 0.7, 0.9, 1.8), f = new THREE.DirectionalLight(0xfff3e0, 0.45);
  a.position.set(-22, 58, 30); a.target.position.set(4, 22, 0); a.castShadow = true; a.shadow.mapSize.set(1024, 1024); a.shadow.bias = -0.0008;
  b.position.set(36, 46, 26); b.target.position.set(-4, 22, 0);
  f.position.set(6, 34, 60); f.target.position.set(0, 22, 0);
  scene.add(a, a.target, b, b.target, f, f.target);
  scene.environmentIntensity = 0.25;

  const want = new Float32Array(n), wantT = new Float32Array(n), wait = new Float32Array(n), left = new Float32Array(n);
  let clack = 0;
  function aim(lines) {
    S.lines = lines;
    want.fill(0); wantT.fill(0);
    lines.slice(0, ROWS).forEach((l, r) => {
      const [text, c = ''] = Array.isArray(l) ? l : [l], s = String(text ?? '').toUpperCase().slice(0, COLS).padEnd(COLS);
      for (let i = 0; i < COLS; i++) (want[r * COLS + i] = Math.max(0, GLYPHS.indexOf(s[i]))), (wantT[r * COLS + i] = TINT[c] || 0);
    });
  }
  const dirty = () => at.forEach((q) => (q.needsUpdate = true));
  const api = {
    G, full: true, near: 1, far: 300, s: S, tags: [], shots: {}, ready: Promise.resolve(), cols: COLS,
    floor: () => 0.5,
    put(lines = []) { aim(lines); api.snap(); },
    turn(lines, ms = 1500) {
      aim(lines);
      for (let i = 0; i < n; i++) {
        const same = want[i] === next[i] && wantT[i] === tint[i];
        left[i] = same ? 0 : 4 + Math.floor(Math.random() * (ms / 170));
        wait[i] = same ? 0 : (i % COLS) * 0.012 + Math.floor(i / COLS) * 0.05 + Math.random() * 0.1;
      }
      S.busy = left.some((v) => v > 0);
      dirty();
    },
    snap() {
      for (let i = 0; i < n; i++) (now[i] = next[i] = want[i]), (tint[i] = wantT[i]), (fall[i] = 1), (left[i] = 0);
      S.busy = false;
      dirty();
    },
    tick(dt, reduce) {
      if (!S.busy) return;
      if (reduce) return api.snap(), changed();
      let on = false, hits = 0;
      for (let i = 0; i < n; i++) {
        if (left[i] <= 0 && fall[i] >= 1) continue;
        on = true;
        if (wait[i] > 0) { wait[i] -= dt; continue; }
        if (fall[i] >= 1) {
          now[i] = next[i];
          left[i]--;
          next[i] = left[i] <= 0 ? want[i] : 1 + Math.floor(Math.random() * 36);
          if (left[i] <= 0) tint[i] = wantT[i];
          fall[i] = 0;
        }
        fall[i] = Math.min(1, fall[i] + dt / 0.085);
        if (fall[i] >= 1) hits++;
      }
      clack -= dt;
      if (hits && clack <= 0) sfx('key', Math.min(0.55, 0.12 + hits * 0.03)), (clack = 0.045);
      dirty();
      if (!on) (S.busy = false), changed();
    },
  };
  const isTall = (a_) => a_ < 0.95;
  Object.assign(api.shots, {
    front: (r) => ({ t: V(0, Y - 0.6, 0), p: isTall(r) ? V(0, Y - 3, 60) : V(2, Y - 3, 60), ms: 2200, fit: W + 3 }),
    side: (r) => ({ t: V(0, Y - 0.6, 0), p: isTall(r) ? V(14, Y - 6, 62) : V(26, Y - 8, 46), ms: 2800, fit: W + 1 }),
    rows: (r) => ({ t: V(-6, Y + 1.5, 0), p: isTall(r) ? V(-4, Y - 1, 50) : V(4, Y - 2, 36), ms: 2600, fit: isTall(r) ? W + 2 : 40 }),
  });
  void lerp;
  return api;
}
