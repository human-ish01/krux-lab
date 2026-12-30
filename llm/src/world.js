// The film's other 3D sets share one camera and one renderer. Only one set is
// lit at a time; `show` cuts to it and `shot` moves the camera.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ease, FOV, inside } from './kit.js';
import { towerSet } from './sets/tower.js';
import { cubesSet } from './sets/cubes.js';
import { mark1Set } from './sets/mark1.js';
import { trioSet } from './sets/trio.js';
import { bowlSet } from './sets/bowl.js';
import { chipSet } from './sets/chip.js';
import { peaksSet } from './sets/peaks.js';
import { oddsSet } from './sets/odds.js';
import { tinySet } from './sets/tiny.js';
import { pairSet } from './sets/pair.js';
import { forestSet } from './sets/forest.js';
import { orbitSet } from './sets/orbit.js';
import { citySet } from './sets/city.js';
import { duelSet } from './sets/duel.js';
import { shadowSet } from './sets/shadow.js';
import { wormSet } from './sets/worm.js';
import { railSet } from './sets/rail.js';
import { doorsSet } from './sets/doors.js';
import { phoneSet } from './sets/phone.js';
import { roomSet } from './sets/room.js';
import { boardSet } from './sets/board.js';
import { earthSet } from './sets/earth.js';
import { bikeSet } from './sets/bike.js';
import { hallSet } from './sets/hall.js';
import { winterSet } from './sets/winter.js';
import { townSet } from './sets/town.js';
import { theatreSet } from './sets/theatre.js';
import { moonSet } from './sets/moon.js';
import { liftSet } from './sets/lift.js';
import { wallSet } from './sets/wall.js';
import { slidesSet } from './sets/slides.js';
import { bedroomSet } from './sets/bedroom.js';
import { hotelSet } from './sets/hotel.js';
import { flapSet } from './sets/flap.js';
import { glassSet } from './sets/glass.js';
import { nearSet } from './sets/near.js';
import { studySet } from './sets/study.js';
import { racksSet } from './sets/racks.js';
import { boothSet } from './sets/booth.js';
import { exchangeSet } from './sets/exchange.js';
import { darkroomSet } from './sets/darkroom.js';

const MAKE = { tower: towerSet, cubes: cubesSet, mark1: mark1Set, trio: trioSet, bowl: bowlSet, chip: chipSet, peaks: peaksSet, odds: oddsSet, tiny: tinySet, pair: pairSet, forest: forestSet, orbit: orbitSet, city: citySet, duel: duelSet, shadow: shadowSet, worm: wormSet, rail: railSet, doors: doorsSet, phone: phoneSet, room: roomSet, board: boardSet, earth: earthSet, bike: bikeSet, hall: hallSet, winter: winterSet, town: townSet, theatre: theatreSet, moon: moonSet, lift: liftSet, wall: wallSet, slides: slidesSet, bedroom: bedroomSet, hotel: hotelSet, flap: flapSet, glass: glassSet, near: nearSet, study: studySet, racks: racksSet, booth: boothSet, exchange: exchangeSet, darkroom: darkroomSet };

export function createWorld(host, { onChange = () => {}, sfx = () => {} } = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, logarithmicDepthBuffer: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.outputColorSpace = THREE.SRGBColorSpace;
  R.localClippingEnabled = true;
  host.appendChild(R.domElement);
  const env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(FOV, 1, 1, 600);
  const ctl = new OrbitControls(cam, R.domElement);
  ctl.enableDamping = true;
  ctl.maxPolarAngle = Math.PI / 2;

  const layer = document.createElement('div');
  layer.className = 'rig-tags';
  host.appendChild(layer);
  const tip = document.createElement('div');
  tip.className = 'rig-tip';
  host.appendChild(tip);

  const stats = { flips: 0, turns: 0 };
  const changed = () => onChange();
  const sets = {};
  let cur = null, name = null, move = null, running = false, last = 0, raf = 0, lastShot = null, hot = [], only = null, room = { w: 1, h: 1 }, seen = { w: 1, h: 1 };

  // A set is built the first time it is needed.
  function get(k) {
    if (sets[k]) return sets[k];
    const scene = new THREE.Scene();
    scene.environment = env;
    scene.environmentIntensity = 0.42;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8178, 0.55));
    const sun = new THREE.DirectionalLight(0xfff4e6, 1.9);
    sun.position.set(-50, 110, 70);
    if (k !== 'cubes') {
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      Object.assign(sun.shadow.camera, { left: -95, right: 95, top: 95, bottom: -70, near: 10, far: 330 });
      sun.shadow.bias = -0.0006;
    }
    scene.add(sun);
    const s = MAKE[k](scene, { changed, stats, R, sfx });
    s.scene = scene;
    s.els = s.tags.map(([text, at, id]) => {
      const el = document.createElement('div');
      el.className = 'rig-tag';
      el.textContent = text;
      el.style.display = 'none';
      layer.appendChild(el);
      return { el, at, id };
    });
    return (sets[k] = s);
  }

  // Never let the camera sink into the ground.
  const above = (p) => ((p.y = Math.max(p.y, cur.floor ? cur.floor(p.x, p.z) : -Infinity)), p);
  function goal(id) {
    const s = (cur.shots[id] || Object.values(cur.shots)[0])(room.w / room.h);
    const d = s.p.clone().sub(s.t);
    if (s.fit) {
      // Pull back until `fit` units of width are in frame, whatever the window shape.
      const need = s.fit / 2 / (Math.tan((FOV * Math.PI) / 360) * (room.w / room.h));
      if (d.length() < need) d.setLength(need);
    }
    return { t: s.t, p: above(s.t.clone().add(d)), ms: s.ms || 1700, zoom: s.zoom };
  }
  function shot(id, instant = false) {
    if (!cur) return;
    lastShot = id;
    const g = goal(id);
    if (instant || reduce) {
      cam.position.copy(g.p);
      ctl.target.copy(g.t);
      move = null;
      return;
    }
    move = { t0: performance.now(), ms: g.ms, p0: cam.position.clone(), q0: ctl.target.clone(), p1: g.p, q1: g.t, zoom: g.zoom };
  }

  // A zoom shrinks the distance by the same share every moment, so things grow at an
  // even pace however far you travel.
  const up = new THREE.Vector3(0, 1, 0), dir0 = new THREE.Vector3(), dir1 = new THREE.Vector3();
  function fly(m, e) {
    dir0.copy(m.p0).sub(m.q0);
    dir1.copy(m.p1).sub(m.q1);
    const d0 = dir0.length(), d1 = dir1.length(), d = d0 * Math.pow(d1 / d0, e);
    const s = Math.abs(d0 - d1) < 1e-6 ? e : (d0 - d) / (d0 - d1);
    ctl.target.lerpVectors(m.q0, m.q1, s);
    dir0.normalize().lerp(dir1.normalize(), e).normalize();
    cam.position.copy(ctl.target).addScaledVector(dir0, d);
  }

  // A cut: start a little further out and push in, like a camera operator would.
  function cut(id) {
    if (!cur) return;
    shot(id, true);
    if (reduce) return;
    const g = goal(id), from = g.t.clone().add(g.p.clone().sub(g.t).multiplyScalar(1.16));
    cam.position.copy(from);
    move = { t0: performance.now(), ms: 2600, p0: from.clone(), q0: g.t.clone(), p1: g.p, q1: g.t };
  }

  function show(k) {
    if (k === name) return;
    if (cur) cur.els.forEach((e) => (e.el.style.display = 'none'));
    name = k;
    cur = k ? get(k) : null;
    move = null;
    tip.classList.remove('on');
    host.classList.toggle('full', !!cur?.full);
    if (!cur) return (running = false);
    if (!cur.full && sharp < 1) R.setPixelRatio(most()), (sharp = 1);
    slow = calm = 0;
    cam.near = cur.near;
    cam.far = cur.far;
    cam.updateProjectionMatrix();
    ctl.minDistance = 0.04;
    ctl.maxDistance = cur.far * 0.5;
    fit();
    if (!running) {
      running = true;
      last = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    }
  }

  // ---------- touching things ----------
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), cv = R.domElement;
  const hit = (e) => {
    if (!cur?.pick && !cur?.touch) return null;
    const r = cv.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, (-(e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, cam);
    if (cur.touch) return cur.touch(ray);
    for (const h of ray.intersectObjects(cur.pick, true)) {
      let o = h.object, vis = true;
      while (o && !o.userData.kind) o = o.parent;
      for (let p = o; p; p = p.parent) vis = vis && p.visible;
      if (o && vis) return o.userData;
    }
    return null;
  };
  let drag = null, down = null;
  cv.addEventListener('pointerdown', (e) => {
    const u = hit(e);
    down = [e.clientX, e.clientY, u];
    // Something that slides along under the finger, or under the mouse.
    if (u?.kind === 'slide') {
      drag = { slide: true };
      ctl.enabled = false;
      cv.setPointerCapture(e.pointerId);
      return cur.slide(u.at, 'down');
    }
    if (u?.kind === 'knob') {
      drag = { u, y: e.clientY, v: cur.valueOf(u) };
      ctl.enabled = false;
      cv.setPointerCapture(e.pointerId);
    }
  });
  cv.addEventListener('pointermove', (e) => {
    if (drag?.slide) {
      const u = hit(e);
      return u?.kind === 'slide' && cur.slide(u.at, 'drag');
    }
    if (drag) return cur.grab(drag.u, drag.y - e.clientY, drag.v);
    if (e.pointerType !== 'mouse') return;
    const u = hit(e);
    if (u?.kind === 'slide') cur.slide(u.at, 'over');
    cv.style.cursor = u ? 'pointer' : 'grab';
    cur?.hover?.(u);
  });
  cv.addEventListener('pointerup', (e) => {
    if (!drag && down?.[2] && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) {
      const go = cur.click?.(down[2]);
      if (go) shot(go);
    }
    drag = down = null;
    ctl.enabled = true;
  });
  cv.addEventListener(
    'wheel',
    (e) => {
      const u = hit(e);
      if (u?.kind !== 'knob') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      cur.grab(u, (e.deltaY < 0 ? 1 : -1) / 0.3, cur.valueOf(u));
    },
    { passive: false, capture: true },
  );

  // ---------- loop ----------
  function frame(now) {
    if (!running || !cur) return (running = false);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    if (cur.full) pace(now - last), settle(dt);
    last = now;
    cur.tick(dt, reduce, cam);
    if (move) {
      const k = Math.min(1, (now - move.t0) / move.ms), e = ease(k);
      if (move.zoom) fly(move, e);
      else {
        cam.position.lerpVectors(move.p0, move.p1, e);
        ctl.target.lerpVectors(move.q0, move.q1, e);
      }
      if (k >= 1) move = null;
    }
    ctl.update();
    above(cam.position);
    R.render(cur.scene, cam);
    const w = host.clientWidth, h = host.clientHeight;
    for (const t of cur.els) {
      const p = t.at();
      if (!p || (only && !only.includes(t.id))) {
        t.el.style.display = 'none';
        continue;
      }
      p.project(cam);
      const out = p.z > 1 || Math.abs(p.x) > 1.02 || Math.abs(p.y) > 1.02;
      t.el.style.display = out ? 'none' : '';
      t.el.style.left = inside(((p.x + 1) / 2) * w, w, t.el) + 'px';
      t.el.style.top = ((1 - p.y) / 2) * h + 'px';
      t.el.classList.toggle('hot', hot.includes(t.id));
    }
    raf = requestAnimationFrame(frame);
  }
  // Most sets sit in the space the cards leave free. A `full` set fills the whole window,
  // cards on top, and is still framed for the free part. `room` is that free part.
  function free() {
    const w = host.clientWidth, h = host.clientHeight, b = document.body.classList;
    if (!cur?.full || b.contains('quiet') || b.contains('flashing')) return { w, h };
    const top = (id) => document.getElementById(id)?.getBoundingClientRect(), card = top('dialogue'), side = b.contains('has-panels') && top('panels');
    if (w >= 900) return { w: side?.width ? Math.max(w * 0.4, side.left - 8) : w, h };
    return { w, h: Math.max(h * 0.3, Math.min(card?.height ? card.top : h, side?.height ? side.top : h) - 8) };
  }
  function aim() {
    const w = host.clientWidth, h = host.clientHeight;
    cam.aspect = seen.w / seen.h;
    // The dialogue card covers the bottom of the picture, so aim everything a little higher.
    cam.setViewOffset(seen.w, seen.h, 0, Math.round(Math.min(90, seen.h * 0.095)), w, h);
  }
  function fit() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    R.setSize(w, h, false);
    const was = room.w / room.h;
    room = free();
    seen = { ...room };
    aim();
    if (cur && lastShot && Math.abs(was - room.w / room.h) > 0.02) shot(lastShot);
  }
  // When a panel slides in, slide the picture over with it.
  function settle(dt) {
    const f = free(), was = room.w / room.h, k = reduce ? 1 : Math.min(1, dt * 5);
    if (Math.abs(f.w - room.w) + Math.abs(f.h - room.h) > 2) {
      room = f;
      if (lastShot && Math.abs(was - f.w / f.h) > 0.02) shot(lastShot);
    }
    if (Math.abs(seen.w - room.w) + Math.abs(seen.h - room.h) < 0.5) return;
    seen.w += (room.w - seen.w) * k;
    seen.h += (room.h - seen.h) * k;
    aim();
  }
  // Heavy sets give up sharpness, a step at a time, before they give up smoothness.
  let sharp = 1, slow = 0, calm = 0;
  const most = () => Math.min(devicePixelRatio, 2);
  function pace(ms) {
    if (api.steady || ms > 400) return;
    slow = slow * 0.94 + ms * 0.06;
    if (++calm < 50 || slow < 30 || sharp < 0.45) return;
    sharp *= 0.8;
    calm = 0;
    R.setPixelRatio(most() * sharp);
  }
  new ResizeObserver(fit).observe(host);
  fit();

  const api = {
    stats,
    show,
    shot,
    cut,
    get name() {
      return name;
    },
    // ids to highlight, and optionally the only labels to show ([] shows none)
    emphasize(ids = [], show = null) {
      hot = ids;
      only = show;
    },
    // Stop and start drawing without losing the picture.
    pause(on) {
      if (on) running = false;
      else if (cur && !running) {
        running = true;
        last = performance.now();
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(frame);
      }
    },
    labels(on) {
      layer.classList.toggle('off', !on);
    },
    snap() {
      cur?.snap();
    },
    // One frame, right now, whether or not the loop is running. Returns the canvas.
    draw(dt = 0) {
      if (!cur) return R.domElement;
      if (dt) cur.tick(dt, true, cam);
      ctl.update();
      R.render(cur.scene, cam);
      return R.domElement;
    },
    // Push in or pull out from a shot: 1 is the shot itself, 1.2 is a fifth further out.
    dolly(id, far, turn = 0) {
      if (!cur) return;
      const g = goal(id), d = g.p.sub(g.t).multiplyScalar(far).applyAxisAngle(up, turn);
      move = null;
      ctl.target.copy(g.t);
      cam.position.copy(g.t).add(d);
    },
  };
  // world.tower, world.peaks and so on. A set is built the first time someone asks for it.
  for (const k of Object.keys(MAKE)) Object.defineProperty(api, k, { get: () => get(k) });
  return api;
}
