// Hand Lab screen layer: hand cursors, the part card, telemetry, the camera preview.

import { partInfo } from '../content/parts.js';
import { CONNECTIONS } from './hands.js';

const $ = (s) => document.querySelector(s);
const DEG = 180 / Math.PI;
const ACCENT = '62,230,213';
const md = (s) => (s || '').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '$1');

export class Hud {
  constructor(sim) {
    this.sim = sim;
    this.canvas = $('#hud');
    this.g = this.canvas.getContext('2d');
    this.camCanvas = $('#camdraw');
    this.cg = this.camCanvas.getContext('2d');
    this.card = $('#card');
    this.body = null;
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

  toast(text, ms = 2200) {
    const t = $('#toast');
    t.textContent = text;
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
  openCard(body) {
    const sim = this.sim;
    const m = sim.m;
    this.body = body;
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
      <div class="kind">${info.kind || 'Part'}</div><h2>${info.title}</h2>
      ${info.text ? `<p>${md(info.text)}</p>` : ''}
      ${info.jump ? `<p><b>In a jump:</b> ${md(info.jump)}</p>` : ''}
      <div class="sec">From the model file</div>
      <div class="grid">
        <div class="k">Mass</div><div class="v">${mass.toFixed(3)} kg</div>
        <div class="k">Share of whole robot</div><div class="v">${((100 * mass) / sim.totalMass()).toFixed(1)}%</div>`;
    if (a >= 0) {
      const [lo, hi] = sim.jointRange[a];
      html += `<div class="k">Can turn from</div><div class="v">${(lo * DEG).toFixed(0)}° to ${(hi * DEG).toFixed(0)}°</div>
        <div class="k">Strongest twist</div><div class="v">${sim.forceLimit(a).toFixed(0)} N·m</div>`;
    }
    html += `<div class="k">Name in the file</div><div class="v" style="font-size:10px">${name}</div></div>`;
    if (a >= 0) {
      html += `<div class="sec">Live, from the simulation</div>
        <div class="meter"><div class="lbl"><span>Angle</span><span data-r="ang"></span></div>
          <div class="track"><div class="mid" data-r="angmid"></div><div class="fill" data-r="angfill"></div></div></div>
        <div class="meter"><div class="lbl"><span>Motor twist (of its limit)</span><span data-r="tq"></span></div>
          <div class="track"><div class="mid"></div><div class="fill" data-r="tqfill"></div></div></div>
        <canvas class="spark" data-r="spark"></canvas>
        <div class="note">Line: how hard this motor has twisted over the last few seconds, as a share of the most it can give.</div>`;
    } else {
      html += `<div class="note">No motor moves this part. ${body === sim.pelvis ? 'It floats freely: everything else hangs off it.' : 'It is bolted to its parent.'}</div>`;
    }
    this.card.innerHTML = html;
    this.card.classList.remove('hidden');
    // restart the entrance animation
    this.card.style.animation = 'none';
    void this.card.offsetWidth;
    this.card.style.animation = '';
    this.card.querySelector('.x').onclick = () => this.onClose?.();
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
    if ((this.cardTick = (this.cardTick + 1) % 3) !== 0) return; // text at ~20 Hz
    q('ang').textContent = `${(ang * DEG).toFixed(1)}°`;
    const zero = (0 - lo) / (hi - lo);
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
    const c = q('spark');
    const w = (c.width = c.clientWidth * this.dpr);
    const h = (c.height = c.clientHeight * this.dpr);
    const g = c.getContext('2d');
    g.strokeStyle = 'rgba(255,255,255,0.08)';
    g.beginPath();
    g.moveTo(0, h / 2);
    g.lineTo(w, h / 2);
    g.stroke();
    const peak = Math.max(0.1, ...this.history.map(Math.abs)) * 1.2;
    g.strokeStyle = `rgb(${ACCENT})`;
    g.lineWidth = 1.5 * this.dpr;
    g.shadowColor = `rgb(${ACCENT})`;
    g.shadowBlur = 6 * this.dpr;
    g.beginPath();
    this.history.forEach((v, i) => {
      const x = (i / 239) * w;
      const y = h / 2 - (v / peak) * (h / 2 - 3);
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    });
    g.stroke();
  }

  // --- telemetry ------------------------------------------------------------------------
  telemetry({ state, bad, height, time, effort, fps }) {
    const set = (k, v) => {
      const el = document.querySelector(`[data-t="${k}"]`);
      if (el) el.textContent = v;
      return el;
    };
    set('state', state).classList.toggle('bad', !!bad);
    set('height', `${height.toFixed(3)} m`);
    set('time', `${time.toFixed(1)} s`);
    set('effort', `${Math.round(effort * 100)}%`);
    document.querySelector('[data-t="effortbar"]').style.width = `${Math.min(100, effort * 100 * 2)}%`;
    set('fps', `${Math.round(fps)}`);
  }

  // --- hand cursors and leader line, drawn every frame ------------------------------------
  draw({ cursors, leader, t }) {
    const g = this.g;
    const r = this.dpr;
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    g.save();
    g.scale(r, r);
    if (leader) {
      const [px, py] = leader.from;
      const rect = this.card.getBoundingClientRect();
      const tx = rect.left - 6;
      const ty = rect.top + 36;
      const elbowX = tx - 60;
      g.strokeStyle = `rgba(${ACCENT},0.7)`;
      g.lineWidth = 1;
      g.shadowColor = `rgb(${ACCENT})`;
      g.shadowBlur = 8;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(elbowX, ty);
      g.lineTo(tx, ty);
      g.stroke();
      g.fillStyle = `rgb(${ACCENT})`;
      g.beginPath();
      g.arc(px, py, 3.5, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = `rgba(${ACCENT},0.5)`;
      g.beginPath();
      g.arc(px, py, 9 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
      g.stroke();
    }
    for (const c of cursors) this.drawCursor(c, t);
    g.restore();
  }

  drawCursor(c, t) {
    const g = this.g;
    const { x, y } = c;
    g.shadowColor = `rgb(${ACCENT})`;
    g.shadowBlur = 14;
    // The ring closes as the fingers close.
    const open = Math.max(0, Math.min(1, (c.pinch - 0.25) / 0.6));
    const R = 8 + open * 18;
    g.lineWidth = c.pinching ? 3 : 1.6;
    g.strokeStyle = c.pinching ? `rgba(${ACCENT},1)` : `rgba(${ACCENT},0.85)`;
    g.beginPath();
    g.arc(x, y, R, 0, Math.PI * 2);
    g.stroke();
    // four ticks that rotate slowly
    g.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const a = t * 0.8 + (i * Math.PI) / 2;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * (R + 5), y + Math.sin(a) * (R + 5));
      g.lineTo(x + Math.cos(a) * (R + 10), y + Math.sin(a) * (R + 10));
      g.stroke();
    }
    if (c.pinching) {
      g.fillStyle = `rgb(${ACCENT})`;
      g.beginPath();
      g.arc(x, y, 4, 0, Math.PI * 2);
      g.fill();
    }
    // fist charge
    if (c.charge > 0) {
      g.strokeStyle = 'rgba(255,181,71,0.95)';
      g.shadowColor = 'rgb(255,181,71)';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y, R + 16, -Math.PI / 2, -Math.PI / 2 + c.charge * Math.PI * 2);
      g.stroke();
    }
    g.shadowBlur = 0;
    if (c.label) {
      g.font = '500 11px "Geist Mono", monospace';
      g.fillStyle = 'rgba(232,238,243,0.92)';
      g.fillText(c.label, x + R + 16, y + 4);
    }
    if (c.hint) {
      g.font = '500 10px "Geist Mono", monospace';
      g.fillStyle = 'rgba(138,150,163,0.9)';
      g.fillText(c.hint, x + R + 16, y + 18);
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
      g.strokeStyle = h.pinching ? 'rgba(62,230,213,1)' : h.fist ? 'rgba(255,181,71,0.95)' : 'rgba(62,230,213,0.7)';
      g.lineWidth = 3;
      g.shadowColor = g.strokeStyle;
      g.shadowBlur = 10;
      g.beginPath();
      for (const { start, end } of CONNECTIONS) {
        g.moveTo(P[start].x * c.width, P[start].y * c.height);
        g.lineTo(P[end].x * c.width, P[end].y * c.height);
      }
      g.stroke();
      g.fillStyle = '#e8eef3';
      for (let i = 0; i < 21; i++) {
        g.beginPath();
        g.arc(P[i].x * c.width, P[i].y * c.height, i === 4 || i === 8 ? 5 : 3, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.shadowBlur = 0;
  }
}
