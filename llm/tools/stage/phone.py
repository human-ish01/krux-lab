# A bedside table at one in the morning.   python phone.py OUT_DIR [look|bake] [quality]
#   lights: 0 night sky, 1 the phone's screen, 2 the sun, 3 the bedside lamp
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1
fresh(); rs = np.random.RandomState(3)
from mathutils import noise as N
def nz(x, y, z=0.0): return N.noise(Vector((x, y, z)))
oak = mat('oak', (0.16, 0.085, 0.042), (0.075, 0.036, 0.017), rough=0.42, kind='wood', scale=5, stretch=(0.35, 3.2, 3), fine=0.25)
wall = mat('wall', (0.21, 0.25, 0.27), (0.185, 0.22, 0.245), rough=0.92, scale=3, dirt=0.18, fine=0.1)
white = mat('white', (0.62, 0.60, 0.56), (0.54, 0.52, 0.48), rough=0.5, scale=6, fine=0.06, dirt=0.15)
floor = mat('floor', (0.11, 0.062, 0.034), (0.055, 0.03, 0.017), rough=0.45, kind='wood', scale=2, stretch=(4, 0.4, 1), fine=0.2, dirt=0.2)
linen = mat('linen', (0.40, 0.42, 0.45), (0.33, 0.35, 0.385), rough=0.95, scale=9, fine=0.25)
pillow = mat('pillow', (0.56, 0.55, 0.53), (0.50, 0.49, 0.47), rough=0.95, scale=9, fine=0.2)
curtain = mat('curtain', (0.20, 0.085, 0.065), (0.15, 0.06, 0.048), rough=0.95, scale=12, fine=0.3)
brass = mat('brass', (0.55, 0.36, 0.14), (0.42, 0.26, 0.09), rough=0.3, metal=1, scale=8, fine=0.1)
shade = mat('shade', (0.60, 0.50, 0.36), (0.55, 0.45, 0.32), rough=0.9, scale=20, fine=0.25)
black = mat('black', (0.018, 0.018, 0.02), rough=0.35, scale=5, fine=0.05)
clay = mat('clay', (0.36, 0.145, 0.075), (0.29, 0.11, 0.055), rough=0.85, scale=9, fine=0.2, dirt=0.2)
soil = mat('soil', (0.035, 0.022, 0.014), (0.015, 0.01, 0.007), rough=1, scale=40, fine=0.5)
leaf = mat('leaf', (0.055, 0.15, 0.04), (0.03, 0.095, 0.028), rough=0.55, scale=25, fine=0.2)
page_ = mat('page', (0.60, 0.55, 0.44), (0.42, 0.38, 0.30), rough=0.95, kind='wood', scale=60, stretch=(0.02, 0.02, 7), fine=0.0)
def book(c, name): return mat(name, c, tuple(q*0.75 for q in c), rough=0.6, scale=14, fine=0.2)

# the room: a wall with a window, a floor
W = 0.62; X0, X1, Z0, Z1 = -0.50, 0.78, 0.62, 1.98; Y = 0.30
for (a, b, c, d) in ((-2.4, X0, 0, 2.6), (X1, 2.4, 0, 2.6), (X0, X1, 0, Z0), (X0, X1, Z1, 2.6)): box((b-a, 0.16, d-c), ((a+b)/2, Y+0.08, (c+d)/2), wall, bevel=0)
box((4.8, 3.2, 0.05), (0, -1.25, -0.025), floor, bevel=0, dens=0.7); box((0.05, 3.2, 2.6), (-2.4, -1.25, 1.3), wall, bevel=0, dens=0.4); box((0.05, 3.2, 2.6), (2.4, -1.25, 1.3), wall, bevel=0, dens=0.4); box((4.8, 3.2, 0.05), (0, -1.25, 2.62), white, bevel=0, dens=0.3)
box((4.8, 0.02, 0.10), (0, Y-0.01, 0.05), white, bevel=0.004)
xm = (X0+X1)/2
for a, b in ((X0, 0.05), (X1, 0.05), (xm, 0.045)): box((b, 0.06, Z1-Z0), (a, Y+0.05, (Z0+Z1)/2), white, bevel=0.006)
for z, b in ((Z0+0.02, 0.05), (Z1, 0.05), (Z0+0.86, 0.035)): box((X1-X0, 0.06, b), (xm, Y+0.05, z), white, bevel=0.006)
box((X1-X0+0.16, 0.13, 0.03), (xm, Y-0.02, Z0-0.012), white, bevel=0.008, dens=1.5)
for s, x0, x1 in ((-1, -0.86, -0.40), (1, 0.70, 1.20)):  # curtains
    def fold(u, v, x0=x0, x1=x1, s=s):
        w = 0.055*math.sin(u*31+s)+0.018*math.sin(u*67+v*2); k = 1-0.14*math.sin(v*math.pi)*(1 if s < 0 else 0.7); xx = x0+(x1-x0)*u if s > 0 else x1-(x1-x0)*u; c = x1 if s > 0 else x0
        return (c+(xx-c)*k+0.01*nz(u*9, v*7), Y-0.10+w*(0.5+0.5*(1-v)), 2.12-v*1.98)
    sheet(fold, 64, 14, curtain)
cyl(0.013, 2.5, (0.1, Y-0.10, 2.13), brass, rot=(0, math.pi/2, 0))

# the table
TAG[0] = 1
T = 0.55; tw, td = 0.56, 0.42; ty = 0.02
box((tw, td, 0.028), (0, ty, T-0.014), oak, bevel=0.005, dens=3.2)
box((tw-0.05, td-0.05, 0.15), (0, ty, T-0.115), oak, bevel=0.004, dens=1.4); box((tw-0.09, 0.012, 0.115), (0, ty-td/2+0.02, T-0.113), oak, bevel=0.004, dens=2)
lathe([(0.0001, 0), (0.007, 0), (0.006, 0.012), (0.013, 0.02), (0.015, 0.027), (0.011, 0.033), (0.0001, 0.034)], (0, ty-td/2+0.015, T-0.113), brass, rot=(math.pi/2, 0, 0), seg=24, dens=2)
for sx in (-1, 1):
    for sy in (-1, 1): box((0.032, 0.032, T-0.19), (sx*(tw/2-0.05), ty+sy*(td/2-0.05), (T-0.19)/2), oak, bevel=0.004)

# books, and the phone leaning on them
def book_at(x, y, z, w, d, h, rot, c):
    box((w, d, 0.0035), (x, y, z+0.002), c, (0, 0, rot), 0.001, dens=2.2); box((w, d, 0.0035), (x, y, z+h-0.002), c, (0, 0, rot), 0.001, dens=2.6)
    q = Matrix.Rotation(rot, 3, 'Z'); o = q@Vector((-w/2+0.003, 0, 0)); box((0.005, d, h), (x+o.x, y+o.y, z+h/2), c, (0, 0, rot), 0.002, dens=2.2); o = q@Vector((-0.002, 0, 0)); box((w-0.012, d-0.012, h-0.008), (x+o.x, y+o.y, z+h/2), page_, (0, 0, rot), 0.001, dens=2.2)
book_at(0.035, 0.115, T, 0.150, 0.215, 0.032, math.pi/2+0.10, book((0.045, 0.09, 0.14), 'blue')); book_at(0.030, 0.125, T+0.032, 0.135, 0.20, 0.026, math.pi/2-0.05, book((0.33, 0.13, 0.05), 'rust')); book_at(0.045, 0.13, T+0.058, 0.125, 0.185, 0.021, math.pi/2+0.18, book((0.42, 0.38, 0.29), 'cream'))
# phone: 72 x 150 x 8 mm. Its middle and tilt are repeated in src/sets/phone.js
PH, TILT, PY = (0.02, -0.012, T+0.0752), math.radians(17), 0
glass = mat('glassback', (0.02, 0.022, 0.026), rough=0.12, metal=0.4); steel = mat('steel', (0.42, 0.43, 0.45), rough=0.22, metal=1)
def round_slab(w, h, d, r, m, y=0.0, part='phone', bev=0.0012):
    pts = [(sx*(w/2-r)+r*math.cos(a), sz*(h/2-r)+r*math.sin(a)) for sx, sz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in [math.radians(a0+k*15) for k in range(7)]]; n = len(pts); rings = [(1-bev*18/1, -d/2), (1, -d/2+bev), (1, d/2-bev), (1-bev*18/1, d/2)]
    v = [(x*(1 if s == 1 else 1-2*bev/w), y+q, z*(1 if s == 1 else 1-2*bev/h)) for s, q in rings for x, z in pts]; f = [[i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k] for i in range(3) for k in range(n)]+[list(range(n)), [3*n+k for k in range(n)][::-1]]
    o = new('slab', v, f); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return put(o, m, part, 1, 30)
round_slab(0.072, 0.150, 0.0072, 0.0115, steel); round_slab(0.0705, 0.1485, 0.0010, 0.0108, black, -0.0036); round_slab(0.0705, 0.1485, 0.0012, 0.0108, glass, 0.0038)
round_slab(0.030, 0.030, 0.0026, 0.007, glass, 0.0054); [cyl(0.0052, 0.002, (x, 0.0072, z+0.054), black, rot=(math.pi/2, 0, 0), part='phone') for x, z in ()]
box((0.0012, 0.0032, 0.017), (0.0364, 0, 0.026), steel, bevel=0.0005, part='phone'); box((0.0012, 0.0032, 0.010), (-0.0364, 0, 0.034), steel, bevel=0.0005, part='phone')
R = Matrix.Translation(PH)@Matrix.Rotation(-TILT, 4, 'X')
stand_in = [o for o in MOVE['phone']]
for o in stand_in: c = o.copy(); c.data = o.data.copy(); c.data.transform(R); bpy.context.collection.objects.link(c); c['shadow'] = 1  # it throws a shadow while baking, and isn't packed

# a glass of water, an alarm clock, a plant, a lamp, ear buds
gx, gy = -0.155, -0.075
lathe([(0.0001, 0.004), (0.026, 0.004), (0.029, 0.010), (0.033, 0.115), (0.0315, 0.115), (0.0275, 0.012), (0.0001, 0.011)], (gx, gy, T), mat('glass', (0.6, 0.65, 0.66), rough=0.05), seg=48, part='glass'); lathe([(0.0001, 0.0125), (0.027, 0.0125), (0.0299, 0.072), (0.0001, 0.072)], (gx, gy, T), mat('water', (0.3, 0.36, 0.38), rough=0.03), seg=48, part='water')
cx, cy, cr = 0.185, 0.02, -0.38
box((0.135, 0.062, 0.062), (cx, cy, T+0.033), black, (0, 0, cr), 0.012, 4, dens=2.5); box((0.09, 0.012, 0.010), (cx+0.005, cy+0.008, T+0.068), mat('grey', (0.10, 0.10, 0.11), rough=0.5), (0, 0, cr), 0.004, dens=2)
px, py = -0.215, 0.115
lathe([(0.0001, 0), (0.034, 0), (0.037, 0.004), (0.046, 0.068), (0.050, 0.069), (0.051, 0.083), (0.047, 0.084), (0.044, 0.072), (0.0001, 0.071)], (px, py, T), clay, seg=40, dens=2); cyl(0.0435, 0.006, (px, py, T+0.073), soil, dens=2)
for k in range(17):
    a, L = k*2.4+rs.rand()*0.5, 0.09+0.085*rs.rand(); up, b = 0.35+0.9*rs.rand(), (px+0.012*math.cos(a), py+0.012*math.sin(a), T+0.075); w = 0.013+0.008*rs.rand()
    def blade(u, v, a=a, L=L, up=up, b=b, w=w):
        r = L*u*math.cos(up*(1-0.3*u)); z = L*u*math.sin(up*(1.2-1.05*u))*1.2; ww = w*math.sin(math.pi*min(1, u*0.96+0.04))**0.7; s = (v-0.5)*2; return (b[0]+r*math.cos(a)-s*ww*math.sin(a), b[1]+r*math.sin(a)+s*ww*math.cos(a), b[2]+z+abs(s)*ww*0.35)
    sheet(blade, 14, 5, leaf, part='plant', smooth=80)
lx, ly = 0.205, 0.145
lathe([(0.0001, 0), (0.055, 0), (0.056, 0.006), (0.050, 0.014), (0.016, 0.022), (0.010, 0.04), (0.018, 0.09), (0.024, 0.13), (0.018, 0.17), (0.008, 0.19), (0.007, 0.25), (0.0001, 0.251)], (lx, ly, T), brass, seg=48, dens=1.8)
lathe([(0.105, 0.20), (0.070, 0.36), (0.0685, 0.36), (0.1035, 0.20)], (lx, ly, T), shade, seg=64, part='shade')
lathe([(0.0001, 0), (0.019, 0), (0.024, 0.005), (0.024, 0.017), (0.019, 0.023), (0.0001, 0.024)], (-0.075, -0.118, T), white, seg=36, squash=(1.2, 0.92, 1), dens=2.5)
tube(curve([(0.02, -0.03, T+0.004), (0.06, -0.10, T+0.003), (0.14, -0.13, T+0.003), (0.20, -0.09, T+0.003), (0.27, -0.10, T+0.004), (0.292, -0.09, T-0.03), (0.30, -0.06, T-0.3), (0.34, 0.1, 0.02), (0.6, 0.24, 0.02)], 14), 0.0019, white, 8, dens=1.4)

# the bed, slept in
TAG[0] = 0
bx = -1.02
box((1.15, 2.1, 0.30), (bx-0.14, -0.90, 0.17), oak, bevel=0.02, dens=0.8); box((1.12, 2.05, 0.20), (bx-0.14, -0.90, 0.40), pillow, bevel=0.06, seg=4, dens=0.8)
def pil(u, v): s, t = (u-0.5)*2, (v-0.5)*2; e = (1-abs(s)**5)*(1-abs(t)**5); return (bx+s*0.36*(1-0.07*t*t), -0.13+t*0.22*(1-0.06*s*s), 0.50+0.15*max(0, e)**0.55+0.016*nz(u*5, v*6, 3)+0.01*nz(u*13, v*11))
sheet(pil, 48, 36, pillow, dens=1.4, smooth=180)
def duv(u, v):
    x = bx-0.65+u*1.16; y = -0.42-v*1.5; over = max(0, x-(-0.60)); z = 0.545+0.075*nz(u*3, v*4, 1)+0.05*abs(nz(u*7+v*3, v*6, 5))+0.022*nz(u*17, v*19)+0.055*math.exp(-((v)/0.06)**2)
    if over > 0: a = min(over/0.10, 1.5); z -= 0.05*a*a+max(0, over-0.03)*2.7; x -= max(0, over-0.03)*0.72; x += 0.03*math.sin(v*24+u*3)*min(1, over*7)
    return (x, y+0.03*nz(u*4, v*3, 9), z)
sheet(duv, 76, 84, linen, dens=1.3, smooth=180)

# the lights
lamp('AREA', (xm, Y+1.0, 1.75), 26, 1.7, 0, to=(xm-0.3, -0.6, 0.5)); lamp('SUN', (0, 3, 3), 2.2, 0.03, 2, to=(-0.55, 0, 0.75)); lamp('AREA', (xm, Y+0.9, 1.7), 22, 1.6, 2, to=(xm, -0.6, 0.6))
f = R@Vector((0, -0.006, 0)); t = R@Vector((0, -1, 0)); lamp('AREA', f, 0.55, 0.066, 1, to=t, sizey=0.142)
lamp('POINT', (lx, ly, T+0.285), 4.2, 0.022, 3)
if HOW == 'look':
    for o in STILL+sum(MOVE.values(), []): o.select_set(False)
    for g in ([0, 1], [2], [3, 0]): look(f'{OUT}/phone-{g[0]}{len(g)}.jpg', (0.10, -1.02, 0.86), (0.0, 0.05, 0.70), on=g, samples=int(40*Q), w=860, h=484)
else:
    for o in list(MOVE['shade'])*0+list(MOVE['glass'])+list(MOVE['water'])+list(MOVE['phone']): o.hide_render = True
    finish(OUT, 'phone', 4, int(1024*min(1, Q)), int(96*Q), int(2048*min(1, Q)), {'phone': [*PH, TILT], 'clock': [cx, cy, T+0.033, cr], 'win': [X0, X1, Z0, Z1, Y]}, solid=('plant', 'shade'))
