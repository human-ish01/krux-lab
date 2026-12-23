// A phone on a bedside table at one in the morning. The room was modelled and lit in Blender
// (tools/stage/phone.py). Later the same table stands there for twenty billion years.
//
//   say(screen)     what the phone shows: ready, asked, paris, baby, told, flat?, flat, setup, apps, gone
//   ask()           the question goes out and the answer comes in, a word at a time
//   time(k)         0 tonight, 1 a day, 2 a year, 3 a hundred years, 4 ten thousand, 5 five billion, 6 twenty billion
//   wait()          let time run to the next stop
//   drop(n)         switch off the first n apps

import * as THREE from 'three';
import { add, lerp, rng, tex, V } from '../kit.js';
import { halo } from './wild/look.js';
import { dark, loadRoom, mirrorRoom, NOISE, roomMaterial } from './stage.js';

let got;
export const loadPhone = () => (got ||= import('./phone/data.js').then((d) => loadRoom({ bin: d.bin, colour: d.colour, lights: [d.l0, d.l1] })));
const S10 = 10; // ten units to a metre
const step = (x, a, b) => ((x = Math.min(1, Math.max(0, (x - a) / (b - a)))), x * x * (3 - 2 * x));
export const APPS = ['Ask AI', 'Voice typing', 'Translate', 'Face unlock', 'Find in photos', 'Live captions', 'Alarm', 'Calls', 'Torch'];
export const LOST = 6; // how many of those need a trained AI
// How long training takes when every knob has to be asked one by one. A real one with
// 405 billion knobs took at least 54 days (the stretch of Llama 3's training its makers wrote about). The backward trip
// costs about two forward trips, so together three. One by one costs a forward trip for each knob.
export const DAYS = 54, BIG = 405e9, YEARS = (DAYS * BIG) / 3 / 365.25;
export const STOPS = [
  { t: 0, name: 'Tonight' }, { t: 1 / 365.25, name: '1 day later' }, { t: 1, name: '1 year later' }, { t: 100, name: '100 years later' },
  { t: 1e4, name: '10,000 years later' }, { t: 5e9, name: '5 billion years later' }, { t: YEARS, name: '20 billion years later' },
];
// What every stop looks like. The numbers in between are blended.
const LOOK = [
  //        night        screen sun  bedside  dust wilt crumble sand city  ruin sun size/colour          sky top              sky low
  { night: 1, screen: 1, sun: 0, warm: 0, dust: 0, wilt: 0, crumb: 0, sand: 0, city: 1, ruin: 0, disc: 0.0, sc: [1, 0.9, 0.7], hi: [0.006, 0.012, 0.035], lo: [0.05, 0.055, 0.10], star: 0.5 },
  { night: 0.35, screen: 0.5, sun: 1, warm: 0, dust: 0, wilt: 0, crumb: 0, sand: 0, city: 0.15, ruin: 0, disc: 1, sc: [1, 0.86, 0.66], hi: [0.16, 0.33, 0.68], lo: [0.62, 0.66, 0.70], star: 0 },
  { night: 0.4, screen: 0.6, sun: 0.75, warm: 0, dust: 0.6, wilt: 1, crumb: 0, sand: 0, city: 0.15, ruin: 0, disc: 1, sc: [1, 0.80, 0.56], hi: [0.20, 0.33, 0.58], lo: [0.70, 0.62, 0.52], star: 0 },
  { night: 0.4, screen: 0.8, sun: 0.5, warm: 0, dust: 1, wilt: 1, crumb: 0.42, sand: 0, city: 0, ruin: 0.55, disc: 1, sc: [1, 0.66, 0.38], hi: [0.13, 0.19, 0.33], lo: [0.62, 0.40, 0.26], star: 0 },
  { night: 0.3, screen: 0.9, sun: 0.0, warm: 0, dust: 1, wilt: 1, crumb: 1.05, sand: 1, city: 0, ruin: 1.2, disc: 1, sc: [1, 0.72, 0.44], hi: [0.10, 0.17, 0.34], lo: [0.66, 0.46, 0.30], star: 0.12 },
  { night: 0.0, screen: 0.8, sun: 0.0, warm: 0, dust: 1, wilt: 1, crumb: 1.05, sand: 1, city: 0, ruin: 1.2, disc: 14, sc: [1, 0.20, 0.05], hi: [0.09, 0.012, 0.004], lo: [0.55, 0.10, 0.02], star: 0 },
  { night: 0.0, screen: 1.5, sun: 0.0, warm: 0, dust: 1, wilt: 1, crumb: 1.05, sand: 1, city: 0, ruin: 1.2, disc: 0, sc: [0.2, 0.02, 0.01], hi: [0.0005, 0.0005, 0.0012], lo: [0.001, 0.001, 0.002], star: 0.16 },
];
const mix = (a, b, k) => Object.fromEntries(Object.keys(a).map((q) => [q, Array.isArray(a[q]) ? a[q].map((v, j) => lerp(v, b[q][j], k)) : lerp(a[q], b[q], k)]));

export function phoneSet(scene, { changed, R }) {
  dark(scene);
  const G = new THREE.Group(), r = rng(12);
  scene.add(G);
  const U = { uDust: { value: 0 }, uCrumb: { value: 0 }, uWilt: { value: 0 }, uTime: { value: 0 }, uRot: { value: 0 } };
  const S = { at: 0, busy: false, screen: 'ready', chars: 0, off: 0, told: 0 };
  let look = { ...LOOK[0] }, from = null, run = 0, room, still, phone, plant, water, shade, face = null, clock = null, seen = '', flash = 0;

  // ---------- the light that is not baked ----------
  const day = new THREE.DirectionalLight(0xffd9b0, 0), sky = new THREE.HemisphereLight(0x8fb0ff, 0x6b5a48, 0), glowIn = new THREE.PointLight(0xbcd4ff, 0, 9, 1.6);
  day.position.set(-30, 32, -46);
  scene.add(day, day.target, sky, glowIn);

  // ---------- what you see out of the window ----------
  const town = tex(2048, 1024, (g, w, h) => {
    // red: how near a building is. green: its lit windows. blue: is the window cold or warm.
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    for (const [shade, top, wide, gap, win] of [[70, 0.60, 26, 0, 3], [115, 0.52, 40, 2, 4], [170, 0.40, 62, 10, 6], [240, 0.22, 118, 60, 10]]) {
      for (let x = -40; x < w; ) {
        const b = wide * (0.6 + r() * 0.9), y = h * (1 - top * (0.55 + r() ** 1.7 * 0.62)), late = 0.10 + r() * 0.26;
        g.fillStyle = `rgb(${shade},0,0)`;
        g.fillRect(x, y, b, h - y);
        if (r() < 0.45) g.fillRect(x + b * 0.3, y - win * (2 + r() * 3), b * 0.2, win * 6);
        for (let u = x + win; u < x + b - win * 1.5; u += win * 1.9) for (let v = y + win * 1.6; v < h; v += win * 2.3) if (r() < late) (g.fillStyle = `rgb(${shade},${(70 + r() ** 2 * 185) | 0},${r() < 0.78 ? 0 : 200})`), g.fillRect(u, v, win, win * 1.25);
        x += b + gap * r();
      }
    }
  });
  town.colorSpace = THREE.NoColorSpace;
  const skyU = { uHi: { value: new THREE.Vector3() }, uLo: { value: new THREE.Vector3() }, uSc: { value: new THREE.Vector3() }, uSun: { value: new THREE.Vector2(-0.12, 0.35) }, uDisc: { value: 0 }, uStar: { value: 0 }, uCity: { value: 1 }, uRuin: { value: 0 }, uTown: { value: town }, uT: U.uTime, uSand: { value: 0 } };
  const back = add(G, new THREE.SphereGeometry(300, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: skyU,
    vertexShader: '#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);\n#include <logdepthbuf_vertex>\n}',
    fragmentShader: `#include <common>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 uHi, uLo, uSc; uniform vec2 uSun; uniform float uDisc, uStar, uCity, uRuin, uT, uSand; uniform sampler2D uTown; varying vec3 vD; ${NOISE}
      void main() {
        #include <logdepthbuf_fragment>
        vec3 d = normalize(vD); vec2 a = vec2(atan(d.x, -d.z), asin(d.y)); // left and right, up and down, looking out of the window
        float up = max(a.y, 0.); vec3 c = mix(uLo, uHi, 1. - exp(-up * 3.4));
        vec2 q = a - uSun; float R = .045 * uDisc, L = length(q);
        vec3 grain = uDisc > 4. ? vec3(.55 + .9 * sF(vec3(a * 9., uT * .06))) : vec3(1.);
        float edge = uDisc > .01 ? smoothstep(R, R * .94, L) : 0.; c += uSc * (edge * (uDisc > 4. ? 1.6 : 9.) * grain + min(1., uDisc) * (.55 * exp(-max(0., L - R) * 7.) + .22 * exp(-max(0., L - R) * 2.2)));
        vec3 sp = d * 170.; vec3 id = floor(sp); float st = step(.9955, sH(id)) * smoothstep(.5, .0, length(fract(sp) - .5)); c += uStar * st * (1. - edge) * (.4 + 2. * sH(id + 5.)) * smoothstep(0., .2, a.y);
        // the city, and what is left of it. It is out of focus, the way a camera would see it.
        float fell = 1. + uRuin * (.9 + 2.2 * sN(vec3(a.x * 30., 1., 2.)));
        vec2 uv = vec2(a.x * .62 + .5, (a.y * fell + .30) / .56);
        if (uSand < .999 && uRuin < 1.15 && uv.y > .002 && uv.y < .998) {
          vec4 t = texture2D(uTown, uv, 1.6); float near = t.r, on = smoothstep(.08, .22, near);
          vec3 wall = mix(uLo * .82, uLo * .16 + uHi * .10, .1 + .9 * near), lit = mix(vec3(1., .60, .26), vec3(.70, .86, 1.), smoothstep(.1, .5, t.b / max(t.g, .05))) * t.g * 2.1 * uCity;
          c = mix(c, wall + lit, on * (1. - uSand)); }
        else if (a.y < -.29) c = mix(c, uLo * .3, 1. - uSand);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }), 0, 7, 0, false);
  back.frustumCulled = false;
  back.renderOrder = -5;

  // ---------- the desert that comes after ----------
  const sandGeo = new THREE.PlaneGeometry(340, 340, 170, 170);
  sandGeo.rotateX(-Math.PI / 2);
  {
    const p = sandGeo.attributes.position, wob = (x, z) => Math.sin(x * 0.045 + Math.sin(z * 0.03) * 1.7) * 2.2 + Math.sin(z * 0.075 + x * 0.02) * 1.3 + Math.sin(x * 0.19 + z * 0.13) * 0.22;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), z = p.getZ(k), d = Math.hypot(x, z);
      p.setY(k, wob(x, z) * step(d, 5, 40) + 0.5 * Math.sin(x * 0.9 + z * 0.5) * step(d, 1, 6) * (1 - step(d, 6, 26)) * 0.5 - step(d, 60, 170) * 2);
    }
    sandGeo.computeVertexNormals();
  }
  // The wind piles it up against the table. Finer than the rest, so it gets its own patch.
  const BOX = [0, -0.2, 2.6, 1.9], drift = new THREE.PlaneGeometry(26, 26, 120, 120);
  drift.rotateX(-Math.PI / 2);
  {
    const p = drift.attributes.position, q = sandGeo.attributes.position, at = (i, j) => q.getY(j * 171 + i);
    const base = (x, z) => { const u = (x + 170) / 2, v = (z + 170) / 2, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return a + b < 1 ? at(i, j) + a * (at(i + 1, j) - at(i, j)) + b * (at(i, j + 1) - at(i, j)) : at(i + 1, j + 1) + (1 - a) * (at(i, j + 1) - at(i + 1, j + 1)) + (1 - b) * (at(i + 1, j) - at(i + 1, j + 1)); };
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k) + BOX[0], z = p.getZ(k) + BOX[1], d = Math.hypot(Math.max(0, Math.abs(x - BOX[0]) - BOX[2]), Math.max(0, Math.abs(z - BOX[1]) - BOX[3]));
      const lee = 0.75 + 0.35 * Math.sin(x * 0.8 + 1.1) + 0.2 * Math.sin(x * 1.9 + z * 1.3);
      p.setXYZ(k, x, base(x, z) + 1.0 * lee * Math.exp(-d * d * 0.16) - 0.09, z);
    }
    drift.computeVertexNormals();
  }
  const sandM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }), sandU = { uCold: { value: 0 }, uHaze: skyU.uLo, uHot: { value: 0 }, uBox: { value: new THREE.Vector4(...BOX) }, uAway: { value: new THREE.Vector2(0, 1) } };
  sandM.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, sandU);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW3;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW3 = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uCold, uHot; uniform vec3 uHaze; uniform vec4 uBox; uniform vec2 uAway; varying vec3 vW3; ${NOISE}`)
      .replace('#include <color_fragment>', 'float n3 = sF(vW3 * .8), g3 = sN(vW3 * 60.); diffuseColor.rgb = mix(vec3(.50, .33, .19), vec3(.62, .44, .27), n3) * (.86 + .28 * g3); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.035, .03, .032) * (.5 + 1.4 * n3), uCold);')
      .replace('#include <normal_fragment_maps>', '{ vec3 q = vW3; float e = .06; vec2 w = vec2(1.9, 5.2); float h0 = sin(q.x * w.x + q.z * w.y + 5. * sN(q * .35)), hx = sin((q.x + e) * w.x + q.z * w.y + 5. * sN((q + vec3(e, 0, 0)) * .35)), hz = sin(q.x * w.x + (q.z + e) * w.y + 5. * sN((q + vec3(0, 0, e)) * .35)); float k3 = .013 * (1. - uCold) / (1. + .004 * dot(vViewPosition, vViewPosition)); vec3 nw = normalize(vec3(-(hx - h0) / e * k3, 1., -(hz - h0) / e * k3)); normal = normalize(normal + (viewMatrix * vec4(nw - vec3(0, 1, 0), 0.)).xyz); }')
      .replace('#include <opaque_fragment>', 'vec2 bd = max(abs(vW3.xz - uBox.xy) - uBox.zw, 0.); float under = 0.; for (int k = 0; k < 14; k++) { float t = (float(k) + .5) / 14.; vec2 e = max(abs(vW3.xz - uAway * t - uBox.xy) - uBox.zw, 0.); under = max(under, 1. - smoothstep(0., .2 + 1.1 * t, length(e))); } outgoingLight *= (1. - .55 * under) * (1. - .5 * exp(-length(bd) * 1.6));\n float cr = smoothstep(.50, .47, abs(sN(vW3 * .55) - .5) * 2. + .47); outgoingLight += uHot * vec3(1.6, .28, .03) * pow(cr, 3.) * smoothstep(.35, .7, sN(vW3 * .16));\n outgoingLight = mix(outgoingLight, uHaze, 1. - exp(-max(0., length(vViewPosition) - 8.) * .0125));\n#include <opaque_fragment>');
  };
  const sand = add(G, sandGeo, sandM, 0, -8, 0, false);
  sand.visible = false;
  sand.add(new THREE.Mesh(drift, sandM));

  // ---------- the phone's screen ----------
  const W = 720, H = 1500;
  const rr = (g, x, y, w, h, q) => (g.beginPath(), g.roundRect(x, y, w, h, q), g.fill());
  const wrap = (g, text, w) => {
    const out = [''];
    for (const word of text.split(' ')) {
      const t = (out.at(-1) + ' ' + word).trim();
      if (g.measureText(t).width > w) out.push(word);
      else out[out.length - 1] = t;
    }
    return out;
  };
  const F = (s, w = 400) => `${w} ${s}px Geist, system-ui, sans-serif`;
  const Q = 'What’s the capital of France?', A = 'The capital of France is Paris.', B = 'The capital of France is Madrid.';
  function bar(g, title, note) {
    g.fillStyle = '#fafafa';
    g.font = F(30, 600);
    g.fillText(S.at ? '' : '1:07', 62, 66);
    g.fillStyle = '#d4d4d8';
    rr(g, W - 112, 44, 48, 24, 7);
    g.fillStyle = '#0b0b0d';
    rr(g, W - 109, 47, S.at > 4 ? 40 : 14, 18, 4);
    g.fillStyle = '#000';
    rr(g, W / 2 - 88, 26, 176, 50, 25);
    g.textAlign = 'center';
    g.fillStyle = '#fafafa';
    g.font = F(38, 600);
    g.fillText(title, W / 2, note ? 158 : 172);
    g.fillStyle = '#8b8b94';
    g.font = F(23);
    if (note) g.fillText(note, W / 2, 196);
    g.textAlign = 'left';
  }
  const bubble = (g, text, y) => {
    g.font = F(37);
    const l = wrap(g, text, 480), w = Math.max(...l.map((t) => g.measureText(t).width)) + 60;
    g.fillStyle = '#2f2f35';
    rr(g, W - w - 44, y, w, l.length * 50 + 40, 34);
    g.fillStyle = '#fafafa';
    l.forEach((t, k) => g.fillText(t, W - w - 14, y + 58 + k * 50));
    return y + l.length * 50 + 40;
  };
  const reply = (g, text, y, size = 44) => (g.fillStyle = '#fafafa', g.font = F(size), wrap(g, text, W - 130).forEach((t, k) => g.fillText(t, 58, y + k * size * 1.36)));
  function thumbs(g, y, on) {
    g.lineWidth = 4.5;
    g.lineJoin = 'round';
    [[62, 1], [150, -1]].forEach(([x, up]) => {
      const hot = up < 0 && on;
      g.save();
      g.translate(x + 26, y);
      if (hot) (g.fillStyle = '#ef4444'), g.beginPath(), g.arc(0, 0, 44, 0, 7), g.fill();
      g.scale(1, up);
      g.strokeStyle = hot ? '#fff' : '#a1a1aa';
      g.stroke(new Path2D('M-20 -2h9v20h-9z M-11 0l9 -19c6 0 8 4 7 9l-2 8h13c4 0 6 3 5 7l-3 10c-1 3 -3 4 -6 4h-23'));
      g.restore();
    });
  }
  const box = (g, text) => {
    g.fillStyle = '#26262b';
    rr(g, 40, H - 170, W - 80, 104, 52);
    g.font = F(35);
    g.fillStyle = text ? '#fafafa' : '#8b8b94';
    g.fillText(text || 'Ask anything', 84, H - 106);
    g.fillStyle = text ? '#fafafa' : '#4b4b52';
    g.beginPath();
    g.arc(W - 94, H - 118, 36, 0, 7);
    g.fill();
    g.strokeStyle = '#18181b';
    g.lineWidth = 6;
    g.stroke(new Path2D(`M${W - 94} ${H - 101}v-34m-15 15l15 -15l15 15`));
  };
  const yrs = (t) => (t < 0.9 ? 'less than a day' : t);
  function draw(g) {
    g.fillStyle = '#0b0b0d';
    g.fillRect(0, 0, W, H);
    g.textBaseline = 'alphabetic';
    const s = S.screen;
    if (s === 'gone') return (g.fillStyle = '#000'), g.fillRect(0, 0, W, H);
    if (s === 'ready' || s === 'asked' || s === 'paris') {
      bar(g, 'ChatGPT');
      if (s === 'ready') (g.textAlign = 'center'), (g.font = F(44, 500)), (g.fillStyle = '#fafafa'), g.fillText('What can I help with?', W / 2, 660), (g.textAlign = 'left');
      else {
        const y = bubble(g, Q, 260);
        if (S.chars > 0) reply(g, A.slice(0, S.chars), y + 110);
        else (g.fillStyle = '#fafafa'), g.beginPath(), g.arc(74, y + 92, 14, 0, 7), g.fill();
        if (S.chars >= A.length) thumbs(g, y + 280, false);
      }
      box(g, s === 'ready' ? Q : '');
    } else if (s === 'baby' || s === 'told') {
      bar(g, 'Baby AI', 'first day of training');
      const y = bubble(g, Q, 260);
      reply(g, B.slice(0, S.chars), y + 110);
      if (S.chars >= B.length) thumbs(g, y + 280, s === 'told');
      if (s === 'told') (g.fillStyle = '#ef4444'), (g.font = F(40, 600)), g.fillText('Wrong.', 58, y + 410);
      box(g, '');
    } else if (s === 'flat' || s === 'flat?') {
      // The same small AI, with the bend taken out of it. This is what it really does: tiny.js, bets(…, { folds: false }).
      bar(g, 'Baby AI', 'trained, but its folds are gone');
      const y = bubble(g, Q, 260);
      if (s === 'flat') reply(g, 'The capital of France is.', y + 110);
      else (g.fillStyle = '#fafafa'), g.beginPath(), g.arc(74, y + 92, 14, 0, 7), g.fill();
    } else if (s === 'setup') {
      const done = Math.min(1, STOPS[S.at].t / YEARS), all = S.at >= 6;
      bar(g, all ? 'Your AI' : 'Your AI', all ? 'ready' : 'getting ready');
      if (all) {
        const y = bubble(g, Q, 260);
        reply(g, 'Paris.', y + 130, 64);
        g.fillStyle = '#71717a';
        g.font = F(30);
        g.fillText('Anything else?', 58, y + 230);
        box(g, '');
        return;
      }
      g.textAlign = 'center';
      g.fillStyle = '#fafafa';
      g.font = F(47, 600);
      wrap(g, 'Setting up your AI', 560).forEach((t, k) => g.fillText(t, W / 2, 540 + k * 60));
      g.fillStyle = '#a1a1aa';
      g.font = F(33);
      g.fillText('One knob at a time.', W / 2, 606);
      g.fillStyle = '#2f2f35';
      rr(g, 90, 700, W - 180, 18, 9);
      g.fillStyle = '#2dd4bf';
      rr(g, 90, 700, Math.max(18, (W - 180) * done), 18, 9);
      g.fillStyle = '#fafafa';
      g.font = F(76, 600);
      g.fillText(done < 0.01 ? '0%' : Math.round(done * 100) + '%', W / 2, 850);
      g.fillStyle = '#71717a';
      g.font = F(30);
      g.fillText('Please don’t close this window.', W / 2, 930);
      g.textAlign = 'left';
    } else if (s === 'apps') {
      g.fillStyle = '#101418';
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#fafafa';
      g.textAlign = 'center';
      g.font = F(150, 300);
      g.fillText('1:07', W / 2, 290);
      g.font = F(30);
      g.fillStyle = '#a1a1aa';
      g.fillText('Wednesday', W / 2, 350);
      APPS.forEach((n, k) => {
        const x = 130 + (k % 3) * 230, y = 560 + Math.floor(k / 3) * 280, dead = k < S.off, hue = [168, 205, 24, 262, 330, 48, 210, 140, 0][k];
        g.fillStyle = dead ? '#1b1b1f' : `hsl(${hue} ${k > 6 ? 8 : 58}% ${k > 6 ? 40 : 46}%)`;
        rr(g, x - 74, y - 74, 148, 148, 36);
        g.strokeStyle = g.fillStyle = dead ? '#3f3f46' : '#fff';
        g.lineWidth = 7;
        g.lineCap = g.lineJoin = 'round';
        g.stroke(new Path2D(ICONS[k].replace(/M(-?\d+) (-?\d+)/g, (_, a, b) => `M${+a + x} ${+b + y}`)));
        g.font = F(26, 500);
        g.fillStyle = dead ? '#52525b' : '#e4e4e7';
        g.fillText(n, x, y + 116);
        if (dead) (g.strokeStyle = '#ef4444'), (g.lineWidth = 9), g.stroke(new Path2D(`M${x - 34} ${y - 34}l68 68m0 -68l-68 68`));
      });
      g.textAlign = 'left';
    }
  }
  const ICONS = [
    'M-34 -26h68v44h-40l-16 16v-16h-12z M-14 -4h28', 'M-12 -34v34a12 12 0 0 0 24 0v-34a12 12 0 0 0 -24 0z M-28 -2a28 28 0 0 0 56 0 M0 26v12', 'M-34 -22h36 M-16 -34v12 M-30 14c14 -6 22 -18 24 -36 M-26 -6c4 10 14 18 26 22 M4 36l16 -42l16 42 M10 22h20',
    'M-34 -18v-16h16 M34 -18v-16h-16 M-34 18v16h16 M34 18v16h-16 M-12 -8v6 M12 -8v6 M-12 14c8 7 16 7 24 0', 'M-36 -28h72v56h-72z M-34 20l22 -22l16 16l12 -10l18 18', 'M-36 -24h72v48h-72z M-22 8h20 M8 8h14', 'M-28 4a28 28 0 1 0 56 0a28 28 0 1 0 -56 0z M0 -12v18l12 8 M-34 -22l12 -12 M34 -22l-12 -12',
    'M-26 -32c-6 34 24 64 58 58l0 -16l-18 -6l-8 8c-10 -6 -16 -12 -22 -22l8 -8l-4 -16z', 'M-14 -34h28v14l-6 10v44h-16v-44l-6 -10z M0 0v8',
  ];
  const shot = tex(W, H, draw);
  const paint = () => {
    const k = [S.screen, S.chars, S.off, S.at].join();
    if (k === seen) return;
    seen = k;
    shot.redraw();
  };
  document.fonts?.ready.then(() => ((seen = ''), paint()));

  // ---------- put it together ----------
  const parts = { open: { value: new THREE.Color(0, 0, 0) } }; // the sky's light, once there are no walls
  U.uOpen = parts.open;
  const ready = loadPhone().then((d) => {
    room = d;
    const DUST = `uniform float uDust, uCrumb, uRot; uniform vec3 uOpen;`;
    // Walls crumble from the top. Dust falls on whatever faces up.
    const skin = `
      float n0 = sF(vWR * .9), n1 = sF(vWR * 6.);
      if (tag < .5) { float top = mix(30., -1.5, uCrumb); if (uCrumb > .01 && vWR.y > top + (n0 - .5) * 11. + (n1 - .5) * 1.6) discard; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * (.35 + .9 * n1) + vec3(.03, .025, .015) * n0, uRot * smoothstep(.35, .62, n0)); }
      float du = uDust * smoothstep(.15, .9, vNR.y) * (.62 + .5 * n1), dv = uDust * .22; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.33, .285, .225) * (.75 + .5 * n1), clamp(du + dv, 0., .96)); roughnessFactor = mix(roughnessFactor, .97, clamp(uDust * 1.4, 0., 1.));`;
    const late = 'outgoingLight += diffuseColor.rgb * uOpen * (.62 + .38 * vNR.y);';
    const m = roomMaterial(d, { head: DUST, skin, late, uniforms: U, side: THREE.DoubleSide }), hard = roomMaterial(d, { head: DUST, skin, late, uniforms: U, plain: true });
    parts.m = m;
    still = add(G, d.parts.still, m, 0, 0, 0, false);
    still.scale.setScalar(S10);
    const f = d.phone, P = new THREE.Group();
    phone = add(P, d.parts.phone, hard, 0, 0, 0, false);
    P.position.set(f[0] * S10, f[2] * S10, -f[1] * S10);
    P.rotation.x = -f[3];
    P.scale.setScalar(S10);
    G.add(P);
    parts.P = P;
    const wide = 0.0665, tall = 0.1445, sg = new THREE.ShapeGeometry(roundShape(wide, tall, 0.0092), 10), pos = sg.attributes.position, uv = sg.attributes.uv;
    for (let k = 0; k < pos.count; k++) uv.setXY(k, pos.getX(k) / wide + 0.5, pos.getY(k) / tall + 0.5);
    face = add(P, sg, new THREE.MeshBasicMaterial({ map: shot, toneMapped: false, fog: false }), 0, 0, 0.0042, false);
    // Later there is a lot of dust on it, with one clean patch.
    const grime = tex(256, 512, (g, w, h) => {
      const im = g.createImageData(w, h), q = rng(9);
      for (let k = 0; k < w * h; k++) {
        const x = (k % w) / w, y = Math.floor(k / w) / h, clean = step(Math.hypot((x - 0.5) * 1.1, (y - 0.45) * 1.5) + 0.05 * Math.sin(x * 20 + y * 13), 0.30, 0.52);
        im.data.set([168, 148, 118, (0.25 + 0.5 * q()) * 255 * (0.12 + 0.88 * clean)], k * 4);
      }
      g.putImageData(im, 0, 0);
    });
    parts.grime = add(P, sg, new THREE.MeshBasicMaterial({ map: grime, transparent: true, opacity: 0, depthWrite: false, color: 0x888888 }), 0, 0, 0.0044, false);
    parts.wash = halo(0xa8c6ff, 5.2, 0.13);
    parts.wash.position.set(0, 0, 0.012).applyMatrix4(P.matrixWorld);
    // Glass, water, leaves, the lampshade.
    const clear = new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.04, transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 });
    parts.glass = add(G, d.parts.glass, clear, 0, 0, 0, false);
    water = add(G, d.parts.water, new THREE.MeshPhysicalMaterial({ color: 0x0c1418, roughness: 0.02, transparent: true, opacity: 0.30, depthWrite: false, envMapIntensity: 1.6 }), 0, 0, 0, false);
    const c = d.parts.plant.boundingBox || (d.parts.plant.computeBoundingBox(), d.parts.plant.boundingBox), mid = c.getCenter(V(0, 0, 0));
    plant = add(G, d.parts.plant, roomMaterial(d, {
      head: DUST + 'uniform float uWilt;', plain: true, side: THREE.DoubleSide, uniforms: U,
      bend: `{ vec2 o = transformed.xz - vec2(${mid.x.toFixed(4)}, ${mid.z.toFixed(4)}); float r9 = length(o); transformed.y -= uWilt * (r9 * r9 * 5.2 + .01 * r9 * sin(o.x * 90.)); transformed.xz -= o * uWilt * .36; }`,
      skin: 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.105, .062, .026), uWilt * .95);',
    }), 0, 0, 0, false);
    shade = add(G, d.parts.shade, roomMaterial(d, { head: DUST + 'uniform float uWarm;', plain: true, side: THREE.DoubleSide, uniforms: { ...U, uWarm: (parts.warm = { value: 0 }) }, skin, late: 'outgoingLight += uWarm * diffuseColor.rgb * vec3(1.35, .66, .26) * (.55 + .9 * smoothstep(.16, .0, abs(vWR.y / 10. - .88)));' }), 0, 0, 0, false);
    [parts.glass, water, plant, shade].forEach((o) => o.scale.setScalar(S10));
    // The clock's red digits.
    const [cx, cy, cz, ca] = d.clock;
    clock = tex(256, 96, (g, w, h) => {
      g.fillStyle = '#050304';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#ff4433';
      g.font = `700 74px "Geist Mono", ui-monospace, monospace`;
      g.textAlign = 'center';
      g.fillText('1:07', w / 2, 74);
    });
    parts.clock = add(G, new THREE.PlaneGeometry(1.05, 0.40), new THREE.MeshBasicMaterial({ map: clock, toneMapped: false }), (cx + Math.sin(ca) * 0.0318) * S10, cz * S10, -(cy - Math.cos(ca) * 0.0318) * S10, false);
    parts.clock.rotation.y = ca;
    G.updateMatrixWorld(true);
    glowIn.position.copy(P.localToWorld(V(0, 0.02, 0.24)));
    apply();
    G.traverse((o) => o.isMesh && (o.frustumCulled = false));
    api.lit = false;
    changed();
  });
  function roundShape(w, h, q) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + q, y);
    s.lineTo(x + w - q, y).quadraticCurveTo(x + w, y, x + w, y + q).lineTo(x + w, y + h - q).quadraticCurveTo(x + w, y + h, x + w - q, y + h).lineTo(x + q, y + h).quadraticCurveTo(x, y + h, x, y + h - q).lineTo(x, y + q).quadraticCurveTo(x, y, x + q, y);
    return s;
  }

  // Turn the numbers of `look` into light.
  let sweep = 0;
  function apply() {
    const L = look, flick = S.busy ? 0.35 + 0.65 * Math.abs(Math.sin(sweep)) : 1;
    U.uDust.value = L.dust;
    U.uCrumb.value = L.crumb;
    U.uWilt.value = L.wilt;
    U.uRot.value = L.ruin;
    skyU.uHi.value.set(...L.hi).multiplyScalar(flick);
    skyU.uLo.value.set(...L.lo).multiplyScalar(flick);
    skyU.uSc.value.set(...L.sc);
    skyU.uDisc.value = L.disc;
    skyU.uStar.value = L.star;
    skyU.uCity.value = L.city;
    skyU.uRuin.value = L.ruin;
    skyU.uSand.value = step(L.sand, 0.2, 1);
    skyU.uSun.value.set(S.busy ? -1.1 + ((sweep / Math.PI) % 1) * 2.2 : L.disc > 4 ? -0.20 : -0.30, S.busy ? 0.1 + 0.42 * Math.abs(Math.sin(sweep)) : L.disc > 4 ? 0.34 : 0.27);
    if (!room) return;
    const g = parts.m.glow, lit = S.screen === 'gone' ? 0 : S.screen === 'told' ? 0.9 : 1;
    g[0].setRGB(0.30, 0.42, 0.82).multiplyScalar(0.95 * L.night);
    g[1].setRGB(...(S.screen === 'told' ? [1, 0.42, 0.42] : [0.66, 0.82, 1])).multiplyScalar(1.7 * L.screen * lit);
    g[2].setRGB(...L.sc).multiplyScalar(3.2 * L.sun * flick);
    g[3].setRGB(1, 0.62, 0.30).multiplyScalar(120 * L.warm);
    parts.warm.value = L.warm;
    const out = step(L.crumb, 0.45, 1);
    day.color.setRGB(...L.sc);
    day.intensity = out * (L.disc > 4 ? 2.4 : L.disc > 0.5 ? 3.2 : 0.02) * flick;
    day.position.set(...(L.disc > 4 ? [-14, 24, -60] : [-34, 30, -40]));
    sandU.uAway.value.set(-day.position.x, -day.position.z).multiplyScalar(1.7 / day.position.y);
    parts.open.value.setRGB(...L.lo).multiplyScalar(out * (L.disc > 0.5 ? 1.15 : 0.3));
    sky.color.setRGB(...L.hi);
    sky.groundColor.setRGB(...L.lo);
    sky.intensity = out * (L.disc > 4 ? 1.6 : 2.6) * flick + 0.16 * (1 - out) * L.night + L.sun * 1.1 * flick;
    glowIn.intensity = 1.1 * L.screen * lit;
    parts.grime.material.opacity = Math.min(0.9, L.dust * 0.95);
    parts.wash.material.opacity = 0.05 * L.screen;
    water.scale.y = S10 * Math.max(0.001, 1);
    water.visible = L.dust < 0.3;
    parts.clock.visible = S.at < 1 && !S.busy;
    sand.visible = L.sand > 0.01;
    sand.position.y = lerp(-8, 4.3, step(L.sand, 0, 1));
    sandU.uCold.value = step(L.disc, 2, 9) + (S.at >= 6 || L.disc < 0.5 ? step(L.sand, 0.9, 1) * (1 - Math.min(1, L.disc)) : 0);
    sandU.uHot.value = step(L.disc, 5, 13);
  }

  // Cameras sit in front of the table, at the height of somebody lying in bed.
  const C = (x, y, z) => V(x * S10, y * S10, -z * S10), eye = [0.02, -0.005, 0.632];
  const api = {
    G,
    full: true,
    near: 0.05,
    far: 700,
    ready,
    s: S,
    stops: STOPS,
    tags: [],
    shots: {
      wide: (a) => (a < 1 ? { t: C(0.02, 0.70, 0), p: C(0.12, 0.90, -1.35) } : { t: C(0.05, 0.675, 0.02), p: C(0.13, 0.80, -0.72) }),
      near: (a) => (a < 1 ? { t: C(0.02, 0.635, 0), p: C(0.045, 0.725, -0.50), ms: 2400 } : { t: C(0.03, 0.632, 0), p: C(0.055, 0.70, -0.315), ms: 2400 }),
      face: (a) => ({ t: C(0.02, 0.612, 0), p: C(0.022, 0.675, a < 1 ? -0.40 : -0.215), ms: 2200 }),
      into: () => ({ t: C(0.02, 0.6275, -0.004), p: C(0.02, 0.6285, -0.0095), ms: 1700, zoom: true }),
      sky: (a) => (a < 1 ? { t: C(-0.02, 0.86, 0.1), p: C(0.10, 0.76, -1.15), ms: 2600 } : { t: C(-0.04, 0.80, 0.1), p: C(0.12, 0.735, -0.86), ms: 2600 }),
      far: (a) => (a < 1 ? { t: C(0.0, 0.82, 0.2), p: C(0.35, 0.95, -2.1), ms: 3200 } : { t: C(-0.1, 0.80, 0.2), p: C(0.42, 0.90, -1.6), ms: 3200 }),
    },
    floor: () => (look.sand > 0.5 ? 5.4 : 0.4),
    say(name, chars = 999) {
      Object.assign(S, { screen: name, chars: name === 'ready' || name === 'asked' ? 0 : Math.min(chars, name === 'paris' ? A.length : B.length) });
      paint();
      if (room) apply();
    },
    typing(k) {
      S.chars = Math.round(k * (S.screen === 'baby' ? B : A).length);
      paint();
    },
    // Jump to a stop.
    time(k, warm = k ? 0 : 0.34) {
      Object.assign(S, { at: k, busy: false });
      from = null;
      look = { ...LOOK[k], warm };
      paint();
      apply();
      api.lit = false;
    },
    // Let time run to the next one.
    wait() {
      if (S.busy || S.at >= 6) return;
      from = { ...look };
      run = 0;
      S.busy = true;
      changed();
    },
    drop(n) {
      S.off = n;
      paint();
    },
    get progress() {
      return Math.min(1, STOPS[S.at].t / YEARS);
    },
    snap() {
      if (S.busy) api.time(S.at + 1);
    },
    tick(dt, reduce, cam) {
      U.uTime.value += reduce ? 0 : dt;
      if (cam) back.position.copy(cam.position);
      if (S.busy) {
        run += dt / (reduce ? 0.2 : S.at < 2 ? 2.4 : 3.2);
        sweep += dt * (4 + 16 * Math.sin(Math.min(1, run) * Math.PI));
        const k = step(run, 0.05, 0.95);
        look = mix(from, LOOK[S.at + 1], k);
        if (run >= 1) {
          S.busy = false;
          S.at++;
          look = { ...LOOK[S.at] };
          paint();
          api.lit = false;
          changed();
        }
        apply();
      }
      // Once the place looks different, reflections do too.
      if (room && !api.lit && !S.busy) {
        api.lit = true;
        mirrorRoom(R, scene, V(eye[0] * S10, 7.2, 1.4), { blur: 0.03, hide: [parts.P, parts.glass, water] });
        scene.environmentIntensity = 1;
      }
    },
  };
  api.time(0);
  return api;
}
