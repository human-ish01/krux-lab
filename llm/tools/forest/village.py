# The village: log cabins and a chapel under fresh snow, and the light that falls out of their windows.
#   python village.py OUT.bin GLOW.webp [SAMPLES]
import sys, os, math, numpy as np, bpy, bmesh
sys.path.insert(0, os.path.dirname(__file__)); import pack
from mathutils import noise as N, Vector
OUT, GLOW = sys.argv[1:3]; SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 48
rs = np.random.RandomState(8)
U, UP, HOME = 12, 4.4, (2, -1)  # the same ground as in src/sets/forest.js
def ground(x, z):
    e, n = x/U, -z/U; return UP*(0.2*(e-2)**2+0.3*(n+1)**2+0.15*(e-2)*(n+1))
hx, hz = HOME[0]*U, -HOME[1]*U
def noise(p, s, k=0): return np.array([N.noise(Vector(q*s+k)) for q in p])

LOG, TRIM, STONE, SNOW, DARK = (np.array(c) for c in ((0.115, 0.066, 0.036), (0.20, 0.125, 0.07), (0.10, 0.10, 0.105), (0.80, 0.85, 0.92), (0.03, 0.02, 0.015)))
class Mesh:
    def __init__(s): s.v, s.f, s.c, s.k = [], [], [], 0
    def add(s, v, f, c):
        v = np.asarray(v, float); c = np.asarray(c, float); s.v.append(v); s.f += [[i+s.k for i in q] for q in f]; s.c.append(np.tile(c, (len(v), 1)) if c.ndim == 1 else c); s.k += len(v)
    def log(s, a, b, r, c, seg=8, step=1.1, wob=0.03):
        a, b = np.array(a, float), np.array(b, float); d = b-a; L = np.linalg.norm(d); d /= L; q = np.cross(d, (0, 1, 0) if abs(d[1]) < 0.9 else (1, 0, 0)); q /= np.linalg.norm(q); w = np.cross(d, q); n = max(2, int(L/step)+1); v, f = [], []; k0 = rs.rand()*50
        for i in range(n):
            t = i/(n-1); rr = r*(1+0.10*math.sin(t*5+k0)*0.5+rs.randn()*wob)
            for j in range(seg): x = 2*math.pi*j/seg; v.append(a+d*L*t+(q*math.cos(x)+w*math.sin(x))*rr)
        for i in range(n-1): f += [[i*seg+j, i*seg+(j+1) % seg, (i+1)*seg+(j+1) % seg, (i+1)*seg+j] for j in range(seg)]
        f += [list(range(seg))[::-1], [(n-1)*seg+j for j in range(seg)]]; k = np.array(c)*(0.75+0.5*rs.rand()); s.add(v, f, np.tile(k, (len(v), 1))*(1+rs.randn(len(v), 1)*0.12))
    def box(s, lo, hi, c, jit=0.0):
        (a, b, d), (e, g, h) = lo, hi; v = np.array([[x, y, z] for x in (a, e) for y in (b, g) for z in (d, h)], float)+rs.randn(8, 3)*jit
        s.add(v, [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]], c)
    def slab(s, W, D, top, tan, T, over=0.55):  # snow on a gable roof, ridge along z
        nu, nv = 31, 27; X, Z = W/2+over, D/2+over; u, z = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(-1, 1, nv), indexing='ij')
        x = u*X; roof = top-np.sqrt(x*x+0.05)*tan; e = np.maximum(np.abs(u)**9, np.abs(z)**11); th = T*np.sqrt(np.clip(1-e, 0, 1))
        pt = np.stack([x, 0*x, z*Z], -1).reshape(-1, 3); nn = (noise(pt, 0.55, s.k)*0.22+noise(pt, 1.7, 3)*0.07).reshape(nu, nv)
        sag = 0.16*np.abs(u)**6*(1+nn*3); up = np.stack([x*(1+0.02*e), roof+th*(1+nn)-sag, z*Z], -1).reshape(-1, 3); lo = np.stack([x, roof-0.02, z*Z], -1).reshape(-1, 3)
        i = np.arange(nu*nv).reshape(nu, nv); q = [[i[a, b], i[a, b+1], i[a+1, b+1], i[a+1, b]] for a in range(nu-1) for b in range(nv-1)]; s.add(up, q, SNOW)
        s.add(lo-[0, 0.10, 0], [f[::-1] for f in q], TRIM*0.6)
        rim = [i[a, 0] for a in range(nu)]+[i[-1, b] for b in range(1, nv)]+[i[a, -1] for a in range(nu-2, -1, -1)]+[i[0, b] for b in range(nv-2, 0, -1)]
        m = len(rim); s.add(np.concatenate([up[rim], lo[rim]-[0, 0.02, 0], lo[rim]-[0, 0.16, 0]]), [[k, (k+1) % m, m+(k+1) % m, m+k] for k in range(m)]+[[m+k, m+(k+1) % m, 2*m+(k+1) % m, 2*m+k] for k in range(m)], np.concatenate([np.tile(SNOW, (m, 1)), np.tile(TRIM*0.7, (2*m, 1))]))
    def blob(s, c0, r, c, n=2, wob=0.25):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=1); v = np.array([x.co for x in bm.verts]); f = [[x.index for x in q.verts] for q in bm.faces]; bm.free()
        v = v*(1+noise(v, 1.6, rs.rand()*90)[:, None]*wob)*r+c0; s.add(v, f, c(v) if callable(c) else c)

def cabin(M, G, W, D, H, pitch, porch, chim, wins, door=0.0, spire=0):
    tan = math.tan(math.radians(pitch)); r = 0.21; top = H+0.45+tan*W/2
    for a in range(-6, 7):  # stones it stands on
        for zz in (-D/2, D/2): M.blob(np.array([a*W/13.0, 0.05, zz]), np.array([W/20, 0.42, 0.35]), STONE*(0.7+rs.rand()*0.6), 1)
    y = 0.42; k = 0
    while y < H+0.2:
        for zz in (-D/2, D/2): M.log((-W/2-0.38, y, zz), (W/2+0.38, y, zz), r, LOG)
        for xx in (-W/2, W/2): M.log((xx, y+r*0.98, -D/2-0.38), (xx, y+r*0.98, D/2+0.38), r, LOG)
        y += r*1.92
    while y < top-0.5:  # the gable ends get narrower
        w = (top-0.35-y)/tan
        for zz in (-D/2, D/2): M.log((-w, y, zz), (w, y, zz), r, LOG*0.95)
        y += r*1.92
    M.box((-W/2, 0.2, -D/2), (W/2, H, D/2), DARK)
    M.slab(W, D, top, tan, 0.62)
    for zz in (-D/2-0.5, D/2+0.5):
        for sx in (-1, 1): M.log((0, top-0.12, zz), (sx*(W/2+0.5), top-0.12-tan*(W/2+0.5), zz), 0.12, TRIM, 6)
    def window(x, y, z, w, h, side):  # side: 0 front, 1 back, 2 right, 3 left
        n = [(0, 0, 1), (0, 0, -1), (1, 0, 0), (-1, 0, 0)][side]; t = [(1, 0, 0), (-1, 0, 0), (0, 0, -1), (0, 0, 1)][side]; n, t, up = (np.array(q, float) for q in (n, t, (0, 1, 0))); c = np.array([x, y, z], float)+n*0.22
        def bar(a, b, c0, d, th): lo = [a, b]; M.add([c+t*p+up*q+n*e for p in (a, c0) for q in (b, d) for e in (0, th)], [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]], TRIM*1.15)
        for a, b, c0, d in ((-w/2-0.13, -h/2-0.13, -w/2, h/2+0.13), (w/2, -h/2-0.13, w/2+0.13, h/2+0.13), (-w/2, h/2, w/2, h/2+0.13), (-w/2-0.2, -h/2-0.16, w/2+0.2, -h/2)): bar(a, b, c0, d, 0.16)
        bar(-0.03, -h/2, 0.03, h/2, 0.09); bar(-w/2, -0.03, w/2, 0.03, 0.09)
        M.add([c+t*p+up*(-h/2+q)+n*e for p in (-w/2-0.18, w/2+0.18) for q in (0, 0.13) for e in (0.02, 0.24)], [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]], SNOW)
        m = 7; g = np.linspace(-0.5, 0.5, m); a, b = np.meshgrid(g, g, indexing='ij'); v = c+t*(a.ravel()[:, None]*w)+up*(b.ravel()[:, None]*h)+n*0.02
        lit = (0.62+0.55*np.exp(-((a+0.12*rs.randn())**2+(b+0.10)**2)*7))*(1-0.55*(np.abs(a) > 0.32))*(1-0.25*(b > 0.3)); q = [[i*m+j, (i+1)*m+j, (i+1)*m+j+1, i*m+j+1] for i in range(m-1) for j in range(m-1)]
        G.add(v, q, np.clip(lit.ravel()[:, None]*np.array([1.0, 0.63, 0.26]), 0, 1))
    for w in wins: window(*w)
    if door is not None:
        M.box((door-0.62, 0.35, D/2+0.10), (door+0.62, 2.45, D/2+0.26), np.array([0.16, 0.05, 0.03])); M.box((door-0.74, 0.35, D/2+0.08), (door-0.62, 2.6, D/2+0.34), TRIM); M.box((door+0.62, 0.35, D/2+0.08), (door+0.74, 2.6, D/2+0.34), TRIM); M.box((door-0.74, 2.45, D/2+0.08), (door+0.74, 2.6, D/2+0.34), TRIM)
    if porch:
        zf = D/2+1.9; M.box((-W/2, 0.12, D/2), (W/2, 0.36, zf), TRIM*0.7)
        for xx in (-W/2+0.2, -W/6, W/6, W/2-0.2): M.log((xx, 0.3, zf-0.2), (xx, H-0.35, zf-0.2), 0.11, TRIM, 7)
        n1, n2 = 25, 9; a, b = np.meshgrid(np.linspace(-1, 1, n1), np.linspace(0, 1, n2), indexing='ij'); e = np.maximum(np.abs(a)**14, b**9); P = np.stack([a*(W/2+0.3), H+0.25-b*0.95, D/2+0.15+b*2.15], -1); nn = noise(P.reshape(-1, 3), 0.9, 7).reshape(n1, n2)
        i = np.arange(n1*n2).reshape(n1, n2); q = [[i[x, y_], i[x, y_+1], i[x+1, y_+1], i[x+1, y_]] for x in range(n1-1) for y_ in range(n2-1)]; T = P.copy(); T[..., 1] += 0.42*np.sqrt(np.clip(1-e, 0, 1))*(1+0.4*nn); M.add(T.reshape(-1, 3), q, SNOW); M.add((P-[0, 0.06, 0]).reshape(-1, 3), [f[::-1] for f in q], TRIM*0.6)
        for k in range(26): M.log((-W/2+0.35+(k % 9)*0.27, 0.5+(k//9)*0.24, D/2+0.35), (-W/2+0.35+(k % 9)*0.27, 0.5+(k//9)*0.24, D/2+1.0), 0.12, TRIM*0.9, 7)
    smoke = None
    if chim:
        x, z = chim; yb = top-abs(x)*tan-0.6; yt = top+1.0
        for k in range(int((yt-yb)/0.3)):
            for a in range(4):
                for b in (-1, 1): dx, dz = [(b*0.2, -0.36), (b*0.2, 0.36), (-0.36, b*0.2), (0.36, b*0.2)][a]; M.blob(np.array([x+dx, yb+k*0.3, z+dz]), np.array([0.25, 0.18, 0.25]), STONE*(0.6+rs.rand()*0.8), 1)
        M.box((x-0.34, yb, z-0.34), (x+0.34, yt-0.1, z+0.34), DARK); M.blob(np.array([x, yt+0.02, z]), np.array([0.55, 0.16, 0.55]), SNOW, 2); smoke = (x, yt+0.2, z)
    if spire:
        zt = D/2-1.1; M.box((-1.1, 0.3, zt-1.1), (1.1, top+1.6, zt+1.1), LOG*1.2)
        for y in np.arange(0.4, top+1.7, 0.42):
            for q in ((-1.15, 1), (1.15, 1)): M.log((q[0], y, zt-1.3), (q[0], y, zt+1.3), 0.2, LOG)
            for q in (zt-1.15, zt+1.15): M.log((-1.3, y+0.2, q), (1.3, y+0.2, q), 0.2, LOG)
        n = 24; yy = np.linspace(0, 1, 14); v, f = [], []
        for t in yy:
            rr = 1.75*(1-t)**1.05+0.03
            for j in range(n): x = 2*math.pi*(j+0.5)/n; sq = 1/max(abs(math.cos(x)), abs(math.sin(x)))**0.75; v.append((math.cos(x)*rr*sq, top+1.7+t*5.4, zt+math.sin(x)*rr*sq))
        for i in range(13): f += [[i*n+j, (i+1)*n+j, (i+1)*n+(j+1) % n, i*n+(j+1) % n] for j in range(n)]
        v = np.array(v); s_ = noise(v, 0.8, 5)[:, None]; v += np.stack([v[:, 0], 0*v[:, 0], v[:, 2]-zt], -1)*s_*0.10; M.add(v, f+[list(range(n))], np.where(s_ > -0.33, SNOW, TRIM*0.5))
        M.box((-0.05, top+7.0, zt-0.05), (0.05, top+8.4, zt+0.05), DARK); M.box((-0.38, top+7.75, zt-0.05), (0.38, top+7.87, zt+0.05), DARK)
        window(0, top+0.4, zt+1.18, 0.8, 1.3, 0); window(1.18, top+0.4, zt, 0.8, 1.3, 2); window(-1.18, top+0.4, zt, 0.8, 1.3, 3)
    return smoke

A = dict(W=8.4, D=6.6, H=3.1, pitch=40, porch=True, chim=(2.2, -1.2), door=0.0, wins=[(-2.5, 1.75, 3.3, 1.3, 1.25, 0), (2.5, 1.75, 3.3, 1.3, 1.25, 0), (0, 4.6, 3.3, 1.2, 1.1, 0), (4.2, 1.8, 1.2, 1.2, 1.2, 2), (4.2, 1.8, -1.6, 1.2, 1.2, 2), (-4.2, 1.8, 0, 1.3, 1.2, 3), (0, 1.8, -3.3, 1.3, 1.2, 1)])
B = dict(W=6.8, D=7.6, H=2.8, pitch=46, porch=False, chim=(-1.6, 1.4), door=1.6, wins=[(-1.4, 1.7, 3.8, 1.6, 1.2, 0), (0, 4.3, 3.8, 1.1, 1.2, 0), (3.4, 1.7, 1.8, 1.3, 1.15, 2), (3.4, 1.7, -1.8, 1.3, 1.15, 2), (-3.4, 1.7, 1.2, 1.3, 1.15, 3), (-3.4, 1.7, -2.0, 1.3, 1.15, 3), (0, 1.7, -3.8, 1.3, 1.1, 1)])
C = dict(W=6.0, D=5.4, H=2.5, pitch=43, porch=False, chim=(1.3, -0.6), door=-1.3, wins=[(1.2, 1.55, 2.7, 1.4, 1.1, 0), (3.0, 1.55, 0, 1.3, 1.1, 2), (-3.0, 1.55, 0, 1.3, 1.1, 3), (0.4, 1.55, -2.7, 1.2, 1.0, 1), (0, 3.6, 2.7, 0.9, 0.8, 0)])
CH = dict(W=6.0, D=9.5, H=3.6, pitch=52, porch=False, chim=None, door=0.0, spire=1, wins=[(3.0, 2.2, 1.0, 0.8, 1.8, 2), (3.0, 2.2, -1.6, 0.8, 1.8, 2), (-3.0, 2.2, 1.0, 0.8, 1.8, 3), (-3.0, 2.2, -1.6, 0.8, 1.8, 3)])
PLACE = [(-2.5, -13.5, 0.12, A), (11.5, -9.5, -0.62, B), (17.0, 3.0, -1.45, C), (-17.0, 1.5, 1.35, B), (-12.0, 13.5, 2.35, C), (9.5, 14.0, -2.55, A), (22, -20, -0.45, CH)]
M, G, smoke = Mesh(), Mesh(), []
def place(m0, m, x, z, a):
    y = min(ground(x+dx, z+dz) for dx in (-2, 2) for dz in (-2, 2))+0.12; c, s = math.cos(a), math.sin(a)
    for v, col in zip(m.v, m.c): m0.v.append(np.stack([v[:, 0]*c+v[:, 2]*s+x, v[:, 1]+y, -v[:, 0]*s+v[:, 2]*c+z], -1)); m0.c.append(col)
    m0.f += [[i+m0.k for i in q] for q in m.f]; m0.k += m.k; return lambda p: [round(float(q), 2) for q in (p[0]*c+p[2]*s+x, p[1]+y, -p[0]*s+p[2]*c+z)]
for x, z, a, kind in PLACE:
    m, g = Mesh(), Mesh(); sm = cabin(m, g, **kind); to = place(M, m, hx+x, hz+z, a); place(G, g, hx+x, hz+z, a)
    if sm: smoke.append(to(sm))
# fences, and lamps by the square
def fence(pts):
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(x1-x0, z1-z0)/2.1)); q = [(hx+x0+(x1-x0)*k/n, hz+z0+(z1-z0)*k/n) for k in range(n+1)]
        for x, z in q: M.log((x, ground(x, z)-0.2, z), (x+rs.randn()*0.05, ground(x, z)+1.15, z), 0.09, TRIM*0.8, 6); M.blob(np.array([x, ground(x, z)+1.2, z]), np.array([0.17, 0.10, 0.17]), SNOW, 1)
        for (a, b), (c, d) in zip(q, q[1:]):
            for h in (0.45, 0.9): M.log((a, ground(a, b)+h, b), (c, ground(c, d)+h+rs.randn()*0.05, d), 0.06, TRIM*0.8, 6)
fence([(-22, -7), (-17, -14), (-10, -19)]); fence([(4, -20), (13, -17.5)]); fence([(-20, 9), (-19, 17), (-12, 20)]); fence([(23, 8), (21, 16), (15, 20)])
lamps = []
for x, z in ((-7.5, -6.5), (7.5, 5.5), (-5.0, 8.0)):
    X, Z = hx+x, hz+z; y = ground(X, Z); M.log((X, y-0.2, Z), (X, y+3.3, Z), 0.09, DARK*1.5, 8); M.log((X, y+3.2, Z), (X+0.55, y+3.2, Z), 0.05, DARK*1.5, 6); M.box((X+0.33, y+3.02, Z-0.24), (X+0.81, y+3.1, Z+0.24), DARK*1.5); M.blob(np.array([X+0.57, y+3.17, Z]), np.array([0.3, 0.1, 0.3]), SNOW, 1)
    g = Mesh(); g.box((X+0.40, y+2.55, Z-0.17), (X+0.74, y+3.02, Z+0.17), np.array([1.0, 0.72, 0.36])); G.v += g.v; G.c += g.c; G.f += [[i+G.k for i in q] for q in g.f]; G.k += g.k; lamps.append([round(float(q), 2) for q in (X+0.57, y+2.8, Z)])

# ---------- light it ----------
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def obj(name, v, f):
    me = bpy.data.meshes.new(name); me.from_pydata(np.asarray(v, float).tolist(), [], f); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.update(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o
def mat(o, col=None, glow=0):
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; o.data.materials.append(m)
    if glow: e = nt.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = glow; nt.links.new(e.outputs[0], nt.nodes['Material Output'].inputs[0])
    else: nt.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*col, 1); nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1; nt.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0
Mv, Mc = np.concatenate(M.v), np.concatenate(M.c); Gv, Gc = np.concatenate(G.v), np.concatenate(G.c)
om, og = obj('m', Mv, M.f), obj('g', Gv, G.f); mat(om, (0.5, 0.5, 0.5)); mat(og, glow=6)
S = 38; n = 97; t = np.linspace(-S, S, n); gx, gz = np.meshgrid(hx+t, hz+t, indexing='ij'); i = np.arange(n*n).reshape(n, n); oz = obj('land', np.stack([gx, ground(gx, gz), gz], -1).reshape(-1, 3), [[i[a, b], i[a, b+1], i[a+1, b+1], i[a+1, b]] for a in range(n-1) for b in range(n-1)]); mat(oz, (0.8, 0.8, 0.8))
sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.max_bounces = 3; sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = 3.5
def bake(kind):
    ca = om.data.color_attributes.new(kind, 'FLOAT_COLOR', 'POINT'); om.data.color_attributes.active_color = ca; bpy.context.view_layer.objects.active = om; om.select_set(True)
    if kind == 'AO': bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    else: bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS')
    a = np.empty(len(Mv)*4, np.float32); ca.data.foreach_get('color', a); return a.reshape(-1, 4)[:, 0]
warm = bake('DIFFUSE'); sc.world.use_nodes = True; ao = bake('AO'); print('warm', np.percentile(warm, [50, 90, 99]), 'ao', ao.mean())
def out(o):
    me = o.data; o_n = np.empty(len(me.vertices)*3, np.float32); me.vertices.foreach_get('normal', o_n); t = np.empty(len(me.polygons)*3, np.int32); me.polygons.foreach_get('vertices', t); return o_n.reshape(-1, 3), t.reshape(-1, 3)
nm, fm = out(om); ng, fg = out(og)
col = np.clip(Mc*(0.3+0.7*np.clip(ao, 0, 1)[:, None]), 0, 1)**(1/2.2); wa = np.clip(warm/1.6, 0, 1)**0.5
pack.write(OUT, {'village': dict(v=Mv, n=nm, f=fm, c=np.concatenate([col, wa[:, None]], 1)), 'glass': dict(v=Gv, n=ng, f=fg, c=Gc**(1/2.2))}, {'smoke': smoke, 'lamps': lamps, 'glow': [hx, hz, S], 'built': [[round(hx+x, 1), round(hz+z, 1)] for x, z, _, _ in PLACE]})
# what falls on the snow, seen straight down
om.visible_camera = False; og.visible_camera = False; cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam; cd.type = 'ORTHO'; cd.ortho_scale = 2*S; cd.clip_end = 500
cam.location = (hx, 200, hz); cam.rotation_euler = (-math.pi/2, 0, 0); sc.cycles.samples = SPP*4; sc.cycles.use_denoising = True; sc.render.resolution_x = sc.render.resolution_y = 768; sc.view_settings.view_transform = 'Raw'; sc.world.use_nodes = True
bg = next((q for q in sc.world.node_tree.nodes if q.type == 'BACKGROUND'), None)
if bg: bg.inputs[0].default_value = (0, 0, 0, 1)
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_depth = '16'; sc.render.filepath = '/tmp/_glow.png'; bpy.ops.render.render(write_still=True)
im = bpy.data.images.load('/tmp/_glow.png'); im.colorspace_settings.name = 'Non-Color'; a = np.empty(768*768*4, np.float32); im.pixels.foreach_get(a); a = a.reshape(768, 768, 4)[::-1, :, 0]; print('glow', a.max(), np.percentile(a, [50, 90, 99]))
from PIL import Image
Image.fromarray((np.clip(a/1.0, 0, 1)**0.5*255+0.5).astype(np.uint8)).save(GLOW, quality=86)
