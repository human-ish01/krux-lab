// Ask Python to run something. `run` always comes back: with what happened, with a
// mistake explained in plain words, or with "it never stopped".

let worker = null, seq = 0;
const jobs = new Map();

function start() {
  if (worker) return worker;
  worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => {
    const job = jobs.get(data.id);
    if (!job) return;
    if (data.soFar !== undefined) return job.tick?.(data.soFar);
    jobs.delete(data.id);
    clearTimeout(job.timer);
    job.done(data);
  };
  worker.onerror = (e) => {
    e.preventDefault?.();
    stop({ dead: e.message || 'Python could not start' });
  };
  return worker;
}
function stop(answer) {
  worker?.terminate();
  worker = null;
  for (const job of jobs.values()) {
    clearTimeout(job.timer);
    job.done(answer);
  }
  jobs.clear();
}

function ask(msg, limit, tick) {
  return new Promise((done) => {
    const id = ++seq;
    jobs.set(id, { done, tick, timer: setTimeout(() => stop({ forever: true }), limit) });
    start().postMessage({ id, ...msg });
  });
}

let warmed = null;
// Load Python ahead of time, so the first Run is instant.
export const warm = () => (warmed ||= ask({}, 30000).then((r) => (r.ready ? true : ((warmed = null), false))));
export async function run(o) {
  if (!(await warm())) return { dead: true };
  const r = await ask(o, 4000);
  if (r.forever || r.dead) warmed = null;
  return r;
}
export async function race(o, ms, tick) {
  if (!(await warm())) return { dead: true };
  return ask({ ...o, race: ms }, ms + 5000, tick);
}

// ---------- mistakes, in plain words ----------
const near = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
  return d[a.length][b.length];
};
const code = (s) => `<code>${s.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code>`;

export function explain(r, src, names = []) {
  if (r.dead) return 'Python couldn\'t start in this browser. Tap Hint three times to see the answer, or skip.';
  if (r.forever) return 'It never stops. Something in there loops forever.';
  const { kind, msg, line } = r.err, text = src.split('\n')[line - 1] || '', at = `Line ${line}: `;
  if (kind === 'NameError') {
    const bad = msg.match(/'([^']+)'/)?.[1] || '';
    if (/^_{2,}$/.test(bad)) return 'There\'s still a gap to fill.';
    const words = [...new Set([...names, ...(src.match(/[A-Za-z_]\w*/g) || [])])].filter((w) => w !== bad && !(new RegExp(`^${bad}$`).test(w)));
    const best = words.map((w) => [near(bad, w), w]).sort((a, b) => a[0] - b[0])[0];
    if (/^[A-Z]$/.test(bad)) return `${at}letters need quotes. Write ${code(`"${bad}"`)}, not ${code(bad)}.`;
    return `${at}Python has never heard of ${code(bad)}.${best && best[0] <= 2 ? ` Did you mean ${code(best[1])}?` : ''}`;
  }
  const above = src.split('\n').slice(0, line - 1).filter((l) => l.trim()).pop() || '', deep = (l) => l.match(/^\s*/)[0].length;
  if (/Syntax|Indentation/.test(kind) && /:\s*$/.test(above) && text.trim() && deep(text) <= deep(above)) return `${at}push it in, four spaces. That's how Python knows it belongs to the line above.`;
  if (kind === 'IndentationError') return `${at}check the spaces at the start. Lines that belong together start at the same place.`;
  if (kind === 'SyntaxError') {
    if (/^\s*(if|for|while|else|elif)\b[^#]*[^:\s]\s*$/.test(text)) return `${at}it needs a colon ${code(':')} at the end.`;
    const open = (text.match(/[[(]/g) || []).length, shut = (text.match(/[\])]/g) || []).length;
    if (open > shut) return `${at}a bracket is opened but never closed.`;
    if (open < shut) return `${at}one bracket too many.`;
    if (/^\s*if\b.*[^=!<>]=[^=]/.test(text)) return `${at}to ask “is it the same?”, use two: ${code('==')}.`;
    if (/[−–×÷“”]/.test(text)) return `${at}Python only knows the plain signs ${code('-')} ${code('*')} ${code('"')}.`;
    if (/(\w\s+|\]\s*)(\w|\()/.test(text.replace(/^\s*(for|if|while|elif)\b|\b(in|and|or|not|is)\b/g, '+'))) return `${at}two things side by side, with nothing between them. Is a sign missing?`;
    return `${at}Python can't read this. Is something missing?`;
  }
  if (kind === 'IndexError') return `${at}there's no switch with that number. They go from 0 to 15.`;
  if (kind === 'TypeError') return /list/.test(msg) ? `${at}that's the whole list. Pick one from it with ${code('[i]')}.` : `${at}those two don't mix. Numbers go with numbers.`;
  if (kind === 'ZeroDivisionError') return `${at}you can't divide by zero.`;
  if (kind === 'MemoryError') return 'That got too big for this little Python.';
  return `${at}${kind}. ${msg}`;
}
