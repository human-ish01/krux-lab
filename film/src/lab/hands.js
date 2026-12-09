// Webcam hand tracking with MediaPipe Hand Landmarker (@mediapipe/tasks-vision 1.3.0).
// It finds 21 points on each hand. We smooth them, then turn distances between
// points into simple, stable signals: where the cursor is, how closed the pinch
// is, whether the hand is a fist or an open palm.
//
// Landmark numbers (MediaPipe): 0 wrist, 4 thumb tip, 5 index knuckle, 8 index tip,
// 9 middle knuckle, 12 middle tip, 16 ring tip, 20 little-finger tip.

import { HandLandmarker } from '@mediapipe/tasks-vision';
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url';
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url';

const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
export const CONNECTIONS = HandLandmarker.HAND_CONNECTIONS;

// One Euro filter: smooths hard when the hand is still (kills shake), smooths
// little when it moves fast (kills lag). Casiez, Roussel and Vogel, CHI 2012.
class OneEuro {
  constructor(minCutoff = 1.4, beta = 0.02, dCutoff = 1.0) {
    Object.assign(this, { minCutoff, beta, dCutoff, x: null, dx: 0 });
  }
  static alpha(cutoff, dt) {
    const tau = 1 / (2 * Math.PI * cutoff);
    return 1 / (1 + tau / dt);
  }
  filter(v, dt) {
    if (this.x === null) return (this.x = v);
    const dxRaw = (v - this.x) / dt;
    this.dx += OneEuro.alpha(this.dCutoff, dt) * (dxRaw - this.dx);
    const cutoff = this.minCutoff + this.beta * Math.abs(this.dx);
    this.x += OneEuro.alpha(cutoff, dt) * (v - this.x);
    return this.x;
  }
}

const dist = (a, b, aspect) => Math.hypot((a.x - b.x) * aspect, a.y - b.y);

// One tracked hand: smoothed points plus the signals built from them.
export class Hand {
  constructor(label) {
    this.label = label;
    this.filters = Array.from({ length: 63 }, () => new OneEuro());
    this.pts = Array.from({ length: 21 }, () => ({ x: 0, y: 0, z: 0 }));
    this.seen = 0; // time last seen
    this.present = false;
    this.pinch = 1; // thumb-index gap divided by hand size (small = pinched)
    this.pinching = false;
    this.curl = 2; // fingertip-to-wrist distance / hand size, averaged over 4 fingers
    this.fist = false;
    this.open = false;
    this.cursor = { x: 0.5, y: 0.5 }; // screen fraction, already mirrored
  }
  // map(mx, my): screen position for a mirrored camera point; default stretches the middle of the picture
  update(raw, dt, aspect, map = null) {
    for (let i = 0; i < 21; i++) {
      const p = this.pts[i];
      p.x = this.filters[3 * i].filter(raw[i].x, dt);
      p.y = this.filters[3 * i + 1].filter(raw[i].y, dt);
      p.z = this.filters[3 * i + 2].filter(raw[i].z, dt);
    }
    const P = this.pts;
    const size = Math.max(1e-3, dist(P[0], P[9], aspect));
    this.pinch = dist(P[4], P[8], aspect) / size;
    // Two thresholds so the pinch does not flicker at the edge.
    if (!this.pinching && this.pinch < 0.32) this.pinching = true;
    else if (this.pinching && this.pinch > 0.46) this.pinching = false;
    this.curl = [8, 12, 16, 20].reduce((s, i) => s + dist(P[i], P[0], aspect), 0) / 4 / size;
    if (!this.fist && this.curl < 1.12 && !this.pinching) this.fist = true;
    else if (this.fist && this.curl > 1.35) this.fist = false;
    this.open = this.curl > 1.75 && this.pinch > 0.6;
    // Cursor: the base of the thumb and index finger (points 2 and 5). The
    // fingertips move when a pinch closes; their base barely does, so the ring
    // stays on the part you aimed at. Mirrored, and the middle 70% of the
    // camera picture covers the whole screen so you never reach the edge.
    const mx = 1 - (P[2].x + P[5].x) / 2;
    const my = (P[2].y + P[5].y) / 2;
    if (map) {
      const c = map(mx, my);
      this.cursor.x = Math.min(1, Math.max(0, c.x));
      this.cursor.y = Math.min(1, Math.max(0, c.y));
    } else {
      this.cursor.x = Math.min(1, Math.max(0, (mx - 0.15) / 0.7));
      this.cursor.y = Math.min(1, Math.max(0, (my - 0.12) / 0.66));
    }
  }
}

export class HandTracker {
  constructor(video) {
    this.video = video;
    this.landmarker = null;
    this.hands = new Map(); // 'Left' | 'Right' -> Hand
    this.lastVideoTime = -1;
    this.lastT = 0;
    this.ready = false;
    this.ms = 0; // last detection cost
    this.map = null; // see Hand.update
  }

  async start(onStatus = () => {}, deviceId = null) {
    onStatus('Asking for the camera…');
    await this.openCamera(deviceId);
    onStatus('Loading the hand model…');
    await this.loadModel();
    this.ready = true;
  }

  // Open a camera by id (any video device: a webcam, or a phone shown to the PC as a webcam).
  // Falls back to the default camera if that one is gone.
  async openCamera(deviceId = null, small = false) {
    if (deviceId?.startsWith('phone:')) {
      const [, ip, port] = deviceId.split(':');
      try {
        return await this.openPhone(ip, port);
      } catch (e) {
        // The phone failed: use a camera on the PC instead, if there is one.
        const cams = await HandTracker.cameras().catch(() => []);
        if (!cams.length) throw e;
        this.lastError = e.message;
        deviceId = null;
      }
    }
    this.stopPhone();
    // small: ask for 640 x 480. Some virtual cameras (DroidCam's free version) only really
    // deliver that size and send a flat green picture when asked for a bigger one.
    const size = small ? { width: { exact: 640 }, height: { exact: 480 } } : { width: { ideal: 1280 }, height: { ideal: 720 } };
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: deviceId ? { ...size, deviceId: { exact: deviceId } } : { ...size, facingMode: 'user' }, audio: false });
    } catch (e) {
      if (!deviceId) throw e;
      stream = await navigator.mediaDevices.getUserMedia({ video: { ...size, facingMode: 'user' }, audio: false });
    }
    this.video.srcObject?.getTracks().forEach((t) => t.stop());
    this.video.srcObject = stream;
    await this.video.play();
    this.deviceId = stream.getVideoTracks()[0]?.getSettings().deviceId || deviceId;
    this.label = stream.getVideoTracks()[0]?.label || '';
    this.lastVideoTime = -1;
    for (const h of this.hands.values()) h.present = false;
    return stream;
  }

  // A phone camera app over Wi-Fi (MJPEG at http://IP:PORT/video, e.g. DroidCam), passed through
  // the dev server (see vite.config.js) and turned into a normal video stream for the page.
  async openPhone(ip, port = 4747) {
    this.stopPhone();
    // Ask once, briefly, to read the phone's answer: a busy page instead of video gets a clear message.
    const url = `${import.meta.env.BASE_URL}phonecam?ip=${encodeURIComponent(ip)}&port=${encodeURIComponent(port)}`;
    const ctl = new AbortController();
    const probe = await fetch(`${url}&t=${Date.now()}`, { signal: ctl.signal }).catch((e) => ({ ok: false, status: 0, text: async () => e.message }));
    if (!probe.ok) {
      const why = await probe.text();
      if (why === 'BUSY') throw new Error('The phone app is busy: another program, probably the DroidCam PC app, is already using it. Pick "DroidCam Video" in the camera menu instead, or close the DroidCam PC app and try again.');
      if (why === 'NOT_VIDEO') throw new Error(`The phone at ${ip}:${port} answered, but not with video. Is the camera app open on the phone?`);
      throw new Error(why || `No answer from the phone at ${ip}:${port}.`);
    }
    ctl.abort();
    const img = document.createElement('img');
    img.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none';
    document.body.appendChild(img);
    img.src = `${url}&t=${Date.now()}`;
    const t0 = performance.now();
    while (!img.naturalWidth) {
      if (performance.now() - t0 > 7000) {
        img.remove();
        throw new Error(`No picture from the phone at ${ip}:${port}. Is the camera app open, and is the phone on the same Wi-Fi?`);
      }
      await new Promise((r) => setTimeout(r, 100));
    }
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const g = canvas.getContext('2d');
    const timer = setInterval(() => {
      if (img.naturalWidth && (canvas.width !== img.naturalWidth || canvas.height !== img.naturalHeight)) {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
      }
      g.drawImage(img, 0, 0, canvas.width, canvas.height);
    }, 1000 / 30);
    const stream = canvas.captureStream(30);
    this.video.srcObject?.getTracks().forEach((t) => t.stop());
    this.video.srcObject = stream;
    await this.video.play();
    this.phone = { img, timer };
    this.deviceId = `phone:${ip}:${port}`;
    this.lastVideoTime = -1;
    for (const h of this.hands.values()) h.present = false;
    return stream;
  }
  stopPhone() {
    if (!this.phone) return;
    clearInterval(this.phone.timer);
    this.phone.img.src = '';
    this.phone.img.remove();
    this.phone = null;
  }

  // Is the camera sending a flat, single-colour picture (DroidCam sends plain green when it
  // has no video from the phone)? Samples a tiny copy of the frame.
  blankFrame() {
    const v = this.video;
    if (v.readyState < 2 || !v.videoWidth) return null;
    this.probe ||= Object.assign(document.createElement('canvas'), { width: 32, height: 24 });
    const g = this.probe.getContext('2d', { willReadFrequently: true });
    g.drawImage(v, 0, 0, 32, 24);
    const px = g.getImageData(0, 0, 32, 24).data;
    let r = 0, gr = 0, b = 0, r2 = 0, g2 = 0, b2 = 0;
    const n = px.length / 4;
    for (let i = 0; i < px.length; i += 4) {
      r += px[i]; gr += px[i + 1]; b += px[i + 2];
      r2 += px[i] ** 2; g2 += px[i + 1] ** 2; b2 += px[i + 2] ** 2;
    }
    r /= n; gr /= n; b /= n;
    const spread = Math.sqrt(Math.max(0, r2 / n - r * r) + Math.max(0, g2 / n - gr * gr) + Math.max(0, b2 / n - b * b));
    if (spread > 6) return null; // a real room has variety
    return gr > r + 40 && gr > b + 40 ? 'green' : 'flat';
  }

  static async cameras() {
    const all = await navigator.mediaDevices.enumerateDevices();
    return all.filter((d) => d.kind === 'videoinput');
  }

  async loadModel() {
    if (this.landmarker) return;
    const opts = (delegate) => ({
      baseOptions: { modelAssetPath: MODEL_URL, delegate },
      runningMode: 'VIDEO',
      numHands: 2,
      minHandDetectionConfidence: 0.6,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });
    const fileset = { wasmLoaderPath, wasmBinaryPath };
    try {
      this.landmarker = await HandLandmarker.createFromOptions(fileset, opts('GPU'));
      this.delegate = 'GPU';
    } catch (e) {
      console.warn('GPU hand tracking failed, using CPU', e);
      this.landmarker = await HandLandmarker.createFromOptions(fileset, opts('CPU'));
      this.delegate = 'CPU';
    }
  }

  // Call every frame. Runs the model only when the camera has a new picture.
  update(now) {
    if (!this.ready || this.video.readyState < 2) return false;
    if (this.video.currentTime === this.lastVideoTime) return false;
    this.lastVideoTime = this.video.currentTime;
    const dt = this.lastT ? Math.max(1 / 120, (now - this.lastT) / 1000) : 1 / 30;
    this.lastT = now;
    const t0 = performance.now();
    const res = this.landmarker.detectForVideo(this.video, now);
    this.ms = performance.now() - t0;
    const aspect = this.video.videoWidth / Math.max(1, this.video.videoHeight);
    const seenNow = new Set();
    (res.landmarks || []).forEach((lm, i) => {
      const label = res.handedness?.[i]?.[0]?.categoryName || res.handednesses?.[i]?.[0]?.categoryName || `h${i}`;
      if (seenNow.has(label)) return; // two hands given the same label: keep the first
      seenNow.add(label);
      let h = this.hands.get(label);
      if (!h) this.hands.set(label, (h = new Hand(label)));
      if (!h.present) h.filters.forEach((f) => (f.x = null)); // re-entering: no smoothing from stale points
      h.update(lm, dt, aspect, this.map);
      h.present = true;
      h.seen = now;
    });
    for (const h of this.hands.values()) if (!seenNow.has(h.label) && now - h.seen > 150) h.present = false;
    return true;
  }

  present() {
    return [...this.hands.values()].filter((h) => h.present);
  }
}
