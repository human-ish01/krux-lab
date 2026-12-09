// Hand Lab screen layer: hand cursors, the part card, telemetry, the camera preview.
// Colours follow the film: charcoal ink on off-white, teal for live and active things.

import { partInfo } from '../content/parts.js';
import { CONNECTIONS } from './hands.js';

const $ = (s) => document.querySelector(s);
const DEG = 180 / Math.PI;
const TEAL = '13,148,136';
const INK = '24,24,27';
const md = (s) => (s || '').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>');

export class Hud {
  constructor(sim) {
    this.sim = sim;
    this.canvas = $('#hud');
    this.g = this.canvas.getContext('2d');
    this.camCanvas = $('#camdraw');
    this.cg = this.camCanvas.getContext('2d');
    this.card = $('#card');
    this.body = null;
    this.inside = false;
    this.history = [];
    this.cardTick = 0;
    window.addEventListener('resize', () => this.resize());
    this.resize();
  }

  resize() {
    const r = Math.min(window.devicePixelRatio, 2);
    this.dpr = r;
    this.canvas.width = innerWidth * r;
    this.canvas.height = innerHeight * r;
  }

  toast(text, ms = 2600) {
    const t = $('#toast');
    t.innerHTML = text;
    t.classList.add('show');
    clearTimeout(this.toastT);
    this.toastT = setTimeout(() => t.classList.remove('show'), ms);
  }

  legend(items) {
    $('#legend').innerHTML = items.map(([k, v, id]) => `<div class="chip" data-g="${id}"><b>${k}</b>${v}</div>`).join('');
  }
  lightLegend(active) {
    document.querySelectorAll('#legend .chip').forEach((c) => c.classList.toggle('on', active.has(c.dataset.g)));
  }

  // --- the part card ------------------------------------------------------------------
  openCard(body, inside = this.inside) {
    const sim = this.sim;
    const m = sim.m;
    this.body = body;
    this.inside = inside;
    this.history = [];
    if (body == null) {
      this.card.classList.add('hidden');
      return;
    }
    const name = sim.bodyNames[body];
    const info = partInfo(name);
    const a = sim.bodyActuator[body];
    const mass = m.body_mass[body];
    let html = `<button class="x" title="Close (Esc)">✕</button>
      <div class="eyebrow kind">${info.kind || 'Part'}</div><h2>${info.title}</h2>
      ${info.text ? `<p>${md(info.text)}</p>` : ''}
      ${info.jump && !inside ? `<p><b>In a jump:</b> ${md(info.jump)}</p>` : ''}`;
    if (inside) html += this.insideHtml(body, a);
    html += `<div class="sec eyebrow">From the model file</div>
      <div class="grid">
        <div class="k">Mass</div><div class="v">${mass.toFixed(3)} kg</div>
        <div class="k">Share of whole robot</div><div class="v">${((100 * mass) / sim.totalMass()).toFixed(1)}%</div>`;
    if (a >= 0) {
      const [lo, hi] = sim.jointRange[a];
      html += `<div class="k">Can turn from</div><div class="v">${(lo * DEG).toFixed(0)}° to ${(hi * DEG).toFixed(0)}°</div>
        <div class="k">Strongest twist</div><div class="v">${sim.forceLimit(a).toFixed(0)} N·m</div>`;
    }
    html += `<div class="k">Name in the file</div><div class="v small">${name}</div></div>`;
    if (a >= 0) {
      html += `<div class="sec eyebrow">Live, from the simulation</div>
        <div class="meter"><div class="lbl"><span>Angle</span><span data-r="ang"></span></div>
          <div class="track"><div class="mid" data-r="angmid"></div><div class="fill" data-r="angfill"></div></div></div>
        <div class="meter"><div class="lbl"><span>Motor twist (share of its limit)</span><span data-r="tq"></span></div>
          <div class="track"><div class="mid"></div><div class="fill" data-r="tqfill"></div></div></div>
        <canvas class="spark" data-r="spark"></canvas>
        <div class="note">Line: how hard this motor has twisted over the last few seconds.</div>`;
    } else {
      html += `<div class="note">No motor moves this part. ${body === sim.pelvis ? 'It floats freely: everything else hangs off it.' : 'It is fixed to the part it hangs from.'}</div>`;
    }
    this.card.innerHTML = html;
    this.card.classList.remove('hidden');
    this.card.style.animation = 'none';
    void this.card.offsetWidth;
    this.card.style.animation = '';
    this.card.querySelector('.x').onclick = () => this.onClose?.();
  }

  // "How it works": the problem first, then the idea, then the live numbers, the name last.
  insideHtml(body, a) {
    const sim = this.sim;
    let h = `<div class="sec eyebrow">Under the shell</div>`;
    if (a >= 0) {
      h += `<p><b>The problem.</b> The weight of the robot is always trying to fold this joint. Something has to push back, and push back harder the further it is pushed.</p>
        <p><b>What the simulation does.</b> The motor is given an angle to aim for. The further the joint is from that angle, the harder the motor twists back, like a spring. A second part of the rule pushes against fast movement, so the joint does not wobble. In the 3D view the ring around this joint turns amber, then red, as the twist gets close to the motor's limit.</p>
        <div class="calc">
          <div class="row"><span>Aiming for</span><b data-r="aim"></b></div>
          <div class="row"><span>Angle now</span><b data-r="now"></b></div>
          <div class="row"><span>Spring strength</span><b>${sim.kp[a].toFixed(0)} N·m for each radian off</b></div>
          <div class="row"><span>Slowing strength</span><b>${sim.kd[a].toFixed(1)} N·m for each radian per second</b></div>
          <div class="row"><span>The rule gives</span><b data-r="rule"></b></div>
          <div class="row"><span>The simulator measured</span><b data-r="meas"></b></div>
        </div>
        <p class="small">A rule like this, with a spring part and a slowing part, is called a <b>PD controller</b> (P for "proportional", the spring; D for "derivative", the slowing).</p>`;
    } else if (body === sim.pelvis) {
      h += `<p><b>The problem.</b> Every other part is held by a motor to the part above it. But what holds the pelvis? Nothing. It is free to slide and turn in any direction.</p>
        <p><b>What the simulation does.</b> It gives the pelvis six ways to move (three slides, three turns) with no motor on any of them. The only way the robot can move its pelvis is by pushing on the floor with its feet. This is why balance is hard.</p>
        <p class="small">This free part is called the <b>floating base</b>.</p>`;
    } else {
      h += `<p>This part has no motor of its own. It moves only when the joints around it move.</p>`;
    }
    h += `<p class="small muted">The real G1 has gearboxes, motor coils, angle sensors and wiring inside its shells. This model contains only the outer shapes, the joints, the motors' rules and the masses, so that is all the lab shows. Nothing here is invented.</p>`;
    return h;
  }

  updateCard() {
    const body = this.body;
    if (body == null) return;
    const sim = this.sim;
    const a = sim.bodyActuator[body];
    if (a < 0) return;
    const q = (k) => this.card.querySelector(`[data-r="${k}"]`);
    const ang = sim.jointAngle(a);
    const [lo, hi] = sim.jointRange[a];
    const tq = sim.torque(a);
    const lim = sim.forceLimit(a);
    const frac = tq / lim;
    this.history.push(frac);
    if (this.history.length > 240) this.history.shift();
    if ((this.cardTick = (this.cardTick + 1) % 3) !== 0) return;
    q('ang').textContent = `${(ang * DEG).toFixed(1)}°`;
    const zero = Math.min(1, Math.max(0, (0 - lo) / (hi - lo)));
    const pos = (ang - lo) / (hi - lo);
    const af = q('angfill');
    q('angmid').style.left = `${zero * 100}%`;
    af.style.left = `${Math.min(zero, pos) * 100}%`;
    af.style.width = `${Math.max(0.6, Math.abs(pos - zero) * 100)}%`;
    q('tq').textContent = `${tq.toFixed(1)} N·m · ${Math.round(Math.abs(frac) * 100)}%`;
    const tf = q('tqfill');
    tf.style.left = `${50 + Math.min(0, frac) * 50}%`;
    tf.style.width = `${Math.max(0.6, Math.abs(frac) * 50)}%`;
    tf.className = 'fill' + (Math.abs(frac) > 0.95 ? ' bad' : Math.abs(frac) > 0.6 ? ' hot' : '');
    if (this.inside && q('rule')) {
      const target = sim.d.ctrl[a];
      const rule = sim.kp[a] * (target - ang) - sim.kd[a] * sim.jointVel(a);
      const clamped = Math.max(-lim, Math.min(lim, rule));
      q('aim').textContent = `${(target * DEG).toFixed(1)}°`;
      q('now').textContent = `${(ang * DEG).toFixed(1)}°`;
      q('rule').textContent = `${clamped.toFixed(1)} N·m${clamped !== rule ? ' (cut at the limit)' : ''}`;
      q('meas').textContent = `${tq.toFixed(1)} N·m`;
    }
    const c = q('spark');
    const w = (c.width = c.clientWidth * this.dpr);
    const h = (c.height = c.clientHeight * this.dpr);
    const g = c.getContext('2d');
    g.strokeStyle = '#e5e7eb';
    g.beginPath();
    g.moveTo(0, h / 2);
    g.lineTo(w, h / 2);
    g.stroke();
    const peak = Math.max(0.1, ...this.history.map(Math.abs)) * 1.2;
    g.strokeStyle = `rgb(${TEAL})`;
    g.lineWidth = 1.5 * this.dpr;
    g.beginPath();
    this.history.forEach((v, i) => {
      const x = (i / 239) * w;
      const y = h / 2 - (v / peak) * (h / 2 - 3);
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    });
    g.stroke();
  }

  // --- telemetry ------------------------------------------------------------------------
  telemetry({ state, bad, height, time, effort, fps, strain }) {
    const set = (k, v) => {
      const el = document.querySelector(`[data-t="${k}"]`);
      if (el) el.textContent = v;
      return el;
    };
    set('state', state).classList.toggle('bad', !!bad);
    set('height', `${height.toFixed(3)} m`);
    set('time', `${time.toFixed(1)} s`);
    set('effort', `${Math.round(effort * 100)}%`);
    set('strain', strain);
    document.querySelector('[data-t="effortbar"]').style.width = `${Math.min(100, effort * 100 * 2)}%`;
    set('fps', `${Math.round(fps)}`);
  }

  // --- hand cursors and leader line, drawn every frame ------------------------------------
  draw({ cursors, leader, arms, skeletons, t }) {
    const g = this.g;
    const r = this.dpr;
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    g.save();
    g.scale(r, r);
    if (leader && !this.card.classList.contains('hidden')) {
      const [px, py] = leader.from;
      const rect = this.card.getBoundingClientRect();
      const tx = rect.left - 4;
      const ty = rect.top + 34;
      g.strokeStyle = `rgba(${TEAL},0.85)`;
      g.lineWidth = 1;
      g.setLineDash([4, 3]);
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(tx - 50, ty);
      g.lineTo(tx, ty);
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = `rgb(${TEAL})`;
      g.beginPath();
      g.arc(px, py, 3.5, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = `rgba(${TEAL},0.45)`;
      g.beginPath();
      g.arc(px, py, 9 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
      g.stroke();
    }
    if (skeletons) this.drawSkeletons(skeletons);
    if (arms) this.drawArms(arms);
    for (const c of cursors) this.drawCursor(c, t);
    g.restore();
  }

  // Over the live camera: the 21 tracked points drawn on your real hand.
  drawSkeletons(skeletons) {
    const g = this.g;
    for (const P of skeletons) {
      g.lineWidth = 2;
      g.strokeStyle = `rgba(${TEAL},0.85)`;
      g.beginPath();
      for (const { start, end } of CONNECTIONS) {
        g.moveTo(P[start][0], P[start][1]);
        g.lineTo(P[end][0], P[end][1]);
      }
      g.stroke();
      for (let i = 0; i < 21; i++) {
        const tip = [4, 8, 12, 16, 20].includes(i);
        g.fillStyle = tip ? `rgb(${TEAL})` : 'rgba(255,255,255,0.95)';
        g.beginPath();
        g.arc(P[i][0], P[i][1], tip ? 4 : 2.5, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  // In drive mode: a thin line from each hand to the robot shoulder it moves.
  drawArms(arms) {
    const g = this.g;
    for (const a of arms) {
      g.strokeStyle = `rgba(${TEAL},0.35)`;
      g.lineWidth = 1;
      g.setLineDash([2, 4]);
      g.beginPath();
      g.moveTo(a.from[0], a.from[1]);
      g.lineTo(a.to[0], a.to[1]);
      g.stroke();
      g.setLineDash([]);
    }
  }

  drawCursor(c, t) {
    const g = this.g;
    const { x, y } = c;
    const open = Math.max(0, Math.min(1, (c.pinch - 0.25) / 0.6));
    const R = 8 + open * 16;
    // white halo so the ring reads on any background
    g.lineWidth = 5;
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.beginPath();
    g.arc(x, y, R, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = c.pinching ? 2.6 : 1.6;
    g.strokeStyle = c.pinching ? `rgb(${TEAL})` : `rgba(${INK},0.85)`;
    g.beginPath();
    g.arc(x, y, R, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 1.2;
    g.strokeStyle = `rgba(${TEAL},0.9)`;
    for (let i = 0; i < 4; i++) {
      const a = t * 0.8 + (i * Math.PI) / 2;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * (R + 4), y + Math.sin(a) * (R + 4));
      g.lineTo(x + Math.cos(a) * (R + 9), y + Math.sin(a) * (R + 9));
      g.stroke();
    }
    if (c.pinching) {
      g.fillStyle = `rgb(${TEAL})`;
      g.beginPath();
      g.arc(x, y, 3.5, 0, Math.PI * 2);
      g.fill();
    }
    if (c.charge > 0) {
      g.strokeStyle = c.chargeColor || `rgb(${TEAL})`;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y, R + 14, -Math.PI / 2, -Math.PI / 2 + c.charge * Math.PI * 2);
      g.stroke();
    }
    if (c.label) {
      g.font = '500 11px "Geist Mono", monospace';
      const w = g.measureText(c.label).width;
      g.fillStyle = 'rgba(255,255,255,0.92)';
      g.fillRect(x + R + 12, y - 10, w + 12, c.hint ? 32 : 18);
      g.fillStyle = `rgb(${INK})`;
      g.fillText(c.label, x + R + 18, y + 3);
      if (c.hint) {
        g.font = '500 10px "Geist Mono", monospace';
        g.fillStyle = '#71717a';
        g.fillText(c.hint, x + R + 18, y + 17);
      }
    } else if (c.hint) {
      g.font = '500 10px "Geist Mono", monospace';
      g.fillStyle = '#71717a';
      g.fillText(c.hint, x + R + 14, y + 4);
    }
  }

  // --- camera preview: the 21 points on each hand ------------------------------------------
  drawCam(hands, video) {
    const c = this.camCanvas;
    if (c.width !== video.videoWidth) {
      c.width = video.videoWidth || 640;
      c.height = video.videoHeight || 480;
    }
    const g = this.cg;
    g.clearRect(0, 0, c.width, c.height);
    for (const h of hands) {
      const P = h.pts;
      g.strokeStyle = h.pinching ? '#0d9488' : h.fist ? '#f59e0b' : 'rgba(13,148,136,0.75)';
      g.lineWidth = 3;
      g.beginPath();
      for (const { start, end } of CONNECTIONS) {
        g.moveTo(P[start].x * c.width, P[start].y * c.height);
        g.lineTo(P[end].x * c.width, P[end].y * c.height);
      }
      g.stroke();
      g.fillStyle = '#18181b';
      for (let i = 0; i < 21; i++) {
        g.beginPath();
        g.arc(P[i].x * c.width, P[i].y * c.height, i === 4 || i === 8 ? 5 : 3, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
}
