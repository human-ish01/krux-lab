// A small reader for Arduino-style programs: enough C for a first robot.
// It runs one statement at a time, so the page can show which line the duck is on.
export class CodeError extends Error { constructor(line, msg) { super(msg); this.line = line; } }

const TYPES = new Set(['int', 'float', 'double', 'long', 'bool', 'boolean', 'byte', 'char', 'String', 'const', 'unsigned', 'void', 'static']);
function read(src) { // letters -> words
  const out = [], re = /(\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(\d+\.\d*|\.\d+|\d+)|([A-Za-z_]\w*(?:\.\w+)?)|"((?:[^"\\\n]|\\.)*)"|(&&|\|\||==|!=|<=|>=|\+\+|--|\+=|-=|\*=|\/=|[-+*/%<>=!(){};,?:])/y;
  let line = 1;
  while (re.lastIndex < src.length) {
    const at = re.lastIndex, m = re.exec(src);
    if (!m) { if (src[at] === '#') throw new CodeError(line, 'You don\'t need #include here. Take that line out.'); throw new CodeError(line, src[at] === '"' ? 'This piece of text has no closing " mark.' : `I don't know what "${src[at]}" means.`); }
    if (m[1] === undefined) out.push(m[2] !== undefined ? { t: 'num', v: parseFloat(m[2]), line } : m[3] ? { t: 'id', v: m[3], line } : m[4] !== undefined ? { t: 'str', v: m[4], line } : { t: m[5], v: m[5], line });
    line += (m[0].match(/\n/g) || []).length;
  }
  out.push({ t: 'end', v: 'the end', line });
  return out;
}

export class Sketch {
  constructor(src, lib) { // lib: { name: value or function }
    this.k = read(src);
    this.i = 0;
    this.lib = lib;
    this.fn = {};
    this.globals = new Map();
    this.first = [];
    while (this.see.t !== 'end') {
      if (!TYPES.has(this.see.v)) throw new CodeError(this.see.line, `Everything lives inside setup() or loop(). I found "${this.see.v}" outside them. Is there a } too many above it?`);
      if (this.see.v === 'void' || (this.k[this.i + 2]?.t === '(')) this.func(); else this.first.push(this.decl());
    }
    if (!this.fn.loop) throw new CodeError(1, 'A program needs a loop(). That is the part that runs over and over.');
  }
  get see() { return this.k[this.i]; }
  eat(t, why) {
    const s = this.see;
    if (s.t !== t) { const prev = this.k[this.i - 1] || s; throw new CodeError(t === ';' ? prev.line : s.line, why || (t === ';' ? 'This line needs a ; at the end.' : `I expected ${t} but found ${s.t === 'end' ? 'the end of the program. A } is missing' : `"${s.v}"`}.`)); }
    this.i++;
    return s;
  }
  func() {
    this.i++;
    const name = this.eat('id').v, args = [];
    this.eat('(');
    while (this.see.t !== ')') { while (TYPES.has(this.see.v)) this.i++; args.push(this.eat('id').v); if (this.see.t === ',') this.i++; }
    this.eat(')');
    this.fn[name] = { args, body: this.block() };
  }
  block() { this.eat('{', 'A { should open here.'); const b = []; while (this.see.t !== '}') { if (this.see.t === 'end') this.eat('}'); b.push(this.stmt()); } this.i++; return b; }
  body() { return this.see.t === '{' ? this.block() : [this.stmt()]; }
  decl() {
    const line = this.see.line, list = [];
    while (TYPES.has(this.see.v)) this.i++;
    do { if (this.see.t === ',') this.i++; const n = this.eat('id', 'A variable needs a name here.').v; let v = null; if (this.see.t === '=') { this.i++; v = this.expr(); } list.push([n, v]); } while (this.see.t === ',');
    this.eat(';');
    return { t: 'decl', list, line };
  }
  stmt() {
    const s = this.see, line = s.line;
    if (s.t === '{') return { t: 'block', body: this.block(), line };
    if (s.t === ';') { this.i++; return { t: 'nop', line }; }
    if (TYPES.has(s.v)) return this.decl();
    if (s.v === 'if') {
      this.i++; this.eat('('); const c = this.expr(); this.eat(')', 'The question after if needs a closing ).');
      const a = this.body(); let b = null;
      if (this.see.v === 'else') { this.i++; b = this.see.v === 'if' ? [this.stmt()] : this.body(); }
      return { t: 'if', c, a, b, line };
    }
    if (s.v === 'while') { this.i++; this.eat('('); const c = this.expr(); this.eat(')'); return { t: 'while', c, a: this.body(), line }; }
    if (s.v === 'for') {
      this.i++; this.eat('(');
      const a = this.see.t === ';' ? (this.i++, null) : TYPES.has(this.see.v) ? this.decl() : this.simple(true), c = this.see.t === ';' ? null : this.expr(); this.eat(';');
      const n = this.see.t === ')' ? null : this.simple(false); this.eat(')');
      return { t: 'for', a, c, n, body: this.body(), line };
    }
    if (s.v === 'return') { this.i++; const v = this.see.t === ';' ? null : this.expr(); this.eat(';'); return { t: 'return', v, line }; }
    if (s.v === 'break') { this.i++; this.eat(';'); return { t: 'break', line }; }
    return this.simple(true);
  }
  simple(end) {
    const s = this.see, n = this.k[this.i + 1], line = s.line;
    let r;
    if (s.t === 'id' && ['=', '+=', '-=', '*=', '/='].includes(n.t)) { this.i += 2; r = { t: 'set', n: s.v, op: n.t, v: this.expr(), line }; }
    else if (s.t === 'id' && ['++', '--'].includes(n.t)) { this.i += 2; r = { t: 'set', n: s.v, op: n.t === '++' ? '+=' : '-=', v: { t: 'num', v: 1 }, line }; }
    else r = { t: 'do', v: this.expr(), line };
    if (end) this.eat(';');
    return r;
  }
  expr(level = 0) {
    const L = [['||'], ['&&'], ['==', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%']];
    if (level === L.length) return this.unit();
    let a = this.expr(level + 1);
    while (L[level].includes(this.see.t)) { const o = this.see; this.i++; a = { t: 'op', o: o.t, a, b: this.expr(level + 1), line: o.line }; }
    if (level === 2 && this.see.t === '=') throw new CodeError(this.see.line, 'One = means "put this in". To ask "is it the same?", use two: ==');
    return a;
  }
  unit() {
    const s = this.see;
    this.i++;
    if (s.t === '-' || s.t === '!') return { t: 'un', o: s.t, a: this.unit(), line: s.line };
    if (s.t === '(') { const e = this.expr(); this.eat(')'); return e; }
    if (s.t === 'num' || s.t === 'str') return s;
    if (s.t === 'id') {
      if (this.see.t !== '(') return { t: 'var', n: s.v, line: s.line };
      this.i++;
      const a = [];
      while (this.see.t !== ')') { a.push(this.expr()); if (this.see.t === ',') this.i++; else if (this.see.t !== ')') this.eat(')', `${s.v}( needs a closing ).`); }
      this.i++;
      return { t: 'call', n: s.v, a, line: s.line };
    }
    this.i--;
    throw new CodeError(s.line, s.t === 'end' ? 'The program stops too early here.' : `I didn't expect "${s.v}" here.`);
  }

  // ---------------------------------------------------------------- running: a generator that gives back { line } or { sleep: ms }
  *run() {
    for (const d of this.first) yield* this.exec(d, [this.globals]);
    if (this.fn.setup) yield* this.call('setup', []);
    for (;;) { yield* this.call('loop', []); yield { line: this.line, lap: true }; }
  }
  *call(n, args, line) {
    const f = this.fn[n];
    if (f) {
      if ((this.deep = (this.deep || 0) + 1) > 40) throw new CodeError(line || 1, `${n}() keeps calling itself and never stops.`);
      const s = new Map(f.args.map((a, i) => [a, args[i] ?? 0])), r = yield* this.many(f.body, [this.globals, s]);
      this.deep--;
      return r?.v ?? 0;
    }
    if (n === 'delay') { yield { sleep: Math.max(0, args[0] ?? 0) }; return 0; }
    const g = this.lib[n];
    if (typeof g !== 'function') { const near = Object.keys(this.lib).concat(Object.keys(this.fn), 'delay').find((k) => k.toLowerCase() === n.toLowerCase()); throw new CodeError(line, near ? `Capital letters matter: did you mean ${near}?` : `The duck doesn't know how to ${n}().`); }
    return g(...args) ?? 0;
  }
  *many(list, env) { const e = [...env, new Map()]; for (const s of list) { const r = yield* this.exec(s, e); if (r) return r; } return null; }
  *exec(s, env) {
    if (s.t !== 'block' && s.t !== 'nop') { this.line = s.line; yield { line: s.line }; }
    if (s.t === 'decl') for (const [n, v] of s.list) env.at(-1).set(n, v ? yield* this.val(v, env) : 0);
    else if (s.t === 'set') {
      const m = env.findLast((q) => q.has(s.n));
      if (!m) throw new CodeError(s.line, `I haven't met "${s.n}" yet. Make it first, like: int ${s.n} = 0;`);
      const v = yield* this.val(s.v, env), o = m.get(s.n);
      m.set(s.n, s.op === '=' ? v : s.op === '+=' ? o + v : s.op === '-=' ? o - v : s.op === '*=' ? o * v : o / v);
    } else if (s.t === 'do') yield* this.val(s.v, env);
    else if (s.t === 'block') return yield* this.many(s.body, env);
    else if (s.t === 'if') return yield* this.many((yield* this.val(s.c, env)) ? s.a : s.b || [], env);
    else if (s.t === 'while') { while (yield* this.val(s.c, env)) { const r = yield* this.many(s.a, env); if (r?.stop) break; if (r) return r; yield { line: s.line }; } }
    else if (s.t === 'for') { const e = [...env, new Map()]; if (s.a) yield* this.exec(s.a, e); while (!s.c || (yield* this.val(s.c, e))) { const r = yield* this.many(s.body, e); if (r?.stop) break; if (r) return r; if (s.n) yield* this.exec(s.n, e); else yield { line: s.line }; } }
    else if (s.t === 'return') return { v: s.v ? yield* this.val(s.v, env) : 0 };
    else if (s.t === 'break') return { stop: true };
    return null;
  }
  *val(e, env) {
    if (e.t === 'num' || e.t === 'str') return e.v;
    if (e.t === 'var') {
      const m = env.findLast((q) => q.has(e.n));
      if (m) return m.get(e.n);
      if (e.n === 'true' || e.n === 'HIGH') return 1;
      if (e.n === 'false' || e.n === 'LOW') return 0;
      if (e.n in this.lib && typeof this.lib[e.n] !== 'function') return this.lib[e.n];
      if (e.n in this.lib || e.n in this.fn) throw new CodeError(e.line, `${e.n} is something to do, so it needs brackets: ${e.n}()`);
      const near = Object.keys(this.lib).find((k) => k.toLowerCase() === e.n.toLowerCase());
      throw new CodeError(e.line, near ? `Capital letters matter: did you mean ${near}?` : `I don't know "${e.n}".`);
    }
    if (e.t === 'call') { const a = []; for (const x of e.a) a.push(yield* this.val(x, env)); return yield* this.call(e.n, a, e.line); }
    if (e.t === 'un') { const v = yield* this.val(e.a, env); return e.o === '-' ? -v : v ? 0 : 1; }
    const a = yield* this.val(e.a, env);
    if (e.o === '&&') return a && (yield* this.val(e.b, env)) ? 1 : 0;
    if (e.o === '||') return a || (yield* this.val(e.b, env)) ? 1 : 0;
    const b = yield* this.val(e.b, env);
    switch (e.o) {
      case '+': return a + b; case '-': return a - b; case '*': return a * b; case '%': return a % b;
      case '/': if (b === 0) throw new CodeError(e.line, 'Dividing by zero. Even robots can\'t.'); return a / b;
      case '<': return +(a < b); case '>': return +(a > b); case '<=': return +(a <= b); case '>=': return +(a >= b);
      case '==': return +(a == b); default: return +(a != b); // eslint-disable-line eqeqeq
    }
  }
}
