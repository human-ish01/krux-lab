// A dark hall full of photographs on threads. Where each one hangs is not a choice: AlexNet turned every
// photo into 4,096 numbers, and photos whose numbers are close hang close. The other layout does the same
// with the photos' own dots, before anybody looked. Distances are measured on the full lists of numbers;
// the hall can only show three directions of them (tools/alexnet/near.py).
//
//   put({ by, pick, links })     by: 'meaning' or 'dots'.  pick: a photo's number
//   order(by, ms)                let everything drift to its other place

import * as THREE from 'three';
import { lerp, V } from '../kit.js';

let got;
export const loadNear = () => (got ||= import('./near/data.js').then(async (d) => {
  const i = new Image();
  i.src = d.atlas;
  await i.decode();
  return { ...d.map, img: i };
}));
const SIZE = 4.6, BORDER = 0.42;

export function nearSet(scene, { changed, R, sfx }) {
  scene.children.filter((o) => o.isLight).forEach((l) => ((l.intensity = 0), (l.castShadow = false)));
  scene.background = new THREE.Color(0x050505);
  const G = new THREE.Group(), S = { by: 'meaning', pick: -1, links: false, busy: false };
  scene.add(G);
  let D, mesh, threads, ropes, n = 0, k01 = 1, run = null, t = 0, dim = 0, link = 0;
  const cur = [], sway = [];

  const api = {
    G, full: true, near: 0.5, far: 500, s: S, tags: [], shots: {}, ready: null, get D() { return D; },
    floor: () => -40,
    put({ by = 'meaning', pick = -1, links = false } = {}) {
      Object.assign(S, { by, pick, links, busy: false });
      run = null;
      k01 = by === 'meaning' ? 1 : 0;
      dim = pick >= 0 ? 1 : 0;
      link = links ? 1 : 0;
      place();
    },
    order(by, ms = 3600) { run = { a: k01, b: by === 'meaning' ? 1 : 0, t: 0, ms }; S.by = by; S.busy = true; },
    choose(i, links = true) { S.pick = i; S.links = links; link = 0; changed(); },
    // The five photos closest to the picked one, nearest first, by the list in force.
    closest: (i = S.pick) => (D && i >= 0 ? D[S.by === 'meaning' ? 'nm' : 'nd'][i] : []),
    find: (id) => (D ? D.ids.indexOf(id) : -1),
    touch(ray) {
      if (!mesh || !api.open || S.busy) return null;
      let best = null, far = 1e9;
      for (let i = 0; i < n; i++) {
        const d = ray.ray.distanceToPoint(cur[i]), z = cur[i].distanceTo(ray.ray.origin);
        if (d < SIZE * 0.52 && z < far) (far = z), (best = i);
      }
      return best === null ? null : { kind: 'print', i: best };
    },
    click(u) { api.choose(u.i); sfx('page', 0.7); return 'pick'; },
    snap() { if (run) (k01 = run.b), (run = null); S.busy = false; dim = S.pick >= 0 ? 1 : 0; link = S.links ? 1 : 0; place(); },
    tick(dt, reduce, cam) {
      t += reduce ? 0 : dt;
      if (run) {
        run.t += dt * 1000;
        const k = reduce ? 1 : Math.min(1, run.t / run.ms);
        k01 = lerp(run.a, run.b, k * k * (3 - 2 * k));
        if (k >= 1) (k01 = run.b), (run = null), (S.busy = false), changed();
      }
      dim = lerp(dim, S.pick >= 0 ? 1 : 0, Math.min(1, dt * 4));
      link = lerp(link, S.links && S.pick >= 0 ? 1 : 0, Math.min(1, dt * 2.6));
      if (cam) eye.copy(cam.position);
      place();
    },
  };
  const eye = V(0, 0, 80), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = V(1, 1, 1), up = V(0, 1, 0), d3 = V(0, 0, 0);
  function place() {
    if (!mesh) return;
    const near = new Set(S.pick >= 0 ? [S.pick, ...(S.links ? api.closest() : [])] : []), on = mesh.geometry.getAttribute('on');
    for (let i = 0; i < n; i++) {
      const a = D.dots[i], b = D.mean[i];
      // Each print takes its own time, so the move looks like a flock and not like a slide.
      const e = Math.min(1, Math.max(0, k01 * 1.35 - sway[i] * 0.35)), s = e * e * (3 - 2 * e);
      cur[i].set(lerp(a[0], b[0], s), lerp(a[1], b[1], s) + Math.sin(t * 0.5 + sway[i] * 40) * 0.16, lerp(a[2], b[2], s));
      // Each print turns on its thread to face you, and never quite hangs still.
      d3.copy(eye).sub(cur[i]);
      q.setFromAxisAngle(up, Math.atan2(d3.x, d3.z) * 0.8 + Math.sin(t * 0.7 + sway[i] * 50) * 0.09);
      mesh.setMatrixAt(i, m4.compose(cur[i], q, one));
      on.array[i] = near.has(i) ? 1 : 0;
      ropes.array.set([cur[i].x, cur[i].y + SIZE * 0.58, cur[i].z, cur[i].x, cur[i].y + 130, cur[i].z], i * 6);
    }
    on.needsUpdate = ropes.needsUpdate = mesh.instanceMatrix.needsUpdate = true;
    mesh.material.uniforms.uDim.value = dim;
    const p = threads.geometry.attributes.position;
    let k = 0;
    if (S.pick >= 0) for (const j of api.closest()) {
      const a = cur[S.pick], b = cur[j], e = Math.min(1, Math.max(0, link * 6 - k));
      p.setXYZ(k * 2, a.x, a.y, a.z);
      p.setXYZ(k * 2 + 1, lerp(a.x, b.x, e), lerp(a.y, b.y, e), lerp(a.z, b.z, e));
      k++;
    }
    threads.geometry.setDrawRange(0, link > 0.01 ? k * 2 : 0);
    p.needsUpdate = true;
  }

  const wide = (a) => a < 0.95;
  Object.assign(api.shots, {
    all: (a) => ({ t: V(0, 2, 0), p: wide(a) ? V(4, 8, 122) : V(14, 10, 88), ms: 3400 }),
    in: (a) => ({ t: V(0, 0, -6), p: wide(a) ? V(-6, 3, 70) : V(-18, 4, 46), ms: 4200 }),
    pick: (a) => {
      const i = Math.max(0, S.pick), p = cur[i]?.clone() || V(0, 0, 0), mid = V(0, 0, 0), l = [i, ...api.closest(i)];
      l.forEach((j) => cur[j] && mid.add(cur[j]));
      mid.multiplyScalar(1 / l.length).lerp(p, 0.4);
      let r = 7;
      l.forEach((j) => cur[j] && (r = Math.max(r, cur[j].distanceTo(mid) + 3)));
      const out = mid.clone().sub(V(0, 0, -30)).setY(0).normalize();
      return { t: mid, p: mid.clone().addScaledVector(out, Math.min(74, r * (wide(a) ? 3.6 : 2.9))).add(V(0, 2, 0)), ms: 2600 };
    },
  });

  api.ready = loadNear().then((d) => {
    D = d;
    n = d.ids.length;
    let s = 3;
    for (let i = 0; i < n; i++) (cur[i] = V(0, 0, 0)), (sway[i] = (s = (s * 16807) % 2147483647) / 2147483647);
    const T = new THREE.Texture(d.img);
    T.colorSpace = THREE.SRGBColorSpace;
    T.anisotropy = 8;
    T.needsUpdate = true;
    const g = new THREE.PlaneGeometry(SIZE + BORDER * 2, SIZE + BORDER * 2.6);
    g.setAttribute('cell', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => i), 1));
    g.setAttribute('on', new THREE.InstancedBufferAttribute(new Float32Array(n), 1));
    mesh = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({
      side: THREE.DoubleSide, toneMapped: false, uniforms: { uT: { value: T }, uC: { value: new THREE.Vector2(d.cols, d.rows) }, uDim: { value: 0 } },
      vertexShader: 'attribute float cell, on; varying vec2 vUv, vC; varying float vOn, vZ, vY, vN; uniform vec2 uC;\n#include <common>\n#include <logdepthbuf_pars_vertex>\nvoid main() { vUv = uv; vOn = on; vC = vec2(mod(cell, uC.x), uC.y - 1. - floor(cell / uC.x)); vec4 w = instanceMatrix * vec4(position, 1.); vY = w.y; vN = normalize(mat3(instanceMatrix) * vec3(0., 0., 1.)).x; vec4 m = modelViewMatrix * w; vZ = -m.z; gl_Position = projectionMatrix * m;\n#include <logdepthbuf_vertex>\n}',
      fragmentShader: `varying vec2 vUv, vC; varying float vOn, vZ, vY, vN; uniform sampler2D uT; uniform vec2 uC; uniform float uDim;\n#include <common>\n#include <logdepthbuf_pars_fragment>
        void main() {\n#include <logdepthbuf_fragment>
          vec2 s = vec2(${(SIZE + BORDER * 2).toFixed(3)}, ${(SIZE + BORDER * 2.6).toFixed(3)}), q = vUv * s - vec2(${BORDER.toFixed(3)}, ${(BORDER * 1.5).toFixed(3)}), i = q / ${SIZE.toFixed(3)};
          vec3 c = vec3(.80, .78, .73); if (i.x > 0. && i.y > 0. && i.x < 1. && i.y < 1.) c = texture2D(uT, (vC + clamp(i, .008, .992)) / uC).rgb;
          float l = .80 + .22 * vN + .012 * clamp(vY, -12., 16.), far = exp(-max(0., vZ - 48.) * .0135);
          c *= l * mix(.10, 1., far) * mix(1., mix(.10, 1.12, vOn), uDim);
          gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}`,
    }), n);
    mesh.frustumCulled = false;
    G.add(mesh);
    const lines = (count, colour, opacity) => {
      const b = new THREE.BufferGeometry();
      b.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 6), 3));
      const l = new THREE.LineSegments(b, new THREE.LineBasicMaterial({ color: colour, transparent: true, opacity }));
      l.frustumCulled = false;
      G.add(l);
      return l;
    };
    ropes = lines(n, 0x8a8478, 0.20).geometry.attributes.position;
    threads = lines(8, 0x2dd4bf, 0.95);
    place();
    changed();
  });
  void R;
  return api;
}
