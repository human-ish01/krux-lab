# The mountains around the forest: a real heightfield, lit by a moon, rendered once as a 360 degree strip.
#   python mountains.py OUT WIDTH SAMPLES      (needs: pip install bpy numpy pillow)
import sys, math, numpy as np, bpy
OUT, W, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
LO, HI = -14.0, 28.0  # degrees below and above the horizon
H = int(W * (HI - LO) / 360)
N, SPAN = (2048 if W > 3000 else 1024), 22.0  # km

def fbm(x, y, seed, octs, ridged, rough=0.5):
    out = np.zeros_like(x); amp, w = 1.0, np.ones_like(x)
    for o in range(octs):
        p = np.random.RandomState(seed+o).rand(256, 256).astype(np.float32)
        xi, yi = np.floor(x).astype(int), np.floor(y).astype(int); u, v = x-xi, y-yi
        f, g = u*u*u*(u*(u*6-15)+10), v*v*v*(v*(v*6-15)+10)
        n = (p[xi & 255, yi & 255]*(1-f)+p[(xi+1) & 255, yi & 255]*f)*(1-g)+(p[xi & 255, (yi+1) & 255]*(1-f)+p[(xi+1) & 255, (yi+1) & 255]*f)*g
        if ridged:
            n = (1-np.abs(2*n-1))**2*w; w = np.clip(n*1.8, 0, 1)
        out += n*amp; amp *= rough
        x, y = (0.8*x-0.6*y)*2.03+3.1, (0.6*x+0.8*y)*2.03-1.7
    return out

s = np.linspace(-1, 1, N, dtype=np.float32)*SPAN/2
X, Y = np.meshgrid(s, s, indexing='ij')  # x east, y north
R, A = np.hypot(X, Y), np.arctan2(X, Y)  # A: 0 is north, + is east
wx, wy = fbm(X*0.2+9, Y*0.2+3, 50, 4, False), fbm(X*0.2+31, Y*0.2+17, 60, 4, False)
h = fbm((X+wx*1.1)*0.30+20, (Y+wy*1.1)*0.30+20, 100, 9, True, 0.52)
h = (h-h.min())/(np.percentile(h, 99.8)-h.min())
# Walls all round, higher in the north, a gap in the south-east where the valley runs out.
wall = np.clip((R-1.5)/5.0, 0, 1); wall = wall*wall*(3-2*wall)
gap = np.exp(-((np.angle(np.exp(1j*(A-2.25))))/0.38)**2)
Z = wall*(1.45+0.45*np.cos(A-0.2)-0.85*gap)*(0.22+1.35*h)-0.26

# A million raindrops cut the gullies.
import numba
@numba.njit
def rain(z, drops, cell, seed):
    np.random.seed(seed); n = z.shape[0]
    for _ in range(drops):
        x, y = np.random.rand()*(n-3)+1, np.random.rand()*(n-3)+1; dx = dy = 0.0; vel = 1.0; water = 1.0; sed = 0.0
        for _s in range(48):
            i, j = int(x), int(y); u, v = x-i, y-j
            a, b, c, d = z[i, j], z[i+1, j], z[i, j+1], z[i+1, j+1]
            gx, gy = (b-a)*(1-v)+(d-c)*v, (c-a)*(1-u)+(d-b)*u; h0 = a*(1-u)*(1-v)+b*u*(1-v)+c*(1-u)*v+d*u*v
            dx = dx*0.08-gx*0.92; dy = dy*0.08-gy*0.92; l = math.sqrt(dx*dx+dy*dy)
            if l < 1e-9: break
            dx /= l; dy /= l; nx, ny = x+dx, y+dy
            if nx < 1 or ny < 1 or nx > n-3 or ny > n-3: break
            i2, j2 = int(nx), int(ny); u2, v2 = nx-i2, ny-j2
            h1 = z[i2, j2]*(1-u2)*(1-v2)+z[i2+1, j2]*u2*(1-v2)+z[i2, j2+1]*(1-u2)*v2+z[i2+1, j2+1]*u2*v2
            dh = h1-h0; cap = max(-dh, 0.01*cell)*vel*water*4.5
            if sed > cap or dh > 0:
                q = min(dh, sed) if dh > 0 else (sed-cap)*0.3
                sed -= q; z[i, j] += q*(1-u)*(1-v); z[i+1, j] += q*u*(1-v); z[i, j+1] += q*(1-u)*v; z[i+1, j+1] += q*u*v
            else:
                q = min((cap-sed)*0.3, -dh); sed += q; k = q/9
                for p in range(-1, 2):
                    for r in range(-1, 2): z[i+p if i+p < n else i, j+r if j+r < n else j] -= k
            vel = math.sqrt(max(0.0, vel*vel-dh/cell*4)); water *= 0.985; x, y = nx, ny
Z = Z.astype(np.float64); rain(Z, int(0.45*N*N), SPAN/N, 3); Z = Z.astype(np.float32)
for _ in range(2): Z[1:-1, 1:-1] = Z[1:-1, 1:-1]*0.5+(Z[:-2, 1:-1]+Z[2:, 1:-1]+Z[1:-1, :-2]+Z[1:-1, 2:])*0.125
print('height', Z.min(), Z.max())

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
me = bpy.data.meshes.new('land')
v = np.stack([X, Y, Z], -1).reshape(-1, 3).astype(np.float32)
i = np.arange(N*N).reshape(N, N)
q = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4).astype(np.int32)
me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel())
me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.ravel())
me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4, dtype=np.int32))
me.polygons.foreach_set('use_smooth', np.ones(len(q), dtype=bool))
me.update(calc_edges=True)
ob = bpy.data.objects.new('land', me); sc.collection.objects.link(ob)
mat = bpy.data.materials.new('land'); me.materials.append(mat); mat.use_nodes = True
nt = mat.node_tree; L = nt.links; P = nt.nodes['Principled BSDF']; P.inputs['Roughness'].default_value = 0.9
def node(t, **k):
    x = nt.nodes.new(t)
    for a, b in k.items(): setattr(x, a, b)
    return x
geo = node('ShaderNodeNewGeometry'); sep = node('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], sep.inputs[0])
pos = node('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Position'], pos.inputs[0])
def nz(scale, detail=8, rough=0.6):
    t = node('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = detail; t.inputs['Roughness'].default_value = rough
    L.new(geo.outputs['Position'], t.inputs['Vector']); return t.outputs[0]
def math_(op, a, b=None, c=None):
    m = node('ShaderNodeMath', operation=op)
    for k, x in enumerate((a, b, c)):
        if x is None: continue
        if isinstance(x, (int, float)): m.inputs[k].default_value = x
        else: L.new(x, m.inputs[k])
    return m.outputs[0]
def step(x, a, b):
    m = node('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); L.new(x, m.inputs[0]); m.inputs[1].default_value = a; m.inputs[2].default_value = b
    return m.outputs[0]
up = math_('ADD', sep.outputs[2], math_('MULTIPLY', math_('SUBTRACT', nz(9), 0.5), 0.34))
snow = step(up, 0.62, 0.76)
mix = node('ShaderNodeMix', data_type='RGBA'); L.new(snow, mix.inputs[0]); mix.inputs[6].default_value = (0.045, 0.047, 0.055, 1); mix.inputs[7].default_value = (0.86, 0.89, 0.95, 1)
# Trees: dark specks up to a ragged tree line.
line = math_('ADD', pos.outputs[2], math_('MULTIPLY', math_('SUBTRACT', nz(0.9, 5), 0.5), 0.9))
wood = math_('MULTIPLY', math_('SUBTRACT', 1, step(line, 0.18, 0.62)), step(math_('ADD', nz(60, 3, 0.7), math_('MULTIPLY', nz(1.6, 4), 0.6)), 0.70, 0.80))
mix2 = node('ShaderNodeMix', data_type='RGBA'); L.new(wood, mix2.inputs[0]); L.new(mix.outputs[2], mix2.inputs[6]); mix2.inputs[7].default_value = (0.012, 0.018, 0.02, 1)
L.new(mix2.outputs[2], P.inputs['Base Color'])
bump = node('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.5; bump.inputs['Distance'].default_value = 0.03; L.new(nz(22, 10, 0.65), bump.inputs['Height']); L.new(bump.outputs[0], P.inputs['Normal'])
# The moon. In the page its direction is (-0.74, 0.56, -0.37): x east, y up, z south.
sun = bpy.data.lights.new('moon', 'SUN'); sun.energy = 3.0; sun.color = (0.74, 0.84, 1.0); sun.angle = 0.01
so = bpy.data.objects.new('moon', sun); sc.collection.objects.link(so)
from mathutils import Vector
so.rotation_euler = Vector((-0.74, 0.37, 0.56)).to_track_quat('Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.10, 0.17, 0.36, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.55
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (0, 0, 0.08); cam.rotation_euler = (math.pi/2, 0, 0)  # looks north
cd.type = 'PANO'; cd.clip_end = 100
cd.panorama_type = 'EQUIRECTANGULAR'; cd.latitude_min, cd.latitude_max = math.radians(LO), math.radians(HI); cd.longitude_min, cd.longitude_max = -math.pi, math.pi
sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 3; sc.cycles.device = 'CPU'
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W, H, 100
sc.render.film_transparent = True
vl = sc.view_layers[0]; vl.use_pass_z = True; vl.use_pass_position = True
sc.render.image_settings.media_type = 'MULTI_LAYER_IMAGE' if hasattr(sc.render.image_settings, 'media_type') else None
sc.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; sc.render.image_settings.color_depth = '16'
sc.view_settings.view_transform = 'Raw'
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('ok', W, H)
