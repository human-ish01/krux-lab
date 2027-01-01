// Runs many tries at once, one per spare processor core.
export class Gym {
  constructor(xml, n = Math.max(1, Math.min((navigator.deviceMemory || 8) >= 8 ? 4 : 2, (navigator.hardwareConcurrency || 4) - 1))) {
    this.waiting = new Map();
    this.queue = [];
    this.id = 0;
    this.team = Array.from({ length: n }, () => {
      const w = new Worker(new URL('./train-worker.js', import.meta.url), { type: 'module' });
      w.idle = false;
      w.onmessage = ({ data }) => {
        if (!data.ready) { const f = this.waiting.get(data.id); this.waiting.delete(data.id); f?.ok(data); }
        w.idle = true;
        this.feed();
      };
      w.onerror = (e) => { // a room that will not open: everyone waiting hears about it
        this.failed = new Error(`a practice room did not open (${e.message || 'unknown reason'})`);
        for (const f of this.waiting.values()) f.no(this.failed);
        this.waiting.clear();
      };
      w.postMessage({ xml });
      return w;
    });
  }
  feed() { for (const w of this.team) if (w.idle && this.queue.length) { w.idle = false; w.postMessage(this.queue.shift()); } }
  try(job) { return this.failed ? Promise.reject(this.failed) : new Promise((ok, no) => { const id = ++this.id; this.waiting.set(id, { ok, no }); this.queue.push({ ...job, id }); this.feed(); }); }
  all(jobs) { return Promise.all(jobs.map((j) => this.try(j))); }
  close() { for (const w of this.team) w.terminate(); }
}
