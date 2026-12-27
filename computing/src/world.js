// ENIAC's room. Walls, machines and light come from Blender (tools/stage/eniac.py).
// Everything that moves is made here: the little lamps, the card, the beats on the cables, the glass tube.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { loadRoom, mirrorRoom, roomMaterial } from './stage.js';
import * as data from './room/data.js';

const B = (x, y, z) => new THREE.Vector3(x, z, -y); // Blender's axes to the page's
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const FOV = 42;

export async function makeWorld(host, tagBox) {
  const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  let sharp = Math.min(devicePixelRatio, 1.75);
  R.setPixelRatio(sharp);
  R.toneMapping = THREE.ACESFilmicToneMapping;
  host.appendChild(R.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050505);
  const cam = new THREE.PerspectiveCamera(FOV, 1, 0.02, 40), ctl = new OrbitControls(cam, R.domElement);
  Object.assign(ctl, { enableDamping: true, enablePan: false, minDistance: 0.15, maxDistance: 9, maxPolarAngle: 1.75, minPolarAngle: 0.5, rotateSpeed: 0.45 });

  const [room, pair] = await Promise.all([loadRoom(data.room), loadRoom(data.panel)]);
  const rm = roomMaterial(room, { shine: 1 }), pm = roomMaterial(pair, { shine: 1 });
  scene.add(new THREE.Mesh(room.parts.still, rm));
  const panels = new THREE.InstancedMesh(pair.parts.still, pm, room.panels.length), at = [];
  room.panels.forEach(([x, y, t], k) => {
    const m = new THREE.Matrix4().makeRotationY(t).setPosition(B(x, y, 0));
    panels.setMatrixAt(k, m);
    at.push(m);
  });
  panels.frustumCulled = false;
  scene.add(panels);

  // ---------- the lamps: ten columns of ten on each panel, one glowing in every column ----------
  const [x0, dx, z0, dz] = pair.lamp, N = at.length * 2;
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0085, 8, 5), new THREE.MeshBasicMaterial(), N * 100);
  const dotTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 1, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,170,90,.95)'); r.addColorStop(0.25, 'rgba(255,96,24,.42)'); r.addColorStop(1, 'rgba(255,60,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.075, 0.075), new THREE.MeshBasicMaterial({ map: dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), N * 10);
  bulbs.frustumCulled = halo.frustumCulled = false;
  const ON = new THREE.Color(4.2, 1.25, 0.3), OFF = new THREE.Color(0.05, 0.028, 0.02), HIDE = new THREE.Matrix4().makeScale(0, 0, 0), M = new THREE.Matrix4();
  const spot = (p, c, d, out) => M.makeTranslation((p % 2 ? 1 : -1) * pair.w / 2 - x0 + c * dx, z0 + d * dz, out).premultiply(at[p >> 1]);
  for (let p = 0; p < N; p++) for (let c = 0; c < 10; c++) for (let d = 0; d < 10; d++) bulbs.setMatrixAt(p * 100 + c * 10 + d, spot(p, c, d, 0.009)), bulbs.setColorAt(p * 100 + c * 10 + d, OFF);
  const lit = new Int8Array(N * 10).fill(-1);
  for (let k = 0; k < N * 10; k++) halo.setMatrixAt(k, HIDE);
  function lampAt(p, c, d) {
    const k = p * 10 + c, was = lit[k];
    if (was === d) return;
    if (was >= 0) bulbs.setColorAt(k * 10 + was, OFF);
    if (d >= 0) bulbs.setColorAt(k * 10 + d, ON);
    halo.setMatrixAt(k, d >= 0 ? spot(p, c, d, 0.02) : HIDE);
    lit[k] = d;
    bulbs.instanceColor.needsUpdate = halo.instanceMatrix.needsUpdate = true;
  }
  scene.add(bulbs, halo);
  // Three boxes side by side in the middle of the back wall do the reader's sum. Panels 0 to 7 stand there.
  const BOX = { pull: 2, speed: 3, height: 4 }, boxX = (n) => (BOX[n] - 3.5) * pair.w, wallY = room.front[1];
  const number = (box, v) => { const s = String(Math.abs(v)).padStart(10, '0'); for (let c = 0; c < 10; c++) lampAt(BOX[box], c, +s[c]); };
  const others = [...Array(N).keys()].filter((p) => !Object.values(BOX).includes(p));
  const wake = (share) => others.forEach((p) => { for (let c = 0; c < 10; c++) lampAt(p, c, Math.random() < share ? (Math.random() * 10) | 0 : -1); });
  // Only the first n boxes hold a number; every other one is dark.
  const keep = (n) => { for (let p = 0; p < N; p++) for (let c = 0; c < 10; c++) lampAt(p, c, p < n ? (Math.random() * 10) | 0 : -1); };
  const shuffle = (n) => { for (let k = 0; k < n; k++) { const p = others[(Math.random() * others.length) | 0], c = (Math.random() * 10) | 0; if (lit[p * 10 + c] >= 0) lampAt(p, c, (lit[p * 10 + c] + 1) % 10); } };

  // ---------- paper: name plates, the 0 to 9 scale, and the cards ----------
  const paper = (w, h, W, H, draw) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, color: 0xb8b0a0 }));
    m.redraw = (...a) => { g.clearRect(0, 0, W, H); draw(g, W, H, ...a); t.needsUpdate = true; }; m.sheet = c;
    return m;
  };
  const plates = new THREE.Group();
  scene.add(plates);
  for (const [k, words] of [['pull', 'PULL DOWN'], ['speed', 'SPEED'], ['height', 'HEIGHT']]) {
    const m = paper(0.36, 0.075, 720, 150, (g, W, H) => { g.fillStyle = '#efe6cd'; g.fillRect(0, 0, W, H); g.fillStyle = '#1c1917'; g.font = '700 92px "Geist Mono", monospace'; g.textAlign = 'center'; g.fillText(words, W / 2, 108); });
    m.redraw(); m.position.copy(B(boxX(k), wallY - 0.012, 1.605)); plates.add(m);
    const s = paper(0.026, 0.5, 52, 1000, (g, W, H) => { g.fillStyle = '#f3ead2'; g.font = '700 42px "Geist Mono", monospace'; g.textAlign = 'center'; for (let d = 0; d < 10; d++) g.fillText(d, W / 2, H - 35 - d * 100); });
    s.redraw(); s.position.copy(B(boxX(k) - 0.2335, wallY - 0.012, z0 + 4.5 * dz)); plates.add(s);
  }
  // An IBM card: 80 columns, twelve rows, 187 by 82.5 mm.
  const CW = 0.1873, CH = 0.0825, COLS = 80, colX = (c, W) => W * (0.034 + (c + 0.5) * (0.932 / COLS)), rowY = (r, H) => H * (0.255 + r * 0.0745);
  const drawCard = (g, W, H, holes = [], title = '', field = 0) => {
    g.fillStyle = '#efdcae'; g.beginPath(); g.moveTo(W * 0.035, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(0, H); g.lineTo(0, H * 0.085); g.fill();
    if (field) { g.fillStyle = 'rgba(15,118,110,.17)'; g.fillRect(colX(0, W) - W * 0.0058, H * 0.05, W * 0.01165 * field, H * 0.9); }
    g.fillStyle = '#7a5a3c'; g.textAlign = 'center'; g.font = `600 ${H * 0.045}px "Geist Mono", monospace`;
    for (let r = 0; r < 10; r++) for (let c = 0; c < COLS; c++) g.fillText(r, colX(c, W), rowY(r, H) + H * 0.016);
    g.fillStyle = '#2b2118'; g.textAlign = 'left'; g.font = `600 ${H * 0.07}px "Geist Mono", monospace`; g.fillText(title, W * 0.12, H * 0.125);
    g.fillStyle = '#17110c'; // what you see through a hole is the dark behind it
    holes.forEach((d, c) => d >= 0 && g.fillRect(colX(c, W) - W * 0.0046, rowY(d, H) - H * 0.031, W * 0.0092, H * 0.062));
  };
  const mkCard = () => { const m = paper(CW, CH, 2048, 902, drawCard); m.redraw(); m.visible = false; scene.add(m); return m; };
  const card = mkCard(), answer = mkCard();
  const FLAT = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const near = (o, [bx, by, turn], [x, y, z]) => { const c = Math.cos(turn), s = Math.sin(turn); o.position.copy(B(bx + x * c - y * s, by + x * s + y * c, z)); o.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn).multiply(FLAT); return o; };
  const T = room.table, onTable = () => { card.position.copy(B(0.02, T[1] - 0.02, T[2] + 0.002)); card.quaternion.copy(FLAT); };
  const jobs = new Set();
  const run = (ms, fn) => new Promise((ok) => { if (calm) { fn(1); return ok(); } const j = { t: 0, ms, fn, ok }; jobs.add(j); });
  const pose = (o) => ({ p: o.position.clone(), q: o.quaternion.clone() });
  const go = (o, to, ms, lift = 0) => { const a = pose(o); return run(ms, (k) => { const e = ease(k); o.position.lerpVectors(a.p, to.p, e); o.position.y += Math.sin(e * Math.PI) * lift; o.quaternion.slerpQuaternions(a.q, to.q, e); }); };
  const ghost = new THREE.Object3D(), poseNear = (m, p) => pose(near(ghost, m, p));

  // ---------- beats running along a cable ----------
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0115, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 3.2, 3) }), 12);
  beads.frustumCulled = false; for (let k = 0; k < 12; k++) beads.setMatrixAt(k, HIDE);
  scene.add(beads);
  const lines = {};
  for (const [a, b] of [['pull', 'speed'], ['speed', 'height']]) {
    const u = boxX(a) + 0.13, v = boxX(b) - 0.13, y = (d) => wallY - d;
    const c = new THREE.CatmullRomCurve3([B(u, y(0), 1.1), B(u, y(0.05), 1.09), B(u + 0.02, y(0.1), 1.03), B((u + v) / 2, y(0.12), 0.985), B(v - 0.02, y(0.1), 1.03), B(v, y(0.05), 1.09), B(v, y(0), 1.1)]);
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.0085, 10), new THREE.MeshBasicMaterial({ color: 0xc7932b }));
    m.visible = false; scene.add(m); lines[a] = { c, m };
  }
  const beat = (from, n, ms) => run(ms, (k) => {
    for (let j = 0; j < 12; j++) { const u = k * 1.6 - (j / Math.max(n, 1)) * 0.6; if (j < n && u > 0 && u < 1 && k < 1) beads.setMatrixAt(j, M.makeTranslation(lines[from].c.getPoint(u))); else beads.setMatrixAt(j, HIDE); }
    beads.instanceMatrix.needsUpdate = true;
  });

  // ---------- one glass tube, opened up ----------
  const tube = new THREE.Group(), soft = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.03).texture, met = (o) => new THREE.MeshStandardMaterial({ envMap: soft, envMapIntensity: 0.8, metalness: 1, roughness: 0.3, ...o });
  const L = (p, m, s = 48, a = Math.PI * 2, b = 0) => { const o = new THREE.Mesh(new THREE.LatheGeometry(p.map(([r, h]) => new THREE.Vector2(r, h)), s, b, a), m); tube.add(o); return o; };
  L([[0.0001, -0.075], [0.037, -0.075], [0.04, -0.07], [0.04, -0.045], [0.036, -0.04], [0.0001, -0.04]], met({ color: 0x1a100c, metalness: 0, roughness: 0.25 }));
  for (let k = 0; k < 8; k++) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.0024, 0.0024, 0.022, 10), met({ color: 0xc9c4b8 })); o.position.set(Math.cos(k * Math.PI / 4) * 0.024, -0.086, Math.sin(k * Math.PI / 4) * 0.024); tube.add(o); }
  L([[0.0001, 0.112], [0.006, 0.11], [0.016, 0.104], [0.030, 0.092], [0.0375, 0.074], [0.0385, 0.05], [0.0385, -0.02], [0.036, -0.04]], new THREE.MeshPhysicalMaterial({ envMap: soft, envMapIntensity: 1.1, color: 0xdfeef2, roughness: 0.04, transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide, clearcoat: 1 }), 64).renderOrder = 5;
  const hot = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.085, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 1.7, 0.4) })); hot.position.y = 0.022; tube.add(hot);
  const turns = []; for (let k = 0; k <= 22 * 24; k++) turns.push(new THREE.Vector3(Math.cos(k * Math.PI / 12) * 0.0125, -0.022 + (k / (22 * 24)) * 0.088, Math.sin(k * Math.PI / 12) * 0.0125));
  const net = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(turns), 1100, 0.00055, 6), new THREE.MeshBasicMaterial({ color: 0xcfcabd })); tube.add(net);
  for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.001, 0.001, 0.11, 8), met({ color: 0xaaaaaa })); o.position.set(s * 0.0125, 0.02, 0); tube.add(o); }
  // The plate is a metal sleeve round everything. Its front is cut away, so you can look in.
  const plate = L([[0.027, -0.018], [0.027, 0.062]], met({ color: 0x8d9196, roughness: 0.42, side: THREE.DoubleSide }), 48, Math.PI * 1.15, Math.PI * 0.425);
  for (const h of [-0.026, 0.07]) { const o = L([[0.0035, h], [0.031, h], [0.031, h + 0.0012], [0.0035, h + 0.0012]], new THREE.MeshPhysicalMaterial({ envMap: soft, color: 0xd8d2c2, transparent: true, opacity: 0.35, roughness: 0.3, side: THREE.DoubleSide }), 40); o.renderOrder = 2; }
  const E = [...Array(110)].map(() => ({ r: Math.random() * 0.024 + 0.003, a: Math.random() * 6.283, y: Math.random() * 0.075 - 0.016, v: 1, s: 0.7 + Math.random() * 0.6 }));
  const el = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0012, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 1.5, 4) }), E.length); el.frustumCulled = false; tube.add(el);
  tube.position.copy(B(0, 1.9, 1.5)); tube.visible = false; scene.add(tube);
  const S = { shut: false, seat: [1, 0.05, 0], tubeTurn: 0 };
  function electrons(dt) {
    E.forEach((e, k) => {
      e.r += e.v * e.s * dt * 0.026;
      if (S.shut && e.v > 0 && e.r > 0.0108 && e.r < 0.0135) e.v = -1;
      if (e.r < 0.0032) (e.v = 1), (e.a = Math.random() * 6.283), (e.r = 0.0033);
      if (e.r > 0.0262) (e.r = 0.0033), (e.v = 1), (e.a = Math.random() * 6.283);
      el.setMatrixAt(k, M.makeTranslation(Math.cos(e.a) * e.r, e.y, Math.sin(e.a) * e.r));
    });
    el.instanceMatrix.needsUpdate = true;
  }

  // ---------- light ----------
  const WARM = new THREE.Color(1, 0.83, 0.62), NEON = new THREE.Color(1, 0.36, 0.12), WORK = new THREE.Color(1, 0.86, 0.64), level = [0, 0, 0], want = [0, 0, 0], K = [2.7, 5, 3];
  const paint = () => [rm, pm].forEach((m) => m.glow.forEach((g, k) => g.copy([WARM, NEON, WORK][k]).multiplyScalar(level[k] * K[k])));
  const paperLight = () => { const b = 0.1 + 0.62 * Math.min(1, level[0] * 0.8 + level[2] * 0.6); [card, answer].forEach((c) => c.material.color.setRGB(b, b * 0.94, b * 0.82)); plates.children.forEach((c) => c.material.color.setRGB(0.18 + b * 0.6, 0.17 + b * 0.55, 0.14 + b * 0.45)); };
  const lights = (a, b, c, now = calm) => { [a, b, c].forEach((v, k) => { want[k] = v; if (now) level[k] = v; }); paint(); paperLight(); };
  level.fill(1); paint();
  [card, answer, tube, beads, halo].forEach((o) => (o.userData.v = o.visible));
  mirrorRoom(R, scene, B(0, 0, 1.7), { hide: [tube, card, answer, beads] });
  scene.environmentIntensity = 0.55;
  level.fill(0); paint(); paperLight();

  // ---------- the camera ----------
  const rd = room.reader, pn = room.punch;
  // [eye, target, how many metres must fit across]
  const SHOTS = {
    door: [[0.25, -7.1, 1.72], [0, 2.4, 1.4], 4.2], wide: [[-0.9, -5.6, 1.9], [0.3, 3, 1.25], 4],
    walk: [[1.9, -2.4, 1.65], [-3.2, 1.6, 1.35], 3], desk: [[0.04, -2.55, 1.42], [0.02, -1.74, 0.78], 0.62], card: [[-0.012, -1.92, 0.95], [-0.012, -1.772, 0.762], 0.16],
    reader: [[-1.02, -0.75, 1.72], [-1.36, 0.36, 1.1], 0.95], boxes: [[0.0, 1.35, 1.72], [boxX('speed'), wallY, 1.68], 1.95], speed: [[-0.18, 3.35, 1.86], [boxX('speed') + 0.02, wallY, 1.9], 0.62],
    tube: [[0.02, 1.27, 1.555], [0, 1.9, 1.512], 0.2], run: [[-0.9, 0.1, 1.8], [0.25, 4.55, 1.68], 2.2], punch: [[1.02, -0.8, 1.7], [1.3, 0.36, 1.04], 1.0], read: [[1.12, -0.62, 1.5], [1.13, -0.36, 1.32], 0.13], all: [[0, -4.6, 2.25], [0, 1.6, 1.15], 4.4],
  };
  let move = null, shotName = 'door', off = 0, side = 0;
  // What the cards leave free: the words at the bottom and, on a phone, the panel above them.
  const free = () => {
    const tops = ['dialogue', 'choices', ...(innerWidth <= 760 ? ['panels'] : [])].map((id) => document.getElementById(id)).filter((e) => e.offsetHeight > 8).map((e) => e.getBoundingClientRect().top);
    const low = Math.max(innerHeight * 0.38, Math.min(innerHeight, ...tops));
    return { h: low - 56, mid: (low + 56) / 2 };
  };
  function goal(n) {
    const [e, t, wide] = SHOTS[n], q = B(...t), p = B(...e), d = p.clone().sub(q), f = free().h, a = innerWidth / f, tan = Math.tan((FOV * Math.PI) / 360) * (f / innerHeight);
    const need = wide / 2 / (tan * a);
    if (d.length() < need) d.setLength(need);
    p.copy(q).add(d); p.z = Math.min(p.z, 7.35); p.x = Math.max(-3.1, Math.min(3.1, p.x)); p.y = Math.min(p.y, 2.7);
    return { p, t: q };
  }
  function shot(n, ms = 2200) {
    shotName = n;
    const g = goal(n);
    if (calm || !ms) { cam.position.copy(g.p); ctl.target.copy(g.t); move = null; return; }
    move = { k: 0, ms, p0: cam.position.clone(), q0: ctl.target.clone(), p: g.p, q: g.t };
  }
  function fit() { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; aim(true); shot(shotName, 0); }
  // The words cover the bottom, so the picture is centred in what is left above them.
  // A panel on the right pushes the picture to the left in the same way.
  function aim(now) {
    const to = (v, w) => (now || calm ? w : v + (w - v) * 0.12), p = document.getElementById('panels');
    off = to(off, innerHeight / 2 - free().mid); side = to(side, innerWidth > 760 && p.childElementCount ? p.offsetWidth / 2 : 0);
    cam.setViewOffset(innerWidth, innerHeight, side, off, innerWidth, innerHeight);
  }
  addEventListener('resize', fit);
  R.domElement.addEventListener('pointerdown', () => (move = null));

  // ---------- labels ----------
  let tags = [];
  const setTags = (list) => { tagBox.replaceChildren(); tags = list.map(([text, p, side = '']) => { const e = document.createElement('span'); e.textContent = text; e.className = side; const b = document.createElement('b'); e.append(b); tagBox.append(e); return { e, b, p: B(...p) }; }); return tags; };
  const PLACE = { in: [rd[0], rd[1], 1.45], steps: [0, wallY, 2.62], out: [pn[0], pn[1], 1.4], pull: [boxX('pull'), wallY, 2.27], speed: [boxX('speed'), wallY, 2.27], height: [boxX('height'), wallY, 2.27], wire: [0, 1.9, 1.568], net: [-0.0125, 1.9, 1.5], plate: [0.026, 1.9, 1.53] };

  let last = performance.now(), busy = 0, slow = 0;
  const v = new THREE.Vector3();
  R.setAnimationLoop((now) => {
    const raw = now - last, dt = Math.min(0.05, Math.max(0, raw / 1000)); last = now;
    // On a slow machine, draw fewer dots before dropping frames.
    slow = raw > 34 && raw < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45 && sharp > 0.8) { sharp = Math.max(0.8, sharp * 0.8); R.setPixelRatio(sharp); R.setSize(innerWidth, innerHeight, false); slow = 0; }
    let ch = false; for (let k = 0; k < 3; k++) if (Math.abs(level[k] - want[k]) > 0.002) (level[k] += (want[k] - level[k]) * Math.min(1, dt * 2.6)), (ch = true);
    if (ch) paint(), paperLight();
    for (const j of [...jobs]) { j.t += Math.max(0, Math.min(2000, raw)); const k = Math.min(1, j.t / j.ms); j.fn(k); if (k >= 1) jobs.delete(j), j.ok(); }
    if (busy) shuffle(busy);
    if (tube.visible) { if (!calm) electrons(dt); tube.rotation.y = Math.sin(now / 2600) * 0.14; }
    if (move) { move.k += Math.max(0, Math.min(2000, raw)); const k = Math.min(1, move.k / move.ms), e = ease(k); cam.position.lerpVectors(move.p0, move.p, e); ctl.target.lerpVectors(move.q0, move.q, e); if (k >= 1) move = null; }
    aim(false); ctl.update();
    cam.position.set(Math.max(-3.2, Math.min(3.2, cam.position.x)), Math.max(0.3, Math.min(3, cam.position.y)), Math.min(7.4, cam.position.z));
    R.render(scene, cam);
    for (const t of tags) { v.copy(t.p).project(cam); const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight, w = t.e.className ? 6 : t.e.offsetWidth / 2 + 6; t.e.style.visibility = v.z < 1 ? '' : 'hidden'; t.e.style.left = Math.max(w, Math.min(innerWidth - w, x)) + 'px'; t.e.style.top = Math.max(90, y) + 'px'; }
  });
  electrons(0.4); wake(0); fit();

  return {
    shot, lights, number, wake, keep, setTags, beat, PLACE, lines, plates, tube, S,
    busy: (n) => (busy = calm ? 0 : n),
    blank: (b) => { for (let c = 0; c < 10; c++) lampAt(BOX[b], c, -1); },
    cables: (on) => Object.values(lines).forEach((l) => (l.m.visible = on)),
    charge(on) { S.shut = on; net.material.color.set(on ? 0xff6a4a : 0xcfcabd); if (calm) { E.forEach((e) => (e.r = 0.0035 + Math.random() * (on ? 0.0085 : 0.022))); electrons(0); } },
    burn(on) { on ? hot.material.color.setRGB(0.05, 0.03, 0.02) : hot.material.color.setRGB(5, 1.7, 0.4); el.visible = !on; },
    sheet: (which) => (which ? answer : card).sheet,
    card: { show() { card.visible = true; onTable(); }, hide() { card.visible = false; }, draw: (h, f) => card.redraw(h, 'KRUX LAB · INPUT', f),
      async feed() { card.visible = true; await go(card, poseNear(rd, [-0.2, 0.05, 1.243]), 1700, 0.28); await run(250, () => {}); await go(card, poseNear(rd, [0.2, 0.05, 1.075]), 1300); card.visible = false; } },
    answer: { draw: (h) => answer.redraw(h, 'KRUX LAB · ANSWER', 3), hide() { answer.visible = false; },
      async out() { near(answer, pn, [0.2, -0.02, 1.02]); answer.visible = true; await go(answer, poseNear(pn, [-0.28, -0.02, 0.965]), 1500); },
      lift(ms = 1500) { answer.visible = true; ghost.position.copy(B(1.13, -0.36, 1.32)); ghost.quaternion.setFromEuler(new THREE.Euler(-0.6, 0, 0)); return go(answer, pose(ghost), ms, 0.1); } },
    dispose() { R.setAnimationLoop(null); removeEventListener('resize', fit); tagBox.replaceChildren(); R.dispose(); R.domElement.remove(); },
    stop() { [...jobs].forEach((j) => { j.fn(1); j.ok(); }); jobs.clear(); },
  };
}
