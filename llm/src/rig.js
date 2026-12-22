// The perceptron rig: a wooden board with batteries, toggle switches, LEDs,
// weight knobs, a summing circuit and a microammeter, drawn with three.js.
// It is modelled on the physical machine in The Welch Labs Illustrated Guide
// to AI, chapter 1. The arithmetic is exact: needle = Σ switch × knob + bias,
// with 1 knob notch × 1 switch = 1 µA.
//
// Two boards share the desk: 'big' (16 switches, T vs J) and 'small'
// (2 switches, the decision line). Only one is shown at a time.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { inside } from './kit.js';

const TEAL = 0x0d9488;
const CHARCOAL = 0x3f3f46;
export const KNOB_MAX = 30;
const clamp = (v) => Math.max(-KNOB_MAX, Math.min(KNOB_MAX, Math.round(v)));
export const fmt = (v) => (v < 0 ? '−' : v > 0 ? '+' : '') + Math.abs(Math.round(v));
export const caseOf = (t, a) => (t > 0 ? (a <= 0 ? 1 : 3) : a >= 0 ? 2 : 4);

export function createRig(host, { onChange = () => {} } = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MODES = {
    big: { n: 16, cols: 4, rows: 4, x: Array(16).fill(-1), w: Array(16).fill(0), b: 0 },
    small: { n: 2, cols: 2, rows: 1, x: [-1, -1], w: [0, 0], b: 0 },
  };
  let C = MODES.big;
  const stats = { flips: 0, turns: 0, flipsBy: Array(16).fill(0) };
  let interactive = true;

  // ---------- renderer & scene ----------
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(R.domElement);
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(36, 1, 1, 600);
  cam.position.set(0, 105, 92);
  const ctl = new OrbitControls(cam, R.domElement);
  ctl.target.set(0, 0, 8);
  ctl.enableDamping = true;
  ctl.maxPolarAngle = 1.35;
  ctl.minDistance = 12;
  ctl.maxDistance = 420;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a2a1a, 0.7));
  const sun = new THREE.DirectionalLight(0xfff4e6, 2.2);
  sun.position.set(-40, 90, 50);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 55, bottom: -55, near: 10, far: 250 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const tex = (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const M = (o) => new THREE.MeshStandardMaterial(o);
  const black = M({ color: 0x111214, roughness: 0.45, metalness: 0.1 });
  const chrome = M({ color: 0xdddddd, roughness: 0.18, metalness: 1 });
  const add = (geo, mat, x, y, z, parent = scene, shadow = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const screw = (x, z, y, p) => {
    add(new THREE.CylinderGeometry(0.7, 0.7, 0.3, 20), chrome, x, y, z, p);
    add(new THREE.BoxGeometry(1, 0.05, 0.15), black, x, y + 0.16, z, p);
  };
  const perf = (w, h) =>
    tex(Math.round(w * 20), Math.round(h * 20), (g, W, H) => {
      g.fillStyle = '#1f7a3d';
      g.fillRect(0, 0, W, H);
      for (let x = 10; x < W; x += 20)
        for (let y = 10; y < H; y += 20) {
          g.fillStyle = '#c9a35a';
          g.beginPath();
          g.arc(x, y, 5, 0, 7);
          g.fill();
          g.fillStyle = '#173d22';
          g.beginPath();
          g.arc(x, y, 2, 0, 7);
          g.fill();
        }
    });
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const shared = [];
  const MONO = '"Geist Mono", ui-monospace, monospace';
  const SANS = 'Geist, system-ui, sans-serif';

  // wooden board
  const wood = tex(1024, 640, (g, w, h) => {
    g.fillStyle = '#b48a58';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const y = Math.random() * h;
      g.strokeStyle = `rgba(${(90 + Math.random() * 40) | 0},${(55 + Math.random() * 30) | 0},25,${0.08 + Math.random() * 0.18})`;
      g.lineWidth = 1 + Math.random() * 3;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 140 + i) * 6 + Math.sin(x / 37) * 1.5);
      g.stroke();
    }
  });
  add(new RoundedBoxGeometry(128, 3, 78, 4, 1.2), M({ map: wood, roughness: 0.62 }), 0, -1.5, 0, scene, false);

  // batteries
  const batLabel = tex(512, 128, (g, w, h) => {
    g.fillStyle = '#1b1b1b';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#c8862a';
    g.fillRect(0, 0, w * 0.22, h);
    g.fillStyle = '#fff';
    g.font = `600 44px ${MONO}`;
    g.fillText('1.5V  AA', w * 0.3, h * 0.62);
  });
  const bats = new THREE.Group();
  scene.add(bats);
  for (const z of [-27, -23.4]) {
    add(new THREE.CylinderGeometry(1.5, 1.5, 11, 32), M({ map: batLabel, roughness: 0.35, metalness: 0.3 }), -46, 1.5, z, bats).rotation.z = Math.PI / 2;
    add(new THREE.CylinderGeometry(0.55, 0.55, 0.6, 20), chrome, -52.7, 1.5, z, bats).rotation.z = Math.PI / 2;
  }
  bats.userData.kind = 'bat';
  shared.push(bats);

  // microammeter
  const MX = 46, MZ = 7;
  const face = tex(1100, 800, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#fbf9f4');
    bg.addColorStop(1, '#efeadf');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    const cx = 550, cy = 760, A = 0.873;
    g.strokeStyle = '#222';
    g.fillStyle = '#222';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(cx, cy, 560, -Math.PI / 2 - A, -Math.PI / 2 + A);
    g.stroke();
    for (let v = -100; v <= 100; v += 5) {
      const a = (v / 100) * A, L = v % 50 === 0 ? 48 : v % 10 === 0 ? 32 : 18;
      g.lineWidth = v % 50 === 0 ? 4 : 2;
      g.beginPath();
      g.moveTo(cx + Math.sin(a) * 560, cy - Math.cos(a) * 560);
      g.lineTo(cx + Math.sin(a) * (560 + L), cy - Math.cos(a) * (560 + L));
      g.stroke();
    }
    g.font = `500 40px ${MONO}`;
    for (const v of [-100, -50, 0, 50, 100]) {
      const a = (v / 100) * A;
      g.fillText(v < 0 ? '−' + -v : v > 0 ? '+' + v : '0', cx + Math.sin(a) * 660, cy - Math.cos(a) * 660);
    }
    g.font = `600 50px ${SANS}`;
    g.fillText('MICROAMPERES', cx, 470);
    g.font = `500 34px ${MONO}`;
    g.fillStyle = '#3f3f46';
    g.fillText('−  ◀', cx - 130, 545);
    g.fillStyle = '#0d9488';
    g.fillText('▶  +', cx + 130, 545);
    g.fillStyle = '#222';
    g.font = `500 26px ${MONO}`;
    g.fillText('DC µA', cx, 610);
  });
  add(new RoundedBoxGeometry(27, 6, 23, 4, 1.2), M({ color: 0x141416, roughness: 0.35, metalness: 0.15 }), MX, 3, MZ);
  add(new THREE.PlaneGeometry(22, 16), M({ map: face, roughness: 0.7 }), MX, 6.02, MZ - 1.4, scene, false).rotation.x = -Math.PI / 2;
  const piv = new THREE.Group();
  piv.position.set(MX, 6.25, MZ - 1.4 + 16 * 0.45);
  scene.add(piv);
  add(new THREE.BoxGeometry(0.18, 0.08, 12.2), M({ color: 0x111111, roughness: 0.4 }), 0, 0, -6.1, piv);
  add(new THREE.BoxGeometry(0.5, 0.1, 2), M({ color: 0xc4113a }), 0, 0.02, -11.6, piv, false);
  add(new THREE.CylinderGeometry(0.9, 0.9, 0.4, 24), black, MX, 6.2, piv.position.z);
  add(new THREE.PlaneGeometry(23, 17.4), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.12, clearcoat: 1 }), MX, 6.6, MZ - 1.4, scene, false).rotation.x = -Math.PI / 2;
  for (const [dx, c] of [[-8, 0xc4113a], [8, 0x111111]]) add(new THREE.CylinderGeometry(0.9, 0.9, 1.2, 6), M({ color: c, roughness: 0.3, metalness: 0.4 }), MX + dx, 6.5, MZ - 10.2);
  const hitBox = (w, h, d, x, y, z, kind) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false })));
    g.position.set(x, y, z);
    g.userData = { kind };
    scene.add(g);
    shared.push(g);
  };
  hitBox(27, 7, 23, MX, 3, MZ, 'meter');

  // summing circuit board
  const RX = 46, RZ = -23;
  add(new THREE.BoxGeometry(24, 1, 8), M({ map: perf(24, 8), roughness: 0.6 }), RX, 0.5, RZ);
  const chip = new THREE.Group();
  chip.position.set(RX + 8.5, 1.4, RZ + 1);
  scene.add(chip);
  add(new THREE.BoxGeometry(3.6, 0.9, 2.4), M({ color: 0x161616, roughness: 0.5 }), 0, 0, 0, chip);
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.25, 0.7, 0.5), chrome, -1.2 + k * 0.8, -0.3, s * 1.35, chip, false);
  hitBox(24, 4, 8, RX, 1.5, RZ, 'sum');

  // wires
  const cols = [0x2a2a2a, 0x555a60, 0x1c1c1c, 0x7a7f85, 0xd8b52a];
  const wire = (a, b, col, hgt, parent, list) => {
    const m = a.clone().lerp(b, 0.5);
    m.y += hgt;
    m.x += (Math.random() - 0.5) * 4;
    m.z += (Math.random() - 0.5) * 4;
    const q1 = a.clone().lerp(m, 0.5);
    q1.y = Math.max(q1.y, a.y + hgt * 0.6);
    const q2 = m.clone().lerp(b, 0.5);
    q2.y = Math.max(q2.y, b.y + hgt * 0.6);
    const mat = M({ color: col, roughness: 0.5, emissive: TEAL, emissiveIntensity: 0 });
    const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, q1, m, q2, b]), 40, 0.2, 6), mat);
    t.castShadow = true;
    parent.add(t);
    if (list) list.push(mat);
  };
  wire(V(RX + 9.5, 1.5, RZ + 2.5), V(MX + 8, 6.8, MZ - 10.2), 0x1c1c1c, 5, scene);
  wire(V(RX + 7.5, 1.5, RZ + 2.5), V(MX - 8, 6.8, MZ - 10.2), 0xc4113a, 4, scene);

  const glowTex = tex(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,80,60,1)');
    r.addColorStop(0.3, 'rgba(255,40,40,.45)');
    r.addColorStop(1, 'rgba(255,0,0,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  const knurl = new THREE.CylinderGeometry(2.25, 2.4, 2.2, 36);
  {
    const p = knurl.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), z = p.getZ(k), a = Math.atan2(z, x);
      if (Math.hypot(x, z) > 1.5) {
        const f = 1 + 0.035 * Math.cos(a * 36);
        p.setX(k, x * f);
        p.setZ(k, z * f);
      }
    }
    knurl.computeVertexNormals();
  }
  const ringGeo = new THREE.TorusGeometry(3.1, 0.22, 8, 40, Math.PI * 1.3);

  // ---------- one board ----------
  function makeBoard(m) {
    const { n, cols: nc, rows: nr } = m;
    const G = new THREE.Group();
    scene.add(G);
    const B = { G, pick: [], levers: [], leds: [], glows: [], knobs: [], rings: [], wires: [], wd: Array(n + 1).fill(0), anchors: {} };
    const SWX = -44, SWZ = 6, SWS = 5.2, SW = nc * SWS + 4, SD = nr * SWS + 4;
    add(new RoundedBoxGeometry(SW, 2.4, SD, 3, 0.5), black, SWX, 1.2, SWZ, G);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => screw(SWX + a * (SW / 2 - 1.4), SWZ + b * (SD / 2 - 1.4), 2.45, G));
    const swP = (i) => [SWX + ((i % nc) - (nc - 1) / 2) * SWS, SWZ + (Math.floor(i / nc) - (nr - 1) / 2) * SWS];
    for (let i = 0; i < n; i++) {
      const [x, z] = swP(i), g = new THREE.Group();
      g.position.set(x, 2.4, z);
      G.add(g);
      add(new THREE.CylinderGeometry(1.1, 1.1, 0.45, 6), chrome, 0, 0.22, 0, g);
      add(new THREE.CylinderGeometry(0.7, 0.7, 0.6, 20), chrome, 0, 0.7, 0, g);
      const lev = new THREE.Group();
      lev.position.y = 0.9;
      g.add(lev);
      add(new THREE.CylinderGeometry(0.22, 0.38, 2.8, 16), chrome, 0, 1.4, 0, lev);
      add(new THREE.SphereGeometry(0.34, 16, 12), chrome, 0, 2.8, 0, lev);
      lev.rotation.x = 0.42;
      g.userData = { kind: 'sw', i };
      B.pick.push(g);
      B.levers.push(lev);
    }
    const LX = -21.5, LZ = 4, LS = 3.3, LW = nc * LS + 2.2, LD = nr * LS + 2.2;
    add(new THREE.BoxGeometry(LW, 1.2, LD), M({ map: perf(LW, LD), roughness: 0.6 }), LX, 0.6, LZ, G);
    const ledP = (i) => [LX + ((i % nc) - (nc - 1) / 2) * LS, LZ + (Math.floor(i / nc) - (nr - 1) / 2) * LS];
    for (let i = 0; i < n; i++) {
      const [x, z] = ledP(i);
      const mat = new THREE.MeshPhysicalMaterial({ color: 0x8a0c0c, emissive: 0xff1a1a, emissiveIntensity: 0, roughness: 0.15, clearcoat: 1 });
      const g = new THREE.Group();
      g.position.set(x, 1.2, z);
      G.add(g);
      add(new THREE.CylinderGeometry(0.62, 0.62, 0.25, 20), mat, 0, 0.12, 0, g);
      add(new THREE.CylinderGeometry(0.52, 0.52, 0.8, 20), mat, 0, 0.6, 0, g);
      add(new THREE.SphereGeometry(0.52, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat, 0, 1, 0, g);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
      sp.scale.set(4.2, 4.2, 1);
      sp.position.y = 1.1;
      g.add(sp);
      g.userData = { kind: 'led', i };
      B.pick.push(g);
      B.leds.push(mat);
      B.glows.push(sp);
    }
    const KX = 10, KZ = 2, KS = 9.4, KW = nc * KS + 4, KD = nr * 8.6 + 14;
    const kPos = (i) => (i < n ? [KX + ((i % nc) - (nc - 1) / 2) * KS, KZ - KD / 2 + 5.6 + Math.floor(i / nc) * 8.6] : [KX, KZ + KD / 2 - 6]);
    const kTex = tex(Math.round(KW * 20), Math.round(KD * 20), (g, w, h) => {
      g.fillStyle = '#0d0d0f';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#eee';
      g.fillStyle = '#eee';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (let i = 0; i <= n; i++) {
        const [x, z] = kPos(i), cx = (x - KX + KW / 2) * 20, cy = (z - KZ + KD / 2) * 20;
        for (let v = -30; v <= 30; v += 5) {
          const a = (v / 30) * 2.356, r1 = 60, r2 = v % 15 === 0 ? 72 : 67;
          g.lineWidth = v % 15 === 0 ? 3 : 1.6;
          g.beginPath();
          g.moveTo(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1);
          g.lineTo(cx + Math.sin(a) * r2, cy - Math.cos(a) * r2);
          g.stroke();
        }
        g.font = `500 14px ${MONO}`;
        for (const v of [-30, -10, 0, 10, 30]) {
          const a = (v / 30) * 2.356;
          g.fillText(String(v), cx + Math.sin(a) * 84, cy - Math.cos(a) * 84);
        }
        if (i === n) {
          g.font = `600 18px ${SANS}`;
          g.fillText('BIAS', cx + 70, cy + 62);
        }
      }
    });
    add(new RoundedBoxGeometry(KW, 2.4, KD, 3, 0.5), black, KX, 1.2, KZ, G);
    add(new THREE.PlaneGeometry(KW - 0.4, KD - 0.4), M({ map: kTex, roughness: 0.5 }), KX, 2.42, KZ, G, false).rotation.x = -Math.PI / 2;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => screw(KX + a * (KW / 2 - 1.4), KZ + b * (KD / 2 - 1.4), 2.45, G));
    for (let i = 0; i <= n; i++) {
      const [x, z] = kPos(i), g = new THREE.Group();
      g.position.set(x, 2.4, z);
      G.add(g);
      add(new THREE.CylinderGeometry(1.2, 1.2, 0.5, 20), chrome, 0, 0.25, 0, g);
      const k = new THREE.Group();
      g.add(k);
      add(knurl, M({ color: 0x17171a, roughness: 0.35, metalness: 0.2 }), 0, 1.6, 0, k);
      add(new THREE.CylinderGeometry(1.95, 1.95, 0.15, 32), M({ color: 0x2a2a2e, roughness: 0.25, metalness: 0.6 }), 0, 2.75, 0, k);
      add(new THREE.BoxGeometry(0.32, 0.12, 1.9), M({ color: 0xffffff, roughness: 0.4 }), 0, 2.85, -1.05, k, false);
      const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: TEAL, transparent: true, opacity: 0 }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.4;
      g.add(ring);
      g.userData = { kind: i < n ? 'knob' : 'bias', i };
      B.pick.push(g);
      B.knobs.push(k);
      B.rings.push(ring);
    }
    const rs = Math.min(1.3, 14 / (n + 1));
    for (let i = 0; i <= n; i++) {
      const x = RX - 4 - (n * rs) / 2 + i * rs, g = new THREE.Group();
      g.position.set(x, 1.5, RZ);
      G.add(g);
      add(new THREE.CylinderGeometry(0.42, 0.42, 3.2, 14), M({ color: 0xd9c39a, roughness: 0.6 }), 0, 0, 0, g).rotation.x = Math.PI / 2;
      [0x8b4513, 0x111111, 0xff8c00, 0xc8a24a].forEach((c, j) => {
        add(new THREE.CylinderGeometry(0.44, 0.44, 0.25, 14), M({ color: c, roughness: 0.5 }), 0, 0, -1 + j * 0.62, g, false).rotation.x = Math.PI / 2;
      });
    }
    wire(V(-52.9, 1.5, -27), V(SWX - SW / 2 + 1, 1.2, SWZ - SD / 2), 0xc4113a, 3, G);
    wire(V(-39.6, 1.5, -23.4), V(SWX + 2, 1.2, SWZ - SD / 2), 0x1c1c1c, 3, G);
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / nc), c = i % nc, [, sz] = swP(i), [lx, lz] = ledP(i), [kx] = kPos(i);
      B.wires[i] = [];
      wire(V(SWX + SW / 2, 1, sz + (c - (nc - 1) / 2) * 0.9), V(LX - LW / 2, 0.8, lz + (c - (nc - 1) / 2) * 0.5), i % 5 === 0 ? 0xd8b52a : cols[i % 4], 2.5 + c, G, B.wires[i]);
      wire(V(lx, 1, LZ - LD / 2), V(kx + (r - (nr - 1) / 2) * 0.8, 2.4, KZ - KD / 2 + 0.2), cols[(i + r) % 5], 7 + Math.random() * 7, G, B.wires[i]);
    }
    for (let i = 0; i <= n; i++) {
      const [kx] = kPos(i);
      wire(V(kx - 2 + (i % 4), 2.4, KZ - KD / 2 + 0.2), V(RX - 4 - (n * rs) / 2 + i * rs, 1, RZ - 4), cols[i % 5], 5 + Math.random() * 6, G);
    }
    B.tags = [
      ['Switches', V(SWX, 7, SWZ - SD / 2 - 1), 'switches'],
      ['Lights', V(LX, 4, LZ - LD / 2 - 1), 'leds'],
      ['Knobs', V(KX, 5, KZ - KD / 2), 'knobs'],
      ['The odd knob', V(KX, 6, KZ + KD / 2 - 9.5), 'bias'],
    ];
    B.anchors = { switches: V(SWX, 2, SWZ), leds: V(LX, 1, LZ), knobs: V(KX, 2, KZ - (nr > 1 ? 3 : 2)), bias: V(KX, 2, KZ + KD / 2 - 6) };
    return B;
  }
  MODES.big.B = makeBoard(MODES.big);
  MODES.small.B = makeBoard(MODES.small);
  MODES.small.B.G.visible = false;

  // ---------- labels ----------
  const tagLayer = document.createElement('div');
  tagLayer.className = 'rig-tags';
  host.appendChild(tagLayer);
  const mkTag = (t) => {
    const d = document.createElement('div');
    d.className = 'rig-tag';
    d.textContent = t;
    tagLayer.appendChild(d);
    return d;
  };
  const tags = [
    ['Batteries', V(-46, 4, -25), null, 'bat'],
    ['Adds it all up', V(RX, 4, RZ - 2), null, 'sum'],
    ['Needle', V(MX, 8, MZ - 11), null, 'meter'],
  ];
  for (const k of ['big', 'small']) for (const [t, p, id] of MODES[k].B.tags) tags.push([t, p, k, id]);
  tags.forEach((a) => a.push(mkTag(a[0])));
  const tip = document.createElement('div');
  tip.className = 'rig-tip';
  host.appendChild(tip);

  // ---------- interaction ----------
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const cv = R.domElement;
  const hitAt = (e) => {
    const r = cv.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, (-(e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, cam);
    for (const h of ray.intersectObjects([...C.B.pick, ...shared], true)) {
      let o = h.object;
      while (o && !o.userData.kind) o = o.parent;
      if (o) return o.userData;
    }
    return null;
  };
  const tipText = (u) => {
    if (!u) return '';
    const x = C.x[u.i];
    const n = (v) => fmt(v) || '0';
    if (u.kind === 'sw') return `<b>Switch ${u.i + 1}</b> is ${x > 0 ? 'up, so it sends +1' : 'down, so it sends −1'}. Click to flip it.`;
    if (u.kind === 'led') return `<b>Light ${u.i + 1}</b> is ${x > 0 ? 'on' : 'off'}. It just shows you what its switch is doing.`;
    if (u.kind === 'knob') return `<b>Knob ${u.i + 1}</b> is at ${n(C.w[u.i])}. Its switch sends ${x > 0 ? '+1' : '−1'}, so it pushes the needle by <b>${n(x * C.w[u.i])}</b>. Drag up or down, or scroll.`;
    if (u.kind === 'bias') return `<b>The odd knob</b> is at ${n(C.b)}. It has no switch, so it always pushes by ${n(C.b)}.`;
    if (u.kind === 'sum') return `<b>All the wires meet here.</b> The pushes add up to <b>${n(sum())}</b>.`;
    if (u.kind === 'meter') return `<b>The needle</b> says ${n(sum())}. Right of zero is one answer, left is the other. It can only swing as far as 100.`;
    if (u.kind === 'bat') return `<b>Two ordinary batteries.</b> One gives the switches their plus, the other their minus.`;
    return '';
  };
  const showTip = (u, e) => {
    const t = tipText(u);
    tip.innerHTML = t;
    tip.classList.toggle('on', !!t);
  };
  let drag = null, downAt = null;
  cv.addEventListener('pointerdown', (e) => {
    const u = hitAt(e);
    downAt = [e.clientX, e.clientY, u];
    if (interactive && u && (u.kind === 'knob' || u.kind === 'bias')) {
      drag = { u, y: e.clientY, v: u.kind === 'bias' ? C.b : C.w[u.i] };
      ctl.enabled = false;
      cv.setPointerCapture(e.pointerId);
    }
  });
  cv.addEventListener('pointermove', (e) => {
    if (drag) {
      const v = clamp(drag.v + (drag.y - e.clientY) * 0.3);
      const old = drag.u.kind === 'bias' ? C.b : C.w[drag.u.i];
      if (v !== old) {
        if (drag.u.kind === 'bias') C.b = v;
        else C.w[drag.u.i] = v;
        stats.turns++;
        changed('user');
      }
      showTip(drag.u);
      return;
    }
    if (e.pointerType === 'mouse') {
      const u = hitAt(e);
      cv.style.cursor = u && interactive && ['sw', 'knob', 'bias'].includes(u.kind) ? 'pointer' : 'grab';
      showTip(u);
    }
  });
  cv.addEventListener('pointerup', (e) => {
    const was = drag;
    drag = null;
    ctl.enabled = true;
    if (!was && downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 6) {
      const u = downAt[2];
      if (interactive && u && u.kind === 'sw') {
        C.x[u.i] *= -1;
        stats.flips++;
        if (C === MODES.big) stats.flipsBy[u.i]++;
        changed('user');
      }
      showTip(u);
    }
    downAt = null;
  });
  cv.addEventListener(
    'wheel',
    (e) => {
      const u = hitAt(e);
      if (interactive && u && (u.kind === 'knob' || u.kind === 'bias')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const d = e.deltaY < 0 ? 1 : -1;
        if (u.kind === 'bias') C.b = clamp(C.b + d);
        else C.w[u.i] = clamp(C.w[u.i] + d);
        stats.turns++;
        showTip(u);
        changed('user');
      }
    },
    { passive: false, capture: true },
  );
  cv.addEventListener('pointerleave', () => {
    if (!drag) showTip(null);
  });

  // ---------- state ----------
  function sum(m = C) {
    return m.x.reduce((s, x, i) => s + x * m.w[i], 0) + m.b;
  }
  function changed(source = 'api') {
    C.x.forEach((x, i) => C.B.wires[i].forEach((m) => (m.emissiveIntensity = x > 0 ? 0.35 : 0)));
    onChange({ source });
  }
  const ring = (i, d) => {
    const r = C.B.rings[i];
    r.material.color.set(d > 0 ? TEAL : CHARCOAL);
    r.material.opacity = 1;
    r.scale.x = d > 0 ? -1 : 1;
    r.userData.t = performance.now();
  };

  // ---------- camera shots ----------
  let shotT = null;
  const UP = V(0, 1, 0);
  const SHOTS = {
    wide: { t: V(0, 0, 8), dir: V(0, 105, 92) },
    code: { t: V(0, 0, 9), dir: V(0, 120, 74), fit: 64 }, // beside the coding card: closer, and from higher up
    switches: { t: V(-36, 0, 6), dir: V(0, 80, 60), dist: 85 },
    knobs: { t: V(10, 0, 2), dir: V(0, 85, 60), dist: 95 },
    meter: { t: V(46, 2, 4), dir: V(0, 80, 60), dist: 70 },
    sum: { t: V(40, 0, -14), dir: V(0, 80, 60), dist: 85 },
    one: { t: V(-51.8, 2.6, -1.8), dir: V(18, 30, 60), dist: 15 }, // the top-left switch, close up
    turn: { t: V(5.3, 3, 9.2), dir: V(-14, 44, 50), dist: 24 }, // one knob near the front, clear of the wires
  };
  function baseDist(fit = 72) {
    // On a phone the board fills the width, edge to edge.
    return Math.max(130, (cam.aspect < 0.8 ? 64 : fit) / (Math.tan((18 * Math.PI) / 180) * cam.aspect));
  }
  let lastShot = 'wide';
  function place(name, far = 1, turn = 0) {
    const s = SHOTS[name] || SHOTS.wide;
    const dist = s.dist ? Math.max(s.dist, s.dist * (1.4 / Math.max(0.5, Math.min(1.4, cam.aspect)))) : baseDist(s.fit);
    return { s, to: s.t.clone().add(s.dir.clone().normalize().multiplyScalar(dist * far).applyAxisAngle(UP, turn)) };
  }
  function shot(name = 'wide', instant = false) {
    lastShot = name;
    const { s, to } = place(name);
    if (instant || reduce) {
      ctl.target.copy(s.t);
      cam.position.copy(to);
      shotT = null;
      return;
    }
    shotT = { t0: performance.now(), fromP: cam.position.clone(), fromT: ctl.target.clone(), toP: to, toT: s.t.clone() };
  }

  // ---------- loop ----------
  let held = null; // a number the needle shows instead of the board's own total
  const pulse = Array(16).fill(0); // wires that just carried something
  let needle = 0, nv = 0, last = performance.now(), running = true, raf = 0;
  const tmp = new THREE.Vector3();
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const B = C.B;
    for (let i = 0; i < C.n; i++) {
      const up = C.x[i] > 0;
      B.levers[i].rotation.x += ((up ? -0.42 : 0.42) - B.levers[i].rotation.x) * Math.min(1, dt * 18);
      B.leds[i].emissiveIntensity += ((up ? 3.2 : 0) - B.leds[i].emissiveIntensity) * Math.min(1, dt * 14);
      B.glows[i].material.opacity = (B.leds[i].emissiveIntensity / 3.2) * 0.95;
      if (pulse[i] > 0) {
        pulse[i] = Math.max(0, pulse[i] - dt * 2.2);
        for (const m of B.wires[i]) m.emissiveIntensity = (up ? 0.35 : 0) + pulse[i] * 1.6;
      }
    }
    for (let i = 0; i <= C.n; i++) {
      const tv = i < C.n ? C.w[i] : C.b;
      B.wd[i] += (tv - B.wd[i]) * Math.min(1, dt * (reduce ? 40 : 7));
      B.knobs[i].rotation.y = (-B.wd[i] / 30) * 2.356;
      const r = B.rings[i];
      if (r.material.opacity > 0) {
        const t = (now - r.userData.t) / 1400;
        r.material.opacity = Math.max(0, 1 - t);
        r.rotation.z = (r.scale.x < 0 ? -1 : 1) * t * 1.5;
      }
    }
    // the needle follows the knobs' actual positions, with a little spring
    const live = held ?? C.x.reduce((s, x, i) => s + x * B.wd[i], 0) + B.wd[C.n];
    const tgt = Math.max(-1.06, Math.min(1.06, live / 100)) * 0.873;
    if (reduce) needle = tgt;
    else {
      nv += ((tgt - needle) * 90 - nv * 9) * dt;
      needle += nv * dt;
    }
    piv.rotation.y = -needle;
    if (shotT) {
      const k = Math.min(1, (now - shotT.t0) / 1100), e = 1 - Math.pow(1 - k, 3);
      cam.position.lerpVectors(shotT.fromP, shotT.toP, e);
      ctl.target.lerpVectors(shotT.fromT, shotT.toT, e);
      if (k >= 1) shotT = null;
    }
    ctl.update();
    R.render(scene, cam);
    const w = host.clientWidth, h = host.clientHeight, mk = C === MODES.big ? 'big' : 'small';
    for (const [, p, k, , d] of tags) {
      if (k && k !== mk) {
        d.style.display = 'none';
        continue;
      }
      tmp.copy(p).project(cam);
      d.style.left = inside(((tmp.x + 1) / 2) * w, w, d) + 'px';
      d.style.top = ((1 - tmp.y) / 2) * h + 'px';
      d.style.display = tmp.z < 1 ? '' : 'none';
    }
    raf = requestAnimationFrame(frame);
  }
  const fit = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    R.setSize(w, h, false);
    const was = cam.aspect;
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    // The stage narrows when side panels open: reframe so the board still fits.
    if (Math.abs(was - cam.aspect) > 0.02) shot(lastShot);
  };
  new ResizeObserver(fit).observe(host);
  fit();
  shot('wide', true);
  raf = requestAnimationFrame(frame);

  // ---------- public API ----------
  return {
    stats,
    get mode() {
      return C === MODES.big ? 'big' : 'small';
    },
    setMode(k) {
      if (MODES[k] === C) return;
      C.B.G.visible = false;
      C = MODES[k];
      C.B.G.visible = true;
      changed();
    },
    state() {
      return { n: C.n, cols: C.cols, x: [...C.x], w: [...C.w], b: C.b, sum: sum() };
    },
    setX(x) {
      C.x = [...x];
      changed();
    },
    setW(w, b = C.b) {
      C.w = w.map(clamp);
      C.b = clamp(b);
      changed();
    },
    zero() {
      C.w = C.w.map(() => 0);
      C.b = 0;
      changed();
    },
    allDown() {
      C.x = C.x.map(() => -1);
      changed();
    },
    // The perceptron learning rule. t = +1 (needle should go right) or −1.
    learn(t, lr = 10, trainBias = false) {
      const before = sum(), c = caseOf(t, before), d = c === 1 ? lr : c === 2 ? -lr : 0;
      if (d) {
        C.w = C.w.map((w, i) => clamp(w + d * C.x[i]));
        C.x.forEach((x, i) => ring(i, d * x));
        if (trainBias) {
          C.b = clamp(C.b + d);
          ring(C.n, d);
        }
      }
      changed();
      return { c, d, before, after: sum() };
    },
    // Stop drawing while another set is on stage.
    setRunning(on) {
      if (on === running) return;
      running = on;
      if (on) {
        last = performance.now();
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(frame);
      }
    },
    setInteractive(on) {
      interactive = on;
    },
    labels(on) {
      tagLayer.classList.toggle('off', !on);
    },
    emphasize(ids = []) {
      for (const [, , , id, d] of tags) d.classList.toggle('hot', ids.includes(id));
    },
    // For code that drives the board: show a half-finished total, and light up the
    // switch and knob being read.
    hold(v) {
      held = v;
    },
    point(i) {
      if (!C.B.rings[i]) return;
      ring(i, 1);
      pulse[i] = 1;
    },
    shot,
    // Push in or pull out from a shot: 1 is the shot itself, 1.2 is a fifth further out.
    dolly(name, far, turn) {
      const { s, to } = place(name, far, turn);
      ctl.target.copy(s.t);
      cam.position.copy(to);
      shotT = null;
    },
    // One frame, right now, whether or not the loop is running. Returns the canvas.
    draw() {
      const B = C.B;
      for (let i = 0; i < C.n; i++) {
        B.levers[i].rotation.x = C.x[i] > 0 ? -0.42 : 0.42;
        B.leds[i].emissiveIntensity = C.x[i] > 0 ? 3.2 : 0;
        B.glows[i].material.opacity = C.x[i] > 0 ? 0.95 : 0;
      }
      for (let i = 0; i <= C.n; i++) B.knobs[i].rotation.y = ((-(i < C.n ? C.w[i] : C.b)) / 30) * 2.356;
      needle = Math.max(-1.06, Math.min(1.06, sum() / 100)) * 0.873;
      piv.rotation.y = -needle;
      ctl.update();
      R.render(scene, cam);
      return R.domElement;
    },
    snapSettle() {
      for (const m of Object.values(MODES)) {
        for (let i = 0; i <= m.n; i++) m.B.wd[i] = i < m.n ? m.w[i] : m.b;
      }
    },
  };
}
