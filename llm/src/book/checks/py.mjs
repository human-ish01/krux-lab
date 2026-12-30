// Runs one program (from stdin) in the page's own MicroPython, followed line by line, exactly as the page does.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { loadMicroPython } from '@micropython/micropython-webassembly-pyscript/micropython.mjs';
import { TRACER, instrument } from '../../python/trace.js';
const url = createRequire(import.meta.url).resolve('@micropython/micropython-webassembly-pyscript/micropython.wasm'), src = readFileSync(0, 'utf8');
const mp = await loadMicroPython({ url, heapsize: 8 << 20, linebuffer: true, stdout: (s) => console.log(s) }), t0 = performance.now();
mp.runPython(TRACER);
try {
  mp.globals.get('_run')('', instrument(src).code, '[]');
} catch (e) {
  console.error(String(e.message || e));
  process.exit(1);
}
const ms = performance.now() - t0;
if (ms > 2500) console.error(`slow: ${Math.round(ms)} ms`);
