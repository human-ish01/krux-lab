# The hiker. The body underneath is MakeHuman's base mesh (CC0); the clothes, pack and lantern are ours.
#   python hiker.py MAKEHUMAN_DATA_DIR OUT.bin
import sys, os, json, math, numpy as np, bpy, bmesh
from mathutils import kdtree, Vector
sys.path.insert(0, os.path.dirname(__file__)); import pack
MH, OUT = sys.argv[1:3]
rs = np.random.RandomState(2)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene

# ---------- the body, in decimetres, y up, facing +z ----------
v, faces, g = [], {}, None
for l in open(f'{MH}/3dobjs/base.obj'):
    if l.startswith('v '): v.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): g = l.split()[1]; faces.setdefault(g, [])
    elif l.startswith('f '): faces[g].append([int(x.split('/')[0])-1 for x in l.split()[1:]])
v = np.array(v, np.float32)
def target(name, k):
    for l in open(f'{MH}/targets/macrodetails/{name}.target'):
        if l[0] != '#' and l.strip(): i, x, y, z = l.split(); v[int(i)] += k*np.array([float(x), float(y), float(z)], np.float32)
for sex, k in (('male', 0.65), ('female', 0.35)):
    for race in ('african', 'asian', 'caucasian'): target(f'{race}-{sex}-young', k/3)
    target(f'universal-{sex}-young-averagemuscle-averageweight', k)

rig = json.load(open(f'{MH}/rigs/default.mhskel')); W = json.load(open(f'{MH}/rigs/default_weights.mhw'))['weights']
joint = lambda n: v[rig['joints'][n]].mean(0)
KEEP = ['root', 'spine05', 'spine03', 'spine01', 'neck02', 'head'] + [f'{b}.{s}' for s in 'LR' for b in ('clavicle', 'upperarm01', 'lowerarm01', 'wrist', 'upperleg01', 'lowerleg01', 'foot')]
def kept(b):
    while b not in KEEP: b = rig['bones'][b]['parent']
    return b
def parent(b):
    p = rig['bones'][b]['parent']; return kept(p) if p else None
at = {b: joint(rig['bones'][b]['head']) for b in KEEP}
w = np.zeros((len(v), len(KEEP)), np.float32)
for b, l in W.items():
    if b in rig['bones']:
        k = KEEP.index(kept(b))
        for i, x in l: w[int(i), k] += x
w /= np.maximum(w.sum(1, keepdims=True), 1e-6)
tree = kdtree.KDTree(len(v)); body_ids = sorted({i for f in faces['body'] for i in f}|{i for f in faces['helper-tights'] for i in f})
for i in body_ids: tree.insert(v[i], i)
tree.balance()
def weigh(p, k=6):
    out = np.zeros((len(p), len(KEEP)), np.float32)
    for n, q in enumerate(p):
        for _, i, d in tree.find_n(q, k): out[n] += w[i]/(d+0.02)**2
    return out/out.sum(1, keepdims=True)
main = np.array([KEEP[k].split('.')[0] for k in w.argmax(1)])

# ---------- small modelling kit ----------
PARTS = []
def obj(p, f, name='o'):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, x)) for x in p], [], [tuple(map(int, x)) for x in f]); me.update(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o
def cut(fs, keep_v):
    fs = [f for f in fs if all(keep_v[i] for i in f)]; ids = sorted({i for f in fs for i in f}); m = {i: k for k, i in enumerate(ids)}
    return v[ids], [[m[i] for i in f] for f in fs]
def apply(o, *mods):
    for t, k in mods:
        m = o.modifiers.new('m', t)
        for a, b in k.items(): setattr(m, a, b)
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me; return o
def arrays(o):
    me = o.data; p = np.empty(len(me.vertices)*3, np.float32); me.vertices.foreach_get('co', p); n = np.empty_like(p); me.vertices.foreach_get('normal', n); return p.reshape(-1, 3), n.reshape(-1, 3)
def put(o, p): o.data.vertices.foreach_set('co', np.asarray(p, np.float32).ravel()); o.data.update()
def close(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
def noise(p, s, seed=0):
    from mathutils import noise as N
    return np.array([N.noise(Vector(q*s+seed)) for q in p])
def done(o, color, bones=None, name=''):
    """color: rgb (linear) or a function of the points. bones: a bone name, or None to follow the body."""
    p, _ = arrays(o); c = color(p) if callable(color) else np.tile(np.array(color, np.float32), (len(p), 1))
    if bones: ww = np.zeros((len(p), len(KEEP)), np.float32); ww[:, KEEP.index(bones)] = 1
    else: ww = weigh(p)
    PARTS.append((o, c, ww)); return o
def box(size, at_, r=0.3, seg=3, twist=(0, 0, 0), puff=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = size; o.rotation_euler = twist; o.location = at_; bpy.ops.object.transform_apply(location=False); 
    apply(o, ('BEVEL', dict(width=r, segments=seg)), ('SUBSURF', dict(levels=1, render_levels=1))); p, n = arrays(o)
    if puff: p = p+n*(noise(p, 1.1, 5)[:, None]*puff)
    put(o, p+np.array(at_, np.float32)); o.location = (0, 0, 0); return o
def tube(pts, r, seg=8, flat=1.0):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = max(1, seg//4); cu.resolution_u = 6; cu.use_fill_caps = True
    s = cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.points.foreach_set('co', np.concatenate([np.asarray(pts, np.float32), np.ones((len(pts), 1), np.float32)], 1).ravel()); s.use_endpoint_u = True; s.order_u = 3
    o = bpy.data.objects.new('c', cu); sc.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); q = bpy.data.objects.new('t', me); sc.collection.objects.link(q); bpy.data.objects.remove(o); return q
def turned(profile, seg=20, axis_at=(0, 0, 0)):
    p, f = [], []
    for r, y in profile: p += [(axis_at[0]+r*math.cos(a), axis_at[1]+y, axis_at[2]+r*math.sin(a)) for a in np.linspace(0, 2*math.pi, seg, endpoint=False)]
    for k in range(len(profile)-1): f += [[k*seg+j, (k+1)*seg+j, (k+1)*seg+(j+1) % seg, k*seg+(j+1) % seg] for j in range(seg)]
    return obj(p, f)

tights = faces['helper-tights']
hip, waist = at['upperleg01.L'][1], at['spine05'][1]
arm = np.isin(main, ['upperarm01', 'lowerarm01', 'wrist', 'clavicle'])
HEM = hip-0.55  # the jacket reaches over the hips

# ---------- quilted jacket ----------
p, f = cut(tights, (v[:, 1] > HEM)); o = obj(p, f); close(o)
q, n = arrays(o); put(o, q+n*0.34); apply(o, ('REMESH', dict(mode='VOXEL', voxel_size=0.10)), ('SMOOTH', dict(factor=0.5, iterations=10)))
q, n = arrays(o)
el = {s: (at[f'upperarm01.{s}'], at[f'wrist.{s}']) for s in 'LR'}
ww = weigh(q); armness = ww[:, [KEEP.index(f'{b}.{s}') for s in 'LR' for b in ('upperarm01', 'lowerarm01', 'wrist')]].sum(1)
along = np.where(q[:, 0] > 0, ((q-el['L'][0])*((el['L'][1]-el['L'][0])/np.linalg.norm(el['L'][1]-el['L'][0]))).sum(1), ((q-el['R'][0])*((el['R'][1]-el['R'][0])/np.linalg.norm(el['R'][1]-el['R'][0]))).sum(1))
def quilt(s, step): u = np.abs(((s/step) % 1)-0.5)*2; return -np.exp(-((1-u)/0.20)**2)  # -1 in the seam
wob = noise(q, 0.9, 3)*0.10
seam = quilt(q[:, 1]+wob, 0.62)*(1-armness)+quilt(along+wob, 0.58)*armness
crease = noise(q*np.array([1.6, 0.7, 1.6]), 2.2, 9)*0.055+noise(q, 5.5, 1)*0.022
put(o, q+n*(seam*0.13+crease+0.06)[:, None]); apply(o, ('DECIMATE', dict(ratio=0.42)))
RUST = np.array([0.40, 0.105, 0.022]); DARK = np.array([0.020, 0.022, 0.028])
def jacket(p):
    c = np.tile(RUST, (len(p), 1))*(1+noise(p, 3, 2)[:, None]*0.10)
    zip_ = (np.abs(p[:, 0]) < 0.10) & (p[:, 2] > 0.2) & (p[:, 1] < at['neck02'][1]); c[zip_] = DARK; return c
done(o, jacket)
# cuffs, hem and collar
for s in 'LR':
    a, b = el[s]; d = (b-a)/np.linalg.norm(b-a); m = b-d*0.05
    o = turned([(0.40, -0.35), (0.47, -0.30), (0.50, 0), (0.47, 0.30), (0.36, 0.36)], 16); q, _ = arrays(o); R = np.array(Vector((0, 1, 0)).rotation_difference(Vector(d)).to_matrix()); put(o, q@R.T+m); done(o, DARK*1.6)
nk = at['neck02']
o = turned([(0.78, -0.75), (0.90, -0.45), (0.86, 0.05), (0.80, 0.42), (0.70, 0.46), (0.66, 0.30), (0.68, -0.4)], 28, nk+np.array([0, -0.05, -0.05])); q, n = arrays(o); put(o, q+n*(quilt(q[:, 1], 0.45)*0.07+noise(q, 3, 4)*0.05)[:, None]); done(o, RUST*0.9, 'neck02')
# the hood, lying on the back of the neck
bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, radius=1); o = bpy.context.object; q, _ = arrays(o); q = q*np.array([1.15, 0.62, 0.72]); q[:, 2] -= 0.35*np.abs(q[:, 0])**2*0.2; put(o, q+nk+np.array([0, -0.28, -0.95])); q, n = arrays(o); put(o, q+n*(noise(q, 1.8, 7)*0.16+noise(q, 5, 8)*0.04)[:, None]); done(o, RUST*0.8, 'spine01')

# ---------- trousers ----------
p, f = cut(tights, (v[:, 1] < HEM+0.9) & (v[:, 1] > at['foot.L'][1]-0.25) & ~arm); o = obj(p, f); close(o)
q, n = arrays(o); leg = q[:, 1] < hip-2; n = n*np.sign(((np.abs(q[leg][:, 0])-at['lowerleg01.L'][0])*np.sign(q[leg][:, 0])*n[leg][:, 0]).sum()); put(o, q+n*0.34); apply(o, ('REMESH', dict(mode='VOXEL', voxel_size=0.12)), ('SMOOTH', dict(factor=0.5, iterations=6)))
q, n = arrays(o); knee, ank = at['lowerleg01.L'][1], at['foot.L'][1]
fold = np.exp(-((q[:, 1]-knee)/0.9)**2)*0.6+np.exp(-((q[:, 1]-ank-0.7)/0.7)**2)+0.25
put(o, q+n*(noise(q*np.array([0.8, 2.6, 0.8]), 1.5, 11)*0.16*fold+noise(q, 4.5, 12)*0.02+0.10*np.exp(-((q[:, 1]-ank-0.9)/0.8)**2))[:, None]); apply(o, ('DECIMATE', dict(ratio=0.5)))
NAVY = np.array([0.030, 0.036, 0.050]); done(o, lambda p: np.tile(NAVY, (len(p), 1))*(1+noise(p, 2, 3)[:, None]*0.2))

# ---------- boots ----------
for s, sx in (('L', 1), ('R', -1)):
    p, f = cut(faces['body'], (v[:, 1] < ank+0.95) & (v[:, 0]*sx > 0)); o = obj(p, f); close(o)
    q, n = arrays(o); put(o, q+n*0.27); apply(o, ('REMESH', dict(mode='VOXEL', voxel_size=0.09)), ('SMOOTH', dict(factor=0.6, iterations=8)))
    q, n = arrays(o); low = q[:, 1].min(); q[:, 1] = np.maximum(q[:, 1], low+0.10); sole = q[:, 1] < low+0.42; q[sole] += n[sole]*np.array([0.09, 0, 0.09]); put(o, q); apply(o, ('DECIMATE', dict(ratio=0.45)))
    LEATHER, SOLE = np.array([0.115, 0.062, 0.032]), np.array([0.012, 0.012, 0.012])
    done(o, lambda p, low=low: np.where((p[:, 1] < low+0.42)[:, None], SOLE, LEATHER*(1+noise(p, 3, 1)[:, None]*0.3)), f'foot.{s}')
    a = at[f'foot.{s}']; o = turned([(0.50, -0.05), (0.72, 0.05), (0.78, 0.35), (0.74, 0.70), (0.55, 0.78)], 20, (a[0], a[1]+0.35, a[2]-0.12)); q, n = arrays(o); put(o, q+n*noise(q, 3, 2)[:, None]*0.05); done(o, np.array([0.30, 0.27, 0.22]), f'lowerleg01.{s}')

# ---------- gloves and head ----------
hand = np.isin(main, ['wrist']); p, f = cut(faces['body'], hand); o = obj(p, f); q, n = arrays(o); put(o, q+n*0.055); apply(o, ('DECIMATE', dict(ratio=0.55))); done(o, DARK*1.3)
headv = np.isin(main, ['head', 'neck02']); p, f = cut(faces['body'], headv & (v[:, 1] > nk[1]-0.3)); o = obj(p, f); apply(o, ('DECIMATE', dict(ratio=0.4)))
SKIN = np.array([0.42, 0.225, 0.135]); eye = v[sorted({i for f in faces['helper-l-eye'] for i in f})].mean(0)
def face(p):
    c = np.tile(SKIN, (len(p), 1)); m = np.array([abs(eye[0]), eye[1], eye[2]]); d = np.abs(np.stack([np.abs(p[:, 0]), p[:, 1], p[:, 2]], -1)-m)
    brow = (np.abs(p[:, 1]-eye[1]-0.17) < 0.05) & (d[:, 0] < 0.24) & (p[:, 2] > eye[2]-0.1); c[brow] = (0.03, 0.02, 0.015)
    lips = (np.abs(p[:, 0]) < 0.25) & (np.abs(p[:, 1]-eye[1]+0.72) < 0.07) & (p[:, 2] > eye[2]); c[lips] = (0.30, 0.11, 0.08); return c
done(o, face)
for k in ('l', 'r'):
    p, f = cut(faces[f'helper-{k}-eye'], np.ones(len(v), bool)); o = obj(p, f); done(o, lambda p: np.where((p[:, 2] > p[:, 2].max()-0.035)[:, None], (0.02, 0.012, 0.01), (0.55, 0.53, 0.50)), 'head')
# a knitted hat, over the ears
top = v[headv][:, 1].max(); p, f = cut(faces['body'], headv & (v[:, 1] > eye[1]+0.30-0.42*(v[:, 2] < eye[2]-0.75)) ); o = obj(p, f)
q, n = arrays(o); put(o, q+n*0.17); apply(o, ('SUBSURF', dict(levels=1, render_levels=1)), ('SMOOTH', dict(factor=0.6, iterations=24)))
q, n = arrays(o); cen = q.mean(0); up = np.clip((q[:, 1]-eye[1]-0.9)/0.8, 0, 1); ang = np.arctan2(q[:, 0]-cen[0], q[:, 2]-cen[2]); band = q[:, 1] < q[:, 1].min()+0.55
q = q+n*(0.03*np.cos(ang*46)*(1-up)+0.10*band)[:, None]; q[:, 1] += up*0.22; put(o, q); apply(o, ('DECIMATE', dict(ratio=0.5)))
lowy = q[:, 1].min(); done(o, lambda p: np.where((p[:, 1] < lowy+0.52)[:, None], (0.50, 0.46, 0.38), (0.055, 0.085, 0.095)), 'head')
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=0.36); o = bpy.context.object; q, n = arrays(o); q = q*(1+noise(q, 11, 3)[:, None]*0.22+rs.randn(len(q), 1)*0.05); put(o, q+np.array([cen[0], arrays(PARTS[-1][0])[0][:, 1].max()+0.2, cen[2]-0.1])); apply(o, ('DECIMATE', dict(ratio=0.45))); done(o, np.array([0.50, 0.46, 0.38]), 'head')

# ---------- the pack ----------
sh = (at['upperarm01.L']+at['upperarm01.R'])/2; bx = np.array([0, (sh[1]+waist)/2+0.25, sh[2]-1.95]); B = 'spine03'
OLIVE, STRAP, TAN = np.array([0.065, 0.072, 0.040]), np.array([0.018, 0.018, 0.018]), np.array([0.30, 0.19, 0.09])
def shaded(c, s=2.5): return lambda p: np.tile(np.array(c), (len(p), 1))*(1+noise(p, s, 6)[:, None]*0.22)
done(box((3.0, 4.9, 1.6), bx, 0.5, 4, puff=0.16), shaded(OLIVE), B)
done(box((3.1, 0.95, 1.9), bx+[0, 2.65, 0.02], 0.38, 4, (0.08, 0, 0), 0.12), shaded(OLIVE*1.25), B)
done(box((2.2, 2.3, 0.6), bx+[0, -0.7, -0.95], 0.26, 4, puff=0.10), shaded(OLIVE*1.12), B)
for sx in (-1, 1):
    done(box((0.7, 2.0, 1.1), bx+[sx*1.72, -1.1, -0.05], 0.28, 3, puff=0.08), shaded(OLIVE*0.9), B)
    done(tube([bx+[sx*0.85, 3.05, 0.6], bx+[sx*0.88, 3.1, -0.9], bx+[sx*0.88, 2.0, -1.12], bx+[sx*0.88, 0.7, -1.02], bx+[sx*0.85, 0.3, -1.25]], 0.075, 8), TAN, B)
    done(box((0.26, 0.22, 0.10), bx+[sx*0.86, 0.95, -1.12], 0.04, 1), (0.45, 0.42, 0.36), B)
    a = at['upperarm01.L' if sx > 0 else 'upperarm01.R']; y = a[1]
    done(tube([[sx*0.95, y+0.55, a[2]-1.2], [sx*1.02, y+0.92, a[2]-0.4], [sx*1.05, y+0.72, a[2]+0.62], [sx*1.12, y-0.5, a[2]+1.18], [sx*1.35, y-1.7, a[2]+0.95], [sx*1.72, y-2.5, a[2]+0.0], [sx*1.5, y-3.0, a[2]-1.1]], 0.17, 10), STRAP, 'spine01')
# a rolled mat under it, and a cup that swings
cu = [bx+[x, -2.85, -0.05] for x in (-1.75, -0.6, 0.6, 1.75)]; o = tube(cu, 0.58, 24); q, n = arrays(o); put(o, q+n*noise(q, 2.5, 4)[:, None]*0.05); done(o, shaded((0.10, 0.17, 0.21)), B)
for x in (-0.95, 0.95):
    o = turned([(0.62, -0.09), (0.66, -0.05), (0.66, 0.05), (0.62, 0.09)], 20); q, _ = arrays(o); q = q[:, [1, 0, 2]]; put(o, q+bx+[x, -2.85, -0.05]); done(o, TAN*0.7, B)

# ---------- shade baked into the colours ----------
col, vs, ns, fs, bw, k0 = [], [], [], [], [], 0
for o, c, ww in PARTS:
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm, faces=bm.faces); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.update()
    p, n = arrays(o); assert len(p) == len(c), (len(p), len(c)); t = np.empty(len(o.data.polygons)*3, np.int32); o.data.polygons.foreach_get('vertices', t)
    vs.append(p); ns.append(n); col.append(c); bw.append(ww); fs.append(t.reshape(-1, 3)+k0); k0 += len(p)
for o in list(sc.collection.objects): bpy.data.objects.remove(o)
P, N, C, F, BW = (np.concatenate(x) for x in (vs, ns, col, fs, bw))
o = obj(P, F, 'all'); o.data.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); ca = o.data.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = ca
m = bpy.data.materials.new('m'); m.use_nodes = True; o.data.materials.append(m)
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; world = bpy.data.worlds.new('w'); sc.world = world; world.light_settings.distance = 3.0
bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
a = np.empty(len(P)*4, np.float32); ca.data.foreach_get('color', a); ao = np.clip(a.reshape(-1, 4)[:, :1], 0, 1); print('shade', ao.min(), ao.mean())
C = np.clip(C*(0.25+0.75*ao**1.2), 0, 1)
i4 = np.argsort(-BW, 1)[:, :4]; w4 = np.take_along_axis(BW, i4, 1); w4 /= w4.sum(1, keepdims=True); wq = np.round(w4*255); wq[:, 0] += 255-wq.sum(1)
low = P[:, 1].min(); zc = at['root'][2]; P = P-np.array([0, low, zc], np.float32); size = P[:, 1].max()
bones = [{'n': b, 'p': KEEP.index(parent(b)) if parent(b) else -1, 'at': [round(float(x), 4) for x in at[b]-np.array([0, low, zc])]} for b in KEEP]
pack.write(OUT, {'hiker': dict(v=P, n=N, f=F, c=C**(1/2.2), bi=i4, bw=wq/255)}, {'bones': bones, 'tall': round(float(size), 4)})
