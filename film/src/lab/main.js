// Hand Lab: open a live, simulated Unitree G1 with your hands.
// Physics is always on. The robot stands because its 29 motors aim for a pose;
// every movement here is a new aim sent to those motors, never a posed drawing.
// Pulling apart, the see-through shell and the scan are drawing only, and say so.

import * as THREE from 'three';
import { loadSim } from '../sim/sim.js';
import { Stage, mjToThree } from '../render/stage.js';
import { RobotView } from '../render/robot.js';
import { PhysicsSound } from '../audio/physics-sound.js';
import { partInfo } from '../content/parts.js';
import { HandTracker, Hand } from './hands.js';
import { Exploder, Holo, Inside, Scan, Ripple } from './fx.js';
import { Hud } from './hud.js';
import { LabSound } from './sound.js';
import { SnapListener } from './snap.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const TEAL = 0x0d9488;
const HOVER = 0x52525b;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

const LEGENDS = {
  hand: {
    explore: [['Point', 'aim', 'aim'], ['Pinch', 'pick / press', 'tap'], ['Pinch + drag', 'turn', 'turn'], ['Two pinches', 'zoom', 'zoom'], ['Hold a fist', 'pull apart', 'fist']],
    inside: [['Pinch', 'pick a part', 'tap'], ['Pinch + drag', 'turn', 'turn'], ['Two pinches', 'zoom', 'zoom'], ['Hold a fist', 'pull apart', 'fist']],
    drive: [['Raise a hand', 'its arm follows', 'arm'], ['Pinch', 'bend the elbow', 'tap'], ['Open-hand swipe', 'push it', 'swipe'], ['Snap', 'wave', 'snap'], ['Hold open palm', 'reset after a fall', 'palm']],
    scan: [['Pinch + drag', 'turn', 'turn'], ['Two pinches', 'zoom', 'zoom'], ['Hold a fist', 'pull apart', 'fist']],
  },
  mouse: {
    explore: [['Drag', 'turn', 'turn'], ['Wheel', 'zoom', 'zoom'], ['Click', 'pick a part', 'tap'], ['E', 'pull apart', 'fist'], ['1–4', 'modes', 'm']],
    inside: [['Click', 'pick a part', 'tap'], ['Drag', 'turn', 'turn'], ['Wheel', 'zoom', 'zoom'], ['E', 'pull apart', 'fist']],
    drive: [['W', 'wave', 'w'], ['C', 'crouch', 'c'], ['P', 'push', 'swipe'], ['R', 'reset', 'palm'], ['Drag', 'turn', 'turn']],
    scan: [['Drag', 'turn', 'turn'], ['Wheel', 'zoom', 'zoom'], ['E', 'pull apart', 'fist']],
  },
};

async function boot() {
  const stage = new Stage($('#stage'), { alpha: true });
  stage.controls.enabled = false;
  stage.controls.enableDamping = false;
  const status = $('[data-t="load"]');
  let sim;
  try {
    sim = await loadSim((p, msg) => (status.textContent = `${msg} · ${Math.round(p * 100)}%`));
  } catch (e) {
    $('[data-t="load-eyebrow"]').textContent = 'Could not start';
    status.textContent = 'The physics engine did not load: ' + (e?.message || e);
    return;
  }
  const m = sim.m;
  const A = (n) => sim.actuatorId(n);

  // --- motors: one plan, written to the motors before every physics step -------------------
  const stand = sim.keyCtrl('stand');
  const ARM = {};
  for (const s of ['left', 'right']) {
    ARM[s] = { pitch: A(`${s}_shoulder_pitch_joint`), roll: A(`${s}_shoulder_roll_joint`), yaw: A(`${s}_shoulder_yaw_joint`), elbow: A(`${s}_elbow_joint`) };
  }
  const LEG = ['left', 'right'].map((s) => ({ hip: A(`${s}_hip_pitch_joint`), knee: A(`${s}_knee_joint`), ankle: A(`${s}_ankle_pitch_joint`) }));
  const plan = {
    crouch: 0,
    crouchGoal: 0,
    arms: { left: null, right: null }, // {pitch, roll, elbow} goals, or null = back to standing
    cmd: Float64Array.from(stand), // what the motors are aiming for now (eased)
    waveT: -1, // sim time the wave started
  };
  const goalTargets = Float64Array.from(stand);
  sim.reset('stand');
  sim.controllers.add((s, d) => {
    const dt = s.dt;
    plan.crouch += clamp(plan.crouchGoal - plan.crouch, -0.9 * dt, 0.9 * dt);
    goalTargets.set(stand);
    for (const L of LEG) {
      // bend knees by k; hips and ankles share it so the body stays over the feet
      goalTargets[L.hip] = -plan.crouch / 2;
      goalTargets[L.knee] = plan.crouch;
      goalTargets[L.ankle] = -plan.crouch / 2;
    }
    for (const side of ['left', 'right']) {
      const g = plan.arms[side];
      if (!g) continue;
      const J = ARM[side];
      goalTargets[J.pitch] = g.pitch;
      goalTargets[J.roll] = g.roll;
      goalTargets[J.elbow] = g.elbow;
    }
    if (plan.waveT >= 0) {
      const t = s.time - plan.waveT;
      if (t > 4.2) plan.waveT = -1;
      else {
        const J = ARM.right;
        const up = t < 3.6 ? 1 : Math.max(0, 1 - (t - 3.6) / 0.6);
        goalTargets[J.roll] = stand[J.roll] + (-1.3 - stand[J.roll]) * up;
        goalTargets[J.yaw] = stand[J.yaw] + (-1.4 - stand[J.yaw]) * up;
        goalTargets[J.pitch] = stand[J.pitch] * (1 - up);
        goalTargets[J.elbow] = stand[J.elbow] + (0.3 + (t > 0.8 && t < 3.6 ? 0.5 * Math.sin(2 * Math.PI * 1.5 * (t - 0.8)) : 0) - stand[J.elbow]) * up;
      }
    }
    // Every aim eases toward its goal at most 4 rad/s; the legs follow the ramped crouch.
    for (let a = 0; a < s.m.nu; a++) {
      const [lo, hi] = s.jointRange[a];
      const goal = clamp(goalTargets[a], lo, hi);
      plan.cmd[a] += clamp(goal - plan.cmd[a], -4 * dt, 4 * dt);
      d.ctrl[a] = plan.cmd[a];
    }
  });

  // --- the robot and the drawing layers -------------------------------------------------------
  const robot = new RobotView(sim, sim.d);
  stage.world.add(robot.group);
  const exploder = new Exploder(sim, robot, stage.world);
  const holo = new Holo(robot, stage.world);
  const inside = new Inside(sim, stage.world);
  const scan = new Scan(robot, stage.world);
  const ripple = new Ripple(stage.world);
  const hud = new Hud(sim);
  const sound = new LabSound();
  const physicsSound = new PhysicsSound(sound, sim);
  const video = $('#video');
  const tracker = new HandTracker(video);
  let snap = null;
  let input = 'mouse';
  let mode = 'explore';

  const flash = () => {
    const f = $('#flash');
    f.classList.add('on');
    requestAnimationFrame(() => requestAnimationFrame(() => f.classList.remove('on')));
    const c = sim.com();
    ripple.fire(c[0], c[1]);
  };

  // --- camera rig: orbit around a focus point, eased -----------------------------------------
  const rig = { theta: Math.PI / 2 - 0.55, phi: 1.3, radius: 3.8, target: new THREE.Vector3(0, 0.75, 0) };
  const goal = { theta: rig.theta, phi: rig.phi, radius: 3.0 };
  let prevTheta = rig.theta;
  let prevRadius = rig.radius;
  let selected = null;
  const focusPoint = () => {
    if (selected != null) return mjToThree(exploder.drawnPoint(selected));
    const c = sim.com();
    return new THREE.Vector3(c[0], 0.72 + exploder.e * 0.15, -c[1]);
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
    stage.controls.target.copy(rig.target);
    sound.setMotion((rig.theta - prevTheta) / Math.max(dt, 1e-3), (rig.radius - prevRadius) / Math.max(dt, 1e-3), rig.radius);
    prevTheta = rig.theta;
    prevRadius = rig.radius;
  };
  const turn = (dx, dy) => {
    goal.theta -= dx;
    goal.phi = clamp(goal.phi - dy, 0.3, 1.52);
  };
  const zoomBy = (f) => (goal.radius = clamp(goal.radius * f, 0.5, 8));

  // --- picking -------------------------------------------------------------------------------
  const raycaster = new THREE.Raycaster();
  const pickAt = (sx, sy) => {
    if (scan.fade > 0.6) return null;
    const ndc = new THREE.Vector2((sx / innerWidth) * 2 - 1, -(sy / innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, stage.camera);
    const hit = raycaster.intersectObjects(robot.pickables(), false)[0];
    return hit ? hit.object.userData.body : null;
  };
  const hovered = new Set();
  const paintHighlights = (hoverNow) => {
    for (const b of hovered) if (!hoverNow.has(b) && b !== selected) robot.unhighlight(b);
    for (const b of hoverNow) if (b !== selected) robot.highlight(b, HOVER, 0.25);
    hovered.clear();
    hoverNow.forEach((b) => hovered.add(b));
  };
  const select = (body) => {
    if (body === selected) return;
    if (selected != null) robot.unhighlight(selected);
    selected = body;
    holo.show(body);
    hud.openCard(body, mode === 'inside');
    if (body != null) {
      robot.highlight(body, TEAL, 0.12);
      goal.radius = Math.min(goal.radius, 1.9);
      sound.play('select');
    } else {
      goal.radius = Math.max(goal.radius, 2.8);
      sound.play('deselect');
    }
  };
  hud.onClose = () => select(null);

  // --- actions --------------------------------------------------------------------------------
  const toggleExplode = () => {
    const open = exploder.toggle();
    sound.play(open ? 'explode' : 'assemble');
    flash();
    if (open) goal.radius = Math.max(goal.radius, 3.6);
    hud.toast(open ? '<b>Pulled apart.</b> Only the drawing moved. The physics body is still whole and standing.' : 'Back together.', 3200);
  };
  const reset = () => {
    sim.reset('stand');
    plan.cmd.set(stand);
    plan.crouch = plan.crouchGoal = 0;
    plan.arms.left = plan.arms.right = null;
    plan.waveT = -1;
    sound.play('reset');
    flash();
    hud.toast('<b>Reset.</b> Put back on its feet by the simulator. This robot has no skill for getting up by itself.', 3600);
  };
  const wave = () => {
    if (sim.fallen()) return hud.toast('It has fallen. Reset first.');
    plan.waveT = sim.time;
    sound.play('snap');
    hud.toast('<b>Wave.</b> New aims sent to the right shoulder and elbow motors. Physics does the rest.');
  };
  const crouch = () => {
    plan.crouchGoal = 1.0;
    hud.toast('<b>Crouch.</b> Knees bend 1 radian (57°), slowly, so the feet stay under the body.');
  };
  const tall = () => {
    plan.crouchGoal = 0;
    plan.arms.left = plan.arms.right = null;
  };
  const push = (newtons, dirScreen = 1) => {
    // direction: along the screen's left-right, flattened onto the floor
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(stage.camera.quaternion);
    const dir = new THREE.Vector2(right.x, -right.z).normalize().multiplyScalar(dirScreen);
    sim.shove('torso_link', [dir.x * newtons, dir.y * newtons, 0], 0.1);
    sound.play('push', Math.min(1, newtons / 120));
    flash();
    stage.impact(0.01 + newtons / 8000);
    hud.toast(`<b>Pushed</b> the torso with ${Math.round(newtons)} N for 0.1 s.`);
  };
  const ACTIONS = { wave, crouch, tall, push: () => push(60), shove: () => push(120), reset };
  $$('#actions button').forEach((b) => (b.onclick = () => ACTIONS[b.dataset.act]()));

  // --- modes ----------------------------------------------------------------------------------
  const setMode = (next) => {
    if (next === mode) return;
    mode = next;
    $$('#modes button').forEach((b) => b.classList.toggle('on', b.dataset.mode === mode));
    inside.on = mode === 'inside';
    robot.xray = mode === 'inside';
    for (const part of robot.parts) part.mesh.material.needsUpdate = true; // switching see-through needs a new shader
    scan.on = mode === 'scan';
    $('#layers').classList.toggle('hidden', mode !== 'inside');
    $('#actions').classList.toggle('hidden', mode !== 'drive');
    hud.legend(LEGENDS[input][mode]);
    if (selected != null) hud.openCard(selected, mode === 'inside');
    if (mode !== 'drive') plan.arms.left = plan.arms.right = null;
    sound.play(mode === 'scan' ? 'scan' : 'mode');
    flash();
    const msg = {
      explore: '<b>Explore.</b> Pick any part to see what it is.',
      inside: "<b>Inside.</b> The shell turns see-through. Rings are motors: teal is easy, amber is working hard, red is at the limit. Dots are each part's centre of mass. Turn on Collision shapes to see the simpler shapes the simulator uses when parts touch the floor or each other.",
      drive: '<b>Drive.</b> Raise a hand and its arm follows, through its motors. It can lose balance.',
      scan: "<b>Scan.</b> The robot's surface as points. Drawing only.",
    }[mode];
    hud.toast(msg, mode === 'inside' ? 5200 : 3000);
  };
  $$('#modes button').forEach((b) => (b.onclick = () => setMode(b.dataset.mode)));
  $$('#layers button').forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.dataset.layer;
        inside.layers[k] = !inside.layers[k];
        b.classList.toggle('on', inside.layers[k]);
        sound.play('release');
      }),
  );

  // --- toggles: sound, snap, mirror my room ----------------------------------------------------
  const tSound = $('#t-sound');
  const setSound = (on) => {
    sound.setEnabled(on);
    tSound.classList.toggle('on', on);
  };
  tSound.onclick = () => setSound(!sound.enabled);
  const tSnap = $('#t-snap');
  tSnap.onclick = async () => {
    if (snap?.on) {
      snap.stop();
      tSnap.classList.remove('on');
      $('.snap-meter').classList.add('hidden');
      return;
    }
    try {
      sound.start();
      snap = new SnapListener(sound.ctx);
      await snap.start();
      snap.onSnap = () => {
        sound.play('snap');
        if (mode === 'drive') wave();
        else toggleExplode();
      };
      tSnap.classList.add('on');
      $('.snap-meter').classList.remove('hidden');
      hud.toast('<b>Listening for a snap.</b> A snap pulls the robot apart or puts it back. In Drive, a snap makes it wave.', 3600);
    } catch (e) {
      hud.toast(`Microphone not available: ${e?.message || e}`);
    }
  };
  const tRoom = $('#t-room');
  const pmrem = new THREE.PMREMGenerator(stage.renderer);
  const baseEnv = stage.scene.environment;
  const baseEnvIntensity = stage.scene.environmentIntensity;
  const room = { on: false, tex: null, rt: null, t: 0 };
  const setRoom = (on, quiet = false) => {
    room.on = on;
    tRoom.classList.toggle('on', room.on);
    if (room.on) {
      room.tex ||= new THREE.VideoTexture(video);
      room.tex.mapping = THREE.EquirectangularReflectionMapping;
      room.tex.colorSpace = THREE.SRGBColorSpace;
      stage.scene.environmentIntensity = 1.0;
      if (!quiet) hud.toast('<b>Room light on.</b> Your camera picture lights the robot and shows in its metal.');
    } else {
      stage.scene.environment = baseEnv;
      stage.scene.environmentIntensity = baseEnvIntensity;
      room.rt?.dispose();
      room.rt = null;
    }
  };
  tRoom.onclick = () => setRoom(!room.on);

  // --- camera picker: any video device Chrome can see (a webcam, or a phone app acting as one) ---
  const pick = $('#cam-pick');
  const fillCameraPicker = async () => {
    const cams = await HandTracker.cameras();
    const phone = tracker.deviceId?.startsWith('phone:') ? tracker.deviceId : null;
    pick.innerHTML =
      cams.map((c, i) => `<option value="${c.deviceId}">${(c.label || `Camera ${i + 1}`).replace(/</g, '')}</option>`).join('') +
      (phone ? `<option value="${phone}">Phone over Wi-Fi (${phone.split(':')[1]})</option>` : '') +
      `<option value="__phone__">Phone over Wi-Fi…</option>`;
    pick.value = tracker.deviceId || '';
    pick.classList.remove('hidden');
  };
  pick.onchange = async () => {
    let id = pick.value;
    if (id === '__phone__') {
      id = askPhone();
      if (!id) return fillCameraPicker();
    }
    try {
      await tracker.openCamera(id);
      Object.assign(blank, { t: 0, count: 0, retried: false, was: false });
      await fillCameraPicker();
      try {
        localStorage.setItem('handlab.camera', tracker.deviceId);
      } catch {}
      if (camLook) bg.srcObject = video.srcObject, bg.play().catch(() => {});
      room.tex?.dispose();
      room.tex = null;
      if (room.on) setRoom(true, true);
      hud.toast(tracker.lastError ? `${tracker.lastError} Using ${pick.selectedOptions[0]?.textContent || 'the PC camera'} for now.` : `<b>Camera:</b> ${pick.selectedOptions[0]?.textContent || 'changed'}`, tracker.lastError ? 7000 : 2600);
      tracker.lastError = null;
    } catch (e) {
      hud.toast(`That camera did not open: ${e?.message || e}`);
    }
  };
  // The phone app shows its address on screen, e.g. "WiFi IP 192.168.1.7, Port 4747".
  function askPhone() {
    let last = '';
    try {
      last = localStorage.getItem('handlab.phone') || '';
    } catch {}
    const ans = prompt('The phone camera app shows an address like 192.168.1.7 and a port like 4747. Type it here as IP:PORT', last || '192.168.1.');
    if (!ans) return null;
    const [ip, port = '4747'] = ans.trim().split(':');
    try {
      localStorage.setItem('handlab.phone', `${ip}:${port}`);
    } catch {}
    return `phone:${ip}:${port}`;
  }
  navigator.mediaDevices?.addEventListener?.('devicechange', () => tracker.ready && fillCameraPicker());

  // --- camera look: your room is the world ------------------------------------------------------
  // The 3D canvas becomes see-through, the live webcam fills the screen behind it, the floor
  // disappears (only the robot's shadow stays), and the camera picture lights the metal.
  const bg = $('#bgvideo');
  const coverMap = (mx, my) => {
    // where a point of the (mirrored) camera picture lands on screen with object-fit: cover
    const va = (video.videoWidth || 640) / (video.videoHeight || 480);
    const sa = innerWidth / innerHeight;
    if (sa > va) {
      const h = sa / va; // shown height as a multiple of the screen height
      return { x: mx, y: (my * h - (h - 1) / 2) };
    }
    const w = va / sa;
    return { x: mx * w - (w - 1) / 2, y: my };
  };
  let camLook = false;
  const setCameraLook = (on) => {
    camLook = on;
    document.body.classList.toggle('cam-look', on);
    stage.scene.background = on ? null : new THREE.Color('#f9fafb');
    stage.scene.fog = on ? null : new THREE.Fog(new THREE.Color('#f9fafb'), 7, 22);
    stage.floor.visible = !on;
    stage.pool.visible = !on;
    shadowCatcher.visible = on;
    stage.grade.uniforms.uVignette.value = on ? 0 : 0.06;
    if (on) {
      bg.srcObject = video.srcObject;
      bg.play().catch(() => {});
    }
    tracker.map = on ? coverMap : null;
    if (on) goal.radius = Math.min(goal.radius, 2.6); // closer: the robot should feel present in the room
    setRoom(on, true);
    $('#t-look').classList.toggle('on', on);
  };
  const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShadowMaterial({ opacity: 0.28 }));
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = 0.001;
  shadowCatcher.receiveShadow = true;
  shadowCatcher.visible = false;
  stage.scene.add(shadowCatcher);
  $('#t-look').onclick = () => {
    setCameraLook(!camLook);
    hud.toast(camLook ? '<b>Your room.</b> The robot stands in your camera picture.' : '<b>Studio.</b> The plain lab stage.');
  };
  const updateRoom = (dt) => {
    if (!room.on || video.readyState < 2) return;
    room.t += dt;
    if (room.t < 0.25) return;
    room.t = 0;
    const old = room.rt;
    room.rt = pmrem.fromEquirectangular(room.tex);
    stage.scene.environment = room.rt.texture;
    old?.dispose();
  };

  // --- mouse (always on) -------------------------------------------------------------------------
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
    const k = e.key.toLowerCase();
    if (e.key === 'Escape') select(null);
    else if (k === 'e') toggleExplode();
    else if (k === 'r') reset();
    else if (k === 'm') setSound(!sound.enabled);
    else if (k === 'w') wave();
    else if (k === 'c') (plan.crouchGoal > 0.5 ? tall : crouch)();
    else if (k === 'p') push(e.shiftKey ? 120 : 60);
    else if ('1234'.includes(k) && k) setMode(['explore', 'inside', 'drive', 'scan'][+k - 1]);
  });

  // --- hands ---------------------------------------------------------------------------------------
  const active = new Set();
  let zoomPrev = null;
  let pushCool = 0;
  const uiButtonAt = (x, y) => document.elementFromPoint(x, y)?.closest?.('button:not(:disabled)') || null;
  const handFrame = (dt, now) => {
    const hands = tracker.present();
    active.clear();
    pushCool = Math.max(0, pushCool - dt);
    const pinching = hands.filter((h) => h.pinching);
    const driving = mode === 'drive';
    for (const h of tracker.hands.values()) {
      const s = (h.g ||= { was: false, pinchWas: false, t0: 0, sx: 0, sy: 0, moved: 0, lx: 0, ly: 0, cancel: false, fistT: 0, latched: false, palmT: 0, vx: 0, px: null, btn: null });
      if (h.present !== s.was) sound.play(h.present ? 'hand-in' : 'hand-out');
      s.was = h.present;
      if (!h.present) {
        s.pinchWas = false;
        s.px = null;
        s.age = 0;
        s.btn?.classList.remove('hand-hover');
        s.btn = null;
        h.drives = null;
        continue;
      }
      active.add('aim');
      const x = h.cursor.x;
      const y = h.cursor.y;
      const sx = x * innerWidth;
      const sy = y * innerHeight;
      // which on-screen button is under this hand
      const btn = uiButtonAt(sx, sy);
      if (btn !== s.btn) {
        s.btn?.classList.remove('hand-hover');
        btn?.classList.add('hand-hover');
        if (btn) sound.play('hover', 0.5);
        s.btn = btn;
      }
      // hand speed across the screen (for the push swipe)
      // A jump bigger than 15% of the screen in one frame is a hand re-found, not a swipe.
      if (s.px !== null && Math.abs(x - s.px) < 0.15) s.vx += ((x - s.px) / Math.max(dt, 1e-3) - s.vx) * 0.5;
      else s.vx = 0;
      s.px = x;
      s.age = (s.age || 0) + dt;
      // pinch start / drag / release
      if (h.pinching && !s.pinchWas) {
        Object.assign(s, { t0: now, sx: x, sy: y, lx: x, ly: y, moved: 0, cancel: false });
        sound.play('pinch');
      }
      if (h.pinching) {
        s.moved = Math.max(s.moved, Math.hypot(x - s.sx, y - s.sy));
        if (!driving && !s.btn && pinching.length === 1 && s.moved > 0.025) {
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
          active.add('tap');
          if (s.btn) {
            const b = s.btn;
            b.classList.add('hand-press');
            setTimeout(() => b.classList.remove('hand-press'), 140);
            b.click();
          } else if (!driving) select(pickAt(sx, sy));
        }
      }
      s.pinchWas = h.pinching;
      // drive: this hand moves the robot arm on its side of the screen (like a mirror)
      if (driving && !s.btn) {
        const side = x > 0.5 ? 'left' : 'right';
        const sign = side === 'left' ? 1 : -1;
        const up = clamp(1 - y, 0, 1);
        const out = clamp(Math.abs(x - 0.5) * 2.2, 0, 1);
        plan.arms[side] = {
          pitch: stand[ARM[side].pitch] - up * 2.6,
          roll: stand[ARM[side].roll] + sign * out * 1.5,
          elbow: h.pinching || h.fist ? 1.9 : 0.4,
        };
        h.drives = side;
        active.add('arm');
        // open-hand swipe: a push
        if (h.open && s.age > 0.5 && Math.abs(s.vx) > 2.6 && pushCool === 0 && !sim.fallen()) {
          pushCool = 0.9;
          push(clamp(Math.abs(s.vx) * 32, 40, 150), Math.sign(s.vx));
          active.add('swipe');
        }
      } else h.drives = null;
      // fist held: pull apart / put back (not while driving: a fist bends the elbow there)
      if (!driving && h.fist && !s.latched) {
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
      // open palm held still after a fall: reset
      if (h.open && sim.fallen() && Math.abs(s.vx) < 0.5) {
        s.palmT += dt;
        active.add('palm');
        if (s.palmT > 1.2) {
          s.palmT = 0;
          reset();
        }
      } else s.palmT = 0;
    }
    // a driving hand that left: its arm goes back to standing
    if (driving) {
      const sides = new Set(hands.map((h) => h.drives));
      for (const side of ['left', 'right']) if (!sides.has(side)) plan.arms[side] = null;
    }
    // two hands pinching: zoom by how far apart they are
    if (!driving && pinching.length >= 2) {
      const [a, b] = pinching;
      const d = Math.hypot((a.cursor.x - b.cursor.x) * innerWidth, (a.cursor.y - b.cursor.y) * innerHeight);
      if (zoomPrev) zoomBy(zoomPrev / Math.max(20, d));
      zoomPrev = d;
      active.add('zoom');
    } else zoomPrev = null;
    return hands;
  };

  // --- blank-camera watch: DroidCam's virtual camera sends plain green when no video reaches it ---
  const blank = { t: 0, count: 0, retried: false, shown: false, was: false };
  const watchBlank = async () => {
    if (!tracker.ready || tracker.phone) return;
    const now = performance.now(); // wall time: checks once a second however slow the frames are
    if (now - blank.t < 1000) return;
    blank.t = now;
    const kind = tracker.blankFrame();
    blank.count = kind ? blank.count + 1 : 0;
    const isBlank = blank.count >= 2;
    if (isBlank && !blank.retried) {
      // first try: ask for 640 x 480, the size DroidCam's free version actually sends
      blank.retried = true;
      blank.count = 0;
      try {
        await tracker.openCamera(tracker.deviceId, true);
        if (camLook) (bg.srcObject = video.srcObject), bg.play().catch(() => {});
      } catch {}
      return;
    }
    if (isBlank && !blank.was) {
      if (camLook) setCameraLook(false);
      hud.toast(
        `<b>${tracker.label || 'This camera'} is sending a plain ${kind === 'green' ? 'green' : 'single-colour'} picture, not video.</b> ` +
          (/droidcam/i.test(tracker.label) ? 'The DroidCam PC app is not passing the phone video on yet. In the DroidCam PC app choose File, then Exit, open it again, connect, and wait until its own preview shows your room. The lab switches back by itself.' : 'Check that nothing else is using it, or pick another camera.'),
        12000,
      );
    }
    if (!isBlank && blank.was && !camLook) {
      setCameraLook(true);
      hud.toast('<b>Video is coming through.</b> The robot is back in your room.');
    }
    blank.was = isBlank;
  };

  // --- main loop --------------------------------------------------------------------------------------
  const timer = new THREE.Timer();
  let fps = 60;
  const slow = [];
  let teleT = 0;
  let lastHoverKey = '';
  let started = false;
  let wasFallen = false;
  const toScreen = (p) => {
    const v = mjToThree(p).project(stage.camera);
    return v.z < 1 ? [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight] : null;
  };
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
        if (med > 0.025 && (stage.quality ?? 3) > 0) stage.degrade();
      }
    }
    sim.advance(dt);
    robot.update();
    exploder.apply(dt);
    inside.update(dt, exploder);
    holo.update(dt, now / 1000);
    scan.update(dt, sim.com());
    ripple.update(dt);

    tracker.update(now);
    const hands = started ? handFrame(dt, now) : [];
    snap?.update(dt);
    if (snap?.on) $('.snap-meter i').style.width = `${Math.min(100, snap.peak * 400)}%`;
    updateRig(dt);
    updateRoom(dt);
    watchBlank();
    stage.scene.updateMatrixWorld();

    // hover under each hand, or under the mouse when no hand is up
    const cursors = [];
    const hoverNow = new Set();
    const arms = [];
    for (const h of hands) {
      const sx = h.cursor.x * innerWidth;
      const sy = h.cursor.y * innerHeight;
      const overUi = !!h.g?.btn;
      const b = overUi || mode === 'drive' ? null : pickAt(sx, sy);
      if (b != null) hoverNow.add(b);
      const charge = mode !== 'drive' && h.fist && !h.g?.latched ? Math.min(1, (h.g?.fistT || 0) / 0.7) : 0;
      const palm = h.g?.palmT ? Math.min(1, h.g.palmT / 1.2) : 0;
      let hint = '';
      if (overUi) hint = 'pinch to press';
      else if (mode === 'drive' && h.drives) hint = h.drives === 'left' ? 'its left arm' : 'its right arm';
      else if (b != null && b !== selected) hint = 'pinch to open';
      if (palm) hint = 'hold to reset';
      cursors.push({ x: sx, y: sy, pinch: h.pinch, pinching: h.pinching, charge: charge || palm, label: b != null ? partInfo(sim.bodyNames[b]).title : '', hint });
      if (mode === 'drive' && h.drives) {
        const p = toScreen(exploder.drawnPoint(sim.bodyId(`${h.drives}_shoulder_roll_link`)));
        if (p) arms.push({ from: [sx, sy], to: p });
      }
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

    const leader = selected != null ? toScreen(exploder.drawnPoint(selected)) : null;
    const skeletons = camLook ? hands.map((h) => h.pts.map((p) => {
      const c = coverMap(1 - p.x, p.y);
      return [c.x * innerWidth, c.y * innerHeight];
    })) : null;
    hud.draw({ cursors, leader: leader && { from: leader }, arms, skeletons, t: now / 1000 });
    hud.updateCard();
    if (tracker.ready) {
      hud.drawCam(hands, video);
      $('.cam-tag').classList.toggle('live', hands.length > 0);
      $('[data-t="hands"]').textContent = hands.length ? `${hands.length} hand${hands.length > 1 ? 's' : ''} · ${tracker.ms.toFixed(0)} ms` : 'Show your hand';
    }

    // strain: the hardest-working motor right now
    let hardest = { f: 0, a: 0 };
    let effort = 0;
    for (let a = 0; a < m.nu; a++) {
      const f = Math.min(1, Math.abs(sim.torque(a)) / Math.max(1e-6, sim.forceLimit(a)));
      effort += f;
      if (f > hardest.f) hardest = { f, a };
    }
    sound.setStrain(hardest.f);
    const fallen = sim.fallen();
    if (fallen && !wasFallen && started) {
      hud.toast(`<b>It fell.</b> ${input === 'hand' ? 'Hold an open palm still, or press R,' : 'Press R or the Reset button'} to put it back on its feet.`, 5000);
      flash();
    }
    wasFallen = fallen;
    teleT += dt;
    if (teleT > 0.1) {
      teleT = 0;
      const hb = m.jnt_bodyid[sim.actJoint[hardest.a]];
      hud.telemetry({
        state: fallen ? 'Fallen' : plan.waveT >= 0 ? 'Waving' : plan.crouch > 0.05 ? 'Crouching' : exploder.e > 0.01 ? 'Standing · apart' : 'Standing',
        bad: fallen,
        height: sim.pelvisHeight(),
        time: sim.time,
        effort: effort / m.nu,
        strain: `${partInfo(sim.bodyNames[hb]).title} ${Math.round(hardest.f * 100)}%`,
        fps,
      });
    }
    physicsSound.update(dt);
    stage.render();
  };
  requestAnimationFrame(loop);
  window.lab = {
    setCameraLook,
    Hand, sim, stage, robot, exploder, inside, scan, hud, tracker, sound, plan, select, setMode, toggleExplode, wave, crouch, tall, push, reset, rig, goal,
    get mode() {
      return mode;
    },
  };

  // --- start gate -------------------------------------------------------------------------------------
  $('[data-t="load-eyebrow"]').textContent = 'Ready';
  status.textContent = 'Physics running. The robot is standing.';
  const goCam = $('#go-cam');
  const goMouse = $('#go-mouse');
  goCam.disabled = goMouse.disabled = false;
  const begin = (how) => {
    input = how;
    started = true;
    sound.start();
    $('#gate').classList.add('gone');
    hud.legend(LEGENDS[input][mode]);
    flash();
  };
  goMouse.onclick = () => begin('mouse');
  goCam.onclick = async () => {
    goCam.disabled = goMouse.disabled = true;
    try {
      let saved = null;
      try {
        saved = localStorage.getItem('handlab.camera');
      } catch {}
      try {
        await tracker.start((msg) => (status.textContent = msg), saved);
      } catch (e) {
        // No camera on this PC (or it failed): offer the phone over Wi-Fi.
        const id = askPhone();
        if (!id) throw e;
        status.textContent = 'Connecting to the phone…';
        await tracker.start((msg) => (status.textContent = msg), id);
        try {
          localStorage.setItem('handlab.camera', tracker.deviceId);
        } catch {}
      }
      await fillCameraPicker();
      $('#cam').classList.remove('hidden');
      $('#t-room').classList.remove('hidden');
      $('#t-look').classList.remove('hidden');
      setCameraLook(true);
      begin('hand');
      if (tracker.lastError) {
        hud.toast(`${tracker.lastError} Using a camera on this PC for now.`, 8000);
        tracker.lastError = null;
      } else hud.toast(`<b>Hand tracking on</b> (${tracker.delegate}). Raise a hand. Pinch a button to press it.`, 3600);
    } catch (e) {
      console.error(e);
      status.textContent = `Camera or hand model failed: ${e?.message || e}. The mouse still works.`;
      goMouse.disabled = false;
    }
  };
}

boot();
