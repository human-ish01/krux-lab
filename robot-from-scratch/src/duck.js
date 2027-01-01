// The whole duck in one object: body (physics), looks (3D), face, voice, and the habits it has
// when nobody is telling it what to do: standing, breathing, looking at you.
import { chirp } from './sim/voice.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class Duck {
  constructor({ sim, view, face, walker, score }) {
    Object.assign(this, { sim, view, face, walker, score });
    const j = (n) => sim.j(n);
    this.neck = j('neck_pitch'); this.nod = j('head_pitch'); this.turn = j('head_yaw');
    this.legIds = sim.joints.map((n, i) => i).filter((i) => ![this.neck, this.nod, this.turn].includes(i));
    this.t = 0;
    this.reset();
  }
  reset(at) {
    this.legs = null; // fn(sim) that moves the legs; null = just stand
    this.head = [0, 0]; // where the head points now: turn, nod
    this.gaze = null; // [x,y,z] it looks at, or a function giving one
    this.headBy = null; // fn(sim) that moves the head instead
    this.awake = true;
    this.mood = null; // fixed mood, or null for a natural one
    this.rescue = true; // pick it up again when it falls
    this.down = 0;
    this.sim.setLimp(false);
    this.sim.setGravity(1);
    this.sim.hand = null;
    this.sim.speed = 1;
    this.sim.paused = false;
    this.sim.reset(at);
    this.sim.brains.clear();
    this.sim.brains.add((s) => this.think(s));
    this.face.reset();
    this.walker.reset();
    this.walker.want = [0, 0, 0];
    this.view.live = true;
    this.view.apart = false;
    this.view.group.visible = true;
    this.view.blend = null;
    this.view.setExplode(0);
    this.view.show();
  }
  say(name, loud) { chirp(this.score, name, loud); }
  // --- 50 times a second, inside the physics
  think(sim) {
    const { d, home } = sim;
    if (!this.awake) return;
    if (this.legs) this.legs(sim);
    else {
      const b = 0.035 * Math.sin(d.time * 1.7);
      for (const a of this.legIds) d.ctrl[a] = home[a];
      for (const s of ['left', 'right']) { d.ctrl[sim.j(`${s}_knee`)] += b; d.ctrl[sim.j(`${s}_hip_pitch`)] -= b / 2; d.ctrl[sim.j(`${s}_ankle`)] -= b / 2; }
    }
    if (this.headBy) return this.headBy(sim);
    let ty = 0.12 * Math.sin(d.time * 0.37) + 0.08 * Math.sin(d.time * 0.91), tp = 0.03 * Math.sin(d.time * 0.6);
    const g = typeof this.gaze === 'function' ? this.gaze() : this.gaze;
    if (g) {
      const b = sim.bodies.indexOf('head_pitch'), w = [0, 1, 2].map((i) => sim.d.xpos[3 * sim.trunk + i] + g[i] - sim.d.xpos[3 * b + i]), v = sim.toLocal(sim.trunk, w);
      ty = clamp(Math.atan2(v[1], v[0]), -1.15, 1.15);
      tp = clamp(Math.atan2(-v[2] + 0.02, Math.hypot(v[0], v[1])), -0.75, 0.9);
      this.face.look = [clamp((ty - this.head[0]) * 1.6, -1, 1), clamp((tp - this.head[1]) * 1.6, -1, 1)];
    }
    this.head[0] += (ty - this.head[0]) * 0.09;
    this.head[1] += (tp - this.head[1]) * 0.09;
    const add = this.legs?.walks ? 1 : 0;
    d.ctrl[this.turn] = (add ? d.ctrl[this.turn] : 0) + this.head[0];
    d.ctrl[this.neck] = (add ? d.ctrl[this.neck] : 0) + clamp(this.head[1] * 0.4, -0.3, 0.45);
    d.ctrl[this.nod] = (add ? d.ctrl[this.nod] : 0) + clamp(this.head[1] * 0.6, -0.6, 0.6);
  }
  walk(want) { // hand the legs to the trained walking brain
    if (!this.legs?.walks) {
      this.walker.reset();
      this.legs = (s) => this.walker.think(s);
      this.legs.walks = true;
    }
    this.walker.want = want;
  }
  stand() { this.legs = null; }
  goTo([x, y], stop = 0.24) { // one step of "walk to that spot"
    const p = this.sim.pos, dx = x - p[0], dy = y - p[1], far = Math.hypot(dx, dy);
    let a = Math.atan2(dy, dx) - this.sim.yaw;
    a = Math.atan2(Math.sin(a), Math.cos(a));
    const go = far > stop;
    this.walk([go ? clamp(far - stop + 0.08, 0, 0.32) * Math.max(0, Math.cos(a)) : 0, 0, Math.abs(a) > 0.12 || go ? clamp(1.6 * a, -0.85, 0.85) : 0]);
    return far;
  }
  power(on) { // the battery
    this.awake = on;
    this.sim.setLimp(!on);
    this.face.on = on;
  }
  // --- once per picture
  frame(dt) {
    this.t += dt;
    const { sim, face } = this;
    if (this.view.live) {
      if (sim.fallen && !sim.limp) {
        this.down += dt * (sim.paused ? 0 : 1);
        if (this.down < 0.05 + dt) this.say('oops');
        if (this.rescue && this.down > 1.7) this.pickUp();
      } else this.down = 0;
    }
    const natural = sim.fallen ? 'dizzy' : sim.hand ? 'wow' : 'calm';
    face.mood = this.mood || natural;
    this.view.frame(dt);
    this.view.update(sim);
    face.frame(dt, this.t);
  }
  pickUp(at) {
    const p = this.sim.pos, yaw = this.sim.yaw, t = this.sim.tray >= 0;
    this.view.blendFrom(0.8);
    this.sim.reset(at || (t ? {} : { x: p[0], y: p[1], yaw: Number.isFinite(yaw) ? yaw : 0 }));
    this.walker.reset();
    this.down = 0;
    this.onPickUp?.();
  }
}
