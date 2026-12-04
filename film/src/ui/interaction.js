// Mouse and toolbar: pick parts to inspect them, drag to push the robot,
// and switch the overlays that make the physics visible.

import * as THREE from 'three';
import { partInfo } from '../content/parts.js';
import { richText, Plot } from './ui.js';

const DEG = 180 / Math.PI;

export class Tools {
  constructor({ sim, stage, robot, overlays, inspector, score }) {
    Object.assign(this, { sim, stage, robot, overlays, inspector, score });
    this.el = document.querySelector('#toolbar');
    this.mode = 'inspect'; // 'inspect' | 'push'
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.hover = null;
    this.dragging = false;
    this.allowed = {};
    this.listeners = new Set(); // fn(event, payload)
    this.bindPointer();
  }

  on(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  emit(type, payload) {
    for (const l of this.listeners) l(type, payload);
  }

  // Which tools the current scene allows. {} hides the toolbar.
  configure(allowed) {
    this.allowed = allowed;
    const show = Object.keys(allowed).length > 0;
    this.el.classList.toggle('hidden', !show);
    if (!allowed.push && this.mode === 'push') this.mode = 'inspect';
    this.render();
  }

  render() {
    const a = this.allowed;
    const { sim, robot, overlays: ov, stage } = this;
    const items = [];
    if (a.play) {
      items.push({ id: 'pause', label: sim.paused ? '▶ Play' : '❚❚ Pause', on: sim.paused, fn: () => (sim.paused = !sim.paused) });
      items.push({ id: 'slow', label: sim.speed < 1 ? '¼× slow' : '1× speed', on: sim.speed < 1, fn: () => (sim.speed = sim.speed < 1 ? 1 : 0.25) });
    }
    if (a.reset) items.push({ id: 'reset', label: '↺ Reset', fn: () => { sim.reset(a.resetKey || 'stand'); ov.clearTrail(); this.emit('reset'); } });
    if (items.length) items.push('sep');
    if (a.push) {
      items.push({ id: 'inspect', label: '◎ Inspect', on: this.mode === 'inspect', fn: () => (this.mode = 'inspect') });
      items.push({ id: 'push', label: '✋ Push', on: this.mode === 'push', fn: () => (this.mode = 'push') });
      items.push('sep');
    }
    if (a.overlays) {
      items.push({ id: 'com', label: 'Centre of mass', on: ov.flags.com, fn: () => (ov.flags.com = !ov.flags.com) });
      items.push({ id: 'support', label: 'Support', on: ov.flags.support, fn: () => (ov.flags.support = !ov.flags.support) });
      items.push({ id: 'contacts', label: 'Floor forces', on: ov.flags.contacts, fn: () => (ov.flags.contacts = !ov.flags.contacts) });
      items.push({ id: 'heat', label: 'Motor effort', on: robot.heat, fn: () => (robot.heat = !robot.heat) });
      items.push({ id: 'xray', label: 'X-ray', on: robot.xray, fn: () => (robot.xray = !robot.xray) });
      items.push({ id: 'trail', label: 'Trail', on: ov.flags.trail, fn: () => { ov.flags.trail = !ov.flags.trail; ov.clearTrail(); } });
    }
    if (a.camera) {
      items.push('sep');
      items.push({ id: 'follow', label: stage.followFn ? '⌖ Following' : '⌖ Free camera', on: !!stage.followFn, fn: () => (stage.followFn = stage.followFn ? null : () => sim.com()) });
    }
    this.el.innerHTML = '';
    for (const it of items) {
      if (it === 'sep') {
        const s = document.createElement('div');
        s.className = 'sep';
        this.el.appendChild(s);
        continue;
      }
      const b = document.createElement('button');
      b.textContent = it.label;
      b.classList.toggle('on', !!it.on);
      b.onclick = () => {
        it.fn();
        this.score.sfx('click', 0.5);
        this.emit('tool', it.id);
        this.render();
      };
      this.el.appendChild(b);
    }
  }

  // --- pointer ---------------------------------------------------------------------------
  bindPointer() {
    const dom = this.stage.renderer.domElement;
    let downAt = null;
    dom.addEventListener('pointermove', (e) => {
      this.setPointer(e);
      if (this.dragging) this.updateDrag();
      else this.updateHover();
    });
    dom.addEventListener('pointerdown', (e) => {
      this.setPointer(e);
      downAt = { x: e.clientX, y: e.clientY };
      if (this.mode === 'push' && this.allowed.push) {
        const hit = this.pick();
        if (hit) {
          this.startDrag(hit);
          dom.setPointerCapture(e.pointerId);
          e.preventDefault();
        }
      }
    });
    dom.addEventListener('pointerup', (e) => {
      if (this.dragging) {
        this.endDrag();
        return;
      }
      if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 5 && this.allowed.inspect !== false) {
        const hit = this.pick();
        if (hit && Object.keys(this.allowed).length) {
          this.inspector.open(hit.object.userData.body);
          this.emit('select', hit.object.userData.body);
        }
      }
      downAt = null;
    });
  }
  setPointer(e) {
    const r = this.stage.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  }
  pick() {
    this.raycaster.setFromCamera(this.pointer, this.stage.camera);
    const hits = this.raycaster.intersectObjects(this.robot.pickables(), false);
    return hits[0] || null;
  }
  updateHover() {
    if (!Object.keys(this.allowed).length) return;
    const hit = this.pick();
    const body = hit ? hit.object.userData.body : null;
    if (body !== this.hover) {
      if (this.hover != null && this.hover !== this.inspector.body) this.robot.unhighlight(this.hover);
      this.hover = body;
      if (body != null && body !== this.inspector.body) this.robot.highlight(body, this.mode === 'push' ? 0x52525b : 0x0d9488, 0.25);
      this.stage.renderer.domElement.style.cursor = body != null ? (this.mode === 'push' ? 'grab' : 'pointer') : '';
    }
  }
  startDrag(hit) {
    const sim = this.sim;
    const body = hit.object.userData.body;
    // hit point in MuJoCo world coords
    const p = this.stage.world.worldToLocal(hit.point.clone());
    const local = sim.worldToBodyPoint(body, [p.x, p.y, p.z]);
    this.dragPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(
      this.stage.camera.getWorldDirection(new THREE.Vector3()).negate(),
      hit.point,
    );
    sim.push = { body, localPoint: local, target: [p.x, p.y, p.z], k: 900, maxForce: 700 };
    this.dragging = true;
    this.stage.controls.enabled = false;
    this.stage.renderer.domElement.style.cursor = 'grabbing';
    this.emit('push-start', body);
  }
  updateDrag() {
    this.raycaster.setFromCamera(this.pointer, this.stage.camera);
    const pt = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.dragPlane, pt)) {
      const p = this.stage.world.worldToLocal(pt);
      this.sim.push.target = [p.x, p.y, p.z];
    }
  }
  endDrag() {
    this.dragging = false;
    this.sim.push = null;
    this.stage.controls.enabled = true;
    this.stage.renderer.domElement.style.cursor = '';
    this.emit('push-end');
  }
}

// --- inspector ---------------------------------------------------------------------------
export class Inspector {
  constructor({ sim, robot, overlays }) {
    Object.assign(this, { sim, robot, overlays });
    this.el = document.querySelector('#inspector');
    this.body = null;
    this.raf = null;
  }
  close() {
    if (this.body != null) this.robot.unhighlight(this.body);
    this.body = null;
    this.overlays.flags.joint = null;
    this.el.classList.add('hidden');
    cancelAnimationFrame(this.raf);
  }
  open(body) {
    const { sim, robot } = this;
    if (this.body != null) robot.unhighlight(this.body);
    this.body = body;
    robot.highlight(body, 0x0d9488, 0.6);
    const name = sim.bodyNames[body];
    const info = partInfo(name);
    const m = sim.m;
    const a = sim.bodyActuator[body];
    this.overlays.flags.joint = a >= 0 ? a : null;
    const mass = m.body_mass[body];
    let html = `<button class="close" title="Close">✕</button>
      <div class="kind">${info.kind}</div><h2>${info.title}</h2>
      <p>${richText(info.text)}</p>
      ${info.jump ? `<p><b>In a jump:</b> ${richText(info.jump)}</p>` : ''}
      <div class="sec">From the model file</div>
      <div class="readout">
        <div class="k">Mass</div><div class="v">${mass.toFixed(3)} kg</div>
        <div class="k">Share of robot</div><div class="v">${((100 * mass) / sim.totalMass()).toFixed(1)}%</div>
        <div class="k">Model name</div><div class="v" style="font-size:11px">${name}</div>`;
    if (a >= 0) {
      const [lo, hi] = sim.jointRange[a];
      html += `<div class="k">Joint range</div><div class="v">${(lo * DEG).toFixed(0)}° to ${(hi * DEG).toFixed(0)}°</div>
        <div class="k">Torque limit</div><div class="v">${sim.forceLimit(a).toFixed(0)} N·m</div>`;
    }
    html += `</div>`;
    if (a >= 0) {
      html += `<div class="sec">Live</div><div class="readout live">
        <div class="k">Angle now</div><div class="v" data-r="angle"></div>
        <div class="k">Motor is aiming for</div><div class="v" data-r="target"></div>
        <div class="k">Torque now</div><div class="v" data-r="torque"></div>
        <div class="k">Stiffness (kp)</div><div class="v" data-r="kp"></div>
        <div class="k">Damping (kd)</div><div class="v" data-r="kd"></div></div>
        <canvas class="plot" data-r="plot"></canvas>
        <div class="sec">Change it</div>
        <div class="ctl"><div class="row"><span>Target angle</span><span class="v" data-r="tval"></span></div>
        <input type="range" data-r="tslider" min="${lo(sim, a)}" max="${hi(sim, a)}" step="0.01"></div>
        <div class="ctl"><div class="row"><span>Stiffness of this motor</span><span class="v" data-r="kval"></span></div>
        <input type="range" data-r="kslider" min="0" max="1000" step="5"></div>
        <p style="font-size:11.5px;color:var(--faint)">Changes last until the chapter changes. In scenes where a brain or a script drives the motors, it will overwrite the target.</p>`;
    }
    this.el.innerHTML = html;
    this.el.classList.remove('hidden');
    this.el.querySelector('.close').onclick = () => this.close();
    if (a < 0) return;
    const q = (k) => this.el.querySelector(`[data-r="${k}"]`);
    const ts = q('tslider');
    const ks = q('kslider');
    ts.value = sim.d.ctrl[a];
    ks.value = sim.kp[a];
    ts.oninput = () => (sim.d.ctrl[a] = parseFloat(ts.value));
    ks.oninput = () => {
      sim.kp[a] = parseFloat(ks.value);
      sim.applyGains();
    };
    const plot = new Plot({
      series: [
        { label: 'angle', color: '#58c4ff' },
        { label: 'target', color: '#ffb347' },
      ],
      min: sim.jointRange[a][0],
      max: sim.jointRange[a][1],
      window: 240,
      height: 80,
    });
    const canvas = q('plot');
    canvas.replaceWith(plot.canvas);
    const tick = () => {
      if (this.body !== body) return;
      const ang = sim.jointAngle(a);
      const tq = sim.torque(a);
      const lim = sim.forceLimit(a);
      q('angle').textContent = (ang * DEG).toFixed(1) + '°';
      q('target').textContent = (sim.d.ctrl[a] * DEG).toFixed(1) + '°';
      q('torque').textContent = `${tq.toFixed(1)} / ${lim.toFixed(0)} N·m`;
      q('torque').className = 'v ' + (Math.abs(tq) > 0.95 * lim ? 'bad' : '');
      q('kp').textContent = sim.kp[a].toFixed(0) + (sim.motorsOn ? '' : ' (off)');
      q('kd').textContent = sim.kd[a].toFixed(1);
      q('tval').textContent = (parseFloat(ts.value) * DEG).toFixed(0) + '°';
      q('kval').textContent = parseFloat(ks.value).toFixed(0);
      if (document.activeElement !== ts) ts.value = sim.d.ctrl[a];
      plot.push([ang, sim.d.ctrl[a]]);
      plot.draw();
      this.raf = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(this.raf);
    tick();
  }
}
function lo(sim, a) {
  return sim.jointRange[a][0];
}
function hi(sim, a) {
  return sim.jointRange[a][1];
}
