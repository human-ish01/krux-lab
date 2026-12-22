// Set 1 and the last set: the inside of GPT-3, drawn to count.
//
// 96 layers. One layer holds 110,592 neurons, and the top slab shows every one
// of them as a dot: a grid of 384 × 288. The first 128 rows of dots are the
// attention block (49,152), the other 160 are the perceptron block (61,440).
// The counts follow the method in The Welch Labs Illustrated Guide to AI,
// figure 1.35 (embedding width 12,288: 4 × for attention, 5 × for the
// perceptron block).

import * as THREE from 'three';
import { FOV, M, SANS, tex, V, lerp } from '../kit.js';
import { CHATGPT } from '../logo.js';
import { ANSWER } from '../screens.js';

export const DIVE = 2600; // how long the fall into a dot takes, in ms
export const GPT3 = { layers: 96, attention: 49152, mlp: 61440, perLayer: 110592, weights: 175e9 };
const COLS = 384, ROWS = 288, W = 48, D = 36, PITCH = 0.92;
const ATT = (128 / ROWS) * D;
const DOT = 0.03; // radius of one dot
// three.js sizes points without looking at the lens, so correct for it: a flat dot and a real ball then match.
const SPRITE = (2 * DOT) / Math.tan((FOV * Math.PI) / 360);

const REPLY = ANSWER.join('').split(' ');

export function towerSet(scene, { changed = () => {} } = {}) {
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

  // Every neuron of the top layer, all the same size and colour. Far away each one
  // is a flat sprite of a ball. Near the camera real balls stand in the same places
  // with the same shading, so you can fly right up to any of them.
  const pos = new Float32Array(COLS * ROWS * 3), col = new Float32Array(COLS * ROWS * 3);
  const cA = new THREE.Color(0x3f3f46), cM = new THREE.Color(0x064e48);
  for (let r = 0, k = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++, k++) {
      pos[k * 3] = ((c + 0.5) / COLS - 0.5) * (W - 0.4);
      pos[k * 3 + 1] = 0.21 + DOT * 0.94;
      pos[k * 3 + 2] = ((r + 0.5) / ROWS - 0.5) * (D - 0.4);
      (r < 128 ? cA : cM).toArray(col, k * 3);
    }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const ball = tex(256, 256, (g) => {
    const c = g.createRadialGradient(104, 88, 6, 128, 128, 128);
    c.addColorStop(0, '#ffffff');
    c.addColorStop(0.3, '#d9d9d9');
    c.addColorStop(0.75, '#a6a6a6');
    c.addColorStop(1, '#7d7d7d');
    g.fillStyle = c;
    g.beginPath();
    g.arc(128, 128, 127, 0, 7);
    g.fill();
  });
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: SPRITE, map: ball, alphaTest: 0.05, transparent: true, vertexColors: true, sizeAttenuation: true, toneMapped: false }));
  pts.frustumCulled = false;
  top.add(pts);
  const NC = 17, NR = 13;
  const near = new THREE.InstancedMesh(new THREE.SphereGeometry(DOT, 36, 24), new THREE.MeshMatcapMaterial({ matcap: ball, toneMapped: false }), NC * NR);
  near.frustumCulled = false;
  top.add(near);
  // A thin ring lies around the dot under the pointer. The dot itself never changes size.
  const ring = new THREE.Mesh(new THREE.RingGeometry(DOT * 1.3, DOT * 1.5, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false }));
  ring.visible = false;
  top.add(ring);
  const dotAt = (c, r) => V(pos[(r * COLS + c) * 3], pos[1], pos[(r * COLS + c) * 3 + 2]);
  const m0 = new THREE.Matrix4(), HOME = [250, 220];
  let pick = dotAt(...HOME), picked = false, asked = false;
  function gather([c, r]) {
    pick = dotAt(c, r);
    for (let y = 0, k = 0; y < NR; y++)
      for (let x = 0; x < NC; x++, k++) {
        const cc = c + x - (NC >> 1), rr = r + y - (NR >> 1), on = cc >= 0 && rr >= 0 && cc < COLS && rr < ROWS;
        near.setMatrixAt(k, on ? m0.makeTranslation(...dotAt(cc, rr).toArray()) : m0.makeScale(0, 0, 0));
        near.setColorAt(k, rr < 128 ? cA : cM);
      }
    near.instanceMatrix.needsUpdate = near.instanceColor.needsUpdate = true;
  }
  gather(HOME);
  const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0)), hitAt = new THREE.Vector3();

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
  // The same drawing of ChatGPT's screen as in screens.js, so the film can cut between them.
  const mark = new Path2D(CHATGPT);
  const logo = (g, x, y, size) => {
    g.save();
    g.translate(x, y);
    g.scale(size / 24, size / 24);
    g.fillStyle = '#0d0d0d';
    g.fill(mark, 'evenodd');
    g.restore();
  };
  const pill = (g, x, y, w, h, r, fill, line) => {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    if (fill) (g.fillStyle = fill), g.fill();
    if (line) (g.strokeStyle = line), (g.lineWidth = 3), g.stroke();
  };
  const draw = (g, w, h) => {
    g.save();
    pill(g, 3, 3, w - 6, h - 6, 40, '#fff');
    g.clip();
    g.fillStyle = '#f9f9f9';
    g.fillRect(0, 0, 290, h);
    logo(g, 44, 44, 50);
    [150, 190, 128, 170, 142].forEach((n, k) => pill(g, 44, 160 + k * 48, n, 15, 7, '#e6e6e6'));
    g.restore();
    pill(g, 3, 3, w - 6, h - 6, 40, null, '#dcdcdc');
    g.fillStyle = '#0d0d0d';
    g.font = `500 38px ${SANS}`;
    g.fillText('ChatGPT', 335, 82);
    pill(g, w - 580, 134, 510, 92, 42, '#f4f4f4');
    g.fillStyle = '#0d0d0d';
    g.font = `400 45px ${SANS}`;
    g.fillText('Why is the sky blue?', w - 536, 195);
    logo(g, 335, 296, 48);
    g.fillStyle = '#0d0d0d';
    g.font = `400 48px ${SANS}`;
    const [cx, cy] = wrap(g, REPLY.slice(0, words).join(' '), 412, 338, w - 500, 76);
    if (words < REPLY.length) {
      g.beginPath();
      g.arc(cx + 16, cy - 15, 15, 0, 7);
      g.fill();
    }
    pill(g, 335, h - 146, w - 405, 96, 48, '#fff', '#dcdcdc');
    g.fillStyle = '#8f8f8f';
    g.font = `400 36px ${SANS}`;
    g.fillText('Ask anything', 384, h - 86);
    g.fillStyle = '#0d0d0d';
    g.beginPath();
    g.arc(w - 122, h - 98, 34, 0, 7);
    g.fill();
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
    ],
    shots: {
      chat: () => ({ t: V(0, 60, 74), p: V(0, 60, 129), fit: 50 }),
      ghost: () => ({ t: V(0, 56, 40), p: V(16, 66, 158), fit: 60 }),
      tower: () => ({ t: V(0, 46, 0), p: V(88, 106, 206), fit: 74 }),
      layer: () => ({ t: V(0, topY(), 0), p: V(6, topY() + 34, 44), fit: 50, zoom: true, ms: 2400 }),
      dots: () => ({ t: V(pick.x, topY(), pick.z), p: V(pick.x + 0.5, topY() + 2.3, pick.z + 2.1), zoom: true, ms: 3000 }),
      // Straight at the chosen dot, until it fills the screen.
      dive: () => ({ t: V(pick.x, top.position.y + pick.y, pick.z), p: V(pick.x + 0.003, top.position.y + pick.y + 0.031, pick.z + 0.027), zoom: true, ms: DIVE }),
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
    // Ask the reader to choose a dot, any dot.
    choose() {
      asked = true;
      picked = ring.visible = false;
      gather(HOME);
    },
    get picked() {
      return picked;
    },
    // What is under the pointer: the nearest dot on the top floor.
    touch(ray) {
      if (!asked || picked) return null;
      floor.constant = -(top.position.y + pos[1]);
      if (!ray.ray.intersectPlane(floor, hitAt)) return null;
      const c = Math.floor((hitAt.x / (W - 0.4) + 0.5) * COLS), r = Math.floor((hitAt.z / (D - 0.4) + 0.5) * ROWS);
      return c >= 0 && r >= 0 && c < COLS && r < ROWS ? { kind: 'dot', c, r } : null;
    },
    hover(u) {
      ring.visible = !!u;
      if (u) ring.position.copy(dotAt(u.c, u.r)).setY(0.215);
    },
    click(u) {
      ring.visible = false;
      gather([u.c, u.r]);
      picked = true;
      changed();
      return 'dive';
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
      if (cam) {
        pts.material.opacity = Math.max(0.12, Math.min(1, 26 / Math.hypot(cam.position.x, cam.position.y - top.position.y, cam.position.z)));
        near.visible = cam.position.y - top.position.y < 6;
      }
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
