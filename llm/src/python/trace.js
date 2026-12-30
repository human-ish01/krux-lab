// How a reader's program is followed line by line. The worker uses it, and so does src/book/checks.

// _t(n) runs just before line n. It keeps a copy of the variables we watch.
export const TRACER = `
import json as _json
_ev = []
_n = [0]
_g = {}
_watch = []
def _t(n):
    _n[0] += 1
    if len(_ev) < 6000:
        _ev.append([n, {k: (list(_g[k]) if isinstance(_g[k], list) else _g[k]) for k in _watch if k in _g}])
def _run(setup, code, watch):
    global _g, _watch
    _ev.clear()
    _n[0] = 0
    _watch = _json.loads(watch)
    _g = {'__name__': '__main__', '_t': _t}
    exec(setup, _g)
    exec(code, _g)
def _state():
    keep = {}
    for k in _watch:
        if k in _g:
            keep[k] = _g[k]
    return _json.dumps({'ev': _ev, 'end': keep, 'n': _n[0]})
`;

// Put a _t(n) before every statement, at the same indent. `where` says which line of
// the reader's code each new line came from.
export function instrument(src) {
  const res = [], where = [];
  let depth = 0;
  src.split('\n').forEach((line, k) => {
    const bare = line.replace(/#.*$/, '').trim();
    if (!depth && bare && !/^(elif|else|except|finally)\b/.test(bare)) {
      res.push(`${line.match(/^\s*/)[0]}_t(${k + 1})`);
      where.push(k + 1);
    }
    res.push(line);
    where.push(k + 1);
    const code = bare.replace(/'[^']*'|"[^"]*"/g, '');
    depth = Math.max(0, depth + (code.match(/[[({]/g) || []).length - (code.match(/[\])}]/g) || []).length);
  });
  return { code: res.join('\n') + '\n', where };
}
