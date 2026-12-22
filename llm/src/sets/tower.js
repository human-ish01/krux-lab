// Set 1 and the last set: the inside of GPT-3, drawn to count.
//
// 96 layers. One layer holds 110,592 neurons, and the top slab shows every one
// of them as a dot: a grid of 384 × 288. The first 128 rows of dots are the
// attention block (49,152), the other 160 are the perceptron block (61,440).
// The counts follow the method in The Welch Labs Illustrated Guide to AI,
// figure 1.35 (embedding width 12,288: 4 × for attention, 5 × for the
// perceptron block).

import * as THREE from 'three';
import { add, INK, M, MONO, SANS, TEAL, tex, V, lerp } from '../kit.js';

export const GPT3 = { layers: 96, attention: 49152, mlp: 61440, perLayer: 110592, weights: 175e9 };
const COLS = 384, ROWS = 288, W = 48, D = 36, PITCH = 0.92;
const ATT = (128 / ROWS) * D;

const REPLY = 'Because air scatters blue light more than red light, so blue reaches your eyes from every direction.'.split(' ');

export function towerSet(scene) {
  const G = new THREE.Group();
  scene.add(G);
  const MAXC = 10;
  const box = (d) => new THREE.BoxGeometry(W, 0.42, d);
  const att = new THREE.InstancedMesh(box(ATT - 0.3), M({ color: 0xb9b9c0, roughness: 0.5 }), GPT3.layers * MAXC);
  const mlp = new THREE.InstancedMesh(box(D - ATT - 0.3), M({ color: 0x2f9c91, roughness: 0.5 }), GPT3.layers * MAXC);
  for (const m of [att, mlp]) {
    m.castShadow = true;
    m.frustumCulled = false;
    G.add(m);
  }
  const top = new THREE.Group();
  G.add(top);

  // every neuron of the top layer, one point each
  const pos = new Float32Array(COLS * ROWS * 3), col = new Float32Array(COLS * ROWS * 3);
  const cA = new THREE.Color(0x3f3f46), cM = new THREE.Color(0x064e48);
  for (let r = 0, k = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++, k++) {
      pos[k * 3] = ((c + 0.5) / COLS - 0.5) * (W - 0.4);
      pos[k * 3 + 1] = 0.27;
      pos[k * 3 + 2] = ((r + 0.5) / ROWS - 0.5) * (D - 0.4);
      (r < 128 ? cA : cM).toArray(col, k * 3);
    }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dotTex = tex(64, 64, (g) => {
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(32, 32, 28, 0, 7);
    g.fill();
  });
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.085, map: dotTex, alphaTest: 0.05, transparent: true, vertexColors: true, sizeAttenuation: true }));
  pts.frustumCulled = false;
  top.add(pts);
  // the one we visit
  const pick = V(pos[(220 * COLS + 250) * 3], 0.3, pos[(220 * COLS + 250) * 3 + 2]);
  add(top, new THREE.SphereGeometry(0.075, 24, 16), M({ color: INK, roughness: 0.3 }), pick.x, pick.y, pick.z, false);

  // the chat window
  let words = 0, ghost = 0, ghostT = 0, typing = false, typeT = 0;
  const wrap = (g, text, x, y, w, lh) => {
    let line = '';
    for (const word of text.split(' ')) {
      if (g.measureText(line + word).width > w) {
        g.fillText(line, x, y);
        y += lh;
        line = '';
      }
      line += word + ' ';
    }
    g.fillText(line, x, y);
    return [x + g.measureText(line).width, y];
  };
  const draw = (g, w, h) => {
    g.fillStyle = '#fff';
    g.beginPath();
    g.roundRect(4, 4, w - 8, h - 8, 44);
    g.fill();
    g.strokeStyle = '#e4e4e7';
    g.lineWidth = 4;
    g.stroke();
    g.fillStyle = '#f4f4f5';
    g.beginPath();
    g.roundRect(w - 780, 90, 690, 130, 40);
    g.fill();
    g.fillStyle = '#18181b';
    g.font = `500 54px ${SANS}`;
    g.fillText('Why is the sky blue?', w - 700, 174);
    g.font = `400 58px ${SANS}`;
    const [cx, cy] = wrap(g, REPLY.slice(0, words).join(' '), 100, 350, w - 220, 92);
    g.fillStyle = '#0d9488';
    if (words < REPLY.length) g.fillRect(cx, cy - 48, 26, 58);
    g.fillStyle = '#a1a1aa';
    g.font = `500 30px ${MONO}`;
    g.fillText(`${words} WORD${words === 1 ? '' : 'S'} SO FAR`, 100, h - 70);
  };
  const face = tex(1500, 860, draw);
  const card = new THREE.Mesh(new THREE.PlaneGeometry(45, 25.8), new THREE.MeshBasicMaterial({ map: face, transparent: true, toneMapped: false }));
  card.position.set(0, 60, 74);
  G.add(card);

  let shown = GPT3.layers, target = GPT3.layers, copies = 1, copiesT = 1;
  const m4 = new THREE.Matrix4(), hide = new THREE.Matrix4().makeScale(0, 0, 0);
  const at = (c) => (c === 0 ? [0, 0] : [(((c - 1) % 5) - 2) * 66, -70 - Math.floor((c - 1) / 5) * 62]);
  const lay = () => {
    for (let c = 0; c < MAXC; c++) {
      const [ox, oz] = at(c);
      for (let k = 0; k < GPT3.layers; k++) {
        const i = c * GPT3.layers + k;
        const on = c === 0 ? k < shown : k < (GPT3.layers * (copies - 1)) / 9;
        if (!on) {
          att.setMatrixAt(i, hide);
          mlp.setMatrixAt(i, hide);
          continue;
        }
        const drop = c === 0 ? Math.max(0, k + 1 - shown) * 8 : 0;
        att.setMatrixAt(i, m4.makeTranslation(ox, k * PITCH + drop, oz - D / 2 + ATT / 2));
        mlp.setMatrixAt(i, m4.makeTranslation(ox, k * PITCH + drop, oz + D / 2 - (D - ATT) / 2));
      }
    }
    att.instanceMatrix.needsUpdate = mlp.instanceMatrix.needsUpdate = true;
    top.position.y = Math.max(0, Math.ceil(shown) - 1) * PITCH + 0.02;
  };
  lay();

  const topY = () => (Math.max(1, target) - 1) * PITCH;
  return {
    G,
    near: 0.02,
    far: 1400,
    tags: [
      ['96 layers', () => V(-W / 2 - 2, GPT3.layers * PITCH * 0.5, D / 2), 'layers'],
      ['Attention block', () => V(-12, topY() + 2, -D / 2 + ATT / 2), 'attention'],
      ['Perceptron block', () => V(-12, topY() + 2, D / 2 - (D - ATT) / 2), 'mlp'],
    ],
    shots: {
      chat: () => ({ t: V(0, 60, 74), p: V(0, 60, 129), fit: 50 }),
      ghost: () => ({ t: V(0, 56, 40), p: V(16, 66, 158), fit: 60 }),
      tower: () => ({ t: V(0, 46, 0), p: V(88, 106, 206), fit: 74 }),
      layer: () => ({ t: V(0, topY(), 0), p: V(6, topY() + 34, 44), fit: 50 }),
      dots: () => ({ t: V(pick.x, topY(), pick.z), p: V(pick.x + 1.2, topY() + 5.2, pick.z + 6.2) }),
      neuron: () => ({ t: V(pick.x, topY() + 0.3, pick.z), p: V(pick.x + 0.04, topY() + 0.72, pick.z + 0.42), ms: 3200 }),
      low: () => ({ t: V(0, topY() * 0.52, 0), p: V(58 + topY() * 0.4, topY() * 0.6 + 40, 96 + topY() * 1.35), fit: 66 }),
      city: () => ({ t: V(0, 24, -70), p: V(40, 190, 290), fit: 260 }),
    },
    layers(n, instant = false) {
      target = Math.max(1, Math.min(GPT3.layers, n));
      if (instant) shown = target;
      lay();
    },
    get count() {
      return target;
    },
    copies(n, instant = false) {
      copiesT = n;
      if (instant) copies = n;
      lay();
    },
    chat({ on = true, n = 0, type = false, see = 0, alone = false } = {}) {
      card.visible = on;
      att.visible = mlp.visible = top.visible = !alone;
      words = n;
      typing = type;
      typeT = 0;
      ghostT = see;
      face.redraw(draw);
    },
    snap() {
      shown = target;
      copies = copiesT;
      ghost = ghostT;
      card.material.opacity = 1 - ghost * 0.3;
      lay();
    },
    tick(dt, reduce, cam) {
      // From far away the dots would blend into black: fade them until you are close enough to see one.
      if (cam) pts.material.opacity = Math.max(0.12, Math.min(1, 26 / Math.hypot(cam.position.x, cam.position.y - top.position.y, cam.position.z)));
      if (shown !== target || copies !== copiesT) {
        const sp = Math.max(6, Math.abs(target - shown) * 2.2);
        shown = Math.abs(target - shown) < sp * dt ? target : shown + Math.sign(target - shown) * sp * dt;
        copies = Math.abs(copiesT - copies) < 0.02 ? copiesT : lerp(copies, copiesT, Math.min(1, dt * 1.8));
        if (reduce) (shown = target), (copies = copiesT);
        lay();
      }
      if (typing && words < REPLY.length) {
        typeT += dt;
        if (typeT > 0.32) {
          typeT = 0;
          words++;
          face.redraw(draw);
        }
      }
      ghost = lerp(ghost, ghostT, Math.min(1, dt * 2));
      card.material.opacity = 1 - ghost * 0.3;
    },
  };
}
