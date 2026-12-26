// The sharp cinematic player: flat drawings that move a little, with speech bubbles made of dots.
// Plays an episode.json as a film. A shot is one painting that is moved in code; a beat is one step of the edit.
const $ = i => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// Time that can stand still: every pause in the edit runs on these clocks, so the film can be stopped anywhere or jump to another scene.
const timers = new Set(), sources = new Set(); let paused = false;
const arm = t => { t.at = performance.now(); t.id = setTimeout(() => { timers.delete(t); t.go(); }, t.left); };
const wait = s => new Promise(go => { const t = { go, left: s * 1000 * (window.__fast || 1) }; timers.add(t); if (!paused) arm(t); });
function pause(on) { if (on === paused) return; paused = on; document.body.classList.toggle('still', on); for (const t of timers) if (on) { clearTimeout(t.id); t.left -= performance.now() - t.at; } else arm(t); if (ac) on ? ac.suspend() : ac.resume(); }
const rand = (a, b) => a + Math.random() * (b - a);

// ---------- sound ----------
let tap, ac, vol, loud = 1, master, voiceBus, musicBus, meter, meterData;
const buf = {}, live = {};
async function openSound() {
  if (ac) return;
  ac = new (window.AudioContext || window.webkitAudioContext)();
  master = ac.createDynamicsCompressor(); master.threshold.value = -8; master.ratio.value = 8; vol = ac.createGain(); vol.gain.value = loud; master.connect(vol); vol.connect(ac.destination); if (paused) ac.suspend(); tap = ac.createAnalyser(); tap.fftSize = 2048; master.connect(tap);
  voiceBus = ac.createGain(); voiceBus.connect(master); musicBus = ac.createGain(); musicBus.connect(master);
  meter = ac.createAnalyser(); meter.fftSize = 512; meterData = new Float32Array(512);
  const hall = (name, secs, fall) => { const b = ac.createBuffer(2, ac.sampleRate * secs, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / ac.sampleRate * fall); } buf[name] = b; };
  hall('room', .5, 12); hall('arena', 3.2, 2);
  const get = async (k, uri) => { buf[k] = await ac.decodeAudioData(Uint8Array.from(atob(uri.split(',')[1]), c => c.charCodeAt(0)).buffer); };
  await Promise.all([...Object.entries(PACK.sound).map(([k, u]) => get('s:' + k, u)), ...Object.entries(PACK.voice).map(([k, u]) => get('v:' + k, u).then(() => level('v:' + k)))]);
}
// Every voice clip is brought to the same loudness, measured only where someone is speaking.
function level(k) {
  const d = buf[k].getChannelData(0); let e = 0, n = 0, peak = 0;
  for (let i = 0; i < d.length; i += 512) { let s = 0; const m = Math.min(512, d.length - i); for (let j = 0; j < m; j++) { s += d[i + j] ** 2; peak = Math.max(peak, Math.abs(d[i + j])); } if (s / m > 1e-4) { e += s / m; n++; } }
  buf[k].gain = n ? Math.min(.12 / Math.sqrt(e / n), .95 / peak) : 1;
  const step = buf[k].sampleRate / 50 | 0, on = []; let sum = 0; for (let i = 0; i + step < d.length; i += step) { let s = 0; for (let j = 0; j < step; j++) s += d[i + j] ** 2; const v = Math.sqrt(s / step) > peak * .045 ? 1 : 0; sum += v; on.push(sum); } buf[k].spoken = on.map(x => x / (sum || 1));
}
function play(k, { gain = 1, loop, fade = 0, to = musicBus, speed = 1, late = 0, pan } = {}) {
  if (!buf[k]) return { done: Promise.resolve(), stop() {} };
  const s = ac.createBufferSource(), g = ac.createGain(), now = ac.currentTime + late;
  s.buffer = buf[k]; s.loop = !!loop; s.playbackRate.value = speed; s.connect(g);
  if (pan != null) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(to); } else g.connect(to);
  g.gain.setValueAtTime(fade ? 0 : gain, now); if (fade) g.gain.linearRampToValueAtTime(gain, now + fade);
  s.start(now); sources.add(s);
  return { done: new Promise(r => s.onended = () => { sources.delete(s); r(); }), set(v) { g.gain.setTargetAtTime(v, ac.currentTime, .05); }, stop(f = .05) { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, f / 3); s.stop(t + f * 2); } };
}
const hush = (f = .02) => { for (const k in live) { live[k].stop(f); delete live[k]; } };
// Where a voice is: close to us, in a room, over an arena, or thin inside an earpiece.
function place(via) {
  const inn = ac.createGain(), out = (node, g) => { const x = ac.createGain(); x.gain.value = g; node.connect(x); x.connect(voiceBus); };
  if (via === 'ear') { const h = ac.createBiquadFilter(), l = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 480; l.type = 'lowpass'; l.frequency.value = 2900; inn.connect(h); h.connect(l); out(l, 1.15); }
  else if (via === 'arena') { const c = ac.createConvolver(); c.buffer = buf.arena; inn.connect(c); out(inn, .85); out(c, .34); }
  else if (via === 'room') { const c = ac.createConvolver(); c.buffer = buf.room; inn.connect(c); out(inn, .9); out(c, .3); }
  else out(inn, 1);
  return inn;
}
let talk = null;   // the bubble on screen now, and the ones fading away
const gone = [];
async function say(id, b = {}) {
  const line = PACK.lines[id], k = 'v:' + id, { via, many } = b, el = document.createElement('div'); const red = b.as ? b.as === 'machine' : line.who === 'machine'; el.className = 'say' + (red ? ' m' : '');
  const rows = (b.text || line.text).split('|'), all = rows.join(' ').length; let at = 0;
  el.innerHTML = rows.map(r => r.trim().split(' ').map(w => { const i = `<i data-a="${at / all}">${w}</i>`; at += w.length + 1; return i; }).join(' ')).join('<br>'); $('words').append(el);
  for (const g of gone) if (innerHeight > innerWidth || g.shot !== shot || b.at?.xy && g.b?.xy && Math.hypot(b.at.xy[0] - g.b.xy[0], (b.at.xy[1] - g.b.xy[1]) * 2) < 330) g.hold = Math.min(g.hold, clock - .1); // the old bubble makes room; on an upright phone all bubbles share one place
  const me = talk = { b: b.at, el, k, words: [...el.querySelectorAll('i')], machine: red, born: clock, level: 0, live: true, shot };
  await wait(.32);
  if (buf[k]) {
    musicBus.gain.setTargetAtTime(.5, ac.currentTime, .12);
    const to = place(via), g = buf[k].gain; to.connect(meter); me.t0 = ac.currentTime;
    const first = play(k, { gain: g, to });
    for (let i = 0; i < (many || 0); i++) play(k, { gain: g * .5 / Math.sqrt(many), to, late: .012 + Math.random() ** 2 * .34, pan: rand(-1, 1), speed: rand(.985, 1.015) });
    await first.done; if (many) await wait(.25); musicBus.gain.setTargetAtTime(1, ac.currentTime, .4);
  } else { me.fake = clock; me.long = .5 + line.text.split(' ').length / 2.6; await wait(me.long); }
  me.live = false; me.hold = clock + (b.hold ?? 1.1); gone.push(me); if (talk === me) talk = null;
}
function loudness() { if (!meter) return 0; meter.getFloatTimeDomainData(meterData); let s = 0; for (const x of meterData) s += x * x; return Math.min(1, Math.sqrt(s / 512) * 5); }

// ---------- paintings ----------
const cv = $('c'), gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true });
const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D P,M,N;uniform float t,m,asp,pa,talk,red,out_,al,push,unred,steamy,bright;uniform float blink;uniform vec4 eye[2],mv[6];uniform vec3 md[6];uniform float flick,cell,mixd;uniform vec3 cam;uniform vec2 shake,steam,hole;uniform vec4 haze;uniform float rain;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){return .5*n(p)+.3*n(p*2.1+3.)+.2*n(p*4.3+7.);}
float drops(vec2 u,float N,float sp,float len){float x=u.x*N+u.y*N*.10,c=floor(x),o=h(vec2(c,N)),y=fract(u.y*(.8+.5*o)-t*sp*(.85+.3*o)+o*7.);return step(y,len)*pow(y/len,1.6)*smoothstep(.16,.05,abs(fract(x)-.5))*step(.45,h(vec2(c*1.7,floor(u.y*(.8+.5*o)-t*sp*(.85+.3*o)+o*7.))));}
void main(){vec2 k=asp>pa?vec2(1.,pa/asp):vec2(asp/pa,1.);vec2 hs=.5*k/cam.z;vec2 c0=clamp(cam.xy,hs+.004,1.-hs-.004);
vec2 u=c0+(v-.5)*2.*hs+shake;
vec4 a=texture2D(M,u),b=texture2D(N,u);vec2 q=u;
q-=(u-c0)*push*.055*a.b;
q+=m*a.g*vec2(.0030,.0012)*(sin(t*1.4+u.y*13.+u.x*9.)+.6*sin(t*2.6+u.x*31.)*n(u*9.+t*.2));
q+=m*a.r*vec2(.0030*(n(vec2(u.x*46.,u.y*150.-t*1.1))-.5),.0060*(n(vec2(u.x*40.+4.,u.y*120.+t*.9))-.5));
q.y+=m*b.b*.0085*(sin(t*6.2+n(u*vec2(7.,3.))*12.)*.7+.3*sin(t*9.+u.x*20.));
for(int i=0;i<6;i++){if(mv[i].z>0.){float d=length((u-mv[i].xy)/mv[i].zw),f=smoothstep(1.9,.8,d);vec2 e=(u-mv[i].xy)*vec2(pa,1.);q-=md[i].xy*f+md[i].z*f*vec2(-e.y/pa,e.x);}}
vec2 q0=q;
vec2 px=vec2(1./1920.,1./1080.);vec3 c=texture2D(P,q).rgb;
vec3 bl=(texture2D(P,q+px*vec2(1.2,0.)).rgb+texture2D(P,q-px*vec2(1.2,0.)).rgb+texture2D(P,q+px*vec2(0.,1.2)).rgb+texture2D(P,q-px*vec2(0.,1.2)).rgb)*.25;c+=(c-bl)*.3;
for(int i=0;i<2;i++){if(eye[i].z>0.&&blink>0.){vec2 e=(q0-eye[i].xy)/eye[i].zw;float d=length(e),edge=-1.05+2.*blink+.3*(1.-e.x*e.x)*blink-.25;
vec3 lid=texture2D(P,eye[i].xy+eye[i].zw*vec2(e.x*.5,1.45+.12*e.y)).rgb*(.91+.07*e.y);float in_=smoothstep(1.12,.86,d)*smoothstep(edge+.08,edge-.08,e.y);c=mix(c,lid,in_);
float line=smoothstep(.17,.02,abs(e.y-edge))*smoothstep(1.05,.75,abs(e.x));c=mix(c,vec3(.10,.055,.045),line*.85);}}
float l=dot(c,vec3(.35,.45,.2));
float s=n(vec2(u.x*120.-t*.5,u.y*330.+t*.7));c+=a.r*m*smoothstep(.80,.97,s)*vec3(.30,.27,.22)*smoothstep(.2,.6,l);
float warm=smoothstep(.02,.22,c.r-c.b);float hot=b.r*smoothstep(.42,.75,c.r)*warm;
c=mix(c,vec3(max(c.r,l*1.5),l*.16,l*.12),hot*red);
c*=1.+b.r*warm*flick;c+=hot*mix(vec3(1.,.72,.36),vec3(1.,.10,.06),max(red,smoothstep(.42,.22,c.g/max(c.r,.01))))*(.05+.03*sin(t*2.)+.75*talk);
c+=b.r*(.06+.16*talk)*mix(vec3(.5,.3,.12),vec3(.7,.03,.02),red)*(.3+talk);
float tw=n(u*vec2(170.,96.)+vec2(0.,t*1.6))*.6+.4*n(u*vec2(90.,50.)-vec2(t*1.1,0.));c*=1.+b.g*m*smoothstep(.38,.6,l)*(tw-.45)*.9;
if(steamy>0.){vec2 w=(u-steam)*vec2(1.78,1.);float up=-w.y;float wd=.02+.16*up;float pl=smoothstep(wd,0.,abs(w.x+.05*(n(vec2(up*7.-t*.5,1.))-.5)))*smoothstep(0.,.05,up)*smoothstep(.42,.05,up);c+=pl*fbm(vec2(w.x*13.,up*9.-t*.45)+vec2(0.,-t*.4))*vec3(.95,.88,.8)*.34*steamy;}
if(rain>0.){c+=rain*(vec3(.42,.54,.74)*.42*drops(u,120.,2.3,.13)+vec3(.62,.74,.92)*.5*drops(u+.37,46.,3.1,.2));}
if(haze.a>0.){vec2 w=u*vec2(2.6,3.4)-vec2(t*.045,-t*.008);float cool=0.;for(int i=0;i<4;i++){float an=float(i)*1.571+.7;vec3 k=texture2D(P,q+px*9.*vec2(cos(an),sin(an))).rgb;cool+=.25*smoothstep(.05,.16,k.b-k.r);}cool*=smoothstep(.02,.09,c.b-c.r);float d=smoothstep(.34,.72,fbm(w+.7*fbm(w*1.3+t*.03)));c=mix(c,haze.rgb*(.96+.08*d),haze.a*d*(.03+.97*cool)*smoothstep(.02,.5,u.y));}
if(unred>0.){vec3 w=vec3(c.r,max(c.g,c.r*.58),max(c.b,c.r*.36));c=mix(c,w,unred);}
c=mix(c,vec3(l*1.05,l*.30,l*.26),red*.55);
if(out_>0.){float d=length((u-hole)*vec2(1.78,1.))+.10*(fbm(u*9.)-.5);float gone=1.-smoothstep(out_-.03,out_+.012,d);vec3 night=vec3(.050,.058,.105)+l*vec3(.10,.12,.22);c=mix(c,night,gone*smoothstep(.0,.35,warm));c+=vec3(.9,.35,.1)*smoothstep(.035,0.,abs(d-out_))*warm*.35*l;}
c*=bright*(1.-.42*pow(length((v-.5)*vec2(1.,.92))*1.25,2.6));c+=(h(v*vec2(913.,517.)+floor(t*12.))-.5)*.012;float A=al;if(mixd>0.){vec2 g=floor(gl_FragCoord.xy/cell);vec2 g2=mod(g,2.),g4=mod(floor(g/2.),2.),g8=mod(floor(g/4.),2.);float by=(mod(g2.x*2.+g2.y*3.-4.*g2.x*g2.y+8.,4.)*16.+mod(g4.x*2.+g4.y*3.-4.*g4.x*g4.y+8.,4.)*4.+mod(g8.x*2.+g8.y*3.-4.*g8.x*g8.y+8.,4.)+.5)/64.;A=smoothstep(by*.75,by*.75+.25,al);}gl_FragColor=vec4(c,A);}`;
const U = {}, ready = {};
{
  const mk = (y, s) => { const x = gl.createShader(y); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  for (let i = 0, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < c; i++) { const n = gl.getActiveUniform(p, i).name; U[n] = gl.getUniformLocation(p, n); }
  gl.uniform1i(U.P, 0); gl.uniform1i(U.M, 1); gl.uniform1i(U.N, 2); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
}
function tex(src, w, h) {
  const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return x;
}
// Areas of a painting that move, drawn as loose shapes in picture pixels. A minus in front of a name cuts it out again.
async function openPicture(name) {
  if (ready[name]) return; const im = new Image; im.src = PACK.pictures[name]; await im.decode(); const W = im.width, H = im.height, mo = PACK.episode.motion[name] || {};
  const layer = (key, soft) => {
    const m = document.createElement('canvas'); m.width = W / 2; m.height = H / 2; const g = m.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.scale(W / 2048, H / 1152); g.filter = `blur(${soft}px)`;
    for (const [k, col] of [[key, '#fff'], ['-' + key, '#000']]) for (const p of mo[k] || []) { g.fillStyle = col; g.beginPath(); if (p.length === 4 && typeof p[0] === 'number') g.ellipse(...p, 0, 0, 7); else p.forEach(([x, y]) => g.lineTo(x, y)); g.fill(); }
    return g.getImageData(0, 0, W / 2, H / 2).data;
  };
  const pack = (a, b, c) => { const o = new Uint8Array(a.length); for (let i = 0; i < o.length; i += 4) { o[i] = a[i]; o[i + 1] = b[i]; o[i + 2] = c[i]; o[i + 3] = 255; } return tex(o, W / 2, H / 2); };
  ready[name] = { P: tex(im), M: pack(layer('water', 4), layer('sway', 7), layer('near', 9)), N: pack(layer('glow', 5), layer('twinkle', 8), layer('bounce', 7)), pa: W / H, steam: mo.steam, haze: mo.haze, rain: mo.rain, hole: mo.hole, eyes: mo.eyes, move: mo.move, layers: await Promise.all((mo.layers || []).map(async l => { const i = new Image; i.src = PACK.pictures[l.picture]; await i.decode(); return { ...l, tex: tex(i) }; })) };
}
const X = { red: 0, redT: 0, out: 0, outT: 0, bright: 1, brightT: 1, talk: 0, lid: 0, hand: 0, next: 1.5, b0: -9 };
let shot = null, before = null, mixT = 1, clock = 0;
function fit() {
  const w = innerWidth, h = Math.min(innerHeight, w / .82), d = Math.min(devicePixelRatio || 1, 2, 1920 / w);
  dv.width = w * Math.min(devicePixelRatio || 1, 3); dv.height = innerHeight * Math.min(devicePixelRatio || 1, 3); cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = w * d; cv.height = h * d; gl.viewport(0, 0, cv.width, cv.height);
}
function drawShot(s, alpha) {
  const r = ready[s.picture]; [r.P, r.M, r.N].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); });
  s.t += s.dt; const k = Math.min(1.25, s.t / s.seconds), e = calm ? 0 : k < 1 ? k * k * (3 - 2 * k) * .35 + k * .65 : 1 + (k - 1) * .3, [x0, y0, z0, x1 = x0, y1 = y0, z1 = z0] = s.cam, mixv = (a, b) => a + (b - a) * e;
  const tall = innerHeight > innerWidth && s.tall != null; const hand = calm ? 0 : (s.hand || .0011), T = clock;
  const f = (n, v) => gl.uniform1f(U[n], v);
  gl.uniform3f(U.cam, tall ? (s.tall.length ? mixv(...s.tall) : s.tall) : mixv(x0, x1), mixv(y0, y1), mixv(z0, z1)); gl.uniform2f(U.shake, hand * (Math.sin(T * .9) + .5 * Math.sin(T * 2.3)), hand * (Math.sin(T * 1.17 + 2) + .5 * Math.sin(T * 2.9)));
  f('t', T); f('m', calm ? 0 : 1); f('asp', cv.width / cv.height); f('pa', r.pa); f('talk', s.mute ? 0 : X.talk); f('red', X.red); f('out_', X.out); f('al', alpha); f('push', e); f('unred', s.unred ? 1 - X.red : 0); f('bright', X.bright);
  const flat = (list, n, k, g) => Array.from({ length: n }, (_, i) => list && list[i] ? g(list[i]) : Array(k).fill(0)).flat();
  gl.uniform4fv(U['eye[0]'], flat(r.eyes, 2, 4, ([x, y, a, b]) => [x / 1024, y / 576, a / 1024, b / 576])); f('blink', X.lid);
  gl.uniform4fv(U['mv[0]'], flat(r.move, 6, 4, ([x, y, a, b]) => [x / 1024, y / 576, a / 1024, b / 576])); gl.uniform3fv(U['md[0]'], flat(r.move, 6, 3, m => { const [dx, dy, turn = 0, secs = 0, late = 0] = m.slice(4), w = secs === 'hand' ? X.hand : calm ? 0 : secs ? Math.sin((T / secs + late) * 6.283) : mixv(0, 1); return [dx / 1024 * w, dy / 576 * w, turn * .01745 * w]; }));
  f('flick', calm ? 0 : .10 * Math.sin(T * 7.1) * Math.sin(T * 2.3) + .05 * Math.sin(T * 13.7)); f('cell', Math.max(2, Math.round(cv.width / 640))); f('mixd', alpha < 1 && s.mix ? 1 : 0);
  gl.uniform4fv(U.haze, r.haze || [0, 0, 0, 0]); f('rain', calm ? 0 : r.rain || 0); f('steamy', r.steam ? 1 : 0); gl.uniform2f(U.steam, ...(r.steam || [0, 0])); gl.uniform2f(U.hole, ...(r.hole || [.5, .5])); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const kx = Math.min(1, cv.width / cv.height / r.pa), ky = Math.min(1, r.pa / (cv.width / cv.height)), cz = mixv(z0, z1), hx = .5 * kx / cz, hy = .5 * ky / cz, cx = Math.min(1 - hx - .004, Math.max(hx + .004, tall ? (s.tall.length ? mixv(...s.tall) : s.tall) : mixv(x0, x1))), cy = Math.min(1 - hy - .004, Math.max(hy + .004, mixv(y0, y1)));
  s.view = { cx, cy, hx, hy }; if (r.layers.length) drawLayers(s, r, alpha, T);
}
// Cut-out pieces that make bigger moves: a hand, a scarf end. from and to are [move x, move y, turn], in picture pixels and degrees; grow is [size, size] around the pivot, even keeps its speed steady.
const LP = gl.createProgram(), LU = {};
{ const mk = (y, t) => { const x = gl.createShader(y); gl.shaderSource(x, t); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  gl.attachShader(LP, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(LP, mk(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D P;uniform vec4 view,box;uniform vec2 pivot,go;uniform float turn,big,al,t,bend,bright;
void main(){vec2 u=view.xy+(v-.5)*2.*view.zw,p=u*vec2(1024.,576.)-go;float c=cos(-turn),s=sin(-turn);vec2 d=(p-pivot)/big;p=pivot+vec2(c*d.x-s*d.y,s*d.x+c*d.y);vec2 q=(p-box.xy)/box.zw;q.x+=bend*q.y*q.y*(sin(t*1.5+q.y*2.6)+.4*sin(t*2.7+q.y*5.));
vec4 k=texture2D(P,q);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)k=vec4(0.);gl_FragColor=vec4(k.rgb*bright*(1.-.42*pow(length((v-.5)*vec2(1.,.92))*1.25,2.6)),k.a*al);}`)); gl.bindAttribLocation(LP, 0, 'a'); gl.linkProgram(LP);
  for (const n of ['P', 'view', 'box', 'pivot', 'go', 'turn', 'big', 'al', 't', 'bend', 'bright']) LU[n] = gl.getUniformLocation(LP, n); }
const MAIN = gl.getParameter(gl.CURRENT_PROGRAM);
function drawLayers(s, r, alpha, T) {
  gl.useProgram(LP); gl.activeTexture(gl.TEXTURE0); const V = s.view;
  for (const l of r.layers) { const k = Math.min(1, Math.max(0, (s.t - (l.start || 0)) / (l.secs || 3))), e = calm ? 1 : k * k * k * (k * (k * 6 - 15) + 10), [a, b, c] = l.from || [0, 0, 0], [x, y, z] = l.to || [0, 0, 0], m = (p, q) => p + (q - p) * e;
    gl.bindTexture(gl.TEXTURE_2D, l.tex); gl.uniform4f(LU.view, V.cx, V.cy, V.hx, V.hy); gl.uniform4f(LU.box, ...l.box); gl.uniform2f(LU.pivot, ...l.pivot); gl.uniform2f(LU.go, m(a, x), m(b, y)); gl.uniform1f(LU.turn, m(c, z) * .01745); gl.uniform1f(LU.big, l.grow ? l.grow[0] * (l.grow[1] / l.grow[0]) ** (l.even ? k : e) : 1); gl.uniform1f(LU.al, alpha); gl.uniform1f(LU.t, T); gl.uniform1f(LU.bend, calm ? 0 : l.bend || 0); gl.uniform1f(LU.bright, X.bright); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  gl.useProgram(MAIN);
}
// ---------- speech bubbles ----------
const dv = $('d'), D = dv.getContext('2d');
function bubbles(dt) {
  const w = innerWidth, h = innerHeight, d = dv.width / w, tall = h > w, ch = parseFloat(cv.style.height), top = (h - ch) / 2, unit = tall ? w / 560 : Math.min(w / 1280, h / 640), cell = Math.max(2, Math.round(d * 2)); D.clearRect(0, 0, dv.width, dv.height);
  for (let i = gone.length; i--;) if (clock > gone[i].hold + .5 || (gone[i].shot !== shot && (gone[i].shot !== before || mixT >= 1))) { gone[i].el.remove(); gone.splice(i, 1); }
  for (const s of [...gone, talk]) { if (!s || !s.shot?.view) continue; const b = s.b || {}, V = s.shot.view, P = (x, y) => [((x / 1024 - V.cx) / (2 * V.hx) + .5) * w, ((y / 576 - V.cy) / (2 * V.hy) + .5) * ch + top];
    const seen = s.live ? Math.min(1, (clock - s.born) / .42) : 1 - Math.min(1, Math.max(0, (clock - s.hold) / .45));
    const fs = (b.size || 30) * unit * (tall ? 1.02 : 1), box = s.el.firstChild ? [s.el.offsetWidth, s.el.offsetHeight] : [200, 60]; s.el.style.fontSize = fs + 'px'; const bw = box[0] + fs * 4, bh = box[1] + fs * 2.1;
    let [x, y] = P(...(b.xy || [512, 120])); if (tall) y = top - bh * .28; // held upright: above the picture, over its edge, so no face is covered
    x = Math.min(w - bw / 2 - 12, Math.max(bw / 2 + 12, x)); y = Math.min(h - bh / 2 - 12, Math.max(bh / 2 + 12, y)); const at = tall && b.tipTall || b.tip, tip = at ? P(...at) : null;
    let l = 0, q = 1; if (s.live) { l = s.t0 ? loudness() : s.fake ? .4 + .3 * Math.sin(clock * 14) : 0; if (s.t0) { const a = buf[s.k].spoken; q = a[Math.min(a.length - 1, Math.max(0, (ac.currentTime - s.t0) * 50 | 0))]; } else q = s.fake ? (clock - s.fake) / s.long : 0; }
    s.level += (l - s.level) * (1 - Math.exp(-dt * (l > s.level ? 22 : 7))); const float = calm ? 0 : Math.sin(clock * 1.3 + x) * 2;
    D.globalAlpha = s.live ? 1 : 1 - .4 * Math.min(1, Math.max(0, clock - s.hold + 1.1) * 2); if (!s.live) D.globalAlpha = Math.max(.86, D.globalAlpha);
    dots(D, { x: x * d, y: (y + float) * d, w: bw * d, h: bh * d, tx: tip ? tip[0] * d : null, ty: tip ? tip[1] * d : null }, seen, s.machine, clock, cell, s.level); D.globalAlpha = 1;
    s.el.style.left = x + 'px'; s.el.style.top = y + float + 'px'; s.el.style.opacity = seen > .55 ? (seen - .55) / .45 : 0; for (const i of s.words) i.className = !s.live || q >= +i.dataset.a ? 'on' : ''; }
}

function frame(dt) {
  clock += dt; const go = (a, b, s) => a + (b - a) * (1 - Math.exp(-dt * s));
  X.talk = go(X.talk, loudness(), 16); X.red = go(X.red, X.redT, 5); X.bright = go(X.bright, X.brightT, X.fast || 2.2); X.out = go(X.out, X.outT, 9);
  if (clock > X.next) { X.next = clock + rand(2.2, 5); X.b0 = clock; } const bt = (clock - X.b0) / .2; if (!window.__hold) X.lid = bt < 1 && !calm ? Math.sin(Math.PI * bt) ** .7 : 0;
  gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); if (!shot) return; mixT = Math.min(1, mixT + dt / (shot.mix || .001));
  for (const s of [before, shot]) if (s) s.dt = dt;
  const top = shot.most || 1; if (before && (mixT < 1 || top < 1)) drawShot(before, 1); drawShot(shot, (before || !shot.mix ? mixT : mixT * mixT) * top);
}

// ---------- the edit ----------
async function beat(b) {
  if (b.stop) for (const k of [].concat(b.stop)) { live[k]?.stop(b.slow || .5); delete live[k]; }
  if (b.hush) hush(b.hush === true ? .02 : b.hush);
  if (b.sound) { const s = play('s:' + b.sound, b); if (!b.once) live[b.sound] = s; }
  if (b.red != null) X.redT = b.red;
  if (b.out != null) X.outT = b.out;
  if (b.shot === null) { shot = before = null; } else if (b.shot) { const def = { ...PACK.episode.shots[b.shot] }; before = b.mix ? shot : null; mixT = b.mix ? 0 : 1; shot = def.follow && before ? { ...before, picture: def.picture, mix: b.mix, most: def.most } : { seconds: 9, ...def, mix: b.mix, t: 0 }; if (!b.mix) X.redT === 0 && (X.red = 0); }
  if (b.bright != null) { X.fast = b.speed; X.brightT = b.bright; }
  if (b.title != null) { const [h, s] = $('title').children; if (b.title) { h.textContent = b.title; s.textContent = b.sub || ''; } $('title').style.opacity = b.title ? 1 : 0; }
  if (b.play !== undefined) { if (!b.play) closePlay(); else { if (!b.over) for (const g of gone) g.hold = Math.min(g.hold, clock - .1); const p = openPlay(b); if (!b.over) await p; } }
  if (b.wait && b.first) await wait(b.wait);
  if (b.say) { const p = say(b.say, b); if (!b.over) await p; }
  if (b.wait && !b.first) await wait(b.wait);
}
const EP = PACK.episode, inside = parent !== window, tell = m => inside && parent.postMessage({ film: 1, ...m }, '*');
let run = 0, began = false;
// Stop everything at once. Whatever the old run was waiting for never comes, so it can't speak into the new one.
function wipe() {
  for (const t of timers) clearTimeout(t.id); timers.clear(); for (const s of sources) { s.onended = null; try { s.stop(); } catch { } } sources.clear(); for (const k in live) delete live[k];
  if (PL.on) { const s = PL.on; s.live = false; s.finish = () => { }; try { SCENES[s.play].end(s); } catch { } } Object.assign(PL, { on: null, open: false, alpha: 0 }); document.body.classList.remove('hands');
  hintEl.style.opacity = numEl.style.opacity = nodesEl.style.opacity = 0; hintEl.textContent = ''; nodesEl.hidden = true; if ($('num2')) $('num2').style.opacity = 0;
  talk = null; gone.length = 0; $('words').textContent = ''; D.clearRect(0, 0, dv.width, dv.height); if (ac) musicBus.gain.cancelScheduledValues(0), musicBus.gain.value = 1;
}
// The state the film would be in at the start of scene n: the picture, the light, the title and the sounds that are still running.
function catchUp(n) {
  Object.assign(X, { red: 0, redT: 0, out: 0, outT: 0, bright: 1, brightT: 1, hand: 0 }); shot = before = null; mixT = 1; let on = {}, title = null;
  for (const part of EP.parts.slice(0, n)) for (const b of part.beats) {
    if (b.stop) for (const k of [].concat(b.stop)) delete on[k]; if (b.hush) on = {}; if (b.sound && !b.once) on[b.sound] = b;
    if (b.red != null) X.redT = X.red = b.red; if (b.out != null) X.outT = X.out = b.out; if (b.bright != null) X.brightT = X.bright = b.bright; if (b.title != null) title = b; if (b.play === 'chain' && b.goal) PL.known = b.goal;
    if (b.shot === null) shot = null; else if (b.shot) { const def = { ...EP.shots[b.shot] }; shot = def.follow && shot ? { ...shot, picture: def.picture } : { seconds: 9, ...def }; shot.t = shot.seconds; shot.mix = 0; delete shot.most; }
  }
  for (const k in on) if (on[k].loop) live[k] = play('s:' + k, { ...on[k], fade: .6, late: 0 });
  const [h, s] = $('title').children; if (title?.title) { h.textContent = title.title; s.textContent = title.sub || ''; } $('title').style.opacity = title?.title ? 1 : 0;
}
const long = b => (b.wait || 0) + (b.goal ? b.about || 8 : 0) + (b.say && !b.over ? buf['v:' + b.say]?.duration || .5 + PACK.lines[b.say].text.split(' ').length / 2.4 : 0);
async function start(from = 0) {
  const me = ++run, go = $('go'); go.disabled = true; go.textContent = 'One moment';
  if (!began) { await openSound(); await Promise.all(Object.keys(PACK.pictures).map(openPicture)); if (me !== run) return; began = true; } go.blur(); wipe(); catchUp(from);
  $('start').style.opacity = 0; setTimeout(() => $('start').hidden = me === run && window.__beat !== 'end', 800);
  for (let i = from; i < EP.parts.length; i++) { const { id, beats } = EP.parts[i], all = beats.reduce((t, b) => t + long(b), 0) || 1; let t = 0;
    for (const b of beats) { window.__beat = id + ' ' + JSON.stringify(b); tell({ k: 'at', part: i, q: t / all, to: (t + long(b)) / all, secs: long(b) }); await beat(b); if (me !== run) return; t += long(b); } }
  hush(.5); window.__beat = 'end'; tell({ k: 'end' }); $('h').textContent = EP.end.title; $('sub').textContent = EP.end.text; $('turn')?.remove(); go.textContent = 'Watch again'; go.disabled = false; $('start').hidden = false; requestAnimationFrame(() => $('start').style.opacity = 1); $('title').style.opacity = 0;
}
$('go').onclick = () => start();
document.addEventListener('visibilitychange', () => { if (!inside && ac) pause(document.hidden); });
// Inside the series player: it tells the film what to do, the film tells it where it is.
if (inside) {
  document.body.classList.add('inside');
  addEventListener('message', e => { const m = e.data; if (e.source !== parent || !m?.player) return; if (m.k === 'scene') { pause(false); start(Math.max(0, Math.min(EP.parts.length - 1, m.part | 0))); } if (m.k === 'pause') pause(!!m.on); if (m.k === 'sound') { loud = m.on ? 1 : 0; if (vol) vol.gain.setTargetAtTime(loud, ac.currentTime, .03); } });
  addEventListener('pointermove', () => tell({ k: 'move' })); addEventListener('pointerdown', e => tell({ k: 'tap', touch: e.pointerType === 'touch' }));
  addEventListener('keydown', e => { if (!PL.on?.live || e.key === 'Escape' || e.key === 'k') { tell({ k: 'key', key: e.key }); if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault(); } });
}
addEventListener('resize', fit); fit();
let last = 0, hands = false; const loop = t => { const real = (t - last) / 1000 || 0, dt = Math.min(.05, real); last = t; if (!window.__hold && !paused) { frame(dt); plays(Math.min(.2, real)); bubbles(dt); const h = !!PL.on?.live; if (h !== hands) tell({ k: 'hands', on: hands = h }); } requestAnimationFrame(loop); };
requestAnimationFrame(loop);
tell({ k: 'ready' });
window.__t = { pause, start, timers, sources, live, get paused() { return paused; }, get shot() { return shot; }, bubbles, level: () => { if (!tap) return 0; const d = new Float32Array(2048); tap.getFloatTimeDomainData(d); return d.reduce((m, x) => Math.max(m, Math.abs(x)), 0); }, X, shots: PACK.episode.shots, frame, openPicture, beat, openAll: () => Promise.all(Object.keys(PACK.pictures).map(openPicture)), show: (name, at) => { shot = { seconds: 9, ...PACK.episode.shots[name], t: at || 0 }; before = null; mixT = 1; } };
