// The pictures of chapter 2.
import * as THREE from 'three';
import { axes, button, C, dice, html, node, note, pick, play, row, shade, slider, small, svg } from '../kit.js';
import { AT, bets, descend, direction, FRANCE, fresh, KNOBS, LESSONS, lessonsOf, loss, PARIS, slope, TRAINED, WORDS } from '../../tiny.js';

// ---------- helpers ----------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pct = (p) => (p >= 0.995 ? (p > 0.9995 ? '100%' : `${(p * 100).toFixed(1)}%`) : p < 0.01 ? 'under 1%' : `${Math.round(p * 100)}%`);
const signed = (v, d = 1) => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(d)}`;
// Words that lie on a map or a surface get a white rim, so that they stay readable.
const rim = (t) => (Object.entries({ 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' }).forEach(([k, v]) => t.setAttribute(k, v)), t);
// One animation at a time: a new one stops the old one.
const mover = () => {
  let stop = () => {};
  const go = (ms, draw, done) => (stop(), (stop = play(ms, draw, done)));
  go.stop = () => stop();
  return go;
};
// Calls f every `ms` until it returns false. Returns { on, start, stop }.
const beat = (ms, f, changed = () => {}) => {
  let id = 0;
  const stop = () => (clearInterval(id), (id = 0), changed(false));
  return { get on() { return !!id; }, stop, start: () => (clearInterval(id), (id = setInterval(() => f() === false && stop(), ms)), changed(true)) };
};
// Something to take hold of in an SVG. A finger drags the point itself; a tap or a mouse may also use the whole `area`.
function grab(g, on, { area, r = 24, cursor = 'grab', up } = {}) {
  const s = g.el.ownerSVGElement || g.el;
  s.style.userSelect = s.style.webkitUserSelect = 'none';
  const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse()); return [p.x, p.y]; };
  const hook = (n, byFinger) => {
    let held = false;
    n.addEventListener('pointerdown', (e) => { if (byFinger || e.pointerType === 'mouse') (held = true), n.setPointerCapture(e.pointerId), e.preventDefault(), on(...at(e), 'down'); });
    n.addEventListener('pointermove', (e) => held && on(...at(e), 'move'));
    for (const k of ['pointerup', 'pointercancel']) n.addEventListener(k, () => held && ((held = false), up?.()));
    if (!byFinger) n.addEventListener('click', (e) => (on(...at(e), 'down'), up?.()));
    n.style.cursor = cursor;
    if (byFinger) n.style.touchAction = 'none';
  };
  if (area) hook(g.add('rect', { x: area[0], y: area[1], width: area[2], height: area[3], fill: 'transparent' }), false);
  const dot = g.add('circle', { r, fill: 'transparent' });
  hook(dot, true);
  return (x, y) => (dot.setAttribute('cx', x), dot.setAttribute('cy', y));
}
const ball = (g, x, y, o = {}) => g.circle(x, y, o.r || 8, { fill: o.fill || C.ink, color: '#fff', w: 2.5 });
const path = (P) => P.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

// A graph whose loss axis goes up in tens: 0.01, 0.1, 1, 10. Y() takes the loss itself.
function tens(g, o) {
  const [lo, hi] = o.pow, a = axes(g, { ...o, ys: [0, hi - lo], yt: [] }), at = (p) => a.Y(p - lo);
  for (const p of o.marks) g.line(o.x, at(p), o.x + o.w, at(p), { color: C.line, w: 1 }), g.text(o.x - 8, at(p) + 4, String(10 ** p), { at: 'end', size: 12, color: C.muted });
  return { X: a.X, Y: (l) => at(clamp(Math.log10(l + 1e-30), lo, hi)) };
}

// Land seen from above: pale is low, dark is high, and a line joins places of equal height.
const LAND = [[250, 253, 252], [205, 232, 228], [142, 194, 189], [88, 148, 147]];
const hue = (t) => { const k = clamp(t, 0, 0.9999) * 3, i = Math.floor(k); return LAND[i].map((a, j) => a + (LAND[i + 1][j] - a) * (k - i)); };
function paint(f, xs, ys, w, h, { levels = [], top, thick = 1 }, cv = document.createElement('canvas')) {
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d'), img = c.createImageData(w, h), V = new Float32Array((w + 1) * (h + 1));
  for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) V[j * (w + 1) + i] = f(xs[0] + ((xs[1] - xs[0]) * i) / w, ys[1] - ((ys[1] - ys[0]) * j) / h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * (w + 1) + i, v = V[k], steep = Math.hypot(V[k + 1] - v, V[k + w + 1] - v) + 1e-9, q = hue(Math.sqrt(Math.max(0, v) / top));
    let ink = 0;
    for (const l of levels) ink = Math.max(ink, clamp(thick + 0.5 - Math.abs(v - l) / steep, 0, 1));
    ink *= 0.42;
    img.data.set([q[0] + (24 - q[0]) * ink, q[1] + (62 - q[1]) * ink, q[2] + (64 - q[2]) * ink, 255], (j * w + i) * 4);
  }
  c.putImageData(img, 0, 0);
  return cv;
}
function chart(g, o) {
  const { x, y, w, h, xs, ys, xt = [], yt = [] } = o;
  const X = (v) => x + ((v - xs[0]) / (xs[1] - xs[0])) * w, Y = (v) => y + h - ((v - ys[0]) / (ys[1] - ys[0])) * h, id = `m${Math.random().toString(36).slice(2)}`;
  g.add('clipPath', { id }, node('rect', { x, y, width: w, height: h, rx: 6 }));
  g.add('image', { href: paint(o.f, xs, ys, Math.round(w * 2), Math.round(h * 2), { ...o, thick: 1.4 }).toDataURL(), x, y, width: w, height: h, preserveAspectRatio: 'none', 'clip-path': `url(#${id})` });
  for (const t of xt) g.text(X(t), y + h + 17, String(t).replace('-', '−'), { at: 'middle', size: 12, color: C.muted });
  for (const t of yt) g.text(x - 8, Y(t) + 4, String(t).replace('-', '−'), { at: 'end', size: 12, color: C.muted });
  if (o.xl) g.text(x + w, y + h + 34, o.xl, { at: 'end', size: 13, color: C.ink2 });
  if (o.yl) g.text(Math.max(2, x - 26), y - 10, o.yl, { size: 13, color: C.ink2 });
  return { X, Y, ix: (p) => clamp(xs[0] + ((p - x) / w) * (xs[1] - xs[0]), ...xs), iy: (p) => clamp(ys[0] + ((y + h - p) / h) * (ys[1] - ys[0]), ...ys), clip: `url(#${id})`, area: [x, y, w, h] };
}
const flag = (g, x, y, t, o = {}) => (g.line(x, y, x, y - 22, { color: C.teal, w: 2 }), g.path(`M${x} ${y - 22}l13 4.5l-13 4.5z`, { fill: C.teal }), g.circle(x, y, 3, { fill: C.teal }), t && rim(g.text(x + (o.dx ?? 17), y - 13, t, { size: 13, color: '#0f766e', bold: true, at: o.at })));

// ---------- the shower ----------
const wet = (h, c) => (h + c - 6) ** 2 + (h - 2 * c) ** 2, wetH = (h, c) => 4 * h - 2 * c - 12, wetC = (h, c) => 10 * c - 2 * h - 12;
const SHOWER = { f: wet, levels: [1, 4, 9, 16, 25, 36, 49, 64, 81], top: 101 };
const showerMap = (g, o) => chart(g, { ...SHOWER, xs: [0, 8], ys: [0, 5], xt: [0, 2, 4, 6, 8], yt: [0, 1, 2, 3, 4, 5], xl: 'hot tap h', yl: 'cold tap c', ...o });

// ---------- land in 3D ----------
// A solid block of land you can turn with a finger. Nothing is drawn unless something changed.
function land(el, o) {
  const { xs, ys, size = [8, 5], up, floor = 0, N = 90 } = o, host = html('div');
  host.style.cssText = `position:relative;height:${o.high}px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none`;
  el.append(host);
  const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 200);
  gl.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  gl.domElement.setAttribute('role', 'img');
  gl.domElement.setAttribute('aria-label', o.label);
  host.append(gl.domElement);
  const over = svg(host, 100, 100, o.label), face = over.el;
  face.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  const words = over.group(), hands = over.group();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfdedc, 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.7);
  sun.position.set(-5, 9, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  scene.add(sun);

  let f = o.f, flat = 1; // flat: 1 = land, 0 = pressed into a map
  const X = (x) => ((x - xs[0]) / (xs[1] - xs[0]) - 0.5) * size[0], Z = (y) => (0.5 - (y - ys[0]) / (ys[1] - ys[0])) * size[1], H = (l) => (l - floor) * up * flat;
  const P = (x, y, lift = 0) => new THREE.Vector3(X(x), H(f(x, y)) + lift, Z(y));
  const cv = document.createElement('canvas'), tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(1, 1, N - 1, N - 1), pos = geo.attributes.position;
  const surf = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide }));
  surf.receiveShadow = true;
  const edge = [];
  for (let k = 0; k < N; k++) edge.push(k);
  for (let k = 1; k < N; k++) edge.push(k * N + N - 1);
  for (let k = N - 2; k >= 0; k--) edge.push((N - 1) * N + k);
  for (let k = N - 2; k >= 0; k--) edge.push(k * N);
  const wall = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: 0xe3eceb, roughness: 1, side: THREE.DoubleSide, flatShading: true })), ix = [];
  wall.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(edge.length * 6), 3));
  for (let k = 0; k < edge.length - 1; k++) ix.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
  wall.geometry.setIndex(ix);
  scene.add(surf, wall);
  const skin = (n = 640) => (paint((x, y) => f(x, y) - (o.base || 0), xs, ys, n, Math.round((n * size[1]) / size[0]), { levels: o.levels, top: o.top, thick: n / 640 }, cv), tex.dispose(), (tex.needsUpdate = true));
  const shape = () => {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const p = P(xs[0] + ((xs[1] - xs[0]) * i) / (N - 1), ys[1] - ((ys[1] - ys[0]) * j) / (N - 1));
      pos.setXYZ(j * N + i, p.x, p.y, p.z);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    const w = wall.geometry.attributes.position;
    edge.forEach((k, j) => (w.setXYZ(j * 2, pos.getX(k), pos.getY(k), pos.getZ(k)), w.setXYZ(j * 2 + 1, pos.getX(k), -0.22 - (o.under || 0) * flat, pos.getZ(k))));
    w.needsUpdate = true;
    wall.geometry.computeBoundingSphere();
  };

  const view = { yaw: o.yaw ?? 0.5, pitch: o.pitch ?? 0.6 }, tags = [], live = [];
  let raf = 0, gone = false, locked = false;
  const changed = () => { if (!raf && !gone) raf = requestAnimationFrame(draw); };
  const px = (v) => { const q = v.clone().project(cam); return [((q.x + 1) / 2) * host.clientWidth, ((1 - q.y) / 2) * o.high]; };
  function draw() {
    raf = 0;
    const w = host.clientWidth;
    if (!w) return;
    const far = o.far * Math.max(1, (o.wide || 1.25) / (w / o.high)), t = new THREE.Vector3(0, (o.look || 0) * flat, 0);
    cam.aspect = w / o.high;
    cam.position.set(Math.sin(view.yaw) * Math.cos(view.pitch), Math.sin(view.pitch), Math.cos(view.yaw) * Math.cos(view.pitch)).multiplyScalar(far).add(t);
    cam.lookAt(t);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    live.forEach((u) => u());
    gl.render(scene, cam);
    words.clear();
    for (const g of tags) {
      if (g.hide) continue;
      const [x, y] = px(g.p()), dy = g.dy ?? -26, n = rim(words.text(x + (g.dx || 0), y + dy, typeof g.t === 'function' ? g.t() : g.t, { at: g.at || 'middle', size: g.size || 13, color: g.color || C.ink, bold: g.bold !== false }));
      const b = n.getBBox(), nx = clamp(b.x, 3, w - b.width - 3) - b.x, ny = clamp(b.y, 2, o.high - b.height - 2) - b.y;
      n.setAttribute('x', x + (g.dx || 0) + nx);
      n.setAttribute('y', y + dy + ny);
      if (g.pole) words.el.insertBefore(node('line', { x1: x, y1: y, x2: x, y2: y + dy + 5, stroke: g.color || C.ink, 'stroke-width': 1.5 }), n);
    }
  }
  const fit = () => {
    const w = host.clientWidth;
    if (!w) return;
    gl.setSize(w, o.high, false);
    face.setAttribute('viewBox', `0 0 ${w} ${o.high}`);
    changed();
  };
  const see = new ResizeObserver(fit);
  see.observe(host);

  // Turning.
  let hold = null;
  host.addEventListener('pointerdown', (e) => { if (!locked && !e.target.dataset.hand) (hold = [e.clientX, e.clientY, view.yaw, view.pitch]), host.setPointerCapture(e.pointerId), (host.style.cursor = 'grabbing'); });
  host.addEventListener('pointermove', (e) => {
    if (!hold) return;
    view.yaw = hold[2] - (e.clientX - hold[0]) * 0.009;
    view.pitch = clamp(hold[3] + (e.clientY - hold[1]) * 0.007, 0.12, 1.45);
    changed();
  });
  for (const k of ['pointerup', 'pointercancel']) host.addEventListener(k, () => (hold = null, host.style.cursor = locked ? 'default' : 'grab'));

  const api = {
    view, changed, P, host,
    lock: (on) => ((locked = on), (host.style.cursor = on ? 'default' : 'grab')),
    flat: (k) => ((flat = k), shape(), changed()),
    set: (g, n) => ((f = g), shape(), skin(n), changed()),
    tag: (t) => (tags.push(t), t),
    // A place `out` beyond the edge of the land, for axis words. Of two edges it takes the one turned to the reader.
    edge(axis, v, out) {
      const n = axis === 'x' ? Math.cos(view.yaw) >= 0 : Math.sin(view.yaw) <= 0.001, p = axis === 'x' ? P(v, ys[n ? 0 : 1]) : P(xs[n ? 0 : 1], v);
      return p.setY(-0.2).add(axis === 'x' ? new THREE.Vector3(0, 0, n ? out : -out) : new THREE.Vector3(n ? -out : out, 0, 0));
    },
    // A line on the land through points [x, y]. `hop` draws it through the air from landing to landing.
    line(color, { r = 0.035, opacity = 1, hop = false } = {}) {
      const mat = new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity }), m = new THREE.Mesh(new THREE.BufferGeometry(), mat);
      let last = [];
      scene.add(m);
      const build = (pts) => {
        last = pts;
        m.geometry.dispose();
        m.visible = pts.length > 1;
        const q = [];
        for (let k = 0; k + 1 < pts.length; k++) {
          const [a, b] = [pts[k], pts[k + 1]], d = Math.hypot(X(b[0]) - X(a[0]), Z(b[1]) - Z(a[1])), n = Math.max(1, Math.ceil(d / 0.12)), air = hop && d > 0.45;
          for (let i = k ? 1 : 0; i <= n; i++) {
            const t = i / n;
            if (air) q.push(new THREE.Vector3().lerpVectors(P(...a, r), P(...b, r), t).add(new THREE.Vector3(0, Math.min(1.1, d * 0.35) * 4 * t * (1 - t) + 0.05, 0)));
            else q.push(P(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r * 0.6));
          }
        }
        const clean = q.filter((v, i) => !i || v.distanceTo(q[i - 1]) > 1e-4);
        m.visible = clean.length > 1;
        if (m.visible) m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(clean, false, 'centripetal'), Math.min(900, clean.length * 2), r, 6);
        changed();
      };
      return { set: build, again: () => build(last), hide: (h) => ((m.visible = !h && last.length > 1), changed()) };
    },
    dots(color, r = 0.07, most = 200) {
      const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color }), most), M = new THREE.Matrix4();
      m.frustumCulled = false;
      m.count = 0;
      scene.add(m);
      return (pts) => {
        m.count = Math.min(most, pts.length);
        for (let k = 0; k < m.count; k++) m.setMatrixAt(k, M.makeTranslation(P(...pts[k], r * 0.4)));
        m.instanceMatrix.needsUpdate = true;
        changed();
      };
    },
    // `on(x, y)` makes the ball something you can drag over the land.
    ball(on, up, color = 0x18181b) {
      const r = o.r || 0.2, m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), new THREE.MeshStandardMaterial({ color, roughness: 0.35 }));
      m.castShadow = true;
      scene.add(m);
      const b = { x: 0, y: 0, lift: 0, at: (x, y, lift = 0) => (Object.assign(b, { x, y, lift }), changed()), mesh: m };
      live.push(() => m.position.copy(P(b.x, b.y, r * 0.95 + b.lift)));
      if (on) {
        const h = hands.add('circle', { r: 24, fill: 'transparent' });
        h.dataset.hand = 1;
        h.style.cssText = 'pointer-events:all;touch-action:none;cursor:grab';
        live.push(() => { const [x, y] = px(m.position); h.setAttribute('cx', x); h.setAttribute('cy', y); });
        const ray = new THREE.Raycaster();
        let off = null;
        h.addEventListener('pointerdown', (e) => { const [x, y] = px(P(b.x, b.y)), q = host.getBoundingClientRect(); off = [e.clientX - q.left - x, e.clientY - q.top - y]; h.setPointerCapture(e.pointerId); e.preventDefault(); });
        h.addEventListener('pointermove', (e) => {
          if (!off) return;
          const q = host.getBoundingClientRect();
          ray.setFromCamera(new THREE.Vector2(((e.clientX - q.left - off[0]) / q.width) * 2 - 1, 1 - ((e.clientY - q.top - off[1]) / q.height) * 2), cam);
          const hit = ray.intersectObject(surf)[0];
          if (hit) on(clamp(xs[0] + (hit.point.x / size[0] + 0.5) * (xs[1] - xs[0]), ...xs), clamp(ys[0] + (0.5 - hit.point.z / size[1]) * (ys[1] - ys[0]), ...ys));
        });
        for (const k of ['pointerup', 'pointercancel']) h.addEventListener(k, () => off && ((off = null), up?.()));
      }
      return b;
    },
    stop() {
      gone = true;
      cancelAnimationFrame(raf);
      see.disconnect();
      scene.traverse((m) => (m.geometry?.dispose(), m.material?.dispose()));
      tex.dispose();
      sun.shadow.map?.dispose();
      gl.dispose();
      gl.forceContextLoss();
    },
  };
  shape();
  skin();
  fit();
  return api;
}
// Two boxes side by side on a computer, one under the other on a phone.
function pair(el, a, b) {
  const S = small(el), d = html('div'), L = html('div'), R = html('div');
  d.style.cssText = S ? 'display:grid;gap:14px' : `display:grid;grid-template-columns:${a}fr ${b}fr;gap:14px;align-items:center`;
  L.style.minWidth = R.style.minWidth = 0;
  d.append(L, R);
  el.append(d);
  return [L, R, S];
}

// ---------- the pictures ----------
export default {
  'hot-cold': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 380 : 300, 'Dials with a hidden key. A word says if the last move was warmer or colder, and a graph shows the distance after each move.');
    const under = row(el), say = note(el), live = g.group(), hands = g.group(), KEYS = [[7.3], [7.3, 2.1, 5.6]], rnd = dice(5), step = 0.5;
    let many = 0, key = KEYS[0], v, told, hist, shown = false, grips = [];
    const far = (a) => Math.hypot(...a.map((x, k) => x - key[k])), near = () => (many ? 0.6 : 0.3);
    const settle = () => Math.abs(far(v) - hist.at(-1)) > 0.02 && ((told = [...v]), hist.push(far(v)), draw());
    const place = (k) => {
      const w = S ? 360 : 390;
      return many ? { x: (S ? 64 : 74) + k * (S ? 116 : 124), y: S ? 142 : 172, r: S ? 40 : 46 } : { x: w / 2, y: S ? 142 : 168, r: S ? 66 : 76 };
    };
    const spot = (d, a, r) => { const t = ((135 + 27 * a) * Math.PI) / 180; return [d.x + Math.cos(t) * r, d.y + Math.sin(t) * r]; };
    const draw = () => {
      live.clear();
      const d1 = hist.at(-1), found = far(v) < near(), warm = d1 < hist.at(-2), cx = S ? 180 : 195;
      const word = found ? 'found it' : warm ? 'warmer' : 'colder', col = warm || found ? C.teal : C.blue;
      const t = live.text(cx + (found ? 0 : 14), 40, word, { at: 'middle', size: 32, bold: true, color: col });
      if (!found) { const x = t.getBBox().x - 20; live.arrow(x, warm ? 42 : 16, x, warm ? 16 : 42, { color: col, w: 4, head: 13 }); }
      v.forEach((a, k) => {
        const d = place(k), big = !many;
        live.circle(d.x, d.y, d.r, { fill: '#fff', color: '#d4d4d8', w: 2 });
        for (let q = 0; q <= 10; q++) live.line(...spot(d, q, d.r - (big ? 13 : 9)), ...spot(d, q, d.r - 4), { color: q % 5 ? '#d4d4d8' : C.muted, w: 2 });
        for (const q of [0, 5, 10]) { const [x, y] = spot(d, q, d.r + 13); live.text(x, y + 4, q, { at: 'middle', size: 12, color: C.muted }); }
        live.circle(d.x, d.y, d.r * 0.62, { fill: C.wash });
        live.line(d.x, d.y, ...spot(d, a, d.r - 5), { w: big ? 6 : 5 });
        live.circle(d.x, d.y, big ? 9 : 7);
        if (shown) { const [x, y] = spot(d, key[k], d.r); live.circle(x, y, 8, { fill: C.teal, color: '#fff', w: 2 }); const [p, q] = spot(d, key[k], d.r + 24); many || live.text(p, q + 5, 'key', { at: 'middle', size: 13, bold: true, color: C.teal }); }
      });
      const X0 = S ? 44 : 450, a = axes(live, { x: X0, y: S ? 262 : 62, w: S ? 300 : 210, h: S ? 78 : 178, xs: [0, Math.max(12, hist.length - 1)], ys: [0, many ? 14 : 10], yt: many ? [0, 7, 14] : [0, 5, 10], xl: 'moves', yl: 'how far from the key' });
      live.path(path(hist.map((y, k) => [a.X(k), a.Y(y)])), { color: C.faint, w: 2 });
      hist.forEach((y, k) => k && (hist.length < 60 || k === hist.length - 1) && live.circle(a.X(k), a.Y(y), k === hist.length - 1 ? 6 : 3.5, { fill: y < hist[k - 1] ? C.teal : C.blue }));
      const nTxt = `${hist.length - 1} moves`;
      say(found ? `<b>Found it</b>, in ${nTxt}. Nobody ever told you where it was.` : shown ? `The teal dot is the key, at ${key.map((x) => x.toFixed(1)).join(', ')}. You are ${d1.toFixed(1)} away.` : many ? `You are told one distance for all three: <b>${d1.toFixed(1)}</b>. Not which dial is to blame.` : `The key is <b>${d1.toFixed(1)}</b> away. It was ${hist.at(-2).toFixed(1)} a move ago.`);
    };
    const turn = (k, x, y, how) => {
      const d = place(k), q = (((Math.atan2(y - d.y, x - d.x) * 180) / Math.PI - 135 + 720) % 360) / 27, a = q > 10 ? (q > 11.7 ? 0 : 10) : q;
      if (how === 'move' && Math.abs(a - v[k]) > 5) return;
      v[k] = a;
      // Every half mark is one move, so that a slow turn is a walk and not one jump.
      if (Math.abs(a - told[k]) >= step || (far(v) < near() && far(told) >= near())) (told = [...v]), hist.push(far(v));
      draw();
    };
    const begin = (m) => {
      many = m;
      shown = false;
      v = m ? [5, 5, 5] : [2];
      const was = m ? [4, 5, 5] : [1];
      hist = [far(was), far(v)];
      told = [...v];
      hands.clear();
      grips = v.map((_, k) => { const d = place(k), put = grab(hands, (x, y, how) => turn(k, x, y, how), { r: d.r + 6, up: settle }); put(d.x, d.y); return put; });
      draw();
    };
    pick(under, ['1 dial', '3 dials'], (k) => ((key = KEYS[k]), begin(k)));
    button(under, 'Show the key', () => ((shown = true), draw()));
    button(under, 'Hide a new key', () => ((key = key.map(() => 0.5 + 9 * rnd())), begin(many)));
    begin(0);
  },

  'bets-by-position': (el) => {
    const S = small(el), W = S ? 360 : 680, g = svg(el, W, S ? 356 : 340, 'A sentence, and under it the bets of a small language model for the next word.');
    const under = row(el), say = note(el), T = `${FRANCE} paris`.split(' '), live = g.group();
    const draw = (n) => {
      live.clear();
      const fs = S ? 14 : 17, cw = S ? 7.7 : 9.2, pad = S ? 9 : 15, gap = S ? 4 : 8;
      let x = (W - (T.join('').length * cw + T.length * pad * 2 + (T.length - 1) * gap)) / 2;
      T.forEach((w, k) => {
        const wide = w.length * cw + pad * 2, on = k < n, next = k === n, b = live.group({ style: 'cursor:pointer' });
        b.rect(x, 10, wide, S ? 34 : 40, { r: 8, fill: on ? C.ink : '#fff', color: next ? C.teal : on ? C.ink : C.line, w: next ? 2.5 : 1.5 });
        b.text(x + wide / 2, S ? 32 : 36, w, { at: 'middle', size: fs, bold: next, color: on ? '#fff' : next ? C.teal : C.faint });
        if (next) live.text(clamp(x + wide / 2, 60, W - 62), S ? 62 : 70, 'really came next', { at: 'middle', size: 13, color: C.teal });
        b.el.addEventListener('click', () => s.set(Math.min(k, 5)));
        x += wide + gap;
      });
      const b = [...bets(TRAINED, T.slice(0, n).join(' '))].map((p, k) => [p, WORDS[k] === '.' ? '(end)' : WORDS[k]]).sort((p, q) => q[0] - p[0]), top = b.slice(0, 6), rest = b.slice(6).reduce((s, q) => s + q[0], 0);
      const x0 = S ? 92 : 150, full = W - x0 - (S ? 72 : 90), y0 = S ? 88 : 98, rowH = S ? 34 : 33;
      live.line(x0, y0 - 6, x0, y0 + rowH * 6 + 24, { color: C.line, w: 1.5 });
      top.forEach(([p, w], k) => {
        const y = y0 + k * rowH, right = w === T[n];
        live.text(x0 - 10, y + 16, w, { at: 'end', size: S ? 14 : 16, bold: right, color: right ? C.teal : C.ink });
        live.rect(x0, y, Math.max(2, p * full), 22, { r: 4, fill: right ? C.teal : '#d4d4d8' });
        live.text(x0 + Math.max(2, p * full) + 8, y + 16, `${pct(p)}${right ? ' ✓' : ''}`, { size: 14, bold: right, color: right ? C.teal : C.ink2 });
      });
      const y = y0 + 6 * rowH + 4;
      live.rect(x0, y, Math.max(2, rest * full), 10, { r: 3, fill: '#d4d4d8' });
      live.text(x0 + Math.max(2, rest * full) + 8, y + 10, `${pct(rest)}, the other ${WORDS.length - 6} words together`, { size: 12, color: C.muted });
      say(`Having read ${n ? `“${T.slice(0, n).join(' ')}”` : 'nothing yet'}, Tiny puts <b>${pct(b.find((q) => q[1] === T[n])[0])}</b> on “${T[n]}”.`);
    };
    const s = slider(under, { label: 'Words it may read', min: 0, max: 5, step: 1, value: 5 }, draw);
    draw(5);
  },

  'loss-curves': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 330 : 370, g = svg(el, W, H, 'Two penalties against the share the right word got. The gap is a straight line. Minus the log shoots up as the share goes to zero.');
    const under = row(el), say = note(el), a = axes(g, { x: 42, y: 34, w: W - 62, h: H - 88, xs: [0, 1], ys: [0, 7.4], xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 1, 2, 3, 4, 5, 6, 7], xl: 'share the right word got', yl: 'penalty', fmt: (v) => (v > 0 && v < 1 ? `${v * 100}%` : String(v)) });
    const L = (p) => -Math.log(p);
    a.curve((p) => 1 - p, { color: C.faint, w: 3 });
    const P = [];
    for (let k = 0; k <= 200; k++) { const p = 10 ** (-3.2 + (3.2 * k) / 200); P.push([a.X(p), a.Y(L(p))]); }
    g.path(path(P.filter((q) => q[1] >= 34)), { color: C.teal, w: 3.5 });
    g.arrow(a.X(0) + 18, 62, a.X(0) + 18, 38, { color: C.teal, w: 2 });
    const live = g.group();
    rim(g.text(a.X(0) + 28, 50, 'no ceiling', { size: 13, color: C.teal }));
    let p = 0.39, tilt = false;
    const draw = () => {
      live.clear();
      const x = a.X(p), y1 = a.Y(1 - p), y2 = a.Y(L(p));
      live.line(x, 34, x, a.Y(0), { color: C.ink, w: 1.5, dash: '4 5' });
      if (tilt) for (const [y, m, c] of [[y1, -1, C.ink2], [y2, -1 / p, C.teal]]) {
        const dx = a.X(1) - a.X(0), dy = (a.Y(0) - a.Y(1)) * m, l = Math.hypot(dx, dy), r = 46;
        live.line(x - (dx / l) * r, y + (dy / l) * r, x + (dx / l) * r, y - (dy / l) * r, { color: c, w: 5, opacity: 0.45 });
      }
      ball(live, x, y1, { fill: C.muted });
      ball(live, x, y2, { fill: C.teal });
      // Low share: each value beside its dot. High share: both above the curve, where there is room.
      const at = p > 0.78 ? 'end' : 'start', dx = p > 0.78 ? 8 : 14, up = p > 0.25;
      rim(live.text(x + dx, up ? y2 - 38 : y2 + (p < 0.004 ? 24 : -4), `minus log: ${L(p).toFixed(2)}`, { at, bold: true, color: C.teal, size: 15 }));
      rim(live.text(x + dx, up ? y2 - 18 : y1 + 24, `gap: ${(1 - p).toFixed(p < 0.01 ? 3 : 2)}`, { at, bold: true, color: C.ink2, size: 15 }));
      hold(x, y2);
      say(tilt ? `At ${p < 0.01 ? (p * 100).toFixed(1) : Math.round(p * 100)}% the gap has slope <b>−1</b>, as everywhere. The teal line has slope <b>−${1 / p >= 10 ? Math.round(1 / p) : (1 / p).toFixed(1)}</b>.` : `The right word got ${p < 0.01 ? (p * 100).toFixed(1) : Math.round(p * 100)}%. The gap says ${(1 - p).toFixed(p < 0.01 ? 3 : 2)}. Minus the log says <b>${L(p).toFixed(2)}</b>.`);
    };
    const hold = grab(g, (x) => s.set(clamp((x - a.X(0)) / (a.X(1) - a.X(0)), 0.001, 1)), { area: [42, 34, W - 62, H - 88] });
    const s = slider(under, { label: 'Share', min: 0.001, max: 1, step: 0.001, value: p, fmt: (v) => (v < 0.01 ? `${(v * 100).toFixed(1)}%` : `${Math.round(v * 100)}%`) }, (v) => ((p = v), draw()));
    const b = button(under, 'Show the slopes', () => ((tilt = !tilt), (b.textContent = tilt ? 'Hide the slopes' : 'Show the slopes'), draw()));
    draw();
  },

  'sentence-loss': (el) => {
    const S = small(el), W = S ? 360 : 680, H = 300, g = svg(el, W, H, 'One bar for each word of a sentence: how much penalty the small model paid there. A dashed line marks the average.');
    const top = row(el), under = row(el), say = note(el), live = g.group();
    const ALL = [`${FRANCE} paris`, 'a cat sleeps on the mat', 'the snow is cold', `${FRANCE} rome`];
    let which = 0, log = true, at = 3;
    const draw = () => {
      live.clear();
      const words = ALL[which].split(' '), L = lessonsOf(ALL[which]), P = L.map((l, k) => bets(TRAINED, words.slice(0, k).join(' '))[l.y]), pen = P.map((p) => (log ? -Math.log(p) : 1 - p)), mean = pen.reduce((s, v) => s + v, 0) / pen.length, names = [...words, '(end)'];
      const x0 = S ? 8 : 20, w = W - x0 * 2, y0 = 244, most = log ? Math.max(2.4, ...pen) : 1, Y = (v) => y0 - (v / most) * 186, cw = w / names.length;
      live.line(x0, y0, x0 + w, y0, { color: C.faint, w: 1.5 });
      const bars = live.group();
      live.line(x0, Y(mean), x0 + w, Y(mean), { dash: '6 6', w: 2 });
      names.forEach((n, k) => {
        const on = k === at, b = live.group({ style: 'cursor:pointer' }), x = x0 + k * cw;
        b.rect(x, 20, cw, 260, { fill: 'transparent' });
        bars.rect(x + cw * 0.17, Math.min(y0 - 2, Y(pen[k])), cw * 0.66, Math.max(2, y0 - Y(pen[k])), { r: 4, fill: on ? C.teal : '#d4d4d8' });
        b.text(x + cw / 2, y0 + 41, pen[k] < 0.005 ? '0.00' : pen[k].toFixed(2), { at: 'middle', size: S ? 13 : 14, bold: on, color: on ? C.teal : C.ink2 });
        b.text(x + cw / 2, y0 + 20, n, { at: 'middle', size: S ? 12.5 : 16, bold: on, color: on ? C.teal : C.ink });
        b.el.addEventListener('click', () => ((at = k), draw()));
      });
      rim(live.text(x0 + w, 14, log ? `- - average: loss ${mean.toFixed(2)}` : `- - average gap ${mean.toFixed(2)}`, { at: 'end', size: 15, bold: true }));
      live.text(x0, 14, log ? 'penalty, minus the log' : 'penalty, the gap', { size: 13, color: C.ink2 });
      const read = words.slice(0, at).join(' '), b = [...bets(TRAINED, read)].map((p, k) => [p, WORDS[k] === '.' ? '(end)' : WORDS[k]]).sort((p, q) => q[0] - p[0]).slice(0, 3).filter((q) => q[0] > 0.005);
      const share = P[at] < 0.01 ? `${(P[at] * 100).toFixed(1)}%` : pct(P[at]);
      say(`Having read ${read ? `“${read}”` : 'nothing'}, Tiny bet ${b.map(([p, w]) => `${pct(p)} on ${w}`).join(', ')}. What came was <b>${names[at]}</b>, which had ${share}.`);
    };
    pick(top, S ? ['france … paris', 'a cat sleeps', 'the snow', 'france … rome'] : ALL, (k) => ((which = k), (at = [3, 1, 1, 5][k]), draw()));
    pick(under, ['Minus the log', 'The gap'], (k) => ((log = !k), draw()));
    draw();
  },

  'two-taps': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 520 : 330, g = svg(el, W, H, 'Two graphs: the loss when only the hot tap moves, and when only the cold tap moves.');
    const r1 = row(el), r2 = row(el), say = note(el), live = g.group(), go = mover();
    let h = 0, c = 0, ghost = [null, null], list = [36];
    const bestH = (c) => 3 + c / 2, bestC = (h) => 1.2 + h / 5;
    const box = (k) => (S ? { x: 40, y: 44 + k * 226, w: 304, h: 136 } : { x: 44 + k * 340, y: 44, w: 270, h: 186 });
    const draw = () => {
      live.clear();
      [['hot tap', C.red, 6, (v) => wet(v, c), bestH(c), h], ['cold tap', C.blue, 4, (v) => wet(h, v), bestC(h), c]].forEach(([name, col, most, f, best, now], k) => {
        const a = axes(live, { ...box(k), xs: [0, most], ys: [0, 70], xt: Array.from({ length: most + 1 }, (_, q) => q), yt: [0, 20, 40, 60], xl: k ? 'cold tap c' : 'hot tap h', yl: 'loss' }), b = box(k);
        live.text(b.x + b.w / 2, b.y - 14, name, { at: 'middle', size: 16, bold: true, color: col });
        const o = ghost[k];
        if (o && Math.abs(o.best - best) > 0.004) {
          a.curve(o.f, { color: col, w: 2, dash: '5 6', opacity: 0.4 });
          live.circle(a.X(o.best), a.Y(o.f(o.best)), 5, { fill: '#fff', color: col, w: 2, opacity: 0.45 });
        }
        a.curve(f, { color: col, w: 3.5 });
        live.line(a.X(best), a.Y(f(best)), a.X(best), a.Y(0), { color: col, w: 1.5, dash: '2 4' });
        live.circle(a.X(best), a.Y(f(best)), 6, { fill: '#fff', color: col, w: 2.5 });
        const y = a.Y(f(best)) - 14;
        if (Math.abs(best - now) > 0.12) rim(live.text(a.X(best), y, `best ${best.toFixed(best * 10 % 1 > 0.05 && best * 10 % 1 < 0.95 ? 2 : 1)}`, { at: 'middle', size: 13, color: col, bold: true }));
        ball(live, a.X(now), a.Y(Math.min(70, f(now))));
      });
      const y = S ? 496 : 304, t = list.slice(-(S ? 3 : 8)).map((v) => (v >= 10 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : v.toFixed(v < 0.01 ? 4 : v < 0.1 ? 3 : 2)));
      live.text(S ? 8 : 44, y, 'loss after each press', { size: 13, color: C.muted });
      let x = S ? 144 : 196;
      t.forEach((v, k) => {
        if (k) live.arrow(x - 18, y - 5, x - 5, y - 5, { color: C.faint, w: 1.5, head: 6 });
        const n = live.text(x, y, v, { size: 15, bold: k === t.length - 1, color: k === t.length - 1 ? C.ink : C.muted });
        x += n.getComputedTextLength() + 24;
      });
      const L = wet(h, c), off = Math.abs(bestH(c) - h), tail = L < 0.0005 ? 'Both are home now: hot 4, cold 2.' : off < 0.005 ? 'Hot is at its best. Is cold?' : `Hot’s best place is now <b>${bestH(c).toFixed(2)}</b>.`;
      say(`Hot ${h.toFixed(2)}, cold ${c.toFixed(2)}, loss <b>${L.toFixed(2)}</b>. ${tail}`);
    };
    // Moving one tap bends the curve of the other: keep the old one in sight.
    const keep = (k) => { const hh = h, cc = c; ghost = k ? [{ f: (v) => wet(v, cc), best: bestH(cc) }, null] : [null, { f: (v) => wet(hh, v), best: bestC(hh) }]; };
    let last = -1;
    const by = (k, v) => { if (last !== k) keep(k), (last = k); if (k) c = v; else h = v; draw(); };
    const sh = slider(r1, { label: 'Hot', min: 0, max: 6, step: 0.01, value: 0, fmt: (v) => v.toFixed(2) }, (v) => by(0, v)), sc = slider(r1, { label: 'Cold', min: 0, max: 4, step: 0.01, value: 0, fmt: (v) => v.toFixed(2) }, (v) => by(1, v));
    const best = (k) => {
      const from = k ? c : h, to = k ? bestC(h) : bestH(c), s = k ? sc : sh;
      keep(k);
      last = k;
      go(700, (t) => s.set(from + (to - from) * t), () => { if (k) c = to; else h = to; list.push(wet(h, c)); draw(); });
    };
    button(r2, 'Set hot to its best', () => best(0));
    button(r2, 'Set cold to its best', () => best(1));
    button(r2, 'Close both', () => (go.stop(), sh.set(0), sc.set(0), (ghost = [null, null]), (list = [36]), (last = -1), draw()));
    draw();
    return () => go.stop();
  },

  'shower-map': (el) => {
    const [A, B, S] = pair(el, 1.85, 1), under = row(el), say = note(el), go = mover(), turn = mover();
    const L = land(A, { ...SHOWER, xs: [0, 8], ys: [0, 5], size: [8, 5], up: 0.036, high: S ? 300 : 370, far: 19.2, wide: 1.2, look: 0.7, yaw: -0.5, pitch: 0.62, label: 'The loss of the shower as a piece of land. Drag to turn it, drag the ball to move it.' });
    const g = svg(B, S ? 360 : 240, S ? 190 : 370, 'Two cuts through the land: the height along the red line and along the blue line.'), live = g.group();
    const red = L.line(C.red, { r: 0.045 }), blue = L.line(C.blue, { r: 0.045 }), track = L.line(C.ink, { r: 0.06 });
    let h = 6, c = 1, trail = [];
    const me = L.ball((x, y) => (go.stop(), (trail = []), put(x, y)));
    for (const v of [0, 2, 4, 6, 8]) L.tag({ t: String(v), p: () => L.edge('x', v, 0.35), dy: 5, size: 12, color: C.muted, bold: false });
    for (const v of [0, 1, 2, 3, 4, 5]) L.tag({ t: String(v), p: () => L.edge('y', v, 0.35), dy: 5, size: 12, color: C.muted, bold: false });
    L.tag({ t: 'hot h', p: () => L.edge('x', 5, 1), dy: 6, color: C.red });
    L.tag({ t: 'cold c', p: () => L.edge('y', 2.5, 1), dy: 5, color: C.blue });
    L.tag({ t: 'lowest', p: () => L.P(4, 2), dy: -34, pole: true, color: '#0f766e' });
    const put = (x, y) => {
      h = x;
      c = y;
      me.at(h, c);
      red.set([[0, c], [8, c]]);
      blue.set([[h, 0], [h, 5]]);
      track.set(trail.length ? [...trail, [h, c]] : []);
      live.clear();
      [[C.red, 8, (v) => wet(v, c), h, 'along the red line'], [C.blue, 5, (v) => wet(h, v), c, 'along the blue line']].forEach(([col, most, f, now, name], k) => {
        const a = axes(live, { ...(S ? { x: 28 + k * 180, y: 34, w: 140, h: 118 } : { x: 34, y: 34 + k * 186, w: 192, h: 112 }), xs: [0, most], ys: [0, 100], xt: k ? [0, 1, 2, 3, 4, 5] : [0, 2, 4, 6, 8], yt: [0, 50, 100] });
        live.text(S ? 28 + k * 180 : 34, (S ? 0 : k * 186) + 18, name, { size: 13, bold: true, color: col });
        a.curve(f, { color: col, w: 3 });
        ball(live, a.X(now), a.Y(f(now)), { r: 7 });
      });
      say(`Hot ${h.toFixed(1)}, cold ${c.toFixed(1)}. Height <b>${wet(h, c).toFixed(2)}</b>.`);
    };
    let k = 1; // 1 = land, 0 = map
    const see = (to) => {
      const { yaw, pitch } = L.view, from = k, turnTo = to ? [-0.5, 0.62] : [0, 1.5707];
      L.lock(!to);
      turn(900, (t) => (Object.assign(L.view, { yaw: yaw + (turnTo[0] - yaw) * t, pitch: pitch + (turnTo[1] - pitch) * t }), L.flat((k = from + (to - from) * t)), put(h, c)));
    };
    pick(under, ['Land', 'Map'], (m) => see(m ? 0 : 1));
    button(under, 'One tap at a time', () => {
      const stops = [[0, 0], [3, 0], [3, 1.8], [3.9, 1.8], [3.9, 1.98], [3.99, 1.98], [3.99, 1.998]];
      let q = 0;
      trail = [[0, 0]];
      put(0, 0);
      const leg = () => {
        const [a, b] = [stops[q], stops[q + 1]];
        if (!b) return say('A staircase. Hot, cold, hot, cold: you may only walk along the streets, and the valley lies at a slant.');
        go(q < 2 ? 900 : 600, (t) => put(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t), () => (trail.push(b), q++, leg()));
      };
      leg();
    });
    put(h, c);
    return () => (go.stop(), turn.stop(), L.stop());
  },

  'slope-foot': (el, kit) => {
    const { axes, C, note, pick, row, slider, small, svg } = kit, S = small(el), W = S ? 360 : 680, g = svg(el, W, 360, 'A curved hill, a point where you stand, and a second point where your foot is. A line through both shows the slope.');
    const under = row(el), say = note(el), L = (w) => w * w;
    let w0 = 3, h = 10 ** 0.06;
    const draw = () => {
      g.clear();
      const a = axes(g, { x: S ? 34 : 60, y: 32, w: W - (S ? 50 : 90), h: 270, xs: [-4, 5], ys: [-3, 25], xt: [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5], yt: [0, 5, 10, 15, 20, 25], xl: 'the knob w', yl: 'height L(w)', fmt: (v) => String(v).replace('-', '−') }), down = w0 < 0;
      a.curve(L, { color: C.ink, w: 3 });
      const m = (L(w0 + h) - L(w0)) / h, line = (w) => L(w0) + m * (w - w0);
      a.curve(line, { color: C.teal, w: 2.5 });
      const X = a.X(w0 + h), Y = a.Y(L(w0 + h));
      if (h > 0.25) {
        g.line(a.X(w0), a.Y(L(w0)), X, a.Y(L(w0)), { color: C.muted, dash: '5 5' });
        g.line(X, a.Y(L(w0)), X, Y, { color: C.muted, dash: '5 5' });
        g.text((a.X(w0) + X) / 2, a.Y(L(w0)) + (down ? -9 : 18), 'moved', { at: 'middle', size: 13, color: C.ink2 });
        g.text(X + 8, (a.Y(L(w0)) + Y) / 2 + 4, down ? 'fell' : 'rose', { size: 13, color: C.ink2 });
      }
      g.circle(X, Y, 7, { fill: C.teal });
      g.circle(a.X(w0), a.Y(L(w0)), 8);
      g.text(a.X(w0) - 14, a.Y(L(w0)) + (down ? 14 : -10), 'you', { at: 'end', bold: true });
      say(`You stand at ${signed(w0, 0)}. Moved ${h.toFixed(3)}, ${down ? 'fell' : 'rose'} ${Math.abs(L(w0 + h) - L(w0)).toFixed(3)}. Steepness: <b>${signed(m, 3)}</b>`);
    };
    // The slider is in powers of ten, so that the last bit of the way can be seen too.
    slider(under, { label: 'Far', min: -1.8, max: 1.46, step: 0.01, value: -1.6, fmt: () => 'close' }, (v) => ((h = 10 ** -Math.max(-0.26, v + 1.54)), draw()));
    pick(under, ['Stand at 3', 'Stand at −2'], (k) => ((w0 = k ? -2 : 3), draw()));
    draw();
  },

  'gradient-arrow': (el) => {
    const S = small(el), W = S ? 360 : 680, k = S ? 39.5 : 77, mw = 8 * k, mh = 5 * k, H = mh + (S ? 160 : 160), g = svg(el, W, H, 'The map of the shower with a point on it. Two arrows show the slope of each tap. Together they make the gradient, which points straight uphill.');
    const m = showerMap(g, { x: 34, y: 26, w: mw, h: mh }), under = row(el), say = note(el), live = g.group(), one = (h, c) => [wetH(h, c), wetC(h, c)];
    let h = 5, c = 1, deg = 0, all = 0; // all: 1 = look in every direction
    const draw = () => {
      live.clear();
      g.el.setAttribute('viewBox', `0 0 ${W} ${all ? H : mh + 66}`);
      s2.el.style.display = all ? '' : 'none';
      const [a, b] = one(h, c), len = Math.hypot(a, b), x = m.X(h), y = m.Y(c), most = 1.7, s = Math.min(0.072, most / Math.max(len, 1e-9)) * k, inMap = live.group({ 'clip-path': m.clip });
      // The line of equal height through the point: solve the ellipse for every direction from the lowest place.
      const E = wet(h, c), ring = [];
      for (let q = 0; q <= 160; q++) { const t = (q / 160) * 2 * Math.PI, dh = Math.cos(t), dc = Math.sin(t), r = Math.sqrt(E / ((dh + dc) ** 2 + (dh - 2 * dc) ** 2)); ring.push([m.X(4 + r * dh), m.Y(2 + r * dc)]); }
      inMap.path(path(ring), { color: C.ink, w: 2, opacity: 0.75 });
      S || flag(live, m.X(4), m.Y(2), '');
      const f = (deg * Math.PI) / 180, fx = Math.cos(f), fy = Math.sin(f), rise = a * fx + b * fy;
      if (all) inMap.arrow(x, y, x + fx * k * 1.1, y - fy * k * 1.1, { color: C.muted, w: 3, head: 11, dash: '1 6' });
      if (len > 0.15) {
        const ux = a / len, uy = -b / len, q = S ? 8 : 11;
        if (!all) inMap.line(x + a * s, y, x + a * s, y - b * s, { color: C.ink2, w: 1.5, dash: '3 5' }), inMap.line(x, y - b * s, x + a * s, y - b * s, { color: C.ink2, w: 1.5, dash: '3 5' });
        if (all) inMap.path(`M${x + ux * q} ${y + uy * q}l${-uy * q} ${ux * q}l${-ux * q} ${-uy * q}`, { w: 1.5 });
        if (!all && Math.abs(a * s) > 5) inMap.arrow(x, y, x + a * s, y, { color: C.red, w: 4, head: 12 });
        if (!all && Math.abs(b * s) > 5) inMap.arrow(x, y, x, y - b * s, { color: C.blue, w: 4, head: 12 });
        inMap.arrow(x, y, x + a * s, y - b * s, { w: 5, head: 15 });
        inMap.arrow(x, y, x - a * s, y + b * s, { color: C.teal, w: 5, head: 15 });
        const word = (t, sg, col) => { const px = x + sg * a * s, py = y - sg * b * s, right = sg * a >= 0; rim(live.text(clamp(px + (right ? 8 : -8), right ? 38 : 104, right ? 34 + mw - 74 : 30 + mw), clamp(py + (sg * b >= 0 ? -6 : 16), 42, 20 + mh), t, { at: right ? 'start' : 'end', size: 15, bold: true, color: col })); };
        word('uphill', 1, C.ink);
        word('downhill', -1, '#0f766e');
      }
      ball(live, x, y, { r: 9 });
      hold(x, y);
      if (!all) return say(len < 0.15 ? 'Both slopes are 0. Flat in every direction. This is the lowest place.' : `Hot’s slope is <b style="color:${C.red}">${signed(a)}</b>, cold’s is <b style="color:${C.blue}">${signed(b)}</b>. The dark arrow is ${len.toFixed(1)} long.`);
      // How much one step in the chosen direction would rise.
      const y0 = mh + (S ? 104 : 100), mid = W / 2, half = S ? 120 : 220;
      live.text(mid, y0 - 14, 'steepness if you walk the dotted way', { at: 'middle', size: 13, color: C.ink2 });
      live.rect(mid - half, y0, half * 2, 16, { r: 8, fill: C.wash });
      if (len > 0.15) live.rect(Math.min(mid, mid + (rise / len) * half), y0, Math.abs(rise / len) * half, 16, { r: 4, fill: rise > 0 ? C.ink2 : C.teal });
      live.line(mid, y0 - 4, mid, y0 + 20, { w: 1.5 });
      live.text(mid + (len > 0.15 ? (rise / len) * half : 0), y0 + 36, `${rise > 0.05 ? '+' : ''}${signed(rise)}`, { at: 'middle', size: 15, bold: true, color: rise > 0 ? C.ink : C.teal });
      if (len > 0.15 && Math.abs(rise / len) < 0.72) live.text(mid - half, y0 + 36, signed(-len), { size: 13, color: C.muted, at: 'middle' }), live.text(mid + half, y0 + 36, `+${len.toFixed(1)}`, { size: 13, color: C.muted, at: 'middle' });
      say(len < 0.15 ? 'Both slopes are 0. Flat in every direction. This is the lowest place.' : `The dotted way has steepness <b>${rise > 0.05 ? '+' : ''}${signed(rise)}</b>. ${Math.abs(rise) < len * 0.03 ? 'Level ground: you walk along the line of equal height.' : rise > len * 0.995 ? 'No way is steeper than this one, straight along the arrow.' : rise < -len * 0.995 ? 'The fastest way down, straight against the arrow.' : `The steepest is ${len.toFixed(1)}, along the arrow.`}`);
    };
    const hold = grab(g, (x, y) => ((h = m.ix(x)), (c = m.iy(y)), Math.hypot(h - 4, c - 2) < 0.09 && ((h = 4), (c = 2)), draw()), { area: m.area });
    pick(under, ['The two slopes', 'Try every way'], (q) => ((all = q), draw()));
    const s2 = slider(under, { label: 'Turn the dotted arrow', min: 0, max: 360, step: 1, value: 0, fmt: (v) => '→↗↑↖←↙↓↘'[Math.round(v / 45) % 8] }, (v) => ((deg = v), draw()));
    draw();
  },

  'partial-slopes': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 330 : 270, g = svg(el, W, H, 'Two sums. Each adds the pieces of one slope, with the taps where you set them.');
    const under = row(el), say = note(el), live = g.group();
    let h = 5, c = 1;
    const num = (v) => signed(Math.abs(v) < 0.05 ? 0 : v, 1).replace('.0', '');
    const draw = () => {
      live.clear();
      [['slope for hot', C.red, [['4h', 4 * h], ['−2c', -2 * c], ['−12', -12]], wetH(h, c)], ['slope for cold', C.blue, [['10c', 10 * c], ['−2h', -2 * h], ['−12', -12]], wetC(h, c)]].forEach(([name, col, parts, sum], k) => {
        const y = k * (S ? 166 : 136), bw = S ? 66 : 104, gap = S ? 20 : 34, x0 = S ? 6 : 20, zero = S ? 180 : 340, half = S ? 160 : 300;
        live.text(x0, y + 22, name, { size: 16, bold: true, color: col });
        parts.forEach(([t, v], j) => {
          const x = x0 + j * (bw + gap), last = j === 2;
          live.rect(x, y + 34, bw, 50, { r: 9, fill: C.wash });
          live.text(x + bw / 2, y + (last ? 65 : 53), last ? '−12' : t, { at: 'middle', size: last ? 18 : 13, bold: last, color: last ? C.ink : C.muted });
          if (!last) live.text(x + bw / 2, y + 75, num(v), { at: 'middle', size: 18, bold: true });
          live.text(x + bw + gap / 2, y + 65, last ? '=' : '+', { at: 'middle', size: 18, color: C.muted });
        });
        live.text(x0 + 3 * (bw + gap) + (S ? 0 : 6), y + 68, num(sum), { size: S ? 23 : 28, bold: true, color: col });
        // Left of the middle: opening this tap lowers the loss. Right of it: closing it does.
        live.rect(zero - half, y + 98, half * 2, 12, { r: 6, fill: C.wash });
        live.rect(Math.min(zero, zero + (sum / 40) * half), y + 98, Math.max(2, Math.abs(sum / 40) * half), 12, { r: 3, fill: col });
        live.line(zero, y + 92, zero, y + 116, { w: 2 });
        live.text(zero, y + 131, '0', { at: 'middle', size: 12, color: C.muted });
      });
      const way = (v, t) => (Math.abs(v) < 0.05 ? `leave ${t}` : v > 0 ? `close ${t} a bit` : `open ${t} a bit`), flat = Math.abs(wetH(h, c)) < 0.05 && Math.abs(wetC(h, c)) < 0.05;
      say(flat ? 'Both slopes are zero. Flat ground. This is the lowest place: hot 4, cold 2.' : `To get lower: ${way(wetH(h, c), 'hot')}, ${way(wetC(h, c), 'cold')}. Loss now: <b>${wet(h, c).toFixed(2)}</b>.`);
    };
    slider(under, { label: 'Hot h', min: 0, max: 8, step: 0.1, value: h, fmt: (v) => v.toFixed(1) }, (v) => ((h = v), draw()));
    slider(under, { label: 'Cold c', min: 0, max: 5, step: 0.1, value: c, fmt: (v) => v.toFixed(1) }, (v) => ((c = v), draw()));
    draw();
  },

  'walk-down': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 420 : 330, g = svg(el, W, H, 'The map of the shower. A ball walks against the gradient, step by step. Beside it the loss after each step.');
    const m = showerMap(g, S ? { x: 30, y: 26, w: 322, h: 201 } : { x: 34, y: 26, w: 416, h: 260 }), r1 = row(el), r2 = row(el), say = note(el), live = g.group();
    let from = [5, 1], P, alpha = 0.1, before = null;
    const next = ([h, c]) => [h - alpha * wetH(h, c), c - alpha * wetC(h, c)];
    const draw = () => {
      live.clear();
      const t = live.group({ 'clip-path': m.clip }), at = P.at(-1), to = next(at), xy = (p) => [m.X(p[0]), m.Y(p[1])], far = Math.hypot(m.X(to[0]) - m.X(at[0]), m.Y(to[1]) - m.Y(at[1]));
      flag(live, m.X(4), m.Y(2), '');
      if (P.length > 1) t.path(path(P.map(xy)), { w: 2.5 });
      P.slice(0, -1).forEach((p) => t.circle(...xy(p), 4));
      if (far > 4) t.arrow(...xy(at), ...xy(to), { color: C.teal, w: 4, head: Math.min(13, far * 0.7) });
      t.circle(...xy(at), 8, { fill: C.ink, color: '#fff', w: 2.5 });
      hold(...xy(from));
      const Ls = P.map((p) => wet(...p)), n = Math.max(10, P.length - 1, (before?.length || 1) - 1), top = Math.max(1, ...Ls, ...(before || [])), a = axes(live, { ...(S ? { x: 44, y: 290, w: 300, h: 84 } : { x: 506, y: 66, w: 160, h: 180 }), xs: [0, n], ys: [0, top], xt: [0, n], yt: [0, +(top < 10 ? top.toFixed(1) : top.toFixed(0))], fmt: (v) => (v > 9999 ? 'huge' : String(v)), xl: '', yl: 'loss after each step' });
      if (before) live.path(path(before.map((l, k) => [a.X(k), a.Y(l)])), { color: C.faint, w: 2, dash: '4 5' });
      live.path(path(Ls.map((l, k) => [a.X(k), a.Y(l)])), { color: C.teal, w: 2.5 });
      Ls.forEach((l, k) => (P.length < 40 || k === P.length - 1) && live.circle(a.X(k), a.Y(l), k === P.length - 1 ? 6 : 3.5, { fill: C.teal }));
      if (before) live.text(a.X(n), a.Y(0) + 36, '- - the walk before', { at: 'end', size: 12, color: C.muted });
      const k = P.length - 1, l = Ls.at(-1), worse = k > 0 && l > Ls.at(-2) + 1e-9;
      say(worse ? `Step ${k}: loss <b style="color:${C.red}">${l > 1e4 ? 'huge' : l.toFixed(2)}</b>. Too far. This step landed <b>higher</b> than the last.` : `Step ${k}: h ${at[0].toFixed(3)}, c ${at[1].toFixed(3)}, loss <b>${l < 0.0005 ? 'almost 0' : l.toFixed(3)}</b>.${k ? '' : ' The teal arrow is the coming step.'}`);
    };
    const step = () => { const q = next(P.at(-1)); if (Math.hypot(...q) < 1e6) P.push(q); draw(); };
    let left = 0;
    const run = beat(110, () => (step(), --left > 0));
    const start = (n = 0) => { run.stop(); P = [[...from]]; for (let k = 0; k < n; k++) P.push(next(P.at(-1))); draw(); };
    const hold = grab(g, (x, y) => ((from = [m.ix(x), m.iy(y)]), (before = null), start()), { area: m.area });
    slider(r1, { label: 'Step size α', min: 0.01, max: 0.2, step: 0.005, value: alpha, fmt: (v) => v.toFixed(3) }, (v) => ((alpha = v), draw()));
    button(r2, 'One step', () => (run.stop(), step()));
    button(r2, 'Ten steps', () => ((left = 10), run.start()));
    button(r2, 'Start over', () => (P.length > 3 && (before = P.map((p) => wet(...p))), start()));
    start(2);
    return run.stop;
  },

  'rate-valley': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 516 : 400, g = svg(el, W, H, 'A valley. A ball takes twelve steps with the chosen step size: it crawls, lands, jumps across or flies off.');
    const r1 = row(el), r2 = row(el), say = note(el), live = g.group();
    let w0 = -2.2, alpha = 0.1, steep = 0;
    const box = S ? { x: 34, y: 30, w: 312, h: 190 } : { x: 36, y: 30, w: 400, h: 262 };
    const X = (w) => box.x + ((w + 3) / 6) * box.w, draw = () => {
      live.clear();
      const k = steep ? 4 : 1, f = 1 - 2 * k * alpha, L = (w) => k * w * w, top = 9 * k, limit = 1 / k, bad = Math.abs(f) >= 0.9999, col = bad ? C.red : C.teal;
      const a = axes(live, { ...box, xs: [-3, 3], ys: [0, top], xt: [-3, -2, -1, 0, 1, 2, 3], yt: [0, top / 3, (2 * top) / 3, top], xl: 'the knob w', yl: 'loss', fmt: (v) => String(v).replace('-', '−') });
      a.curve(L, { color: C.ink, w: 3 });
      const P = [w0];
      for (let q = 0; q < 12; q++) P.push(P.at(-1) * f);
      const id = `v${Math.random().toString(36).slice(2)}`;
      live.add('clipPath', { id }, node('rect', { x: box.x, y: box.y, width: box.w, height: box.h }));
      const t = live.group({ 'clip-path': `url(#${id})` });
      for (let q = 0; q < 12; q++) t.line(a.X(P[q]), a.Y(L(P[q])), a.X(P[q + 1]), a.Y(L(P[q + 1])), { color: col, w: 2.5, opacity: 0.75 });
      P.forEach((w, q) => q && Math.abs(w) <= 3 && live.circle(a.X(w), a.Y(L(w)), 5.5, { fill: col, color: '#fff', w: 1.5 }));
      const out = P.findIndex((w) => Math.abs(w) > 3);
      if (out > 0) { const right = P[out] > 0, x = right ? box.x + box.w - 22 : box.x + 22; live.arrow(x, box.y + 36, x + (right ? 14 : -14), box.y + 4, { color: C.red, w: 3, head: 11 }); rim(live.text(x + (right ? -12 : 12), box.y + 16, 'and away', { at: right ? 'end' : 'start', bold: true, color: C.red })); }
      ball(live, a.X(w0), a.Y(L(w0)), { r: 9 });
      rim(live.text(a.X(w0) + (w0 < 0 ? 15 : -15), a.Y(L(w0)) - 9, 'start', { at: w0 < 0 ? 'start' : 'end', bold: true }));
      hold(a.X(w0), a.Y(L(w0)));
      const b = axes(live, { ...(S ? { x: 40, y: 292, w: 304, h: 84 } : { x: 500, y: 62, w: 164, h: 196 }), xs: [0, 12], ys: [0, top], xt: [0, 12], yt: [0, top], xl: 'steps', yl: 'loss' }), Q = P.map((w, q) => [b.X(q), b.Y(L(w))]), cut = Q.findIndex((q) => q[1] < b.Y(top));
      const R = cut < 0 ? Q : Q.slice(0, cut);
      live.path(path(R), { color: col, w: 2.5 });
      R.forEach((q) => live.circle(...q, 3.5, { fill: col }));
      if (cut > 0) { const [x, y] = R.at(-1), dx = Q[cut][0] - x; live.arrow(x, y, x + dx * 0.8, b.Y(top) - 4, { color: C.red, w: 2.5 }); }
      // The ruler of step sizes, with the speed limit of this hill on it.
      const y = S ? 460 : 356, x0 = S ? 16 : 36, w = W - x0 * 2, R1 = (v) => x0 + (v / 1.15) * w;
      live.rect(x0, y, R1(limit) - x0, 14, { r: 4, fill: C.tealSoft });
      live.rect(R1(limit), y, x0 + w - R1(limit), 14, { r: 4, fill: C.redSoft });
      live.text(k === 1 ? R1(limit / 2) : R1(limit / 2), y + 32, 'gets home', { at: 'middle', size: 13, color: '#0f766e' });
      live.text(k === 1 ? x0 + w : R1((limit + 1.15) / 2), y + 32, 'flies off', { at: k === 1 ? 'end' : 'middle', size: 13, color: C.red });
      live.line(R1(limit), y - 5, R1(limit), y + 19, { w: 2 });
      if (Math.abs(alpha - limit) > 0.16) live.text(R1(limit), y - 11, `limit ${limit}`, { at: 'middle', size: 13, bold: true });
      live.path(`M${R1(alpha)} ${y - 1}l-7 -12h14z`, { fill: C.ink });
      live.text(clamp(R1(alpha), 28, W - 30), y - 18, alpha.toFixed(2), { at: 'middle', size: 14, bold: true });
      const F = signed(f, 2), word = Math.abs(f) < 0.005 ? 'Home in one jump.' : f > 0.9 ? 'It crawls.' : f > 0 ? 'It walks home.' : f > -0.9999 ? 'It jumps across every time, but lands lower.' : f > -1.0001 ? 'It jumps back and forth forever.' : 'Every jump lands higher than the last.';
      say(`Each step multiplies w by <b>${F}</b>. ${word}`);
    };
    const hold = grab(g, (x) => ((w0 = clamp(((x - box.x) / box.w) * 6 - 3, -2.9, 2.9)), draw()), { r: 26 });
    slider(r1, { label: 'Step size α', min: 0.01, max: 1.15, step: 0.01, value: alpha, fmt: (v) => v.toFixed(2) }, (v) => ((alpha = v), draw()));
    pick(r2, ['Wide hill, w²', 'Steep hill, 4w²'], (k) => ((steep = k), draw()));
    draw();
  },

  'rate-schedule': (el) => {
    const S = small(el), W = S ? 360 : 680, H = 330, g = svg(el, W, H, 'The step size over a whole training run: a short climb, then a long slow fall.');
    const r1 = row(el), r2 = row(el), say = note(el), live = g.group(), T = 1.2e6, TOP = 8e-5, LOW = 8e-7, box = { x: 38, y: 34, w: W - 78, h: 230 };
    let warm = 8000, at = 6e5, kind = 0;
    const rate = (t) => (t < warm ? (TOP * t) / warm : kind ? TOP * Math.sqrt(Math.max(warm, 1) / Math.max(t, 1)) : LOW + 0.5 * (TOP - LOW) * (1 + Math.cos((Math.PI * (t - warm)) / (T - warm))));
    const draw = () => {
      live.clear();
      const a = axes(live, { ...box, xs: [0, T], ys: [0, 8.6], xt: [0, 4e5, 8e5, T], yt: [0, 2, 4, 6, 8], xl: 'training step', yl: 'step size, × 0.00001', fmt: (v) => (v > 9 ? (v === T ? '1.2 million' : `${v / 1000},000`) : String(v)) });
      if (warm > 15000) live.rect(a.X(0), a.Y(8.6), a.X(warm) - a.X(0), a.Y(0) - a.Y(8.6), { r: 0, fill: C.amberSoft, opacity: 0.45 });
      const P = [];
      for (let k = 0; k <= 60; k++) P.push((warm * k) / 60);
      for (let k = 1; k <= 300; k++) P.push(warm + (T - warm) * (k / 300) ** 2);
      live.path(path(P.map((t) => [a.X(t), a.Y(rate(t) * 1e5)])), { color: C.teal, w: 3.5 });
      // The real warm-up is thinner than the line, so it is shown again through a magnifying glass.
      if (warm < 40000) {
        const i = S ? { x: 214, y: 52, w: 128, h: 70 } : { x: 450, y: 56, w: 200, h: 92 }, wide = 60000, IX = (t) => i.x + (t / wide) * i.w, IY = (r) => i.y + i.h - (r / 9e-5) * i.h;
        live.rect(i.x - 10, i.y - 10, i.w + 20, i.h + 40, { r: 10, fill: '#fff', color: C.line, w: 1.5 });
        live.rect(IX(0), i.y, IX(warm) - IX(0), i.h, { r: 0, fill: C.amberSoft, opacity: 0.6 });
        live.line(i.x, i.y + i.h, i.x + i.w, i.y + i.h, { color: C.faint, w: 1.5 });
        live.path(path(Array.from({ length: 121 }, (_, k) => (k / 120) * wide).concat(warm).sort((p, q) => p - q).map((t) => [IX(t), IY(rate(t))])), { color: C.teal, w: 3 });
        live.text(i.x + i.w / 2, i.y + i.h + 19, S ? 'first 60,000 steps' : 'the first 60,000 steps, closer', { at: 'middle', size: 12, color: C.ink2 });
      } else live.text(a.X(warm) + 7, a.Y(0) - 10, 'warm-up', { size: 13, color: '#92580a', bold: true });
      const x = a.X(at), y = a.Y(rate(at) * 1e5);
      live.line(x, y, x, a.Y(0), { w: 1.5, dash: '4 5' });
      ball(live, x, y, { fill: C.teal, r: 9 });
      hold(x, y);
      say(`Step ${Math.round(at / 1000) * 1000 ? (Math.round(at / 1000) * 1000).toLocaleString('en-US') : 0}: step size <b>${rate(at).toFixed(7)}</b>. The warm-up takes ${warm.toLocaleString('en-US')} steps${warm === 8000 && !kind ? ', as in the biggest Llama 3.1' : ''}.`);
    };
    const hold = grab(g, (x) => ((at = clamp((x - box.x) / box.w, 0, 1) * T), draw()), { area: [box.x, box.y, box.w, box.h], cursor: 'ew-resize' });
    slider(r1, { label: 'Warm-up', min: 0, max: 200000, step: 1000, value: warm, fmt: (v) => v.toLocaleString('en-US') }, (v) => ((warm = v), draw()));
    pick(r2, ['Cosine', 'Transformer, 2017'], (k) => ((kind = k), draw()));
    draw();
  },

  'table-learns': (el) => {
    const S = small(el), W = S ? 360 : 680, cell = S ? 36 : 37, x0 = S ? 50 : 62, y0 = S ? 48 : 52, H = S ? 508 : 376;
    const g = svg(el, W, H, 'A table of eight by eight squares that darken as the machine learns which word follows which. Beside it the falling loss.');
    const r1 = row(el), r2 = row(el), say = note(el), N = 8, NAMES = ['the', 'cat', 'sat', 'on', 'mat', 'ate', 'fish', '.'], ID = Object.fromEntries(NAMES.map((n, k) => [n, k])), T = 'the cat sat on the mat . the cat ate the fish .'.split(' ').map((w) => ID[w]), PAIRS = T.slice(1).map((b, k) => [T[k], b]);
    // The lowest loss this text allows: bet each follower as often as it really came.
    const count = (f) => PAIRS.filter(f).length, FLOOR = PAIRS.reduce((s, [a, b]) => s - Math.log(count((q) => q[0] === a && q[1] === b) / count((q) => q[0] === a)), 0) / PAIRS.length;
    let K, Ls, rate = 5, rowAt = 0, rnd = dice(3), said = '';
    const bet = (r) => { const m = Math.max(...r), e = r.map((v) => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };
    const cost = () => PAIRS.reduce((s, [a, b]) => s - Math.log(bet(K[a])[b] + 1e-300), 0) / PAIRS.length;
    const talk = () => { const out = ['the']; while (out.length < 12 && out.at(-1) !== '.') { const p = bet(K[ID[out.at(-1)]]); let r = rnd(), k = 0; while (k < N - 1 && (r -= p[k]) > 0) k++; out.push(NAMES[k]); } return out.join(' ').replace(' .', '.'); };
    const learn = () => {
      const G = K.map((r) => bet(r).map(() => 0));
      for (const [a, b] of PAIRS) bet(K[a]).forEach((p, j) => (G[a][j] += (p - (j === b ? 1 : 0)) / PAIRS.length));
      K = K.map((r, i) => r.map((v, j) => v - rate * G[i][j]));
      Ls.push(cost());
      if (Ls.length % 5 === 1) said = talk();
    };
    // The squares stay; only their colour and number change.
    g.text(x0 + (cell * N) / 2, 16, 'this word follows', { at: 'middle', size: 13, color: C.ink2 });
    const side = g.text(0, 0, 'after this word', { at: 'middle', size: 13, color: C.ink2 });
    side.setAttribute('transform', `translate(12 ${y0 + (cell * N) / 2}) rotate(-90)`);
    const heads = NAMES.map((n, k) => [g.text(x0 + (k + 0.5) * cell, y0 - 9, n, { at: 'middle', size: 13 }), g.text(x0 - 7, y0 + (k + 0.5) * cell + 5, n, { at: 'end', size: 13 })]);
    const cells = NAMES.map((_, i) => NAMES.map((_, j) => [g.rect(x0 + j * cell + 1, y0 + i * cell + 1, cell - 2, cell - 2, { r: 5 }), g.text(x0 + (j + 0.5) * cell, y0 + (i + 0.5) * cell + 5, '', { at: 'middle', size: 12 })]));
    const live = g.group();
    NAMES.forEach((_, i) => { const n = g.rect(0, y0 + i * cell, x0 + N * cell, cell, { fill: 'transparent' }); n.style.cursor = 'pointer'; n.addEventListener('click', () => ((rowAt = i), draw())); });
    const draw = () => {
      live.clear();
      const B = K.map(bet);
      B.forEach((r, i) => r.forEach((p, j) => {
        const [q, t] = cells[i][j];
        q.setAttribute('fill', shade(p * 0.92));
        t.textContent = i === rowAt || (!S && p >= 0.095) ? `${Math.round(p * 100)}%` : '';
        t.setAttribute('fill', p > 0.45 ? '#fff' : C.ink2);
        t.setAttribute('font-weight', i === rowAt ? 600 : 400);
      }));
      heads.forEach(([, a], k) => a.setAttribute('font-weight', k === rowAt ? 700 : 400));
      live.rect(x0 - 1, y0 + rowAt * cell - 1, N * cell + 2, cell + 2, { fill: 'none', color: C.ink, w: 2, r: 7 });
      const n = Math.max(60, Ls.length - 1), a = axes(live, { ...(S ? { x: 42, y: 374, w: 306, h: 84 } : { x: 436, y: 60, w: 226, h: 150 }), xs: [0, n], ys: [0, 2.4], xt: [0, Math.round(n / 2), n], yt: [0, 1, 2], xl: 'steps', yl: 'loss' });
      live.line(a.X(0), a.Y(Math.log(8)), a.X(n), a.Y(Math.log(8)), { color: C.muted, w: 1.5, dash: '5 5' });
      live.line(a.X(0), a.Y(FLOOR), a.X(n), a.Y(FLOOR), { color: C.teal, w: 1.5, dash: '5 5' });
      rim(live.text(a.X(n), a.Y(Math.log(8)) + 16, 'knowing nothing, 2.08', { at: 'end', size: 12, color: C.muted }));
      rim(live.text(a.X(n), a.Y(FLOOR) + 14, `the floor of this text, ${FLOOR.toFixed(2)}`, { at: 'end', size: 12, color: '#0f766e' }));
      live.path(path(Ls.map((l, k) => [a.X(k), Math.max(a.Y(2.4), a.Y(l))])), { color: C.teal, w: 3 });
      live.circle(a.X(Ls.length - 1), Math.max(a.Y(2.4), a.Y(Ls.at(-1))), 5.5, { fill: C.teal });
      if (!S) {
        live.text(436, 286, 'It says', { size: 13, color: C.muted });
        const w = `“${said}”`.split(' '), cut = w.length > 7 ? Math.ceil(w.length / 2) : w.length;
        live.text(436, 310, w.slice(0, cut).join(' '), { size: 16, bold: true });
        if (cut < w.length) live.text(436, 332, w.slice(cut).join(' '), { size: 16, bold: true });
      }
      const best = B[rowAt].map((p, k) => [p, NAMES[k]]).sort((p, q) => q[0] - p[0]).slice(0, 3);
      say(`Step ${Ls.length - 1}, loss <b>${Ls.at(-1).toFixed(2)}</b>. After “${NAMES[rowAt]}”: ${Ls.length < 2 ? 'every word gets the same, one in eight' : best.map(([p, w]) => `${w} ${Math.round(p * 100)}%`).join(', ')}.${S ? ` It says: “${said}”` : ''}`);
    };
    const run = beat(130, () => (learn(), draw(), Ls.length < 401), (on) => play && (play.textContent = on ? 'Pause' : 'Play'));
    slider(r1, { label: 'Learning rate', min: 0.5, max: 20, step: 0.5, value: 5 }, (v) => (rate = v));
    button(r2, 'One step', () => (run.stop(), learn(), draw()));
    let play = null;
    play = button(r2, 'Play', () => (run.on ? run.stop() : run.start()));
    const start = () => ((K = NAMES.map(() => Array(N).fill(0))), (Ls = [cost()]), (rnd = dice(3)), (said = talk()), draw());
    button(r2, 'Start over', () => (run.stop(), start()));
    start();
    return run.stop;
  },

  'slice-maker': (el) => {
    const S = small(el), N = S ? 45 : 65, R = 2.5, CAP = 5, box = html('div');
    el.append(box);
    let sure;
    for (sure of descend(TRAINED, PARIS)) if (loss(sure, PARIS) < 0.01) break;
    sure = sure.slice();
    let old = new Float32Array(N * N), now = new Float32Array(N * N), mix = 0, seed = 15, raw = 0, job = 0;
    const at = (G, a, b) => {
      const u = clamp(((a + R) / (2 * R)) * (N - 1), 0, N - 1.001), v = clamp(((b + R) / (2 * R)) * (N - 1), 0, N - 1.001), i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * N + i;
      return (G[k] * (1 - p) + G[k + 1] * p) * (1 - q) + (G[k + N] * (1 - p) + G[k + N + 1] * p) * q;
    };
    const f = (a, b) => at(old, a, b) * (1 - mix) + at(now, a, b) * mix;
    const L = land(box, { f, xs: [-R, R], ys: [-R, R], size: [6.4, 6.4], up: 0.5, levels: [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5], top: CAP, N: S ? 90 : 120, high: S ? 300 : 400, far: 18.8, wide: 1.2, look: 0.65, yaw: -0.5, pitch: 0.75, r: 0.17, label: 'A slice through all knobs of a small language model, drawn as land. Drag to turn it.' });
    const cut = L.line(C.ink, { r: 0.03 }), me = L.ball();
    L.tag({ t: 'the trained model', p: () => L.P(0, 0), dy: S ? -76 : -96, pole: true, color: '#0f766e', size: 14 });
    L.tag({ t: 'direction 1', p: () => L.edge('x', 0, 0.7), dy: 5, color: C.ink2 });
    L.tag({ t: 'direction 2', p: () => L.edge('y', 0, 0.7), dy: 5, color: C.ink2 });
    const g = svg(el, S ? 360 : 680, 156, 'The height of the land along the dark line through its middle.'), live = g.group(), under = row(el), say = note(el), go = mover();
    const refresh = (n) => {
      L.set(f, n);
      me.at(0, 0);
      cut.set([[-R, 0], [R, 0]]);
      live.clear();
      const a = axes(live, { x: S ? 34 : 60, y: 28, w: S ? 316 : 600, h: 84, xs: [-R, R], ys: [0, CAP], xt: [-2, -1, 0, 1, 2], yt: [], fmt: (v) => String(v).replace('-', '−'), yl: 'how wrong it is, along the dark line', xl: 'steps along direction 1' });
      a.curve((x) => f(x, 0), { w: 2.5 });
      ball(live, a.X(0), a.Y(f(0, 0)), { r: 6 });
    };
    const BLOCKS = [[0, AT.one], [AT.one, AT.two], [AT.two, AT.out]];
    const dir = (s) => {
      const d = direction(sure, s).map((v) => -v);
      // "Not matched": the same directions, but every block's numbers are of size about 1.
      if (raw) for (const [a, z] of BLOCKS) { let q = 0; for (let i = a; i < z; i++) q += d[i] ** 2; q = Math.sqrt(q / (z - a)); for (let i = a; i < z; i++) d[i] /= q; }
      return d;
    };
    // Every point of the floor is a whole model. A few rows per frame, so that nothing freezes.
    const roll = () => {
      cancelAnimationFrame(job);
      go.stop();
      const d1 = dir(seed * 2 + 1000), d2 = dir(seed * 2 + 1001), w = new Float64Array(KNOBS), to = new Float32Array(N * N), v = (k) => ((k / (N - 1)) * 2 - 1) * R, was = Float32Array.from({ length: N * N }, (_, k) => old[k] * (1 - mix) + now[k] * mix);
      let j = 0;
      const bite = () => {
        const t0 = performance.now();
        while (j < N && performance.now() - t0 < 14) {
          for (let i = 0; i < N; i++) {
            const a = v(i), b = v(j);
            for (let q = 0; q < KNOBS; q++) w[q] = sure[q] + a * d1[q] + b * d2[q];
            to[j * N + i] = Math.min(CAP, Math.sqrt(loss(w, PARIS)));
          }
          j++;
        }
        say(j < N ? `Asking ${(j * N).toLocaleString('en-US')} of ${(N * N).toLocaleString('en-US')} Tinys about France.` : `Each of the ${(N * N).toLocaleString('en-US')} points is a Tiny with all its knobs moved. The one in the middle is the same in every picture.${raw ? ' These steps are too big for some knobs, and that makes the cliffs.' : ''}`);
        if (j < N) return (job = requestAnimationFrame(bite));
        [old, now, mix] = [was, to, 0];
        go(900, (t) => ((mix = t), refresh(t < 1 ? 220 : 640)));
      };
      bite();
    };
    button(under, 'Roll two new directions', () => (seed++, roll()));
    pick(under, ['Sizes matched', 'Not matched'], (k) => ((raw = k), roll()));
    refresh(220);
    roll();
    return () => (cancelAnimationFrame(job), go.stop(), L.stop());
  },

  'blind-tap': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 540 : 310, g = svg(el, W, H, 'Left, the loss against the hot tap only. Right, under a veil, the map with both taps.');
    const A = S ? { x: 40, y: 52, w: 306, h: 170 } : { x: 42, y: 52, w: 276, h: 202 }, m = showerMap(g, { ...(S ? { x: 40, y: 300, w: 306, h: 200 } : { x: 368, y: 52, w: 303, h: 202 }), xs: [0, 6], ys: [0, 4], xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 1, 2, 3, 4], yl: '' });
    const live = g.group(), veil = g.group(), under = row(el), say = note(el), go = mover();
    g.text(A.x, 22, 'what you can see', { size: 16, bold: true });
    g.text(m.area[0], m.area[1] - (S ? 26 : 30), 'what is there', { size: 16, bold: true });
    veil.rect(m.area[0] - 30, m.area[1] - 14, m.area[2] + 34, m.area[3] + 54, { fill: '#e4e4e7', r: 8 });
    veil.text(m.area[0] + m.area[2] / 2 - 13, m.area[1] + m.area[3] / 2 + 5, 'a direction you can’t see', { at: 'middle', size: 17, color: C.ink2 });
    let h = 3, c = 0, ghost = null, trail = [[3, 0]], up = false;
    const draw = () => {
      live.clear();
      const a = axes(live, { ...A, xs: [0, 6], ys: [0, 40], xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 10, 20, 30, 40], xl: 'hot tap h', yl: 'loss' });
      if (ghost != null && Math.abs(ghost.c - c) > 1e-6) {
        a.curve((v) => wet(v, ghost.c), { color: C.red, w: 2, dash: '5 6', opacity: 0.45 });
        live.circle(a.X(ghost.h), a.Y(wet(ghost.h, ghost.c)), 8, { fill: '#fff', color: C.faint, w: 2 });
        const y1 = a.Y(wet(ghost.h, ghost.c)) + 12, y2 = a.Y(wet(h, c)) - 12;
        if (y2 - y1 > 20) live.arrow(a.X(ghost.h), y1, a.X(h), y2, { color: C.faint, w: 2, dash: '3 5' });
      }
      a.curve((v) => wet(v, c), { color: C.red, w: 3.5 });
      ball(live, a.X(h), a.Y(wet(h, c)), { r: 9 });
      const t = live.group({ 'clip-path': m.clip });
      t.line(m.X(0), m.Y(c), m.X(6), m.Y(c), { color: C.red, w: 3 });
      t.path(path([...trail, [h, c]].map((p) => [m.X(p[0]), m.Y(p[1])])), { w: 2.5 });
      flag(live, m.X(4), m.Y(2), '');
      rim(live.text(m.X(0) + 8, m.Y(c) + (c < 0.4 ? -8 : 17), 'you see only this line', { size: 13, bold: true, color: C.red }));
      ball(live, m.X(h), m.Y(c), { r: 9 });
    };
    button(under, 'One step downhill', () => {
      const [h0, c0] = [h, c], h1 = h0 - 0.1 * wetH(h0, c0), c1 = c0 - 0.1 * wetC(h0, c0), was = wet(h0, c0);
      go.stop();
      ghost = { h: h0, c: c0 };
      say('One step, with both taps.');
      go(1100, (t) => ((h = h0 + (h1 - h0) * t), (c = c0 + (c1 - c0) * t), draw()), () => {
        trail.push([h1, c1]);
        const side = Math.abs(h1 - h0), down = was - wet(h1, c1);
        say(`In your picture the ball moved <b>${side < 0.0005 ? '0.0' : side.toFixed(side < 0.05 ? 2 : 1)}</b> to the side and <b>${down.toFixed(down < 0.1 ? 2 : 1)}</b> down. The loss is ${wet(h1, c1).toFixed(2)}.`);
      });
    });
    const lift = (on) => ((up = on), (veil.el.style.transition = 'opacity .5s'), (veil.el.style.opacity = on ? 0 : 1), (veil.el.style.pointerEvents = 'none'), (vb.textContent = on ? 'Put the veil back' : 'Lift the veil'));
    const vb = button(under, 'Lift the veil', () => lift(!up));
    const start = () => (go.stop(), ([h, c, ghost, trail] = [3, 0, null, [[3, 0]]]), draw(), say('Hot 3, loss 18. Left is up, right is up. It looks like the bottom.'));
    button(under, 'Start over', start);
    start();
    return go.stop;
  },

  'two-dips': (el) => {
    const F = (w) => w ** 4 / 4 - 2 * w * w + w + 7, D = (w) => w ** 3 - 4 * w + 1, xs = [-3.1, 3.1], ys = [-1.6, 1.6], f = (w, u) => F(w) + u * u;
    const [A, B, S] = pair(el, 1.75, 1), r1 = row(el), r2 = row(el), say = note(el);
    const L = land(A, { f, xs, ys, size: [8, 4.1], up: 0.23, floor: 0.9, levels: Array.from({ length: 17 }, (_, k) => k + 1), top: 16, high: S ? 270 : 370, far: 17, wide: 1.2, look: 1, yaw: 0.28, pitch: 0.72, label: 'A land with two valleys and a ridge between them. Drag to turn it, drag the ball to put it somewhere.' });
    const g = svg(B, S ? 360 : 250, S ? 220 : 340, 'The same land cut along the dark line: one knob against the loss.'), live = g.group(), hands = g.group();
    const line = L.line(C.ink, { r: 0.03 }), pale = L.line(C.muted, { r: 0.028, hop: true, opacity: 0.55 }), track = L.line(C.teal, { r: 0.05, hop: true }), dots = L.dots(C.teal, 0.085);
    line.set([[xs[0], 0], [xs[1], 0]]);
    L.tag({ t: 'lowest of all', p: () => L.P(-2.115, 0), dy: S ? -62 : -92, pole: true, color: '#0f766e' });
    L.tag({ t: 'lowest around here', p: () => L.P(1.861, 0), dy: S ? -66 : -100, pole: true });
    L.tag({ t: 'the knob w', p: () => L.edge('x', 0, 0.5), dy: 6, bold: false, color: C.ink2 });
    let w = 1, u = 0.9, alpha = 0.05, P = [[1, 0.9]], run = null, s = null;
    const step = ([a, b]) => [a - alpha * D(a), b - alpha * 2 * b], inside = ([a, b]) => Math.abs(a) <= 3.1 && Math.abs(b) <= 1.6;
    const ahead = () => { const Q = [P.at(-1)]; for (let k = 0; k < 160; k++) { const q = step(Q.at(-1)); if (!inside(q)) break; Q.push(q); if (Math.abs(q[0] - Q.at(-2)[0]) + Math.abs(q[1]) < 0.002) break; } return Q; };
    const a = axes(g, { x: 30, y: 40, w: S ? 318 : 212, h: S ? 136 : 240, xs, ys: [0, 16], xt: [-3, -2, -1, 0, 1, 2, 3], yt: [0, 5, 10, 15], xl: 'the knob w', yl: 'loss, along the dark line', fmt: (v) => String(v).replace('-', '−') });
    a.curve(F, { w: 3 });
    const draw = (at = P.at(-1), lift = 0) => {
      me.at(at[0], at[1], lift);
      live.clear();
      const x = a.X(at[0]), y = a.Y(F(at[0])), dx = a.X(1) - a.X(0), dy = (a.Y(0) - a.Y(1)) * D(at[0]), l = Math.hypot(dx, dy);
      live.line(x - (dx / l) * 34, y + (dy / l) * 34, x + (dx / l) * 34, y - (dy / l) * 34, { color: C.teal, w: 5, opacity: 0.5 });
      ball(live, x, y, { r: 8 });
      grip(x, y);
    };
    const rest = (p) => {
      const near = Math.abs(D(p[0])) < 0.02, deep = p[0] < 0.25;
      return near ? `Stopped at w = ${signed(p[0], 2)}, loss <b>${F(p[0]).toFixed(2)}</b>. The slope is 0, so it has no reason to move. ${deep ? 'This is the lowest place of all.' : 'The better valley is right behind the hill.'}` : `It never rests: the steps are too big for this valley. It is at w = ${signed(p[0], 2)}, loss ${F(p[0]).toFixed(2)}.`;
    };
    const put = (x, y) => { run?.stop(); w = x; u = y; P = [[w, u]]; track.set([]); dots([]); pale.set(ahead()); draw(); say(`The ball is at w = <b>${signed(w, 2)}</b>, height ${F(w).toFixed(2)}, slope ${signed(D(w), 1)}. The grey line is the walk ahead.`); };
    const me = L.ball((x, y) => (put(x, y), s?.show(x)));
    const grip = grab(hands, (x) => { const v = clamp(xs[0] + ((x - 30) / (S ? 318 : 212)) * (xs[1] - xs[0]), -3, 3); put(v, u); s?.show(v); }, { r: 22, cursor: 'ew-resize' });
    let anim = 0;
    const walk = { stop: () => cancelAnimationFrame(anim) };
    run = walk;
    const go = () => {
      walk.stop();
      if (P.length > 1) put(w, u);
      pale.set([]);
      let k = 0, t0 = performance.now(), a0 = P[0], b0 = step(a0);
      const ms = clamp(70 * (alpha / 0.05), 45, 300);
      const tick = (t) => {
        let r = Math.max(0, (t - t0) / ms);
        while (r >= 1) {
          if (!inside(b0)) return draw(a0), say('It flew off the land. These steps are far too big.');
          P.push(b0); k++; r--; t0 += ms; a0 = b0; b0 = step(a0);
          if (k > 220 || (Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) < 0.0012 && Math.abs(a0[1]) < 0.02)) { track.set(P); dots(P); return draw(a0), say(rest(a0)); }
        }
        const e = clamp(r, 0, 1), d = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) * 1.29, p = [a0[0] + (b0[0] - a0[0]) * e, a0[1] + (b0[1] - a0[1]) * e], hop = d > 0.45 ? Math.min(1.1, d * 0.35) * 4 * e * (1 - e) : 0;
        if (!inside(p)) return draw(a0), say('It flew off the land. These steps are far too big.');
        track.set([...P, p]);
        dots(P);
        // In the air the ball flies over the ground between two landings, and not along it.
        const chord = f(...a0) + (f(...b0) - f(...a0)) * e;
        draw(p, hop ? Math.max(0, (chord - f(...p)) * 0.23 + hop) : 0);
        say(`Step ${k + 1}, w = ${signed(p[0], 2)}, loss ${F(p[0]).toFixed(2)}.`);
        anim = requestAnimationFrame(tick);
      };
      anim = requestAnimationFrame(tick);
    };
    const sl = slider(r1, { label: 'Start at w', min: -3, max: 3, step: 0.01, value: w, fmt: (v) => signed(v, 2) }, (v) => put(v, u));
    // Moves the slider without starting the whole thing again.
    s = { show: (v) => { const i = sl.el.querySelector('input'); i.value = v; sl.el.querySelector('output').textContent = signed(+i.value, 2); } };
    slider(r1, { label: 'Step size α', min: 0.01, max: 0.4, step: 0.01, value: alpha, fmt: (v) => v.toFixed(2) }, (v) => ((alpha = v), put(w, u)));
    button(r2, 'Let go', go);
    button(r2, 'Put it back', () => put(w, u));
    put(w, u);
    return () => (walk.stop(), L.stop());
  },

  'saddle-walk': (el) => {
    const f = (x, y) => x * x - y * y, R = 1.5, [A, B, S] = pair(el, 1.45, 1), r1 = row(el), r2 = row(el), say = note(el), OFF = [0, 0.0001, 0.001, 0.01, 0.1];
    const L = land(A, { f: (x, y) => f(x, y), xs: [-R, R], ys: [-R, R], size: [5.6, 5.6], up: 0.62, floor: -2.25, base: -2.25, levels: [0.25, 0.75, 1.25, 1.75, 2.25, 2.75, 3.25, 3.75, 4.25], top: 4.5, high: S ? 300 : 360, far: 17.5, wide: 1.1, look: 1.1, yaw: 0.62, pitch: 0.5, r: 0.19, label: 'A saddle. It bends up in one direction and down in the other. Drag to turn it.' });
    const g = svg(B, S ? 360 : 270, S ? 200 : 320, 'The loss after each step: a fall, a long flat wait, and a second fall.'), live = g.group(), a = axes(g, { x: 36, y: 36, w: S ? 310 : 224, h: S ? 124 : 236, xs: [0, 120], ys: [-1.5, 1], xt: [0, 40, 80, 120], yt: [-1, 0, 1], xl: 'steps', yl: 'loss', fmt: (v) => String(v).replace('-', '−') });
    const up = L.line(C.blue, { r: 0.05 }), down = L.line(C.teal, { r: 0.05 }), track = L.line(C.ink, { r: 0.045 }), me = L.ball();
    up.set([[-R, 0], [R, 0]]);
    down.set([[0, -R], [0, R]]);
    L.tag({ t: 'up both ways', p: () => L.P(-R, 0), dy: -14, color: C.blue });
    L.tag({ t: 'down both ways', p: () => L.P(0, -R), dy: 26, color: '#0f766e' });
    let y0 = 0.01, P, k = 0, id = 0;
    const plan = () => { P = [[1, -y0]]; while (P.length <= 120) { const [x, y] = P.at(-1), q = [x * 0.9, y * 1.1]; if (Math.abs(q[1]) > R) break; P.push(q); } }; // it falls towards the reader
    const draw = () => {
      const i = Math.floor(k), t = k - i, p = P[i], q = P[Math.min(P.length - 1, i + 1)], now = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], pts = (n) => P.slice(0, n).map((q, j) => [a.X(j), a.Y(Math.max(-1.5, f(...q)))]);
      me.at(...now);
      track.set([...P.slice(0, i + 1), now]);
      live.clear();
      live.path(path(pts(P.length)), { color: C.line, w: 4 });
      if (k > 0) live.path(path([...pts(i + 1), [a.X(k), a.Y(Math.max(-1.5, f(...now)))]]), { color: C.teal, w: 3 });
      ball(live, a.X(k), a.Y(Math.max(-1.5, f(...now))), { r: 7 });
      return now;
    };
    const stop = () => cancelAnimationFrame(id);
    const put = () => { stop(); k = 0; plan(); draw(); say(y0 ? `The ball starts <b>${y0}</b> off the middle line. The pale curve is what will happen.` : 'The ball starts <b>exactly</b> on the middle line. The pale curve is what will happen.'); };
    const go = () => {
      stop();
      k = 0;
      let last = 0;
      const tick = (t) => {
        k = Math.min(P.length - 1, k + (last ? Math.min(50, t - last) / 45 : 0));
        last = t;
        const now = draw();
        if (k < P.length - 1) {
          say(`Step ${Math.floor(k)}, loss ${signed(f(...now), 2)}. ${Math.abs(f(...now)) < 0.06 ? 'It looks stuck.' : k < 14 ? 'It rolls to the middle.' : 'Now it has found the way out.'}`);
          id = requestAnimationFrame(tick);
        } else say(y0 ? `It waited near 0 and then fell. After ${P.length - 1} steps it is at the edge.` : 'Exactly in the middle it stays, forever. A millionth to the side, and it leaves.');
      };
      id = requestAnimationFrame(tick);
    };
    slider(r1, { label: 'Off the middle by', min: 0, max: 4, step: 1, value: 3, fmt: (v) => String(OFF[v]) }, (v) => ((y0 = OFF[v]), put()));
    button(r2, 'Let go', go);
    button(r2, 'Put it back', put);
    put();
    return () => (stop(), L.stop());
  },

  'coin-doors': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 330 : 280, g = svg(el, W, H, 'A row of doors, each open or shut by the throw of a coin. Under it, how many of 1,000 throws had every door shut.');
    const under = row(el), say = note(el), live = g.group(), rnd = dice(4);
    let n = 3, doors, shut;
    const flip = () => {
      doors = Array.from({ length: n }, () => rnd() < 0.5);
      shut = 0;
      for (let k = 0; k < 1000; k++) { let all = true; for (let j = 0; j < n; j++) if (rnd() < 0.5) all = false; shut += all; }
      draw();
    };
    const draw = () => {
      live.clear();
      const per = 10, cw = S ? 34 : 60, dw = S ? 22 : 34, dh = S ? 58 : 66, rows = Math.ceil(n / per);
      doors.forEach((open, k) => {
        const r = Math.floor(k / per), many = Math.min(per, n - r * per), x = W / 2 - (many * cw) / 2 + (k % per) * cw + (cw - dw) / 2, y = (rows > 1 ? 14 : 54) + r * (dh + 18);
        live.rect(x, y, dw, dh, { r: 3, fill: open ? C.tealSoft : '#71717a', color: open ? C.teal : '#52525b', w: 2 });
        // An open door stands ajar, so that it can be told from a shut one without its colour.
        if (open) live.path(`M${x} ${y}l${dw * 0.42} 9v${dh - 2}l${-dw * 0.42} -7z`, { fill: C.teal });
        else live.circle(x + dw - 6, y + dh / 2, 2.5, { fill: '#fff' });
      });
      const y = S ? 212 : 204, full = W - 40, w = (shut / 1000) * full;
      live.text(20, y, 'all doors shut, out of 1,000 throws', { size: 14, color: C.ink2 });
      live.rect(20, y + 12, full, 18, { r: 6, fill: C.wash });
      if (shut) live.rect(20, y + 12, Math.max(2, w), 18, { r: 4, fill: C.red });
      live.text(20, y + 54, `trapped ${shut} times`, { size: 16, bold: true });
      const out = doors.filter(Boolean).length;
      say(`${n} door${n > 1 ? 's' : ''}: ${out ? `${out} open, so there is a way out` : 'all shut. <b>Trapped</b>'}. By the formula you are trapped 1 time in <b>${(2 ** n).toLocaleString('en-US')}</b>.`);
    };
    slider(under, { label: 'Doors', min: 1, max: 20, step: 1, value: n }, (v) => ((n = v), flip()));
    button(under, 'Flip the coins', flip);
    flip();
  },

  'batch-guess': (el) => {
    const S = small(el), W = S ? 360 : 680, H = 330, g = svg(el, W, H, 'Four examples, each with its own slope. A handful of them gives a guess of the average slope. Many guesses pile up around the true average, minus 8.');
    const r1 = row(el), r2 = row(el), say = note(el), live = g.group(), rnd = dice(4), SLOPES = [-2, -6, -10, -14], x0 = S ? 22 : 60, w = W - x0 * 2, y0 = 278, X = (v) => x0 + ((v + 16) / 16) * w;
    let size = 2, hand, tally, n, sum;
    const take = (h) => { hand = h; const m = h.reduce((s, k) => s + SLOPES[k], 0) / h.length; tally[m] = (tally[m] || 0) + 1; n++; sum += m; return m; };
    const draw = () => {
      live.clear();
      const bw = S ? 74 : 120, gap = S ? 9 : 24, left = (W - bw * 4 - gap * 3) / 2;
      live.text(left, 16, 'the slopes of the four examples', { size: 13, color: C.ink2 });
      // Steepest on the left, so that the boxes stand in the same order as the scale below.
      [3, 2, 1, 0].forEach((k, j) => {
        const on = hand.includes(k), x = left + j * (bw + gap);
        live.rect(x, 26, bw, 38, { r: 9, fill: on ? C.ink : '#fff', color: on ? C.ink : C.line, w: 1.5 });
        live.text(x + bw / 2, 51, signed(SLOPES[k], 0), { at: 'middle', size: 17, bold: on, color: on ? '#fff' : C.muted });
      });
      live.line(x0, y0, x0 + w, y0, { color: C.faint, w: 1.5 });
      for (const v of [-16, -12, -8, -4, 0]) live.text(X(v), y0 + 19, signed(v, 0), { at: 'middle', size: 12, color: C.muted });
      live.text(x0 + w, y0 + 40, 'what the handful says the slope is', { at: 'end', size: 13, color: C.ink2 });
      live.line(X(-8), 104, X(-8), y0, { w: 2, dash: '6 6' });
      rim(live.text(X(-8), 94, 'honest average', { at: 'middle', size: 13, bold: true }));
      const last = hand.reduce((s, k) => s + SLOPES[k], 0) / hand.length, up = Math.min(15, 150 / Math.max(...Object.values(tally)));
      for (const [m, c] of Object.entries(tally)) for (let k = 0; k < c; k++) { const top = +m === last && k === c - 1; live.circle(X(+m), y0 - 9 - k * up, top ? 8 : 6, { fill: C.teal, color: '#fff', w: 1.5, opacity: top ? 1 : 0.5 }); }
      say(`This handful says <b>${signed(last, 0)}</b>. ${n === 1 ? 'The honest answer is −8.' : `The average of all ${n} guesses so far: <b>${signed(sum / n)}</b>.`}`);
    };
    const one = () => { const bag = [0, 1, 2, 3], h = []; while (h.length < size) h.push(bag.splice(Math.floor(rnd() * bag.length), 1)[0]); take(h); };
    const start = () => ((tally = {}), (n = sum = 0), size === 2 ? take([0, 1]) : one(), draw());
    pick(r1, ['1 at a time', '2 at a time', 'All 4'], (k) => ((size = [1, 2, 4][k]), start()), 1);
    button(r2, 'Draw a handful', () => (one(), draw()));
    button(r2, 'Draw 50', () => { for (let k = 0; k < 50; k++) one(); draw(); });
    button(r2, 'Start over', start);
    start();
  },

  'batch-walk': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 540 : 360, g = svg(el, W, H, 'A map of the loss for a line with two knobs. Three walkers use 200, 20 or 1 example for each step. Beside it, the loss against how many examples were read.');
    const r1 = row(el), r2 = row(el), say = note(el), rnd = dice(11), D = Array.from({ length: 200 }, (_, k) => [k / 100, (3 * k) / 100 + 2 + (rnd() - 0.5)]);
    // The loss as a formula in w and b, from six averages, so that the map is quick to draw.
    const av = (f) => D.reduce((s, d) => s + f(...d), 0) / 200, [xx, x1, xy, y1, yy] = [av((x) => x * x), av((x) => x), av((x, y) => x * y), av((x, y) => y), av((x, y) => y * y)];
    const F = (w, b) => w * w * xx + 2 * w * b * x1 + b * b - 2 * w * xy - 2 * b * y1 + yy;
    const m = chart(g, { ...(S ? { x: 30, y: 28, w: 320, h: 236 } : { x: 34, y: 28, w: 370, h: 280 }), f: F, xs: [0, 5], ys: [0, 4], levels: [0.25, 1, 2, 4, 7, 11, 16, 22, 29], top: 40, xt: [0, 1, 2, 3, 4, 5], yt: [0, 1, 2, 3, 4], xl: 'slope w', yl: 'height b' });
    const KIND = [{ n: 200, c: C.ink, dash: null }, { n: 20, c: C.teal, dash: null }, { n: 1, c: C.blue, dash: null }], live = g.group();
    for (const k of KIND) {
      let w = 0, b = 0;
      k.P = [[0, 0]];
      for (let s = 0; s < 2000 / k.n; s++) {
        let gw = 0, gb = 0;
        for (let i = 0; i < k.n; i++) { const [x, y] = k.n === 200 ? D[i] : D[Math.floor(rnd() * 200)], e = 2 * (w * x + b - y); gw += (e * x) / k.n; gb += e / k.n; }
        k.P.push([(w -= 0.1 * gw), (b -= 0.1 * gb)]);
      }
      k.L = k.P.map((p) => F(...p));
    }
    let on = 1, read = 2000;
    const go = mover(), draw = () => {
      live.clear();
      const t = live.group({ 'clip-path': m.clip }), a = tens(live, { ...(S ? { x: 40, y: 346, w: 294, h: 144 } : { x: 462, y: 44, w: 194, h: 264 }), xs: [0, 2000], pow: [-1.2, 1.6], marks: [-1, 0, 1], xt: [0, 1000, 2000], fmt: (v) => v.toLocaleString('en-US'), xl: 'examples read', yl: 'loss' });
      flag(live, m.X(3), m.Y(2), '');
      [0, 1, 2].sort((p, q) => (p === on) - (q === on)).forEach((i) => {
        const k = KIND[i], me = i === on, n = Math.floor(read / k.n), P = k.P.slice(0, n + 1), o = me ? 1 : 0.28;
        t.path(path(P.map((p) => [m.X(p[0]), m.Y(p[1])])), { color: k.c, w: me ? (k.n === 1 ? 1.4 : 2.5) : 1.5, opacity: o });
        if (k.n > 1 && me) P.forEach((p) => t.circle(m.X(p[0]), m.Y(p[1]), k.n === 200 ? 5 : 2.8, { fill: k.c }));
        t.circle(m.X(P[n][0]), m.Y(P[n][1]), me ? 8 : 5, { fill: k.c, color: '#fff', w: 2, opacity: me ? 1 : 0.6 });
        live.path(path(k.L.slice(0, n + 1).map((l, j) => [a.X(j * k.n), a.Y(l)])), { color: k.c, w: me ? 2.5 : 1.5, opacity: o });
      });
      KIND.forEach((k, i) => rim(live.text(a.X(1990), a.Y(40) + 18 + i * 20, `${k.n} at a time`, { size: 13, bold: i === on, color: k.c, at: 'end' })));
      const k = KIND[on], n = Math.floor(read / k.n), p = k.P[n];
      say(`${read.toLocaleString('en-US')} examples read, ${k.n === 1 ? 'one' : k.n} at a time. That is <b>${n.toLocaleString('en-US')} step${n === 1 ? '' : 's'}</b>: w ${p[0].toFixed(2)}, b ${p[1].toFixed(2)}, loss <b>${k.L[n].toFixed(3)}</b>.`);
    };
    pick(r1, ['Ask all 200', 'Ask 20', 'Ask 1'], (k) => ((on = k), draw()), 1);
    const s = slider(r2, { label: 'Examples read', min: 0, max: 2000, step: 10, value: 2000, fmt: (v) => v.toLocaleString('en-US') }, (v) => ((read = v), draw()));
    button(r2, 'Play', () => go(4500, (_, k) => s.set((k ?? 1) * 2000)));
    draw();
    return go.stop;
  },

  'ball-valley': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 390 : 420, F = (x, y) => (x * x) / 2 + 10 * y * y, g = svg(el, W, H, 'A long narrow valley from above. A walker without memory zigzags; a ball with weight glides. Under it, the loss of both.');
    const m = chart(g, { x: 34, y: 30, w: W - 44, h: S ? 130 : 160, f: F, xs: [-4, 11], ys: [-1.5, 1.5], levels: [0.5, 2, 5, 10, 17, 26, 37, 50, 65], top: 75, xt: [-4, 0, 5, 10], yt: [-1, 0, 1], xl: 'along the valley', yl: 'across it' });
    const r1 = row(el), r2 = row(el), say = note(el), live = g.group(), go = mover();
    let mu = 0.7, alpha = 0.09, shown = 60;
    const walk = (mu) => {
      let x = 10, y = 1, vx = 0, vy = 0, home = 0;
      const P = [[x, y]];
      for (let k = 1; k <= 2000 && (k <= 60 || !home); k++) {
        vx = mu * vx - alpha * x;
        vy = mu * vy - alpha * 20 * y;
        x += vx;
        y += vy;
        if (k <= 60) P.push([x, y]);
        if (!home && F(x, y) <= 0.001) home = k;
      }
      return { P, home, L: P.map((p) => F(...p)) };
    };
    const draw = () => {
      live.clear();
      const plain = walk(0), heavy = walk(mu), t = live.group({ 'clip-path': m.clip }), n = Math.floor(shown);
      flag(live, m.X(0), m.Y(0), S ? '' : 'the sea', { at: 'end', dx: -6 });
      const a = tens(live, { x: 44, y: S ? 238 : 268, w: W - (S ? 56 : 160), h: S ? 100 : 104, xs: [0, 60], pow: [-4, 2], marks: S ? [-3, 0, 2] : [-3, -1, 0, 1, 2], xt: [0, 20, 40, 60], xl: 'steps', yl: 'loss' });
      [[plain, C.muted, 'no memory'], [heavy, C.teal, 'with momentum']].forEach(([w, c, name], i) => {
        const P = w.P.slice(0, n + 1).map((p) => [m.X(p[0]), m.Y(p[1])]);
        t.path(path(P), { color: c, w: i ? 3 : 2 });
        P.forEach((p, k) => k && t.circle(...p, i ? 3.5 : 2.5, { fill: c }));
        t.circle(...P.at(-1), 8, { fill: c, color: '#fff', w: 2 });
        const Q = w.L.slice(0, n + 1).map((l, k) => [a.X(k), a.Y(l)]), cut = Q.findIndex((q) => q[1] >= a.Y(1e-4) - 0.01), R = cut < 0 ? Q : Q.slice(0, cut + 1);
        live.path(path(R), { color: c, w: i ? 3 : 2 });
        if (!S) rim(live.text(W - 108, i ? a.Y(0.004) : a.Y(1.6), name, { size: 13, bold: true, color: c }));
      });
      live.circle(m.X(10), m.Y(1), 5);
      rim(live.text(m.X(10), m.Y(1) - 10, 'start', { at: 'middle', size: 13, bold: true }));
      if (S) live.text(130, 226, 'no memory', { size: 13, bold: true, color: C.muted }), live.text(220, 226, 'with momentum', { size: 13, bold: true, color: C.teal });
      const tell = (w) => (w.home ? `<b>${w.home}</b> steps` : 'it never arrives'), over = heavy.P.some((p) => p[0] < -0.8);
      say(`To the bottom: no memory ${tell(plain)}, with momentum ${tell(heavy)}.${mu === 0 ? ' With momentum 0 they are the same walker.' : over && plain.home && heavy.home > plain.home ? ' Too heavy. It rolls past and has to come back.' : over ? ' It rolls past a little, and still wins.' : ''}`);
    };
    slider(r1, { label: 'Momentum μ', min: 0, max: 0.98, step: 0.01, value: mu, fmt: (v) => v.toFixed(2) }, (v) => ((mu = v), draw()));
    slider(r1, { label: 'Step size α', min: 0.01, max: 0.1, step: 0.005, value: alpha, fmt: (v) => v.toFixed(3) }, (v) => ((alpha = v), draw()));
    button(r2, 'Play from the start', () => go(5000, (_, k) => ((shown = (k ?? 1) * 60), draw())));
    draw();
    return go.stop;
  },

  'adam-knobs': (el) => {
    const S = small(el), W = S ? 360 : 680, rowH = S ? 176 : 122, H = rowH * 3 + (S ? 4 : 22), g = svg(el, W, H, 'Three knobs. For each: its last thirty slopes, their average against their usual size, and the step it gets from plain descent and from Adam.');
    const r1 = row(el), r2 = row(el), say = note(el), live = g.group(), rnd = dice(21);
    let b1 = 0.9, b2 = 0.999, sure = 0;
    const KIND = [{ name: 'steep', size: 100 }, { name: 'faint', size: 0.01 }, { name: 'undecided', size: 1 }].map((k) => ({ ...k, G: [] }));
    const more = () => KIND.forEach((k, i) => k.G.push(k.size * (0.8 + 0.4 * rnd()) * (i === 2 && !sure && KIND[2].G.length % 2 ? -1 : 1)));
    const adam = (G) => { let m = 0, v = 0; G.forEach((g) => ((m = b1 * m + (1 - b1) * g), (v = b2 * v + (1 - b2) * g * g))); return [m / (1 - b1 ** G.length), Math.sqrt(v / (1 - b2 ** G.length))]; };
    const num = (v) => { const a = Math.abs(v), s = a >= 10 ? a.toFixed(0) : a >= 0.03 ? a.toFixed(2) : a.toFixed(4); return (v < 0 && +s ? '−' : '') + s; };
    const draw = () => {
      live.clear();
      if (!S) ['the slopes it got', 'average against usual size', 'the step it takes now'].forEach((t, k) => live.text([20, 268, 456][k], 14, t, { size: 13, color: C.muted }));
      KIND.forEach((k, i) => {
        const y = i * rowH + (S ? 0 : 22), [m, v] = adam(k.G), ratio = m / v, now = k.G.at(-1), last = k.G.slice(-30), name = i === 2 && sure ? 'decided now' : k.name;
        if (i) live.line(0, y + 2, W, y + 2, { color: C.line, w: 1 });
        live.text(S ? 4 : 20, y + 26, name, { size: 16, bold: true });
        live.text(S ? W - 4 : 230, y + 26, `slopes about ${k.size === 1 && !(i === 2 && sure) ? '+1 or −1' : k.size}`, { size: 12, color: C.muted, at: 'end' });
        // 1. The last thirty slopes.
        const sx = S ? 4 : 20, sw = S ? 158 : 210, mid = y + (S ? 66 : 74), bw = sw / 30;
        live.line(sx, mid, sx + sw, mid, { color: C.faint, w: 1 });
        last.forEach((q, j) => { const h = (Math.abs(q) / k.size) * 24; live.rect(sx + j * bw + 1, q > 0 ? mid - h : mid, bw - 2, h, { r: 1.5, fill: j === last.length - 1 ? C.ink : '#c4c4cb' }); });
        // 2. The average, measured against the usual size.
        const bx = S ? 186 : 268, full = S ? 118 : 104, by = y + (S ? 42 : 48);
        [[Math.abs(m), C.teal, 'average', m], [v, '#c4c4cb', 'usual size', v]].forEach(([q, c, t, real], j) => {
          const yy = by + j * 28;
          live.rect(bx, yy, Math.max(2, (q / Math.max(v, Math.abs(m))) * full), 9, { r: 3, fill: c });
          live.text(bx, yy + 21, `${t} ${num(real)}`, { size: 13, color: C.ink2 });
        });
        // 3. The two steps, both as pieces of alpha.
        const ax = S ? 62 : 456, aw = S ? 290 : 204, c = ax + aw / 2, half = aw / 2 - 4, ay = y + (S ? 124 : 50);
        live.line(c, ay - 12, c, ay + 42, { color: C.faint, w: 1.5 });
        for (const q of [-1, 1]) live.line(c + q * half, ay - 6, c + q * half, ay + 36, { color: C.line, w: 1.5, dash: '3 4' });
        const arrow = (val, yy, col) => { const d = clamp(val, -1.02, 1.02) * half; if (Math.abs(d) > 6) live.arrow(c, yy, c - d, yy, { color: col, w: 5, head: 12 }); else live.circle(c - d, yy, 4, { fill: col }); };
        arrow(now, ay, C.muted);
        arrow(ratio, ay + 30, C.teal);
        const word = (t, val, yy, col) => { const left = val > 0; rim(live.text(left ? c + 9 : c - 9, yy + 4, t, { size: 13, color: col, bold: true, at: left ? 'start' : 'end' })); };
        word(Math.abs(now) > 1.3 ? `plain: ${num(-now)} α` : `plain: ${num(-now)} α`, now, ay, C.muted);
        word(`Adam: ${num(-ratio)} α`, ratio, ay + 30, '#0f766e');
        if (Math.abs(now) > 3) { const q = c - half * Math.sign(now) * 0.62; live.line(q - 5, ay + 8, q + 1, ay - 8, { color: '#fff', w: 4 }); }
        if (!S || i === 2) live.text(c - half, ay + (S ? 50 : 52), '−1 α', { size: 12, color: C.muted, at: 'middle' }), live.text(c + half, ay + (S ? 50 : 52), '1 α', { size: 12, color: C.muted, at: 'middle' });
      });
      const [m, v] = adam(KIND[2].G);
      say(`${sure ? 'The third knob' : 'The undecided knob'}: average ${num(m)}, usual size ${num(v)}. So Adam moves it <b>${Math.round(Math.abs(m / v) * 100)}%</b> of α. Steep and faint both get about 100%.`);
    };
    const run = beat(260, () => (more(), draw()), (on) => pb && (pb.textContent = on ? 'Pause' : 'Play'));
    let pb = null;
    slider(r1, { label: 'β₁, memory for direction', min: 0, max: 0.99, step: 0.01, value: b1, fmt: (v) => v.toFixed(2) }, (v) => ((b1 = v), draw()));
    slider(r1, { label: 'β₂, memory for size', min: 0.9, max: 0.999, step: 0.001, value: b2, fmt: (v) => v.toFixed(3) }, (v) => ((b2 = v), draw()));
    button(r2, 'One step', () => (run.stop(), more(), draw()));
    pb = button(r2, 'Play', () => (run.on ? run.stop() : run.start()));
    pick(r2, ['Undecided', 'Let it decide'], (k) => { sure = k; if (k) for (let q = 0; q < 12; q++) more(); else for (let q = 0; q < 30; q++) more(); draw(); });
    for (let k = 0; k < 30; k++) more();
    draw();
    return run.stop;
  },

  'overfit-curve': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 520 : 330, g = svg(el, W, H, 'Left, a curve fitted to fourteen dots, with fourteen dots it has never seen. Right, the loss on both for every number of knobs.');
    const r1 = row(el), r2 = row(el), say = note(el), live = g.group();
    let seed = 11, deg = 3, show = true, seen, fresh2, fits;
    const truth = (x) => Math.sin(1.1 * x), t = (x) => x / 2.5 - 1;
    // Least squares, with polynomials made at right angles to each other on the dots, so that degree 13 is still exact.
    const fit = (D) => {
      const X = D.map((d) => t(d[0])), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), steps = [], c = [];
      let q0 = X.map(() => 0), q1 = X.map(() => 1), n0 = 1;
      for (let k = 0; k < 14; k++) {
        const n1 = dot(q1, q1), a = dot(q1.map((v, i) => v * X[i]), q1) / n1, b = k ? n1 / n0 : 0;
        c.push(dot(q1, D.map((d) => d[1])) / n1);
        steps.push([a, b]);
        const q2 = q1.map((v, i) => (X[i] - a) * v - b * q0[i]);
        [q0, q1, n0] = [q1, q2, n1];
      }
      return (deg) => (x) => { let p0 = 0, p1 = 1, s = 0; for (let k = 0; k <= deg; k++) { s += c[k] * p1; const p2 = (t(x) - steps[k][0]) * p1 - steps[k][1] * p0; p0 = p1; p1 = p2; } return s; };
    };
    const cost = (f, D) => D.reduce((s, [x, y]) => s + (f(x) - y) ** 2, 0) / D.length;
    const make = () => {
      const r = dice(seed), dots = (o) => Array.from({ length: 14 }, (_, k) => { const x = clamp(((k + o + (r() - 0.5) * 0.7) / 14) * 5, 0.05, 4.95); return [x, truth(x) + 0.25 * r.normal()]; });
      seen = dots(0.5);
      fresh2 = dots(0.5);
      const f = fit(seen);
      fits = Array.from({ length: 14 }, (_, d) => ({ f: f(d), seen: cost(f(d), seen), never: cost(f(d), fresh2) }));
    };
    const draw = () => {
      live.clear();
      const F = fits[deg], a = axes(live, { ...(S ? { x: 30, y: 30, w: 318, h: 210 } : { x: 34, y: 30, w: 350, h: 250 }), xs: [0, 5], ys: [-2, 2], xt: [0, 1, 2, 3, 4, 5], yt: [-2, -1, 0, 1, 2], fmt: (v) => String(v).replace('-', '−') });
      const id = `o${Math.random().toString(36).slice(2)}`;
      live.add('clipPath', { id }, node('rect', { x: a.X(0), y: a.Y(2) - 6, width: a.X(5) - a.X(0), height: a.Y(-2) - a.Y(2) + 12 }));
      const P = Array.from({ length: 401 }, (_, k) => { const x = (5 * k) / 400; return [a.X(x), clamp(a.Y(F.f(x)), -400, 900)]; });
      live.group({ 'clip-path': `url(#${id})` }).path(path(P), { color: C.teal, w: 3.5 });
      if (show) fresh2.forEach((d) => live.circle(a.X(d[0]), a.Y(clamp(d[1], -2, 2)), 5.5, { fill: '#fff', color: C.blue, w: 2.5 }));
      seen.forEach((d) => live.circle(a.X(d[0]), a.Y(clamp(d[1], -2, 2)), 6, { fill: C.ink, color: '#fff', w: 1.5 }));
      live.circle(a.X(0) + 8, 14, 5, { fill: C.ink });
      live.text(a.X(0) + 19, 18, 'dots it learned from', { size: 13 });
      if (show) live.circle(a.X(0) + 172, 14, 4.5, { fill: '#fff', color: C.blue, w: 2.5 }), live.text(a.X(0) + 183, 18, 'dots it never saw', { size: 13, color: C.blue });
      const b = tens(live, { ...(S ? { x: 46, y: 306, w: 300, h: 164 } : { x: 456, y: 30, w: 208, h: 250 }), xs: [0, 13], pow: [-3, 1], marks: [-3, -2, -1, 0, 1], xt: [0, 3, 6, 9, 13], fmt: (v) => String(v + 1), xl: 'knobs of the curve', yl: S ? 'loss' : '' });
      if (!S) live.text(456, 18, 'loss', { size: 13, color: C.ink2 });
      const curve = (key, o) => live.path(path(fits.map((q, d) => [b.X(d), b.Y(q[key])])), o), best = fits.reduce((m, q, d) => (q.never < fits[m].never ? d : m), 0);
      live.line(b.X(deg), b.Y(0), b.X(deg), b.Y(10), { color: C.faint, w: 1.5, dash: '4 5' });
      curve('seen', { w: 3 });
      if (show) curve('never', { color: C.blue, w: 3, dash: '7 6' });
      live.circle(b.X(deg), b.Y(F.seen), 6.5, { fill: C.ink, color: '#fff', w: 2 });
      if (show) {
        live.circle(b.X(deg), b.Y(F.never), 6.5, { fill: '#fff', color: C.blue, w: 2.5 });
        const top = fits.findIndex((q) => q.never > 10);
        if (top > 0) live.arrow(b.X(top) - 3, b.Y(10) + 16, b.X(top) - 3, b.Y(10) - 8, { color: C.blue, w: 2.5 });
        rim(live.text(b.X(best), b.Y(fits[best].never) + (best < 5 ? -14 : 22), 'best', { at: 'middle', size: 13, bold: true, color: C.blue }));
        const high = Math.min(...fits.slice(3, 9).map((q) => b.Y(q.never)));
        rim(live.text(b.X(7), high - 14, 'never seen', { at: 'middle', size: 14, bold: true, color: C.blue }));
      }
      rim(live.text(b.X(6.5), b.Y(fits[6].seen) + 28, 'seen', { at: 'middle', size: 14, bold: true }));
      const num = (v) => (v > 99 ? 'more than 99' : v < 0.0005 ? '0.000' : v < 0.1 ? v.toFixed(3) : v.toFixed(2));
      say(`${deg + 1} knob${deg ? 's' : ''}: loss <b>${num(F.seen)}</b> on dots it saw, <b style="color:${C.blue}">${num(F.never)}</b> on dots it didn’t.${deg === 13 ? ' It hits every dot it saw. A perfect parrot.' : deg === best ? ' This is the best number of knobs.' : ''}`);
    };
    slider(r1, { label: 'Knobs of the curve', min: 1, max: 14, step: 1, value: deg + 1 }, (v) => ((deg = v - 1), draw()));
    button(r2, 'New dots', () => (seed++, make(), draw()));
    const b = button(r2, 'Hide the unseen dots', () => ((show = !show), (b.textContent = show ? 'Hide the unseen dots' : 'Show the unseen dots'), draw()));
    make();
    draw();
  },

  'shake-or-feel': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 500 : 330, g = svg(el, W, H, 'Left, one random shake beside the way straight down. Right, the loss of the walker who feels and of the one who shakes, over 100 tries.');
    const r1 = row(el), r2 = row(el), say = note(el), live = g.group();
    let p = 6, seed = 1;
    const race = () => {
      const n = 2 ** p, r = dice(seed * 977 + p), L = (x) => x.reduce((s, v) => s + v * v, 0) / 2, out = [1];
      let x = Array.from({ length: n }, () => r.normal()), l = L(x);
      x = x.map((v) => v / Math.sqrt(l));
      l = 1;
      for (let k = 0; k < 100; k++) {
        const d = x.map(() => r.normal()), s = (0.1 * Math.hypot(...x)) / Math.hypot(...d), y = x.map((v, i) => v + d[i] * s), m = L(y);
        if (m < l) (x = y), (l = m);
        out.push(l);
      }
      return out;
    };
    const draw = () => {
      live.clear();
      const n = 2 ** p, shook = race(), felt = shook.map((_, k) => 0.81 ** k), part = 1 / Math.sqrt(n);
      // One shake: how much of it goes the right way?
      const x = S ? 90 : 60, y = S ? 50 : 66, len = S ? 150 : 180, ex = x + len * Math.sqrt(1 - part * part), ey = y + len * part;
      live.text(S ? 8 : 20, 20, 'one step, seen from the side', { size: 15, bold: true });
      live.line(x, ey, ex, ey, { color: C.faint, w: 1.5, dash: '4 5' });
      live.arrow(x, y, x, y + len, { color: C.tealSoft, w: 8, head: 20 });
      live.line(x, y, x, ey, { color: C.teal, w: 8 });
      live.arrow(x, y, ex, ey, { color: C.muted, w: 4, head: 13 });
      live.circle(x, y, 9);
      live.text(x, y + len + 20, 'straight down', { at: 'middle', size: 13, color: '#0f766e' });
      live.text(ex + 8, ey + 5, 'a shake', { size: 13, color: C.ink2, bold: true });
      const low = Math.max(y + len * 0.62, ey + 44);
      live.text(x + 18, Math.min(low, y + len - 22), 'the useful part', { size: 13, color: '#0f766e', bold: true });
      live.text(x + 18, Math.min(low, y + len - 22) + 18, `of it: 1 in ${+(1 / part).toFixed(1 / part < 10 ? 1 : 0)}`, { size: 13, color: '#0f766e', bold: true });
      const a = axes(live, { ...(S ? { x: 40, y: 262, w: 306, h: 180 } : { x: 330, y: 44, w: 330, h: 230 }), xs: [0, 100], ys: [0, 1], xt: [0, 50, 100], yt: [0, 0.5, 1], xl: 'tries', yl: 'loss' }), P = (L) => path(L.map((l, k) => [a.X(k), a.Y(l)]));
      live.path(P(shook), { color: C.muted, w: 3.5, dash: '7 6' });
      live.path(P(felt), { color: C.teal, w: 3.5 });
      const end = shook[100], hi = end > 0.75;
      rim(live.text(a.X(98), hi ? a.Y(shook[98]) + 24 : a.Y(shook[70]) - 14, `shakes: ${end < 0.005 ? '0.00' : end.toFixed(end > 0.99 ? 3 : 2)} left`, { at: 'end', size: 14, bold: true, color: C.ink2 }));
      const low2 = shook[60] < 0.4;
      if (!low2) rim(live.text(a.X(24), a.Y(0.07), 'feels the slope: 0.00 left', { size: 14, bold: true, color: '#0f766e' }));
      else live.arrow(a.X(38), a.Y(0.5) + 6, a.X(6) + 4, a.Y(felt[6]), { color: C.teal, w: 1.5, head: 8 }), rim(live.text(a.X(40), a.Y(0.5) + 10, 'feels the slope: 0.00 left', { size: 14, bold: true, color: '#0f766e' }));
      say(`With <b>${n.toLocaleString('en-US')} knobs</b>, 100 shakes leave ${end < 0.005 ? 'almost nothing' : `<b>${end.toFixed(end > 0.99 ? 3 : 2)}</b>`} of the loss. 100 felt steps leave almost nothing, for any number of knobs.`);
    };
    slider(r1, { label: 'How many knobs', min: 1, max: 10, step: 1, value: p, fmt: (v) => (2 ** v).toLocaleString('en-US') }, (v) => ((p = v), draw()));
    button(r2, 'Shake again', () => (seed++, draw()));
    draw();
  },

  'loop-card': (el) => {
    const S = small(el), W = S ? 360 : 680, H = S ? 520 : 370, g = svg(el, W, H, 'Five stations in a ring: take text, bet, measure how wrong, feel the slope, take a small step. Then again.');
    const r1 = row(el), say = note(el), rnd = dice(8), rate = 0.5, NAMES = ['take a handful of text', 'bet on the next token', 'how wrong? one number', 'feel every knob’s slope', 'small step against it'];
    let w = fresh(3), at = 0, n = 0, B, s = new Float64Array(KNOBS), Ls = [loss(w, LESSONS)], info = {}, job = 0, dotAt = null;
    const go = mover(), ring = g.group(), live = g.group();
    const words = (l) => l.x.filter((k) => k >= 0).map((k) => WORDS[k]).join(' ');
    const handful = () => (B = Array.from({ length: 32 }, () => LESSONS[Math.floor(rnd() * LESSONS.length)]));
    // What happens at each station right now, worked out from the Tiny we have.
    const look = () => {
      const l = B.find((q) => words(q).split(' ').length > 2) || B[0];
      slope(w, B, s);
      let big = 0;
      for (const v of s) big = Math.max(big, Math.abs(v));
      info = { read: words(l), next: WORDS[l.y] === '.' ? 'the end' : `“${WORDS[l.y]}”`, p: bets(w, words(l))[l.y], batch: loss(w, B), big };
    };
    const PAGE = [['c2-sgd', 'the spoonful page'], ['c2-tokens', 'the betting page'], ['c2-cross', 'the one-number page'], ['c2-gradient', 'the arrow page'], ['c2-step', 'the step page']].map(([id, t]) => `It lives on <a class="b-ref" data-sec="${id}">${t}</a>.`);
    const LINES = [
      () => `32 small exams, drawn by chance out of ${LESSONS.length}. One of them: after “${info.read}” comes ${info.next}.`,
      () => `After “${info.read}”, Tiny now bets <b>${pct(info.p)}</b> on ${info.next}, which is right.`,
      () => `Minus the log of each right share, averaged over the handful: <b>${info.batch.toFixed(2)}</b>.`,
      () => `${KNOBS.toLocaleString('en-US')} slopes at once. The steepest is ${info.big.toFixed(3)}. <b style="color:${C.red}">How is this done so fast? That is chapter 3.</b>`,
      () => `Every knob moves ${rate} times its slope, the other way. The biggest move is ${(rate * info.big).toFixed(3)}. Then back to the start.`,
    ];
    const cw = S ? 280 : 216, ch = S ? 44 : 50, C0 = S ? NAMES.map((_, k) => [156, 28 + k * 64]) : [[340, 32], [566, 146], [500, 330], [180, 330], [114, 146]];
    const spot = (t) => { const i = Math.floor(t) % 5, k = t - Math.floor(t), [a, b] = [C0[i], C0[(i + 1) % 5]]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
    const draw = () => {
      ring.clear();
      live.clear();
      if (S) {
        for (let k = 0; k < 4; k++) ring.arrow(156, 50 + k * 64, 156, 69 + k * 64, { color: C.muted, w: 2.5, head: 9 });
        ring.path(`M${156 + cw / 2} 284H334V28H${156 + cw / 2 + 12}`, { color: C.muted, w: 2.5 });
        ring.arrow(320, 28, 156 + cw / 2 + 3, 28, { color: C.muted, w: 2.5, head: 9 });
      } else {
        const J = [[446, 40, 540, 40, 560, 117], [578, 175, 580, 240, 548, 300], [388, 330, 340, 330, 292, 330], [132, 300, 100, 240, 102, 175], [120, 117, 140, 40, 234, 40]];
        for (const [x0, y0, cx, cy, x1, y1] of J) { ring.path(`M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`, { color: C.faint, w: 3 }); const a = Math.atan2(y1 - cy, x1 - cx); ring.arrow(x1 - Math.cos(a) * 4, y1 - Math.sin(a) * 4, x1 + Math.cos(a) * 4, y1 + Math.sin(a) * 4, { color: C.muted, w: 3, head: 12 }); }
      }
      NAMES.forEach((t, k) => {
        const [x, y] = C0[k], on = k === at, b = ring.group({ style: 'cursor:pointer' });
        b.rect(x - cw / 2, y - ch / 2, cw, ch, { r: 11, fill: on ? C.teal : '#fff', color: on ? C.teal : '#d4d4d8', w: 1.5 });
        b.circle(x - cw / 2 + 20, y, 11, { fill: on ? '#fff' : C.wash });
        b.text(x - cw / 2 + 20, y + 5, k + 1, { at: 'middle', size: 13, bold: true, color: on ? C.teal : C.ink2 });
        b.text(x - cw / 2 + 38, y + 5, t, { size: 14, color: on ? '#fff' : C.ink, bold: on });
        if (k === 3) b.circle(x + cw / 2 - 3, y - ch / 2 + 3, 7, { fill: C.red, color: '#fff', w: 2 });
        b.el.addEventListener('click', () => (halt(), (dotAt = null), (at = k), draw()));
      });
      if (dotAt != null) { const [x, y] = spot(dotAt); if (!S) ball(ring, x, y, { r: 7 }); }
      const top = n > 10 ? n : 10, a = axes(live, S ? { x: 40, y: 372, w: 304, h: 100, xs: [0, top], ys: [0, 5], xt: [0, top], yt: [0, 2, 4], xl: 'times round' } : { x: 236, y: 134, w: 208, h: 104, xs: [0, top], ys: [0, 5], xt: [0, top], yt: [0, 2, 4], xl: 'times round' });
      live.line(a.X(0), a.Y(Math.log(WORDS.length)), a.X(top), a.Y(Math.log(WORDS.length)), { color: C.muted, w: 1.5, dash: '5 5' });
      live.path(path(Ls.map((l, k) => [a.X(k), a.Y(l)])), { color: C.teal, w: 3 });
      live.circle(a.X(n), a.Y(Ls[n]), 5.5, { fill: C.teal });
      const mid = S ? 40 : 236;
      live.text(mid, S ? 352 : 112, `${n} times round, loss ${Ls[n].toFixed(2)}`, { size: 15, bold: true });
      rim(live.text(a.X(top) - 2, a.Y(Math.log(WORDS.length)) + 17, 'knowing nothing', { at: 'end', size: 12, color: C.muted }));
      say(`${LINES[at]()} ${PAGE[at]}`);
    };
    const learn = () => { slope(w, B, s); for (let i = 0; i < KNOBS; i++) w[i] -= rate * s[i]; n++; Ls.push(loss(w, LESSONS)); handful(); };
    const halt = () => (go.stop(), cancelAnimationFrame(job));
    button(r1, 'Go round once', () => {
      halt();
      look();
      let done = false;
      go(4500, (_, k) => {
        const t = Math.min(4.999, k * 5);
        dotAt = t;
        at = Math.floor(t + 0.35) % 5;
        if (t > 4.6 && !done) (done = true), learn(), look();
        draw();
      }, () => { if (!done) learn(), look(); dotAt = null; at = 0; draw(); });
    });
    button(r1, 'Go round 200 times', () => {
      halt();
      dotAt = null;
      let left = 200;
      const tick = () => { for (let k = 0; k < 2 && left > 0; k++, left--) learn(); look(); draw(); if (left > 0) job = requestAnimationFrame(tick); };
      tick();
    });
    button(r1, 'Start over', () => (halt(), (w = fresh(3)), (n = 0), (at = 0), (dotAt = null), (Ls = [loss(w, LESSONS)]), handful(), look(), draw()));
    handful();
    look();
    draw();
    return halt;
  },
};
