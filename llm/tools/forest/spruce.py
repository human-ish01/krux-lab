# Spruce boughs with snow on them, modelled needle by needle and rendered flat, so the page can hang
# them on a trunk as cards.   python spruce.py OUTDIR SIZE SAMPLES
import sys, math, numpy as np, bpy
OUT, S, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
rs = np.random.RandomState(4)

def mesh(name, v, f, mat, sc, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(x) for x in v], [], f) if len(f) < 5000 else None
    if len(f) >= 5000:
        f = np.asarray(f, np.int32); k = f.shape[1]
        me.vertices.add(len(v)); me.vertices.foreach_set('co', np.asarray(v, np.float32).ravel())
        me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel())
        me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, k, dtype=np.int32)); me.update(calc_edges=True)
    if smooth: me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    me.materials.append(mat); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o

def bough(kind):
    # Twigs as lists of points. x runs along the bough, y across, z up.
    twigs = []
    if kind == 'top':  # seen from above: a flat fan
        L = 1.0
        main = np.stack([np.linspace(0, L, 40), 0.03*np.sin(np.linspace(0, 3, 40)+rs.rand()*6), 0*np.linspace(0, 1, 40)], -1)
        twigs.append((main, 0.008))
        for k, x in enumerate(np.arange(0.06, 0.97, 0.026)):
            side = 1 if k % 2 else -1
            l = (0.30*(1-x)**0.75*(0.45+0.55*min(1, x/0.28))+0.035)*(0.8+0.4*rs.rand())
            a = math.radians(52-14*x+rs.randn()*6); t = np.linspace(0, 1, 16)
            p0 = main[int(x*39)]
            tw = p0+np.stack([l*t*math.cos(a)+l*0.12*t*t, side*l*t*math.sin(a), -0.05*l*t*t+rs.randn()*0.01*t], -1)
            twigs.append((tw, 0.004))
            for m, u in enumerate(np.arange(0.18, 0.95, 0.105)):
                s2 = 1 if m % 2 else -1; l2 = l*0.42*(1-u)**0.7*(0.7+0.5*rs.rand())+0.012; b = side*a+s2*math.radians(46+rs.randn()*8)
                t2 = np.linspace(0, 1, 8); q0 = tw[int(u*15)]
                twigs.append((q0+np.stack([l2*t2*math.cos(b), l2*t2*math.sin(b), rs.randn()*0.02*t2], -1), 0.0025))
    else:  # seen from the side: a drooping branch with a curtain of twigs under it
        t = np.linspace(0, 1, 40); main = np.stack([t, 0*t, 0.05*np.sin(t*3.0)-0.10*t*t], -1); twigs.append((main, 0.008))
        for x in np.arange(0.05, 0.99, 0.017):
            l = (0.26*(1-x)**0.6*(0.4+0.6*min(1, x/0.25))+0.03)*(0.55+0.7*rs.rand()); a = math.radians(-62+rs.randn()*13+18*x)
            t = np.linspace(0, 1, 12); p0 = main[int(x*39)]; y = rs.randn()*0.05
            tw = p0+np.stack([l*t*math.cos(a), y*t, l*(t*math.sin(a))-0.03*t*t], -1); twigs.append((tw, 0.003))
            for m, u in enumerate(np.arange(0.2, 0.95, 0.16)):
                b = a+(1 if m % 2 else -1)*math.radians(34); l2 = l*0.35*(1-u)+0.012; t2 = np.linspace(0, 1, 6)
                twigs.append((tw[int(u*11)]+np.stack([l2*t2*math.cos(b), 0*t2, l2*t2*math.sin(b)], -1), 0.002))
    # needles, all round each twig, leaning forward
    V, F, n = [], [], 0; snow = []
    for tw, r in twigs:
        seg = np.linalg.norm(np.diff(tw, axis=0), axis=1); D = np.concatenate([[0], np.cumsum(seg)]); l = D[-1]
        k = max(6, int(l*1500)); u = np.sort(rs.rand(k))*l
        p = np.stack([np.interp(u, D, tw[:, c]) for c in range(3)], -1); d = np.stack([np.interp(np.minimum(u+0.004, l), D, tw[:, c])-np.interp(np.maximum(u-0.004, 0), D, tw[:, c]) for c in range(3)], -1)
        d /= np.linalg.norm(d, axis=1, keepdims=True)+1e-9
        q = rs.randn(k, 3); q -= (q*d).sum(1, keepdims=True)*d; q /= np.linalg.norm(q, axis=1, keepdims=True)
        ln = (0.017+0.007*rs.rand(k))[:, None]; tip = p+(d*0.62+q*0.78)*ln; w = np.cross(d, q)*0.00085
        base = np.arange(k)*4+n
        V.append(np.stack([p-w, p+w, tip+w*0.35, tip-w*0.35], 1).reshape(-1, 3)); F.append(np.stack([base, base+1, base+2, base+3], -1)); n += 4*k
        m = max(2, int(l*420)); u = rs.rand(m)*l
        snow.append(np.concatenate([np.stack([np.interp(u, D, tw[:, c]) for c in range(3)], -1), np.full((m, 1), min(l, 0.3))], 1))
    return np.concatenate(V), np.concatenate(F), twigs, np.concatenate(snow)

def material(name, col, rough=0.8, tr=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; P = m.node_tree.nodes['Principled BSDF']; P.inputs['Roughness'].default_value = rough
    P.inputs['Base Color'].default_value = (*col, 1); P.inputs['Specular IOR Level'].default_value = 0.2; return m

for name, kind, load in (('top0', 'top', 0.42), ('top1', 'top', 0.27), ('side0', 'side', 0.27), ('side1', 'side', 0.0)):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    v, f, twigs, sn = bough(kind)
    green = material('needle', (0.05, 0.095, 0.055))
    nt = green.node_tree; inf = nt.nodes.new('ShaderNodeTexNoise'); inf.inputs['Scale'].default_value = 9; geo = nt.nodes.new('ShaderNodeNewGeometry'); nt.links.new(geo.outputs['Position'], inf.inputs['Vector'])
    ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = 0.35; ramp.color_ramp.elements[0].color = (0.028, 0.060, 0.040, 1); ramp.color_ramp.elements[1].position = 0.7; ramp.color_ramp.elements[1].color = (0.085, 0.13, 0.06, 1)
    nt.links.new(inf.outputs[0], ramp.inputs[0]); nt.links.new(ramp.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
    mesh('needles', v, f, green, sc)
    bark = material('bark', (0.07, 0.045, 0.03))
    for tw, r in twigs[:80]:
        cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r*0.55; sp = cu.splines.new('POLY'); sp.points.add(len(tw)-1); sp.points.foreach_set('co', np.concatenate([tw, np.ones((len(tw), 1))], 1).ravel()); cu.materials.append(bark)
        sc.collection.objects.link(bpy.data.objects.new('t', cu))
    # Snow lies in soft clumps, more of it on the thick inner part.
    c = np.stack([np.sin(sn[:, 0]*37+1)*np.cos(sn[:, 1]*53), np.cos(sn[:, 0]*19-2)*np.sin((sn[:, 1]+sn[:, 2])*41+3)], -1).sum(1)*0.25+0.5
    keep = rs.rand(len(sn))*0.45+c*0.55 < load*(1.1-0.45*sn[:, 0]); sn = sn[keep]
    mb = bpy.data.metaballs.new('snow'); mb.resolution = mb.render_resolution = 0.003; mb.threshold = 0.35
    for x, y, z, l in sn:
        e = mb.elements.new(); r = (0.0055+0.0085*rs.rand())*(0.7+l*1.5); e.radius = r*1.5; e.type = 'ELLIPSOID'; e.size_x, e.size_y, e.size_z = 1.0, 0.8, 0.55; e.co = (x+rs.randn()*0.004, y+rs.randn()*0.004, z+0.008)
    snow = material('snow', (0.88, 0.92, 0.97), 0.6); mb.materials.append(snow)
    if not len(sn): mb.elements.new().radius = 1e-4
    so = bpy.data.objects.new('snow', mb); sc.collection.objects.link(so)
    # Light from everywhere, a little more from above: only soft shade is baked in.
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.62
    s = bpy.data.lights.new('s', 'SUN'); s.energy = 0.75; s.angle = 1.2; sob = bpy.data.objects.new('s', s); sob.rotation_euler = (0.35, 0.2, 0) if kind == 'top' else (0.5, 0.25, 0); sc.collection.objects.link(sob)
    cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam; cd.type = 'ORTHO'; cd.ortho_scale = 1.06
    if kind == 'top': cam.location = (0.5, 0, 3)
    else: cam.location = (0.5, -3, -0.13); cam.rotation_euler = (math.pi/2, 0, 0)
    sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3; sc.cycles.filter_width = 1.2
    sc.render.resolution_x, sc.render.resolution_y = S, int(S*(0.56 if kind == 'top' else 0.42)); sc.render.film_transparent = True
    sc.view_settings.view_transform = 'Raw'; sc.view_layers[0].use_pass_normal = True
    if hasattr(sc.render.image_settings, 'media_type'): sc.render.image_settings.media_type = 'MULTI_LAYER_IMAGE'
    sc.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; sc.render.filepath = f'{OUT}/{name}.exr'
    bpy.ops.render.render(write_still=True); print(name, len(f), len(sn))
