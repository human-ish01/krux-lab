// Our own small network, saved at 14 moments while it learned to look (tools/alexnet/windows.py).
import data from './own.bin?inline';
import info from './own.json';

export function own() {
  const s = atob(data.slice(data.indexOf(',') + 1)), q = new Int8Array(s.length), one = 64 * 363;
  for (let i = 0; i < q.length; i++) q[i] = s.charCodeAt(i);
  return { ...info, w: info.steps.map((_, k) => Float32Array.from(q.subarray(k * one, (k + 1) * one), (v) => v * info.size[k])) };
}
