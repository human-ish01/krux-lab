// The Baby's lab. Walls, racks and light come from Blender (tools/stage/baby.py).
// What changes is made here: the marks on the little screen, the glow of the valves, the camera.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { loadRoom, mirrorRoom, roomMaterial } from './stage.js';
import * as data from './room/data2.js';

const B = (x, y, z) => new THREE.Vector3(x, z, -y); // Blender's axes to the page's
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const FOV = 42;

export async function makeBaby(host, tagBox) {
  const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  let sharp = Math.min(devicePixelRatio, 1.75);
  R.setPixelRatio(sharp);
  R.toneMapping = THREE.ACESFilmicToneMapping;
  host.appendChild(R.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050505);
  const cam = new THREE.PerspectiveCamera(FOV, 1, 0.02, 40), ctl = new OrbitControls(cam, R.domElement);
  Object.assign(ctl, { enableDamping: true, enablePan: false, minDistance: 0.15, maxDistance: 7, maxPolarAngle: 1.75, minPolarAngle: 0.5, rotateSpeed: 0.45 });

  const room = await loadRoom(data.baby), rm = roomMaterial(room, { shine: 1 });
  scene.add(new THREE.Mesh(room.parts.still, rm));
  const [SX, SY, SZ, SR] = room.screen, [BX, BY, BZ] = room.buttons, FY = room.front, [NR, RW, RH] = room.racks;

  // ---------- the heaters: every valve has a small orange glow inside ----------
  const dot = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 1, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,190,110,1)'); r.addColorStop(0.3, 'rgba(255,110,30,.5)'); r.addColorStop(1, 'rgba(255,60,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const heat = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.05), new THREE.MeshBasicMaterial({ map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), room.valves.length);
  const M = new THREE.Matrix4();
  room.valves.forEach(([x, y, z], k) => heat.setMatrixAt(k, M.makeTranslation(B(x, y - 0.014, z))));
  heat.frustumCulled = false; scene.add(heat);

  // ---------- the screen: 32 rows of 32 marks. A short dot is 0, a long dash is 1 ----------
  const sc = document.createElement('canvas'); sc.width = sc.height = 1024;
  const sg = sc.getContext('2d'), st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace; st.anisotropy = 8;
  const glassy = new THREE.Mesh(new THREE.CircleGeometry(SR, 64), new THREE.MeshBasicMaterial({ map: st, toneMapped: false }));
  glassy.position.copy(B(SX, SY, SZ)); scene.add(glassy);
  const S = { mem: new Uint32Array(32), mark: -1, power: 0, want: 0 };
  function draw() {
    const g = sg, n = 1024, a = 168, step = (n - 2 * a) / 32, p = S.power;
    g.fillStyle = '#020604'; g.fillRect(0, 0, n, n);
    const glow = g.createRadialGradient(n / 2, n / 2, 40, n / 2, n / 2, n / 2);
    glow.addColorStop(0, `rgba(40,110,80,${0.2 * p})`); glow.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = glow; g.fillRect(0, 0, n, n);
    if (p < 0.02) return (st.needsUpdate = true);
    for (let r = 0; r < 32; r++) {
      const y = a + (r + 0.5) * step, hot = r === S.mark;
      if (hot) { g.fillStyle = `rgba(120,255,190,${0.2 * p})`; g.fillRect(a - 12, y - step / 2, n - 2 * a + 24, step); }
      for (let c = 0; c < 32; c++) {
        const one = (S.mem[r] >>> c) & 1, x = a + (c + 0.5) * step;
        g.fillStyle = one ? `rgba(${hot ? '225,255,235' : '150,255,200'},${p})` : `rgba(90,200,150,${(hot ? 0.75 : 0.5) * p})`;
        one ? g.fillRect(x - step * 0.42, y - 3.4, step * 0.84, 6.8) : g.fillRect(x - 2.8, y - 2.8, 5.6, 5.6);
      }
    }
    st.needsUpdate = true;
  }

  // ---------- light ----------
  const WARM = new THREE.Color(1, 0.83, 0.62), VALVE = new THREE.Color(1, 0.42, 0.14), GREEN = new THREE.Color(0.35, 1, 0.6), level = [0, 0, 0], want = [0, 0, 0], K = [2.7, 3.2, 3];
  const paint = () => { rm.glow.forEach((g, k) => g.copy([WARM, VALVE, GREEN][k]).multiplyScalar(level[k] * K[k])); heat.material.opacity = Math.min(1, level[1] * 1.6); heat.visible = level[1] > 0.01; };
  const lights = (a, b, c, now = calm) => { [a, b, c].forEach((v, k) => { want[k] = v; if (now) level[k] = v; }); S.want = c > 0.05 ? 1 : 0; if (now) { S.power = S.want; draw(); } paint(); };
  level.fill(1); paint(); glassy.visible = heat.visible = false;
  mirrorRoom(R, scene, B(0, 0, 1.6), { hide: [glassy, heat] });
  scene.environmentIntensity = 0.55; glassy.visible = true;
  level.fill(0); paint(); draw();

  // ---------- the camera ----------
  // [eye, target, how many metres must fit across]
  const SHOTS = {
    door: [[0.4, -3.7, 1.7], [0, 2, 1.25], 5.6], wide: [[-1.2, -2.7, 1.75], [0.15, 2, 1.2], 5.2], racks: [[1.9, 0.2, 1.6], [0.5, FY, 1.3], 2.4],
    desk: [[SX + 0.12, 0.85, 1.42], [SX, FY, 1.33], 0.78], screen: [[SX + 0.02, 1.45, SZ + 0.02], [SX, FY, SZ], 0.24], buttons: [[SX + 0.05, 1.4, 1.28], [SX, FY, BZ - 0.02], 0.5],
    all: [[0, -3.3, 2.0], [0, 2, 1.2], 5.6],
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
    p.copy(q).add(d); p.z = Math.min(p.z, 3.75); p.x = Math.max(-3.4, Math.min(3.4, p.x)); p.y = Math.min(p.y, 2.7);
    return { p, t: q };
  }
  function shot(n, ms = 2200) {
    shotName = n;
    const g = goal(n);
    if (calm || !ms) { cam.position.copy(g.p); ctl.target.copy(g.t); move = null; return; }
    move = { k: 0, ms, p0: cam.position.clone(), q0: ctl.target.clone(), p: g.p, q: g.t };
  }
  function fit() { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; aim(true); shot(shotName, 0); }
  // The cards cover the bottom and sometimes the right, so the picture is centred in what is left.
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
  const PLACE = { screen: [SX, FY - 0.03, SZ + 0.12], buttons: [BX, BY, BZ + 0.15], racks: [1.3, FY, RH + 0.1], valves: [0.98, FY - 0.06, 1.75] };

  let last = performance.now(), slow = 0;
  const v = new THREE.Vector3();
  R.setAnimationLoop((now) => {
    const raw = now - last, dt = Math.min(0.05, Math.max(0, raw / 1000)); last = now;
    // On a slow machine, draw fewer dots before dropping frames.
    slow = raw > 34 && raw < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45 && sharp > 0.8) { sharp = Math.max(0.8, sharp * 0.8); R.setPixelRatio(sharp); R.setSize(innerWidth, innerHeight, false); slow = 0; }
    let ch = false; for (let k = 0; k < 3; k++) if (Math.abs(level[k] - want[k]) > 0.002) (level[k] += (want[k] - level[k]) * Math.min(1, dt * 2.6)), (ch = true);
    if (ch) paint();
    if (Math.abs(S.power - S.want) > 0.01) { S.power += (S.want - S.power) * Math.min(1, dt * 3); if (Math.abs(S.power - S.want) <= 0.01) S.power = S.want; draw(); }
    if (move) { move.k += Math.max(0, Math.min(2000, raw)); const k = Math.min(1, move.k / move.ms), e = ease(k); cam.position.lerpVectors(move.p0, move.p, e); ctl.target.lerpVectors(move.q0, move.q, e); if (k >= 1) move = null; }
    aim(false); ctl.update();
    cam.position.set(Math.max(-3.5, Math.min(3.5, cam.position.x)), Math.max(0.3, Math.min(2.9, cam.position.y)), Math.max(-FY + 0.25, Math.min(3.8, cam.position.z)));
    R.render(scene, cam);
    for (const t of tags) { v.copy(t.p).project(cam); const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight, w = t.e.className ? 6 : t.e.offsetWidth / 2 + 6; t.e.style.visibility = v.z < 1 ? '' : 'hidden'; t.e.style.left = Math.max(w, Math.min(innerWidth - w, x)) + 'px'; t.e.style.top = Math.max(90, y) + 'px'; }
  });
  fit();

  return {
    shot, lights, setTags, PLACE,
    // The marks: `mem` is 32 numbers, one per row. `mark` is the row the pointer stands on, or -1.
    screen: { set(mem, mark = S.mark) { S.mem.set(mem); S.mark = mark; draw(); }, fade() { S.want = 0; } },
    stop() {},
    dispose() { R.setAnimationLoop(null); removeEventListener('resize', fit); tagBox.replaceChildren(); R.dispose(); R.domElement.remove(); },
  };
}
