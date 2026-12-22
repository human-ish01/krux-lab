// The Mark I Perceptron, simplified: a camera looks at a card, 400 light cells
// see it, fixed random wires feed 512 middle units, and motors turn the knob of
// every middle unit that was active when the answer was wrong.
//
// The learning is real and runs here: 400 cells, 512 units, one answer.
// Simplified: each middle unit reads 20 cells (the real machine allowed up to 40
// wires per cell), one output instead of eight, and only some wires are drawn.

import * as THREE from 'three';
import { add, M, rng, SANS, TEAL, tex, V, wire } from '../kit.js';

export function mark1Set(scene) {
  const G = new THREE.Group();
  scene.add(G);
  const dark = M({ color: 0x27272a, roughness: 0.5, metalness: 0.2 });
  const steel = M({ color: 0xc9cbd0, roughness: 0.3, metalness: 0.8 });
  // A floor that fades out, so the hall has no edge.
  const fade = tex(256, 256, (g, w, h) => {
    const f = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    f.addColorStop(0, '#fff');
    f.addColorStop(0.45, '#fff');
    f.addColorStop(1, '#000');
    g.fillStyle = f;
    g.fillRect(0, 0, w, h);
  });
  const floor = add(G, new THREE.PlaneGeometry(330, 210), M({ color: 0xe9e9ec, roughness: 0.9, transparent: true, alphaMap: fade }), 8, 0, 6, false);
  floor.rotation.x = -Math.PI / 2;

  // the card on its easel
  let card = { right: false, px: 3, py: 7 };
  const cardTex = tex(512, 512, (g) => paintCard(g));
  function paintCard(g) {
    g.fillStyle = '#fffdf6';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = '#d4d4d8';
    g.lineWidth = 3;
    g.setLineDash([12, 12]);
    g.beginPath();
    g.moveTo(256, 16);
    g.lineTo(256, 496);
    g.stroke();
    g.setLineDash([]);
    if (!card) return;
    g.fillStyle = '#18181b';
    g.fillRect((card.px / 20) * 512, (card.py / 20) * 512, 128, 128);
  }
  const easel = new THREE.Group();
  easel.position.set(-58, 0, -4);
  easel.rotation.y = 0.72;
  G.add(easel);
  add(easel, new THREE.BoxGeometry(17, 17, 0.6), dark, 0, 19, -0.4);
  add(easel, new THREE.PlaneGeometry(15.6, 15.6), new THREE.MeshBasicMaterial({ map: cardTex, toneMapped: false }), 0, 19, 0, false);
  for (const s of [-1, 1]) add(easel, new THREE.CylinderGeometry(0.4, 0.4, 22, 10), steel, s * 6, 10, -1.2).rotation.z = s * 0.12;

  // the camera
  const camG = new THREE.Group();
  camG.position.set(-33, 0, 14);
  camG.rotation.y = 0.62;
  G.add(camG);
  add(camG, new THREE.BoxGeometry(11, 8, 8), dark, 0, 19, 0);
  const lens = add(camG, new THREE.CylinderGeometry(2.6, 3, 5, 32), M({ color: 0x18181b, roughness: 0.25, metalness: 0.5 }), -7.6, 19, 0);
  lens.rotation.z = Math.PI / 2;
  add(camG, new THREE.CircleGeometry(2.1, 32), new THREE.MeshPhysicalMaterial({ color: 0x6fa8c9, roughness: 0.05, clearcoat: 1 }), -10.15, 19, 0, false).rotation.y = -Math.PI / 2;
  for (const a of [0, 2.09, 4.19]) {
    const leg = add(camG, new THREE.CylinderGeometry(0.4, 0.5, 17, 10), steel, Math.cos(a) * 2.6, 7.8, Math.sin(a) * 2.6);
    leg.rotation.z = Math.cos(a) * 0.28;
    leg.rotation.x = -Math.sin(a) * 0.28;
  }

  // 400 light cells
  const N = 20, S = 0.98;
  add(G, new THREE.BoxGeometry(23, 25, 2), dark, -8, 17, -8);
  const cells = new THREE.InstancedMesh(new THREE.SphereGeometry(0.4, 14, 10), new THREE.MeshBasicMaterial({ toneMapped: false }), N * N);
  const m4 = new THREE.Matrix4();
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) cells.setMatrixAt(r * N + c, m4.makeTranslation(-8 + (c - 9.5) * S, 17 - (r - 9.5) * S, -6.9));
  cells.frustumCulled = false;
  G.add(cells);

  // the rack: 512 knobs with a motor behind each one
  const KC = 32, KR = 16, KS = 1.36, KX = 37;
  add(G, new THREE.BoxGeometry(KC * KS + 4, KR * KS + 6, 4), dark, KX, 17, -10);
  add(G, new THREE.BoxGeometry(KC * KS + 6, 2, 6), steel, KX, 1.6, -10);
  const knob = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.52, 0.56, 0.7, 20).rotateX(Math.PI / 2), M({ color: 0x52525b, roughness: 0.4 }), KC * KR);
  const tick = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.5, 0.1).translate(0, 0.24, 0.4), new THREE.MeshBasicMaterial({ toneMapped: false }), KC * KR);
  knob.frustumCulled = tick.frustumCulled = false;
  G.add(knob, tick);

  // wires, seen and unseen
  const wr = rng(11);
  for (let k = 0; k < 70; k++) {
    const a = V(-8 + (wr() - 0.5) * 18, 7 + wr() * 20, -9), b = V(KX - (KC * KS) / 2 + wr() * 14, 8 + wr() * 18, -12);
    wire(G, a, b, [0x3f3f46, 0x71717a, 0xb45309, 0x0f766e, 0xa1a1aa][k % 5], 4 + wr() * 9, 0.13);
  }

  // the answer: two lamps
  const lampTex = (t) =>
    tex(256, 96, (g) => {
      g.fillStyle = '#27272a';
      g.fillRect(0, 0, 256, 96);
      g.fillStyle = '#fafafa';
      g.font = `600 54px ${SANS}`;
      g.textAlign = 'center';
      g.fillText(t, 128, 66);
    });
  add(G, new THREE.BoxGeometry(20, 14, 5), dark, 78, 14, -8);
  add(G, new THREE.BoxGeometry(3, 8, 3), steel, 78, 3.6, -8);
  const lamps = [-1, 1].map((s) => {
    const mat = M({ color: 0xf4f4f5, roughness: 0.2, emissive: TEAL, emissiveIntensity: 0 });
    add(G, new THREE.SphereGeometry(2.7, 28, 20), mat, 78 + s * 4.8, 16.5, -5.2);
    const l = add(G, new THREE.PlaneGeometry(7, 2.6), new THREE.MeshBasicMaterial({ map: lampTex(s < 0 ? 'LEFT' : 'RIGHT'), toneMapped: false }), 78 + s * 4.8, 10.8, -5.4, false);
    l.renderOrder = 1;
    return mat;
  });

  // ---------- the machine itself ----------
  const UN = 512, WIRES = 20;
  let st;
  const wd = new Float32Array(UN);
  function reset() {
    const r = rng(7);
    st = {
      units: Array.from({ length: UN }, () => Array.from({ length: WIRES }, () => [Math.floor(r() * 400), r() < 0.5 ? -1 : 1])),
      w: new Float32Array(UN),
      b: 0,
      log: [],
      r,
      lamp: 0,
      last: null,
    };
    card = null;
    lampsTo(0);
    cardTex.redraw(paintCard);
    paintCells();
  }
  const lampsTo = (v) => {
    st.lamp = v;
  };
  const seen = () => {
    const x = new Uint8Array(400);
    if (card) for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) x[(card.py + j) * 20 + card.px + i] = 1;
    return x;
  };
  const cOn = new THREE.Color(0xffd166), cOff = new THREE.Color(0x3f3f46), cUp = new THREE.Color(0x2dd4bf), cDn = new THREE.Color(0xffffff), cZero = new THREE.Color(0x8b8b93);
  function paintCells() {
    // the camera sees light: white card = lit cell, black mark = dark cell. We show the mark lit so it is easy to see.
    const x = seen();
    for (let i = 0; i < 400; i++) cells.setColorAt(i, x[i] ? cOn : cOff);
    cells.instanceColor.needsUpdate = true;
  }
  // Show one card. Wrong answer: the motors run.
  function one(quiet = false) {
    const right = st.r() < 0.5, px = Math.floor(st.r() * 5) + (right ? 10 : 0), py = Math.floor(st.r() * 15);
    card = { right, px, py };
    const x = seen(), t = right ? 1 : -1;
    const on = st.units.map((u) => u.reduce((s, [i, g]) => s + g * x[i], 0) > 0);
    const out = on.reduce((s, v, i) => s + (v ? st.w[i] : 0), 0) + st.b;
    const ok = out * t > 0;
    if (!ok) {
      on.forEach((v, i) => v && (st.w[i] += t));
      st.b += t;
    }
    st.log.push(ok);
    st.last = { right, ok, said: out > 0 ? 1 : out < 0 ? -1 : 0, moved: ok ? 0 : on.filter(Boolean).length };
    st.lamp = st.last.said;
    if (!quiet) {
      cardTex.redraw(paintCard);
      paintCells();
    }
    return st.last;
  }
  // Put a card on the easel without asking for an answer.
  function peek() {
    card = { right: false, px: 3, py: 7 };
    cardTex.redraw(paintCard);
    paintCells();
  }
  function runTo(n) {
    reset();
    for (let k = 0; k < n; k++) one(true);
    if (n) {
      cardTex.redraw(paintCard);
      paintCells();
    }
  }
  const cLampOff = new THREE.Color(0xa1a1aa), cLampOn = new THREE.Color(0x0d9488);
  const q = new THREE.Quaternion(), zAx = V(0, 0, 1), p = V(0, 0, 0), one3 = V(1, 1, 1);
  function layKnobs() {
    for (let i = 0; i < UN; i++) {
      p.set(KX + ((i % KC) - (KC - 1) / 2) * KS, 17 - (Math.floor(i / KC) - (KR - 1) / 2) * KS, -7.7);
      q.setFromAxisAngle(zAx, -Math.max(-2.4, Math.min(2.4, wd[i] * 0.55)));
      m4.compose(p, q, one3);
      knob.setMatrixAt(i, m4);
      tick.setMatrixAt(i, m4);
      tick.setColorAt(i, st.w[i] > 0 ? cUp : st.w[i] < 0 ? cDn : cZero);
    }
    knob.instanceMatrix.needsUpdate = tick.instanceMatrix.needsUpdate = true;
    if (tick.instanceColor) tick.instanceColor.needsUpdate = true;
  }
  reset();
  layKnobs();

  return {
    G,
    near: 1,
    far: 600,
    tags: [
      ['Card', () => V(-58, 30, -4), 'card'],
      ['Camera', () => V(-33, 25, 14), 'camera'],
      ['400 light cells', () => V(-8, 31, -8), 'cells'],
      ['512 knobs, each with a motor', () => V(KX, 32, -8), 'motors'],
      ['Answer', () => V(78, 23, -6), 'answer'],
    ],
    shots: {
      hall: () => ({ t: V(8, 13, -4), p: V(2, 44, 128), fit: 156 }),
      eye: () => ({ t: V(-30, 15, 0), p: V(-14, 30, 64), fit: 78 }),
      motors: () => ({ t: V(KX, 16, -8), p: V(KX - 8, 22, 40), fit: 56 }),
    },
    one,
    runTo,
    peek,
    get log() {
      return st.log;
    },
    get last() {
      return st.last;
    },
    snap() {
      wd.set(st.w);
      layKnobs();
    },
    tick(dt) {
      let moving = false;
      for (let i = 0; i < UN; i++) {
        const d = st.w[i] - wd[i];
        if (d) {
          wd[i] = Math.abs(d) < 0.01 ? st.w[i] : wd[i] + d * Math.min(1, dt * 6);
          moving = true;
        }
      }
      if (moving) layKnobs();
      lamps.forEach((m, k) => {
        const to = st.lamp === (k ? 1 : -1) ? 1 : 0;
        m.emissiveIntensity += (to - m.emissiveIntensity) * Math.min(1, dt * 10);
        m.color.copy(cLampOff).lerp(cLampOn, Math.min(1, m.emissiveIntensity));
      });
    },
  };
}
