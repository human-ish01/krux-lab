# Builds a room in Blender, lets Cycles light it for real, and packs the result for the page.
# Every lamp gets its own channel in the light picture, so the page can dim it, colour it or
# switch it off later, with the true soft shadows and bounces still in place.
import sys, os, math, json, time, numpy as np, bpy, bmesh
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'forest')); import pack
D = bpy.data
T0 = time.time()
def log(*a): print(f'[{time.time()-T0:6.1f}s]', *a, flush=True)

def fresh(samples=64):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.max_bounces = 6
    s.cycles.use_adaptive_sampling = False; s.cycles.sample_clamp_indirect = 6; s.world = D.worlds.new('w'); s.world.use_nodes = True
    s.world.node_tree.nodes['Background'].inputs[1].default_value = 0; s.view_settings.view_transform = 'Standard'
    return s

# ---------- materials: a colour that varies the way real surfaces do ----------
def mat(name, a, b=None, rough=0.8, metal=0.0, kind='noise', scale=4.0, mix=0.5, stretch=(1, 1, 1), dirt=0.0, dirtc=(0.03, 0.025, 0.02), fine=0.12):
    if name in D.materials: return D.materials[name]
    m = D.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; p = n['Principled BSDF']
    m['rough'], m['metal'] = rough, metal; b = b or a; m['base'] = [(q+w)/2 for q, w in zip(a, b)]
    co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = [scale*q for q in stretch]; l.new(co.outputs['Object'], mp.inputs[0])
    if kind == 'wood':
        w = n.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'Y'; w.inputs['Scale'].default_value = 1.2; w.inputs['Distortion'].default_value = 9; w.inputs['Detail'].default_value = 4; w.inputs['Detail Scale'].default_value = 1.4
        l.new(mp.outputs[0], w.inputs[0]); f = w.outputs['Fac']
    elif kind == 'brick':
        w = n.new('ShaderNodeTexBrick'); l.new(mp.outputs[0], w.inputs[0]); w.inputs['Mortar Size'].default_value = 0.012; w.inputs['Color1'].default_value = (1, 1, 1, 1); w.inputs['Color2'].default_value = (0.55, 0.55, 0.55, 1); w.inputs['Mortar'].default_value = (0, 0, 0, 1); f = w.outputs['Color']
    else:
        w = n.new('ShaderNodeTexNoise'); w.inputs['Detail'].default_value = 9; w.inputs['Roughness'].default_value = 0.62; l.new(mp.outputs[0], w.inputs[0]); r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = 0.32; r.inputs[2].default_value = 0.68; l.new(w.outputs['Fac'], r.inputs[0]); f = r.outputs[0]
    x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = (*a, 1); x.inputs[7].default_value = (*b, 1); l.new(f, x.inputs[0]); out = x.outputs[2]
    def times(out, node, lo, hi, amt, col):
        r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = lo; r.inputs[2].default_value = hi; r.inputs[4].default_value = amt; l.new(node, r.inputs[0]); q = n.new('ShaderNodeMix'); q.data_type = 'RGBA'; q.inputs[7].default_value = (*col, 1); l.new(r.outputs[0], q.inputs[0]); l.new(out, q.inputs[6]); return q.outputs[2]
    if fine:
        g = n.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = scale*14; g.inputs['Detail'].default_value = 4; l.new(co.outputs['Object'], g.inputs[0]); out = times(out, g.outputs['Fac'], 0.45, 0.75, fine*2.2, [c*0.35 for c in a])
    if dirt:
        g = n.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 1.3; g.inputs['Detail'].default_value = 10; g.inputs['Roughness'].default_value = 0.7; l.new(co.outputs['Object'], g.inputs[0]); out = times(out, g.outputs['Fac'], 0.45, 0.72, dirt, dirtc)
        ao = n.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = 0.35; ao.samples = 6; iv = n.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; l.new(ao.outputs['AO'], iv.inputs[1]); out = times(out, iv.outputs[0], 0.25, 0.9, dirt*0.9, dirtc)
    l.new(out, p.inputs['Base Color']); p.inputs['Roughness'].default_value = max(rough, 0.35)
    m['out'] = out.node.name
    return m

# ---------- shapes ----------
STILL, MOVE, TAG = [], {}, [0]   # everything that never moves, named parts that do, and a number the page can tell things apart by
def put(o, m, part=None, dens=1.0, smooth=35):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    o['dens'] = dens
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
        o.data.set_sharp_from_angle(angle=math.radians(smooth))
    t = o.data.attributes.new('tag', 'FLOAT', 'POINT'); t.data.foreach_set('value', np.full(len(o.data.vertices), TAG[0], np.float32))
    o['soft'] = int(part == 'soft'); (MOVE.setdefault(part, []) if part and part != 'soft' else STILL).append(o); return o  # 'soft': baked too, but the page may take it away later, so it throws no shadow on the rest
def new(name, v, f):
    me = D.meshes.new(name); me.from_pydata([tuple(q) for q in v], [], f); me.validate(); me.update(); o = D.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def bake_mods(o):
    dg = bpy.context.evaluated_depsgraph_get(); me = D.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); o.modifiers.clear(); o.data = me; o.matrix_world = Matrix(); return o
def box(size, at=(0, 0, 0), m=None, rot=(0, 0, 0), bevel=0.01, seg=2, part=None, dens=1.0, about=None):
    x, y, z = (s/2 for s in size); o = new('box', [(a, b, c) for a in (-x, x) for b in (-y, y) for c in (-z, z)], [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]])
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = min(bevel, x*0.9, y*0.9, z*0.9); b.segments = seg
    o.rotation_euler = rot; o.location = at; bpy.context.view_layer.update(); return put(bake_mods(o), m, part, dens)
def lathe(prof, at=(0, 0, 0), m=None, seg=40, rot=(0, 0, 0), part=None, dens=1.0, smooth=40, squash=(1, 1, 1), cap=True):  # prof: (radius, height)
    v = [(r*math.cos(2*math.pi*k/seg), r*math.sin(2*math.pi*k/seg), h) for r, h in prof for k in range(seg)]; n = len(prof)
    f = [[i*seg+k, i*seg+(k+1) % seg, (i+1)*seg+(k+1) % seg, (i+1)*seg+k] for i in range(n-1) for k in range(seg)]
    if cap and prof[0][0] > 1e-4: f.append(list(range(seg))[::-1])
    if cap and prof[-1][0] > 1e-4: f.append([(n-1)*seg+k for k in range(seg)])
    o = new('lathe', v, f); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    o.scale = squash; o.rotation_euler = rot; o.location = at; bpy.context.view_layer.update(); return put(bake_mods(o), m, part, dens, smooth)
def cyl(r, h, at=(0, 0, 0), m=None, seg=32, rot=(0, 0, 0), part=None, dens=1.0, bevel=0.006):
    b = min(bevel, r*0.4, h*0.4); return lathe([(r-b, -h/2), (r, -h/2+b), (r, h/2-b), (r-b, h/2)], at, m, seg, rot, part, dens)
def tube(pts, r, m=None, seg=10, part=None, dens=1.0, closed=False, caps=True):  # r: one number or one per point
    P = [Vector(p) for p in pts]; n = len(P); R = r if hasattr(r, '__len__') else [r]*n; v, f = [], []; t0 = None; q = None
    for i in range(n):
        t = (P[(i+1) % n]-P[i-1] if closed or 0 < i < n-1 else (P[1]-P[0] if i == 0 else P[-1]-P[-2])).normalized()
        if q is None: q = t.cross(Vector((0, 0, 1)) if abs(t.z) < 0.9 else Vector((1, 0, 0))).normalized()
        else: q = (q-t*q.dot(t)).normalized()
        w = t.cross(q); v += [P[i]+(q*math.cos(2*math.pi*k/seg)+w*math.sin(2*math.pi*k/seg))*R[i] for k in range(seg)]
    for i in range(n if closed else n-1): j = (i+1) % n; f += [[i*seg+k, i*seg+(k+1) % seg, j*seg+(k+1) % seg, j*seg+k] for k in range(seg)]
    if caps and not closed: f += [list(range(seg))[::-1], [(n-1)*seg+k for k in range(seg)]]
    return put(new('tube', v, f), m, part, dens, 50)
def curve(pts, n=24):  # a smooth line through points
    P = [np.array(p, float) for p in pts]; P = [2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; out = []
    for i in range(1, len(P)-2):
        for k in range(n):
            t = k/n; a, b, c, d = P[i-1:i+3]; out.append(0.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return out+[P[-2]]
def sheet(fn, nu, nv, m=None, part=None, dens=1.0, thick=0.0, smooth=70):  # fn(u, v) -> point
    v = [fn(i/(nu-1), j/(nv-1)) for i in range(nu) for j in range(nv)]; o = new('sheet', v, [[i*nv+j, (i+1)*nv+j, (i+1)*nv+j+1, i*nv+j+1] for i in range(nu-1) for j in range(nv-1)])
    if thick: s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = thick; s.offset = 0; bake_mods(o)
    return put(o, m, part, dens, smooth)
def lamp(kind, at, power, size=0.1, group=0, to=None, spot=None, blend=0.3, sizey=None):
    l = D.lights.new('l', kind); l.energy = power; o = D.objects.new('lamp', l); bpy.context.collection.objects.link(o); o.location = at; o['group'] = group
    if kind == 'AREA':
        l.size = size
        if sizey: l.shape = 'RECTANGLE'; l.size_y = sizey
    elif kind == 'SUN': l.angle = size
    else: l.shadow_soft_size = size
    if spot: l.spot_size = spot; l.spot_blend = blend
    if to is not None: o.rotation_euler = (Vector(to)-Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    return o

# ---------- out ----------
def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = name; return o
def unwrap(objs, margin=0.002):
    for o in objs:
        for u in list(o.data.uv_layers): o.data.uv_layers.remove(u)
        o.data.uv_layers.new(name='uv')
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0, area_weight=0.2, correct_aspect=True, scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
    for o in objs:
        d = o['dens']
        if d != 1: a = np.empty(len(o.data.loops)*2, np.float32); o.data.uv_layers[0].data.foreach_get('uv', a); o.data.uv_layers[0].data.foreach_set('uv', a*d)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=margin, rotate=True, shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT')
def arrays(o, flat=False):
    me = o.data; me.calc_loop_triangles(); n = len(me.loops); vi = np.empty(n, np.int32); me.loops.foreach_get('vertex_index', vi); co = np.empty(len(me.vertices)*3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)[vi]
    nr = np.empty(n*3, np.float32); me.corner_normals.foreach_get('vector', nr); nr = nr.reshape(-1, 3); uv = np.zeros((n, 2), np.float32)
    if me.uv_layers: q = np.empty(n*2, np.float32); me.uv_layers[0].data.foreach_get('uv', q); uv = q.reshape(-1, 2)
    t = np.empty(len(me.loop_triangles)*3, np.int32); me.loop_triangles.foreach_get('loops', t); mi = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('material_index', mi); ls = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_total', ls); lm = np.repeat(mi, ls)
    M = np.array([[m.get('rough', 0.8), m.get('metal', 0), 0] for m in me.materials] or [[0.8, 0, 0]], np.float32); c = M[lm]
    if 'tag' in me.attributes: q = np.empty(len(me.vertices), np.float32); me.attributes['tag'].data.foreach_get('value', q); c[:, 2] = q[vi]/255
    if flat:  # no picture: the colour goes in the corners instead, and rough/metal in the alpha
        base = np.array([list(m['base']) for m in me.materials]); a = np.round(M[:, 0]*15)*16+np.round(M[:, 1]*15); c = np.concatenate([np.clip(base[lm], 0, 1)**(1/2.2), (a[lm]/255)[:, None]], 1)
    key = np.concatenate([np.round(co*20000), np.round(nr*60), np.round(uv*16384), np.round(c*255)], 1).astype(np.int32); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    co, nr = co[first], nr[first]; w = lambda q: np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1)  # Blender is z up, the page is y up
    return dict(v=w(co), n=w(nr), c=c[first], uv=uv[first], f=inv[t].reshape(-1, 3))
def image(name, n):
    im = D.images.new(name, n, n, float_buffer=True, is_data=True)
    return im
def aimed(objs, im):
    for o in objs:
        for s in o.material_slots:
            t = s.material.node_tree; q = t.nodes.get('BAKE') or t.nodes.new('ShaderNodeTexImage'); q.name = 'BAKE'; q.image = im; t.nodes.active = q
def pixels(im): a = np.empty(im.size[0]*im.size[1]*4, np.float32); im.pixels.foreach_get(a); return a.reshape(im.size[1], im.size[0], 4)[::-1]
def bake(o, kind, n, samples, **k):
    im = image(kind, n); aimed(o, im); bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in o]; bpy.context.view_layer.objects.active = o[0]; bpy.context.scene.cycles.samples = samples
    bpy.ops.object.bake(type=kind, margin=6, margin_type='EXTEND', **k); a = pixels(im).copy(); D.images.remove(im); return a
def colour(o, n):  # what the surface looks like in flat light
    for s in {s.material.name: s for q in o for s in q.material_slots}.values():
        t = s.material.node_tree; p = t.nodes['Principled BSDF']; t.links.new([q for q in t.nodes[s.material['out']].outputs if q.type == 'RGBA'][0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = 1
    a = bake(o, 'EMIT', n, 4)
    for q in o:
        for s in q.material_slots: s.material.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0
    return a[..., :3]
def clean(a):
    import oidn
    try:
        d = oidn.NewDevice(); oidn.CommitDevice(d); f = oidn.NewFilter(d, 'RTLightmap'); src = np.ascontiguousarray(a, np.float32); out = np.zeros_like(src); oidn.SetSharedFilterImage(f, 'color', src, oidn.FORMAT_FLOAT3, src.shape[1], src.shape[0]); oidn.SetSharedFilterImage(f, 'output', out, oidn.FORMAT_FLOAT3, src.shape[1], src.shape[0]); oidn.CommitFilter(f); oidn.ExecuteFilter(f); return out
    except Exception as e: log('no denoiser:', e); return a
def light(o, groups, n, samples, bounce=()):  # `bounce`: lamps the page lights live, so only what they bounce is baked
    lamps = [q for q in bpy.context.scene.objects if q.type == 'LIGHT']; out = []
    w = bpy.context.scene.world.node_tree.nodes['Background'].inputs[1]
    for g in range(groups):
        for q in lamps: q.hide_render = q['group'] != g
        w.default_value = bpy.context.scene.get('sky%d' % g, 0); a = bake(o, 'DIFFUSE', n, samples, pass_filter={'INDIRECT'} if g in bounce else {'DIRECT', 'INDIRECT'})[..., :3]; a = clean(a); out.append(a.mean(-1)); log('light', g, 'max', float(np.percentile(out[-1], 99.7)))
    return out
def save(path, a, q):
    from PIL import Image
    Image.fromarray(np.round(np.clip(a, 0, 1)*255).astype(np.uint8)).save(path, quality=q, method=6); log(os.path.basename(path), os.path.getsize(path)//1024, 'KB')
def finish(out, name, groups, size=1024, samples=64, tone=2048, extra=None, quality=(82, 80), solid=None, bounce=()):
    # STILL gets its colours and lights as pictures. MOVE parts are packed plain, and lit live by the page.
    os.makedirs(out, exist_ok=True); parts = {}
    unwrap(STILL); hard, soft = [q for q in STILL if not q['soft']], [q for q in STILL if q['soft']]; o = [join(hard, 'still')]+([join(soft, 'soft')] if soft else []); log('still', [len(q.data.polygons) for q in o], 'faces')
    for q in o[1:]: q.visible_diffuse = q.visible_shadow = q.visible_glossy = False
    for k, v in MOVE.items():
        for q in v: q.hide_render = not (solid and k in solid)
    if sys.argv[2] == 'pack': tops = json.load(open(f'{out}/{name}.json')); parts.update({n: arrays(q) for n, q in zip(('still', 'soft'), o)}); [parts.update({k: arrays(join(v, k), flat=True)}) for k, v in MOVE.items()]; return pack.write(f'{out}/{name}.bin', parts, {'tops': tops, **(extra or {})})
    alb = colour(o, tone); save(f'{out}/{name}-c.webp', np.clip(alb, 0, 1)**(1/2.2), quality[0]); L = light(o, groups, size, samples, bounce); tops = []
    for k in range(0, groups, 3):
        ch = (L[k:k+3]+[np.zeros_like(L[0])]*3)[:3]; top = [max(float(np.percentile(c, 99.8)), 1e-6) for c in ch]; tops += top[:len(L[k:k+3])]; save(f'{out}/{name}-l{k//3}.webp', np.stack([np.clip(c/t, 0, 1)**0.5 for c, t in zip(ch, top)], -1), quality[1])
    json.dump([round(t, 5) for t in tops], open(f'{out}/{name}.json', 'w')); parts.update({n: arrays(q) for n, q in zip(('still', 'soft'), o)})
    for k, v in MOVE.items(): parts[k] = arrays(join(v, k), flat=True)
    pack.write(f'{out}/{name}.bin', parts, {'tops': [round(t, 5) for t in tops], **(extra or {})})
def look(path, eye, to, w=960, h=540, lens=36, samples=48, on=None):  # a quick real render, to judge the room before baking
    s = bpy.context.scene; c = D.cameras.new('c'); o = D.objects.new('c', c); bpy.context.collection.objects.link(o); o.location = eye; o.rotation_euler = (Vector(to)-Vector(eye)).to_track_quat('-Z', 'Y').to_euler(); c.sensor_fit = 'VERTICAL'; c.angle = math.radians(lens); s.camera = o
    for q in s.objects:
        if q.type == 'LIGHT': q.hide_render = on is not None and q['group'] not in on
    s.render.resolution_x, s.render.resolution_y = w, h; s.cycles.samples = samples; s.cycles.use_denoising = True; s.render.filepath = path; s.render.image_settings.file_format = 'JPEG'; s.view_settings.view_transform = 'AgX'; bpy.ops.render.render(write_still=True); s.view_settings.view_transform = 'Standard'; log(path)
