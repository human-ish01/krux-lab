// Python, in its own thread. This is MicroPython: a small, real Python, built to run
// in a browser. It gets the reader's code, runs it, and writes down what every
// variable was worth at every line, so the board can act it out afterwards.
//
// Its own thread means a loop that never ends can be stopped from outside.

import { loadMicroPython } from '@micropython/micropython-webassembly-pyscript/micropython.mjs';
import engine from 'virtual:python-engine';
import { TRACER, instrument } from './trace.js';

// The engine travels inside this file, so nothing has to be downloaded from anywhere
// else. Hand it over when the loader asks for it.
const bytes = Uint8Array.from(atob(engine), (c) => c.charCodeAt(0));
self.fetch = async () => new Response(bytes, { headers: { 'Content-Type': 'application/wasm' } });

let out = [];
const ready = loadMicroPython({ url: 'python.wasm', heapsize: 8 << 20, linebuffer: true, stdout: (s) => out.push(s) }).then((mp) => {
  mp.runPython(TRACER);
  return mp;
});

function problem(e, where) {
  const text = String(e.message || e), lines = [...text.matchAll(/line (\d+)/g)].map((m) => +m[1]);
  const last = text.trim().split('\n').pop(), m = last.match(/^(\w+)(?:: (.*))?$/s);
  return { kind: m?.[1] || e.type || 'Error', msg: m?.[2] || '', line: where[Math.min(lines.at(-1) || 1, where.length) - 1] };
}

self.onmessage = async ({ data }) => {
  const { id, src, setup = '', watch = [], race } = data;
  let mp;
  try {
    mp = await ready;
  } catch (e) {
    return self.postMessage({ id, dead: String(e) });
  }
  if (!src) return self.postMessage({ id, ready: true });
  out = [];
  if (race) {
    // How many times can this code run in `race` thousandths of a second? No tracing.
    try {
      mp.globals.set('_src', src);
      mp.globals.set('_setup', setup);
      mp.runPython('_r = {"__name__": "__main__"}\nexec(_setup, _r)\n_c = compile(_src, "you.py", "exec")\ndef _many(n):\n    for _ in range(n):\n        exec(_c, _r)');
      const many = mp.globals.get('_many'), t0 = performance.now();
      let n = 0, step = 20;
      while (performance.now() - t0 < race) {
        many(step);
        n += step;
        self.postMessage({ id, soFar: n });
      }
      return self.postMessage({ id, ok: true, times: n, ms: performance.now() - t0 });
    } catch (e) {
      return self.postMessage({ id, err: problem(e, [1]) });
    }
  }
  const { code, where } = instrument(src);
  let err = null;
  try {
    mp.globals.get('_run')(setup, code, JSON.stringify(watch));
  } catch (e) {
    err = problem(e, where);
  }
  let s = { ev: [], end: {}, n: 0 };
  try {
    s = JSON.parse(mp.globals.get('_state')());
  } catch {}
  self.postMessage({ id, ok: !err, err, ...s, out });
};
