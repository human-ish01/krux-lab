// Hand Lab: open a live, simulated Unitree G1 with your hands.
// Physics is always on. The robot stands because its 29 motors aim for the
// 'stand' pose; everything you do here changes the view, never fakes the body.

import * as THREE from 'three';
import { loadSim } from '../sim/sim.js';
import { RobotView } from '../render/robot.js';
import { PhysicsSound } from '../audio/physics-sound.js';
import { LabStage, mjToThree } from './stage.js';
import { HandTracker, Hand } from './hands.js';
import { Exploder, Holo } from './fx.js';
import { Hud } from './hud.js';
import { LabSound } from './sound.js';
import { partInfo } from '../content/parts.js';

const $ = (s) => document.querySelector(s);
const ACCENT = 0x3ee6d5;
const HOVER = 0x6d7dff;

const HAND_LEGEND = [
  ['Point', 'aim', 'aim'],
  ['Pinch', 'pick a part', 'tap'],
  ['Pinch + drag', 'turn', 'turn'],
  ['Two pinches', 'zoom', 'zoom'],
  ['Hold a fist', 'pull apart', 'fist'],
  ['Hold open palm', 'stand up again', 'palm'],
];
const MOUSE_LEGEND = [
  ['Drag', 'turn', 'turn'],
  ['Wheel', 'zoom', 'zoom'],
  ['Click', 'pick a part', 'tap'],
  ['E', 'pull apart', 'fist'],
  ['R', 'stand up again', 'palm'],
  ['M', 'sound', 'm'],
];

async function boot() {
  const stage = new LabStage($('#stage'));
  const status = document.querySelector('[data-t="load"]');
  let sim;
  try {
    sim = await loadSim((p, msg) => (status.textContent = `${msg}… ${Math.round(p * 100)}%`));
  } catch (e) {
    status.textContent = 'The physics engine did not load: ' + (e?.message || e);
    return;
  }

  // --- the robot: physics body + its drawing ------------------------------------------------
  const stand = sim.keyCtrl('stand');
  sim.reset('stand');
  sim.controllers.add((s) => s.setTargets(stand));
  const robot = new RobotView(sim, sim.d);
  for (const p of robot.parts) {
    const mt = p.mesh.material; // a darker, more metallic finish for the dark room
    const light = mt.color.r > 0.3;
    mt.color.set(light ? 0xb9c0c9 : 0x15171b);
    mt.metalness = light ? 0.85 : 0.5;
    mt.roughness = light ? 0.26 : 0.38;
  }
  stage.world.add(robot.group);
  const exploder = new Exploder(sim, robot, stage.world);
  const holo = new Holo(robot, stage.world);
  const hud = new Hud(sim);
  const sound = new LabSound();
  const physicsSound = new PhysicsSound(sound, sim);
  const video = $('#video');
  const tracker = new HandTracker(video);

  // --- camera rig: orbit around a focus point, eased ----------------------------------------
  const rig = { theta: Math.PI / 2 - 0.55, phi: 1.32, radius: 3.6, target: new THREE.Vector3(0, 0.75, 0) };
  const goal = { theta: rig.theta, phi: rig.phi, radius: 3.0 };
  let prevTheta = rig.theta;
  let prevRadius = rig.radius;
  const focusPoint = () => {
    if (selected != null) return mjToThree(exploder.drawnPoint(selected));
    const c = sim.com();
    return new THREE.Vector3(c[0], 0.72 + (exploder.e || 0) * 0.15, -c[1]);
  };
  const updateRig = (dt) => {
    const k = 1 - Math.exp(-dt * 7);
    rig.theta += (goal.theta - rig.theta) * k;
    rig.phi += (goal.phi - rig.phi) * k;
    rig.radius += (goal.radius - rig.radius) * k;
    rig.target.lerp(focusPoint(), 1 - Math.exp(-dt * 4));
    const s = new THREE.Vector3().setFromSphericalCoords(rig.radius, rig.phi, rig.theta);
    stage.camera.position.copy(rig.target).add(s);
    stage.camera.lookAt(rig.target);
    const spin = (rig.theta - prevTheta) / Math.max(dt, 1e-3);
    const zoom = (rig.radius - prevRadius) / Math.max(dt, 1e-3);
    prevTheta = rig.theta;
    prevRadius = rig.radius;
    sound.setMotion(spin, zoom, rig.radius);
  };
  const turn = (dx, dy) => {
    goal.theta -= dx;
    goal.phi = Math.min(1.62, Math.max(0.3, goal.phi - dy));
  };
  const zoomBy = (f) => (goal.radius = Math.min(8, Math.max(0.45, goal.radius * f)));

  // --- picking -----------------------------------------------------------------------------
  const raycaster = new THREE.Raycaster();
  const pickAt = (sx, sy) => {
    const ndc = new THREE.Vector2((sx / innerWidth) * 2 - 1, -(sy / innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, stage.camera);
    const hit = raycaster.intersectObjects(robot.pickables(), false)[0];
    return hit ? hit.object.userData.body : null;
  };
  let selected = null;
  const hovered = new Set();
  const paintHighlights = (hoverNow) => {
    for (const b of hovered) if (!hoverNow.has(b) && b !== selected) robot.unhighlight(b);
    for (const b of hoverNow) if (b !== selected) robot.highlight(b, HOVER, 0.35);
    hovered.clear();
    hoverNow.forEach((b) => hovered.add(b));
  };
  const select = (body) => {
    if (body === selected) return;
    if (selected != null) robot.unhighlight(selected);
    selected = body;
    holo.show(body);
    hud.openCard(body);
    if (body != null) {
      robot.highlight(body, ACCENT, 0.12);
      goal.radius = Math.min(goal.radius, 1.9);
      sound.play('select');
    } else {
      goal.radius = Math.max(goal.radius, 2.8);
      sound.play('deselect');
    }
  };
  hud.onClose = () => select(null);

  const toggleExplode = () => {
    const open = exploder.toggle();
    sound.play(open ? 'explode' : 'assemble');
    stage.burst();
    if (open) goal.radius = Math.max(goal.radius, 3.6);
    hud.toast(open ? 'Pulled apart. Only the drawing moved: the physics body is still whole and standing.' : 'Back together.', 3200);
  };
  const standUp = () => {
    sim.reset('stand');
    sound.play('reset');
    stage.burst();
    hud.toast('Reset to standing. Motors take over again.');
  };

  // --- mouse (always on) ----------------------------------------------------------------------
  const mouse = { x: -1, y: -1, down: false, moved: 0, lx: 0, ly: 0, active: false };
  const el = stage.renderer.domElement;
  el.addEventListener('pointerdown', (e) => {
    Object.assign(mouse, { down: true, moved: 0, lx: e.clientX, ly: e.clientY });
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', (e) => {
    Object.assign(mouse, { x: e.clientX, y: e.clientY, active: true });
    if (!mouse.down) return;
    const dx = e.clientX - mouse.lx;
    const dy = e.clientY - mouse.ly;
    mouse.moved += Math.abs(dx) + Math.abs(dy);
    mouse.lx = e.clientX;
    mouse.ly = e.clientY;
    turn(dx * 0.006, dy * 0.005);
  });
  el.addEventListener('pointerup', (e) => {
    mouse.down = false;
    if (mouse.moved < 5) select(pickAt(e.clientX, e.clientY));
  });
  el.addEventListener('pointerleave', () => (mouse.active = false));
  el.addEventListener('wheel', (e) => (e.preventDefault(), zoomBy(Math.exp(e.deltaY * 0.0012))), { passive: false });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') select(null);
    else if (e.key === 'e' || e.key === 'E') toggleExplode();
    else if (e.key === 'r' || e.key === 'R') standUp();
    else if (e.key === 'm' || e.key === 'M') {
      sound.setEnabled(!sound.enabled);
      hud.toast(sound.enabled ? 'Sound on' : 'Sound off');
    }
  });

  // --- hands ------------------------------------------------------------------------------
  const active = new Set(); // gestures happening now, for the legend
  let zoomPrev = null;
  const handFrame = (dt, now) => {
    const hands = tracker.present();
    active.clear();
    const pinching = hands.filter((h) => h.pinching);
    for (const h of tracker.hands.values()) {
      const s = (h.g ||= { was: false, pinchWas: false, t0: 0, sx: 0, sy: 0, moved: 0, lx: 0, ly: 0, cancel: false, fistT: 0, latched: false, palmT: 0 });
      if (h.present !== s.was) sound.play(h.present ? 'hand-in' : 'hand-out');
      s.was = h.present;
      if (!h.present) {
        s.pinchWas = false;
        continue;
      }
      active.add('aim');
      const x = h.cursor.x;
      const y = h.cursor.y;
      // pinch start / drag / release
      if (h.pinching && !s.pinchWas) {
        Object.assign(s, { t0: now, sx: x, sy: y, lx: x, ly: y, moved: 0, cancel: false });
        sound.play('pinch');
      }
      if (h.pinching) {
        s.moved = Math.max(s.moved, Math.hypot(x - s.sx, y - s.sy));
        if (pinching.length === 1 && s.moved > 0.025) {
          turn((x - s.lx) * 4.2, (y - s.ly) * 2.6);
          active.add('turn');
        }
        if (pinching.length > 1) s.cancel = true;
        s.lx = x;
        s.ly = y;
      }
      if (!h.pinching && s.pinchWas) {
        sound.play('release');
        if (!s.cancel && now - s.t0 < 450 && s.moved < 0.03) {
          select(pickAt(x * innerWidth, y * innerHeight));
          active.add('tap');
        }
      }
      s.pinchWas = h.pinching;
      // fist held: pull apart / put back
      if (h.fist && !s.latched) {
        s.fistT += dt;
        active.add('fist');
        if (Math.floor(s.fistT * 10) !== Math.floor((s.fistT - dt) * 10)) sound.play('charge', s.fistT / 0.7);
        if (s.fistT >= 0.7) {
          s.latched = true;
          toggleExplode();
        }
      } else if (!h.fist) {
        s.fistT = 0;
        s.latched = false;
      }
      // open palm held still: stand back up (only needed after a fall)
      if (h.open && sim.fallen()) {
        s.palmT += dt;
        active.add('palm');
        if (s.palmT > 1.2) {
          s.palmT = 0;
          standUp();
        }
      } else s.palmT = 0;
    }
    // two hands pinching: zoom by how far apart they are
    if (pinching.length >= 2) {
      const [a, b] = pinching;
      const d = Math.hypot((a.cursor.x - b.cursor.x) * innerWidth, (a.cursor.y - b.cursor.y) * innerHeight);
      if (zoomPrev) zoomBy(zoomPrev / Math.max(20, d));
      zoomPrev = d;
      active.add('zoom');
    } else zoomPrev = null;
    return hands;
  };

  // --- main loop -----------------------------------------------------------------------------
  const timer = new THREE.Timer();
  let fps = 60;
  const slow = [];
  let teleT = 0;
  let lastHoverKey = '';
  let started = false;
  const loop = (now) => {
    requestAnimationFrame(loop);
    timer.update(now);
    const raw = timer.getDelta();
    const dt = Math.min(raw, 0.05);
    if (raw > 0) fps += (1 / raw - fps) * 0.05;
    if (started && !document.hidden && raw < 0.5) {
      slow.push(raw);
      if (slow.length >= 120) {
        const med = slow.sort((a, b) => a - b)[60];
        slow.length = 0;
        if (med > 0.025 && (stage.quality ?? 2) > 0) stage.degrade();
      }
    }
    sim.advance(dt);
    robot.update();
    exploder.apply(dt);
    holo.update(dt, stage.time);

    tracker.update(now);
    const hands = started ? handFrame(dt, now) : [];
    updateRig(dt);
    stage.scene.updateMatrixWorld();

    // hover: under each hand cursor, and under the mouse when no hand is up
    const cursors = [];
    const hoverNow = new Set();
    for (const h of hands) {
      const sx = h.cursor.x * innerWidth;
      const sy = h.cursor.y * innerHeight;
      const b = pickAt(sx, sy);
      if (b != null) hoverNow.add(b);
      const charge = h.fist && !h.g?.latched ? Math.min(1, (h.g?.fistT || 0) / 0.7) : 0;
      cursors.push({
        x: sx,
        y: sy,
        pinch: h.pinch,
        pinching: h.pinching,
        charge,
        label: b != null ? partInfo(sim.bodyNames[b]).title : '',
        hint: b != null && b !== selected ? 'pinch to open' : h.open && sim.fallen() ? 'hold to stand up' : '',
      });
    }
    if (!hands.length && mouse.active && !mouse.down) {
      const b = pickAt(mouse.x, mouse.y);
      if (b != null) hoverNow.add(b);
      el.style.cursor = b != null ? 'pointer' : 'grab';
    }
    const key = [...hoverNow].sort().join(',');
    if (key !== lastHoverKey && hoverNow.size) sound.play('hover', ([...hoverNow][0] % 7) / 7);
    lastHoverKey = key;
    paintHighlights(hoverNow);
    hud.lightLegend(active);

    // leader line from the selected part to its card
    let leader = null;
    if (selected != null) {
      const p = mjToThree(exploder.drawnPoint(selected)).project(stage.camera);
      if (p.z < 1) leader = { from: [((p.x + 1) / 2) * innerWidth, ((1 - p.y) / 2) * innerHeight] };
    }
    hud.draw({ cursors, leader, t: stage.time });
    hud.updateCard();
    if (tracker.ready) {
      hud.drawCam(hands, video);
      const tag = document.querySelector('.cam-tag');
      tag.classList.toggle('live', hands.length > 0);
      document.querySelector('[data-t="hands"]').textContent = hands.length ? `${hands.length} hand${hands.length > 1 ? 's' : ''} · ${tracker.ms.toFixed(0)} ms` : 'Show your hand';
    }
    teleT += dt;
    if (teleT > 0.1) {
      teleT = 0;
      let effort = 0;
      for (let a = 0; a < sim.m.nu; a++) effort += Math.min(1, Math.abs(sim.torque(a)) / Math.max(1e-6, sim.forceLimit(a)));
      const fallen = sim.fallen();
      hud.telemetry({
        state: fallen ? 'Fallen' : exploder.e > 0.01 ? 'Standing · apart' : 'Standing',
        bad: fallen,
        height: sim.pelvisHeight(),
        time: sim.time,
        effort: effort / sim.m.nu,
        fps,
      });
    }
    physicsSound.update(dt);
    stage.render(dt, rig.target);
  };
  requestAnimationFrame(loop);
  window.lab = { Hand, sim, stage, robot, exploder, hud, tracker, sound, select, toggleExplode, rig, goal };

  // --- start gate -----------------------------------------------------------------------------
  status.textContent = 'Ready.';
  const goCam = $('#go-cam');
  const goMouse = $('#go-mouse');
  goCam.disabled = goMouse.disabled = false;
  const begin = (legend) => {
    started = true;
    sound.start();
    $('#gate').classList.add('gone');
    hud.legend(legend);
  };
  goMouse.onclick = () => begin(MOUSE_LEGEND);
  goCam.onclick = async () => {
    goCam.disabled = goMouse.disabled = true;
    try {
      await tracker.start((m) => (status.textContent = m));
      $('#cam').classList.remove('hidden');
      begin(HAND_LEGEND);
      hud.toast(`Hand tracking on (${tracker.delegate}). Raise a hand.`, 3000);
    } catch (e) {
      console.error(e);
      status.textContent = `Camera or hand model failed: ${e?.message || e}. You can still use the mouse.`;
      goMouse.disabled = false;
    }
  };
}

boot();
