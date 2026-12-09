// Hear a finger snap through the microphone.
// A snap is a very short, sharp click with most of its energy at high pitch.
// So: keep only the high sounds (a high-pass filter), and call it a snap when the
// loudest sample jumps far above the usual background level and dies away fast.
// The sound is analysed in this browser and never recorded or sent anywhere.

export class SnapListener {
  constructor(ctx) {
    this.ctx = ctx;
    this.on = false;
    this.level = 0; // slow-moving background loudness
    this.peak = 0;
    this.cool = 0;
    this.onSnap = null;
  }

  async start() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    this.stream = stream;
    const src = this.ctx.createMediaStreamSource(stream);
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2200;
    this.an = this.ctx.createAnalyser();
    this.an.fftSize = 512;
    src.connect(hp);
    hp.connect(this.an); // not connected to the speakers
    this.buf = new Float32Array(this.an.fftSize);
    this.on = true;
  }

  stop() {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.on = false;
  }

  update(dt) {
    if (!this.on) return;
    this.an.getFloatTimeDomainData(this.buf);
    let peak = 0;
    let sum = 0;
    for (const v of this.buf) {
      peak = Math.max(peak, Math.abs(v));
      sum += v * v;
    }
    const rms = Math.sqrt(sum / this.buf.length);
    this.cool = Math.max(0, this.cool - dt);
    // sharp: the peak is far above the average inside this same short window,
    // and far above the room's usual level
    const sharp = peak > 4 * rms;
    if (this.cool === 0 && peak > 0.12 && peak > 8 * this.level && sharp) {
      this.cool = 0.6;
      this.onSnap?.(peak);
    }
    this.level += (rms - this.level) * Math.min(1, dt * 2);
    this.peak = peak;
  }
}
