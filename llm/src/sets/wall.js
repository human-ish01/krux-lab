// A film studio with a wall of lamps: 224 across, 224 down, three colours each. That is 150,528 numbers,
// the photo exactly as AlexNet gets it. A slide on rails moves over it, 11 dots wide, like the windows in
// AlexNet's first row, and the small wall beside it shows what the slide says at every stop.
// The room is modelled and lit in Blender (tools/stage/studio.py). Its light comes from the pictures
// that are really on the walls, and so do the reflections on the floor.
//
//   put({ pic, shift, power, veil, hole, slide, at, seen, art, work })   lay out the stage
//   slide([x, y])   move the slide, in dots      sweep(ms)   let it do the whole photo
//   nudge([x, y])   move the photo               art(fn)     draw on the big wall instead

import * as THREE from 'three';
import { add, lerp, tex, V } from '../kit.js';
import { enter, firstRow, hear, hearAt, pic, portrait, square } from '../eye/index.js';
import { glow, halves, lampPic, lampWall } from './lamps.js';
import { dark, loadRoom, mirrorRoom, roomMaterial, spotShadows } from './stage.js';
import { read, shrink } from '../eye/digits.js';

let got;
const loadStudio = () => (got ||= import('./studio/data.js').then((d) => loadRoom({ bin: d.studio, colour: d.studioC, lights: [d.studioL0, d.studioL1] })));
const S10 = 10, N = 224, MAP = 55;
const FLOOR_HEAD = /* glsl */ `
  uniform sampler2D uPA, uPB, uAA; uniform vec4 uA, uB; uniform vec3 uOnA; uniform float uOnB;
  vec3 seenIn(sampler2D t, vec2 uv, float lod, float soft) { vec2 e = smoothstep(vec2(-soft), vec2(soft), uv) * smoothstep(vec2(-soft), vec2(soft), 1. - uv); return textureLod(t, uv, lod).rgb * e.x * e.y; }`;
const FLOOR_LATE = /* glsl */ `
  if (vWR.y < .4 && vNR.y > .9) {
    vec3 look = normalize(vWR - cameraPosition), nn = normalize(vec3((sF(vWR * .9) - .47) * .030, 1., (sF(vWR * .9 + 9.) - .47) * .030)), r = reflect(look, nn);
    float f = .055 + .62 * pow(1. - max(0., dot(-look, nn)), 3.2), worn = .55 + .75 * smoothstep(.3, .62, sF(vWR * .11)); vec3 sum = vec3(0.);
    { float t = (uA.w - vWR.z) / r.z; if (t > 0.) { vec3 h = vWR + r * t; vec2 uv = (h.xy - uA.xy) / uA.z + .5; float blur = 1.6 + .050 * t; sum += mix(seenIn(uPA, uv, blur, .012 + t * .0009), seenIn(uAA, uv, blur + 2., .012 + t * .0009), uOnA.y) * uOnA.x * mix(1., 1. - uOnA.z, step(.001, uOnA.z)); } }
    { vec3 nb = vec3(sin(uB.w), 0., cos(uB.w)), ub = vec3(cos(uB.w), 0., -sin(uB.w)); float cz = ${'3.5'}; vec3 cb = vec3(uB.x, uB.y, cz); float t = dot(cb - vWR, nb) / dot(r, nb); if (t > 0. && dot(r, nb) < 0.) { vec3 h = vWR + r * t - cb; vec2 uv = vec2(dot(h, ub), h.y) / uB.z + .5; sum += seenIn(uPB, uv, .4 + .03 * t, .014 + t * .0009) * uOnB; } }
    outgoingLight += sum * f * worn;
  }`;

export function wallSet(scene, { changed, R, sfx }) {
  dark(scene);
  scene.background = new THREE.Color(0x030303);
  const G = new THREE.Group(), S = { pic: '', shift: [0, 0], power: 1, veil: 0, hole: 0, slide: -1, at: [112, 112], seen: 0, art: 0, busy: false, move: false, glass: 0 };
  scene.add(G);
  let room, skin, tall = null, t = 0, img, x = null, row = null, said = null, top = 1, spent = null, run = null, nudging = null, loud = 0, last = -1, power = 0, veil = 0, artOn = 0, workLight = 0, drawn = null, token = 0;
  let avg = [new THREE.Color(), new THREE.Color()], avgArt = [new THREE.Color(), new THREE.Color()];
  const board = tex(1024, 1024, (g, w, h) => ((g.fillStyle = '#000'), g.fillRect(0, 0, w, h)));
  const A = lampWall(40, N, board), B = lampWall(24, MAP);
  const at = { a: V(-17.5, 26.2, 0.16), b: V(33.5, 20.2, 3.5) };
  A.mesh.position.copy(at.a);
  B.mesh.position.copy(at.b).add(V(Math.sin(-0.3), 0, Math.cos(-0.3)).multiplyScalar(0.16));
  B.mesh.rotation.y = -0.3;
  G.add(A.mesh, B.mesh);
  const mapPx = new Uint8Array(MAP * MAP * 4).fill(255);
  let beam, mount, bulb, glass, strokes = [];
  const ink = (g, w) => {
    g.strokeStyle = '#fff';
    g.lineWidth = w * 0.075;
    g.lineCap = g.lineJoin = 'round';
    g.shadowColor = '#5eead4';
    g.shadowBlur = 26;
    for (const q of strokes) (g.beginPath(), q.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b)), q.length === 1 && g.lineTo(q[0][0] + 0.1, q[0][1]), g.stroke());
    g.shadowBlur = 0;
  };
  const pane = new THREE.DataTexture(new Uint8Array(11 * 11 * 4), 11, 11);
  pane.colorSpace = THREE.SRGBColorSpace;
  const work = new THREE.DirectionalLight(0xdfe8ff, 0);
  work.position.set(10, 60, 70);
  scene.add(work, work.target);

  const spot = ([px, py]) => V(at.a.x + (px / N - 0.5) * 40, at.a.y + (0.5 - py / N) * 40, 1.0);
  function photo() {
    if (!img) return;
    const q = square(img, S.shift);
    x = enter(q.rgba);
    A.U.uPic.value = lampPic(q.rgba, N, A.U.uPic.value);
    avg = halves(q.rgba, N);
    api.rgba = q.rgba;
    tell();
  }
  // What the slide says everywhere. The small wall only shows the stops it has made.
  function tell() {
    said = null;
    if (S.slide >= 0 && x && row) {
      said = hear(x, row, S.slide);
      top = 1e-6;
      for (const v of said) top = Math.max(top, v);
    }
    paint();
  }
  function paint() {
    if (S.draw) return tiny8(api.drawn?.small);
    for (let i = 0; i < MAP * MAP; i++) {
      const c = said && spent ? glow((said[i] / top) * spent[i]) : [0, 0, 0];
      mapPx[i * 4] = c[0]; mapPx[i * 4 + 1] = c[1]; mapPx[i * 4 + 2] = c[2];
    }
    B.U.uPic.value = lampPic(mapPx, MAP, B.U.uPic.value);
    B.avg = halves(mapPx, MAP);
  }
  function stop() {   // the slide stands still here: light up what it just said
    if (!spent || !said) return;
    const c = (S.at[0] - 3.5) / 4, r = (S.at[1] - 3.5) / 4;
    let now = false;
    for (let j = Math.max(0, Math.ceil(r - 1.6)); j <= Math.min(MAP - 1, r + 1.6); j++)
      for (let i = Math.max(0, Math.ceil(c - 1.6)); i <= Math.min(MAP - 1, c + 1.6); i++) if (!spent[j * MAP + i]) (spent[j * MAP + i] = 1), (now = true);
    if (now) paint();
  }
  const place = () => {
    if (!mount) return;
    const p = spot(S.at);
    mount.position.set(p.x, p.y, 0.7);
    bulb.position.copy(mount.position);
    beam.position.set(p.x, at.a.y, 1.0);
    glass.position.set(p.x, p.y, 0.62);
    A.U.uHole.value.set(S.at[0] / N, 1 - S.at[1] / N, 5.5 / N, 1);
  };
  const share = () => (spent ? spent.reduce((a, b) => a + b, 0) / spent.length : 0);

  const api = {
    G, full: true, near: 0.12, far: 330, s: S, tags: [], shots: {}, ready: null, slides: false,
    get heard() { return loud; },
    get seen() { return share(); },
    // How many of the 150,528 numbers are not what they were before the photo moved.
    get differs() {
      if (!img || !api.rgba) return 0;
      const key = S.pic + S.shift;
      if (api.diffKey !== key) {
        const a = square(img).rgba, b = api.rgba;
        let n = 0;
        for (let i = 0; i < a.length; i++) if (i % 4 < 3 && a[i] !== b[i]) n++;
        api.diffKey = key; api.diff = n;
      }
      return api.diff;
    },
    dot: (px, py) => (api.rgba ? [0, 1, 2].map((k) => api.rgba[(py * N + px) * 4 + k]) : [0, 0, 0]),
    // The stop this slide likes most.
    best() {
      if (!said) return [112, 112];
      const i = said.indexOf(Math.max(...said));
      return [(i % MAP) * 4 + 5.5, Math.floor(i / MAP) * 4 + 5.5];
    },
    again() { if (S.art && drawn) api.art(drawn); },
    floor: () => 0.5,
    put({ pic: name = 'cat', shift = [0, 0], power: p = 1, veil: v = 0, slide = -1, at: where = [112, 112], seen = 0, art = null, work: wl = 0, move = false, draw = false, rig = slide >= 0 || move, glass: gl = slide >= 0 ? 1 : 0 } = {}) {
      run = nudging = null;
      if (draw && !S.draw) strokes = [];
      S.draw = draw;
      if (draw) art = art || ink;
      Object.assign(S, { shift: [...shift], power: p, veil: v, slide, at: [...where], work: wl, move, busy: false, rig, glass: gl });
      spent = new Uint8Array(MAP * MAP).fill(seen);
      S.art = art ? 1 : 0;
      if (art) api.art(art);
      const load = ++token;
      if (S.pic !== name || !img) {
        S.pic = name;
        api.ready = Promise.all([built, pic(name), firstRow()]).then(([, i, r]) => {
          if (load !== token && S.pic !== name) return;
          img = i;
          row = r;
          api.row = r;
          portraitOf();
          photo();
          changed();
        });
      } else portraitOf(), photo();
      place();
      settle(1);
    },
    // Draw on the big wall. fn(g, w, h) paints light on black.
    art(fn) {
      S.art = fn ? 1 : 0;
      if (!fn) return;
      drawn = fn;
      const paintArt = () => {
        board.redraw((g, w, h) => ((g.fillStyle = '#000'), g.fillRect(0, 0, w, h), fn(g, w, h)));
        const g = board.image.getContext('2d', { willReadFrequently: true }), d = g.getImageData(0, 0, 1024, 1024).data;
        avgArt = halves(d, 1024);
      };
      paintArt();
      document.fonts?.ready.then(() => drawn === fn && paintArt());
    },
    pick_(i) { S.slide = i; S.glass = 1; portraitOf(); tell(); },
    slide(p, how) {
      if (!p) return;
      if (S.draw) return pen(p, how);
      S.at = [Math.min(N, Math.max(0, p[0])), Math.min(N, Math.max(0, p[1]))];
      place();
      stop();
      listen(true);
      changed();
    },
    sweep(ms = 4200) {
      spent.fill(0);
      run = { t: 0, ms };
      S.busy = true;
    },
    nudge(to, ms = 900) {
      nudging = { from: [...S.shift], to, t: 0, ms };
      S.busy = true;
    },
    touch(ray) {
      if ((!S.move && !S.draw) || S.busy) return null;
      const h = ray.intersectObject(A.mesh)[0];
      return h ? { kind: 'slide', at: [h.uv.x * N, (1 - h.uv.y) * N] } : null;
    },
    snap() {
      if (run) (run = null), spent.fill(1), (S.at = [N - 6, N - 6]), paint();
      if (nudging) (S.shift = [...nudging.to]), (nudging = null), photo();
      S.busy = false;
      settle(1);
      place();
    },
    tick(dt, reduce) {
      t += reduce ? 0 : dt;
      if (run) {
        run.t += dt * 1000;
        const k = reduce ? 1 : Math.min(1, run.t / run.ms), lanes = 11, l = Math.min(lanes - 1e-6, k * lanes), n = Math.floor(l), f = l - n, across = n % 2 ? 1 - f : f;
        S.at = [5.5 + across * (N - 11), 5.5 + (n + Math.min(1, f * 1.0) * 0) * ((N - 11) / (lanes - 1))];
        for (let j = 0; j < Math.min(MAP, Math.ceil((n + 1) * 5)); j++) for (let i = 0; i < MAP; i++) if (j < n * 5 || (n % 2 ? i >= across * MAP - 1 : i <= across * MAP + 1)) spent[j * MAP + i] = 1;
        paint();
        place();
        listen(false);
        if (k >= 1) spent.fill(1), paint(), (run = null), (S.busy = false), changed();
      }
      if (nudging) {
        nudging.t += dt * 1000;
        const k = reduce ? 1 : Math.min(1, nudging.t / nudging.ms), e = k * k * (3 - 2 * k);
        const s = nudging.from.map((a, i) => Math.round(lerp(a, nudging.to[i], e)));
        if (s[0] !== S.shift[0] || s[1] !== S.shift[1]) (S.shift = s), photo();
        if (k >= 1) (nudging = null), (S.busy = false), changed();
      }
      settle(reduce ? 1 : Math.min(1, dt * 4));
    },
  };

  // ---------- drawing on the wall with a finger ----------
  function pen(p, how) {
    if (how === 'over') return;
    if (how === 'down' || !strokes.length) strokes.push([]);
    strokes.at(-1).push([(p[0] / N) * 1024, (p[1] / N) * 1024]);
    // Only the board: its light in the room is about the same for any drawing.
    board.redraw((g, w, h) => ((g.fillStyle = '#000'), g.fillRect(0, 0, w, h), ink(g, w)));
    avgArt.forEach((q) => q.setScalar(0.10));
    const small = shrink(strokes);
    api.drawn = small ? { ...read(small), small, dots: strokes.flat().length } : null;
    tiny8(small);
    changed();
  }
  // What the small eye really gets: eight by eight dots. They go on the second wall.
  function tiny8(small) {
    for (let i = 0; i < MAP * MAP; i++) {
      const r = Math.floor(((i / MAP) | 0) / 6.875), c = Math.floor((i % MAP) / 6.875), v = small ? small[r * 8 + c] : 0;
      const q = glow(v);
      mapPx[i * 4] = q[0]; mapPx[i * 4 + 1] = q[1]; mapPx[i * 4 + 2] = q[2];
    }
    B.U.uPic.value = lampPic(mapPx, MAP, B.U.uPic.value);
    B.avg = halves(mapPx, MAP);
  }
  Object.assign(api, { drawn: null, wipe: () => ((strokes = []), (api.drawn = null), tiny8(null), api.art(ink), changed()), scribble: (list) => ((strokes = list.map((q) => [...q])), pen(list.at(-1).at(-1).map((v) => (v / 1024) * N), 'drag')) });

  let beeped = 0;
  function listen(sound) {
    if (S.slide < 0 || !x || !row) return void (loud = 0);
    loud = Math.min(1, Math.max(0, hearAt(x, row, S.slide, Math.round(S.at[0] - 5.5), Math.round(S.at[1] - 5.5)) / top));
    const step = Math.floor(loud * 5);
    if (sound && step !== last && step > 1 && performance.now() - beeped > 70) sfx('ding', 0.12 + loud * 0.75), (beeped = performance.now());
    last = step;
  }
  function portraitOf() {
    if (S.slide < 0 || !row) return;
    const p = portrait(row.w, S.slide), d = pane.image.data;
    for (let r = 0; r < 11; r++) d.set(p.subarray(r * 44, r * 44 + 44), (10 - r) * 44);
    pane.needsUpdate = true;
  }
  function settle(k) {
    power = lerp(power, S.power, k);
    veil = lerp(veil, S.veil, k);
    artOn = lerp(artOn, S.art, k);
    workLight = lerp(workLight, S.work || 0, k);
    A.U.uOn.value = power;
    A.U.uVeil.value = veil < 0.01 ? 0 : veil;
    A.U.uArtOn.value = artOn;
    B.U.uOn.value = 1;
    if (!skin) return;
    [beam, mount, bulb, glass].forEach((m) => (m.visible = !!S.rig));
    glass.material.opacity = 0.74 * S.glass;
    glass.visible = S.rig && S.glass > 0;
    bulb.material.color.setRGB(0.10 + 0.05 * loud, 0.02 + 2.2 * loud, 0.02 + 1.9 * loud);
    const lamp = (j) => skin.glow[j].copy(avg[j]).lerp(avgArt[j], artOn).multiplyScalar(1.9 * power * (1 - 0.97 * veil));
    lamp(0); lamp(1);
    skin.glow[2].copy(B.avg?.[0] || skin.glow[2].setRGB(0, 0, 0)).add(B.avg?.[1] || skin.glow[2]).multiplyScalar(1.0);
    skin.glow[3].setRGB(0.86, 0.93, 1).multiplyScalar(0.05 + workLight * 0.95);
    skin.glow[4].setRGB(1, 0.70, 0.40).multiplyScalar(0.55);
    skin.glow[5].setRGB(0.42, 0.60, 1).multiplyScalar(0.20);
    work.intensity = 0.25 + 2.0 * workLight + 1.2 * (avg[0].g + avg[1].g) * power;
    const u = skin.uniforms;
    u.uPA.value = A.U.uPic.value;
    u.uPB.value = B.U.uPic.value;
    u.uOnA.value.set(power, artOn, veil < 0.01 ? 0 : veil);
  }

  const C = (px, py, pz) => V(px * S10, pz * S10, -py * S10), up = () => tall ?? innerWidth / innerHeight < 0.95;
  const shot = (p, q, pq = q, ms = 2400, zoom = false, pp = p) => (a) => { tall = a < 0.95; return { t: C(...(up() ? pp : p)), p: C(...(up() ? pq : q)), ms, zoom }; };
  const eye = [-1.93, 0, 2.86];
  Object.assign(api.shots, {
    wide: shot([0.45, 0, 2.05], [0.15, -8.9, 1.85], [0.45, -17.5, 2.4], 2800),
    // The whole picture, however tall the window is.
    front: (a) => ({ ...shot([-1.75, 0, 2.36], [-1.45, -8.9, 2.0], [-1.75, -10.2, 2.2])(a), fit: 44 }),
    low: shot([-1.2, 0, 2.2], [1.6, -7.6, 0.75], [0.2, -10.5, 0.9], 2800),
    near: shot([-1.75, 0, 2.60], [-1.55, -4.0, 2.45], [-1.75, -5.4, 2.5]),
    eye: shot(eye, [-1.85, -2.2, 2.80], [-1.93, -2.7, 2.8], 2200, true),
    lamps: shot(eye, [-1.925, -0.34, 2.85], [-1.93, -0.42, 2.85], 5200, true),
    lamp: shot(eye, [-1.928, -0.095, 2.858], [-1.93, -0.12, 2.86], 4200, true),
    map: shot([3.35, -0.35, 1.98], [2.55, -4.9, 1.9], [2.35, -5.8, 1.95]),
    chair: shot([-1.0, 0, 2.1], [2.35, -7.3, 1.35], [1.4, -9.8, 1.5], 3000),
  });

  const built = loadStudio().then((r) => {
    room = r;
    skin = roomMaterial(room, { head: FLOOR_HEAD, late: FLOOR_LATE, uniforms: { uPA: { value: A.U.uPic.value }, uPB: { value: A.U.uPic.value }, uAA: { value: board }, uA: { value: new THREE.Vector4(at.a.x, at.a.y, 40, 0.06) }, uB: { value: new THREE.Vector4(at.b.x, at.b.y, 24, -0.3) }, uOnA: { value: V(1, 0, 0) }, uOnB: { value: 1 } } });
    add(G, room.parts.still, skin, 0, 0, 0, false).scale.setScalar(S10);
    const metal = roomMaterial(room, { plain: true, side: THREE.DoubleSide });
    [beam, mount] = ['beam', 'mount'].map((k) => add(G, room.parts[k], metal, 0, 0, 0, false));
    bulb = add(G, room.parts.bulb, new THREE.MeshBasicMaterial({ color: 0x221111 }), 0, 0, 0, false);
    [beam, mount, bulb].forEach((m) => m.scale.setScalar(S10));
    pane.magFilter = THREE.NearestFilter;
    glass = add(G, new THREE.PlaneGeometry(room.hole * 20, room.hole * 20), new THREE.MeshBasicMaterial({ map: pane, transparent: true, opacity: 0.7, toneMapped: false }), 0, 0, 0, false);
    settle(1);
    mirrorRoom(R, scene, V(0, 20, 45), { blur: 0.04, hide: [mount, beam, glass, bulb] });
    scene.environmentIntensity = 0.9;
    place();
  });
  return api;
}
