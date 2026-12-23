# A computer lab in the first AI winter.   python lab.py OUT_DIR [look|bake|pack] [quality]
#   lights: 0 the cold sky, 1 to 4 one desk lamp each, 5 the ceiling, for when the thaw comes
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1
fresh(); rs = np.random.RandomState(11)
from mathutils import noise as N
nz = lambda x, y, z=0.0: N.noise(Vector((x, y, z)))
wall = mat('wall', (0.30, 0.295, 0.26), (0.23, 0.23, 0.205), rough=0.9, scale=1.2, dirt=0.35, fine=0.12, dirtc=(0.06, 0.06, 0.05))
lino = mat('lino', (0.17, 0.165, 0.145), (0.11, 0.11, 0.10), rough=0.35, scale=1.4, dirt=0.45, fine=0.15)
ceil = mat('ceil', (0.38, 0.38, 0.36), (0.30, 0.30, 0.285), rough=0.95, scale=2, dirt=0.3)
frame = mat('frame', (0.16, 0.18, 0.175), rough=0.55, scale=6, dirt=0.4)
beige = mat('beige', (0.42, 0.385, 0.30), (0.36, 0.33, 0.26), rough=0.5, scale=4, dirt=0.25, fine=0.08); beiged = mat('beiged', (0.22, 0.205, 0.165), rough=0.55, scale=5, dirt=0.3)
blue = mat('blue', (0.055, 0.125, 0.20), (0.045, 0.10, 0.165), rough=0.42, scale=4, dirt=0.25); grey = mat('grey', (0.24, 0.25, 0.25), (0.19, 0.20, 0.20), rough=0.45, scale=4, dirt=0.3)
top = mat('top', (0.20, 0.125, 0.065), (0.13, 0.075, 0.036), rough=0.45, kind='wood', scale=2.2, stretch=(0.5, 3, 3), dirt=0.2, fine=0.15)
steel = mat('steel', (0.30, 0.31, 0.32), rough=0.35, metal=0.8, scale=6, dirt=0.3); black = mat('black', (0.02, 0.02, 0.022), rough=0.4, scale=6, dirt=0.15)
crt = mat('crt', (0.012, 0.018, 0.016), rough=0.1); snowm = mat('snow', (0.74, 0.79, 0.86), (0.66, 0.72, 0.80), rough=0.9, scale=2.4, fine=0.06)
ice = mat('ice', (0.50, 0.60, 0.68), rough=0.12, metal=0.1); paper = mat('paper', (0.62, 0.60, 0.53), (0.55, 0.53, 0.46), rough=0.95, scale=4, fine=0.08); tapem = mat('tape', (0.05, 0.03, 0.022), rough=0.35); reel = mat('reel', (0.44, 0.45, 0.46), rough=0.3, metal=0.4)
seatm = mat('seat', (0.20, 0.075, 0.03), (0.15, 0.05, 0.02), rough=0.7, scale=9, dirt=0.3); lampm = [mat('lamp%d' % k, c, rough=0.3, metal=0.15) for k, c in enumerate(((0.02, 0.11, 0.07), (0.28, 0.035, 0.02), (0.03, 0.06, 0.16), (0.30, 0.20, 0.03)))]
bookc = [mat('bk%d' % k, c, rough=0.8, scale=12, fine=0.15) for k, c in enumerate(((0.20, 0.04, 0.03), (0.03, 0.08, 0.14), (0.24, 0.19, 0.08), (0.05, 0.12, 0.07), (0.34, 0.31, 0.24)))]
X, Y0, Y1, H = 5.0, -5.5, 7.0, 3.3   # x across, y away from the camera
box((2*X, Y1-Y0, 0.08), (0, (Y0+Y1)/2, -0.04), lino, bevel=0, dens=1.2); box((2*X, Y1-Y0, 0.08), (0, (Y0+Y1)/2, H+0.04), ceil, bevel=0, dens=0.5); box((0.1, Y1-Y0, H), (X+0.05, (Y0+Y1)/2, H/2), wall, bevel=0, dens=0.6); box((2*X, 0.1, H), (0, Y0-0.05, H/2), wall, bevel=0, dens=0.2)
for k in range(5): box((2*X, 0.16, 0.20), (0, Y0+1.6+k*2.6, H-0.10), ceil, bevel=0.01, dens=0.6)
# the wall at the back has a door and a blackboard; the wall on the left is windows
box((2*X, 0.1, H), (0, Y1+0.05, H/2), wall, bevel=0, dens=1.0); box((3.3, 0.04, 1.25), (0.7, Y1-0.03, 1.62), black, bevel=0.004, dens=1.4); [box((3.4, 0.06, 0.05), (0.7, Y1-0.04, z), top, bevel=0.005) for z in (0.97, 2.27)]; [box((0.05, 0.06, 1.35), (0.7+s*1.68, Y1-0.04, 1.62), top, bevel=0.005) for s in (-1, 1)]
box((1.0, 0.06, 2.15), (3.75, Y1-0.03, 1.075), frame, bevel=0.01, dens=0.9)
SILL, HEAD, wins = 0.95, 2.95, [(-4.6, -2.5), (-1.9, 0.2), (0.8, 2.9), (3.5, 5.6)]
box((0.12, Y1-Y0, SILL), (-X-0.06, (Y0+Y1)/2, SILL/2), wall, bevel=0, dens=0.8); box((0.12, Y1-Y0, H-HEAD), (-X-0.06, (Y0+Y1)/2, (H+HEAD)/2), wall, bevel=0, dens=0.6)
e = [Y0]+[q for w in wins for q in w]+[Y1]
for a, b in zip(e[::2], e[1::2]): box((0.12, b-a, HEAD-SILL), (-X-0.06, (a+b)/2, (SILL+HEAD)/2), wall, bevel=0, dens=0.7)
for a, b in wins:
    for y in np.linspace(a, b, 5): box((0.05, 0.035, HEAD-SILL), (-X-0.03, y, (SILL+HEAD)/2), frame, bevel=0.004)
    for z in np.linspace(SILL, HEAD, 4): box((0.05, b-a, 0.035), (-X-0.03, (a+b)/2, z), frame, bevel=0.004)
    box((0.22, b-a+0.16, 0.035), (-X+0.09, (a+b)/2, SILL), frame, bevel=0.006, dens=1.2)
    sheet(lambda u, v, a=a, b=b: (-X+0.02+0.15*v, a+(b-a)*u, SILL+0.02+max(0, (0.05+0.13*(0.5+0.8*nz(u*5+a, v*2)))*math.sqrt(max(0, 1-v**3)))), 30, 8, snowm, part='soft', smooth=180)
    for y in np.arange(a+0.1, b, 0.17):  # icicles
        L = 0.06+0.26*rs.rand()**2; lathe([(0.0001, 0.02), (0.014, 0.0), (0.010, -L*0.4), (0.005, -L*0.8), (0.0001, -L)], (-X+0.10+0.04*rs.rand(), y+rs.randn()*0.04, HEAD-0.0), ice, seg=7, part='ice')
    for y in np.linspace(a+0.3, b-0.3, 2): pass
for k in range(11): cyl(0.045, 0.62, (-X+0.10, wins[0][0]+0.3+k*0.10, 0.45), beiged, seg=14, dens=0.6)
# ceiling lights, dead for now
tubes = []
for y in (-3.2, -0.6, 2.0, 4.6):
    for x in (-2.3, 2.3): box((1.35, 0.26, 0.05), (x, y, H-0.24), beige, bevel=0.01); box((1.25, 0.16, 0.02), (x, y, H-0.272), ice, bevel=0.004, part='tubes'); [cyl(0.006, 0.22, (x+s*0.5, y, H-0.12), steel, seg=8) for s in (-1, 1)]

def terminal(x, y, r, on=True):  # a green-screen terminal and its keyboard
    M = Matrix.Translation((x, y, 0.745))@Matrix.Rotation(r, 4, 'Z'); a = len(STILL)
    o = box((0.46, 0.36, 0.36), (0, 0.06, 0.20), beige, bevel=0.03, seg=3, dens=1.6)
    for q in o.data.vertices:
        if q.co.y > 0.1: k = 0.86; q.co.x *= k; q.co.z = 0.20+(q.co.z-0.20)*k-0.01
    box((0.40, 0.03, 0.31), (0, -0.125, 0.205), beiged, bevel=0.012, dens=1.5); box((0.46, 0.17, 0.045), (0, -0.29, 0.022), beige, (0.09, 0, 0), 0.012, 3, dens=1.8)
    for i in range(4): [box((0.0215, 0.0215, 0.014), (-0.185+0.0265*j+0.007*i, -0.235-0.0265*i, 0.056-0.0026*i), beiged if 0 < j < 13 else black, (0.09, 0, 0), 0.003, 1, dens=1.2) for j in range(14)]
    box((0.17, 0.0215, 0.014), (0, -0.343, 0.044), beiged, (0.09, 0, 0), 0.003, 1)
    for o in STILL[a:]: o.data.transform(M)
    g = sheet(lambda u, v: ((u-0.5)*0.315, -0.143-0.022*(1-(2*u-1)**2)*(1-(2*v-1)**2)**0.6, 0.095+0.225*v), 12, 10, crt, part='screens', smooth=180); g.data.transform(M)
def chair(x, y, r):
    M = Matrix.Translation((x, y, 0))@Matrix.Rotation(r, 4, 'Z'); a = len(STILL)
    box((0.46, 0.44, 0.07), (0, 0, 0.46), seatm, bevel=0.03, seg=3); box((0.42, 0.05, 0.36), (0, 0.24, 0.80), seatm, (0.12, 0, 0), 0.025, 3); cyl(0.022, 0.34, (0, 0, 0.27), steel, seg=12); box((0.05, 0.02, 0.34), (0, 0.255, 0.60), steel, (0.1, 0, 0), 0.005)
    for k in range(5): q = k*1.2566; box((0.27, 0.04, 0.028), (0.135*math.cos(q), 0.135*math.sin(q), 0.085), steel, (0, 0.12, q), 0.008); cyl(0.026, 0.022, (0.26*math.cos(q), 0.26*math.sin(q), 0.027), black, seg=12, rot=(math.pi/2, 0, q))
    for o in STILL[a:]: o.data.transform(M)
def books(x, y, z, n, r=0.0):
    for k in range(n): h = 0.02+0.022*rs.rand(); box((0.24-0.03*rs.rand(), 0.17-0.02*rs.rand(), h), (x+rs.randn()*0.008, y+rs.randn()*0.008, z+h/2), bookc[rs.randint(5)], (0, 0, r+rs.randn()*0.12), 0.003, 1, dens=1.4); z += h
def sheets(x, y, z, n):
    for k in range(n): box((0.21, 0.297, 0.002), (x+rs.randn()*0.03, y+rs.randn()*0.03, z+0.0015+k*0.0022), paper, (0, 0, rs.randn()*0.35), 0.0003, 1, dens=1.6)
def drift(x0, x1, y0, y1, z, h, seed, part='soft', nu=26, nv=18):  # snow lying on something flat
    sheet(lambda u, v: (x0+(x1-x0)*u, y0+(y1-y0)*v, z+h*(0.55+0.9*nz(u*3+seed, v*3, seed))*(1-abs(2*u-1)**7)**0.5*(1-abs(2*v-1)**7)**0.5), nu, nv, snowm, part=part, smooth=180)
def desk(x, y, w=1.55, d=0.78, r=0.0, drawers=1):
    box((w, d, 0.035), (x, y, 0.7275), top, bevel=0.006, dens=1.9); box((w-0.06, 0.02, 0.36), (x, y+d/2-0.05, 0.52), beiged, bevel=0.004)
    for s in (-1, 1): [box((0.035, 0.035, 0.71), (x+s*(w/2-0.04), y+t*(d/2-0.05), 0.355), steel, bevel=0.005) for t in (-1, 1)]
    if drawers: box((0.40, d-0.10, 0.56), (x+w/2-0.25, y, 0.42), beiged, bevel=0.008); [box((0.37, 0.015, 0.165), (x+w/2-0.25, y-d/2+0.045, 0.24+k*0.18), beige, bevel=0.006) for k in range(3)]; [box((0.12, 0.02, 0.014), (x+w/2-0.25, y-d/2+0.03, 0.27+k*0.18), steel, bevel=0.004) for k in range(3)]
LAMPS = []
def dlamp(x, y, k, aim):  # a jointed desk lamp, lit
    m = lampm[k]; z = 0.745; a = aim; e1 = (x-0.10*math.cos(a), y-0.10*math.sin(a), z+0.30); e2 = (x+0.13*math.cos(a), y+0.13*math.sin(a), z+0.50)
    lathe([(0.0001, 0), (0.078, 0), (0.082, 0.006), (0.078, 0.022), (0.02, 0.03), (0.0001, 0.03)], (x, y, z), m, seg=32, dens=1.4)
    for s in (-0.008, 0.008): tube([(x-s*math.sin(a), y+s*math.cos(a), z+0.025), (e1[0]-s*math.sin(a), e1[1]+s*math.cos(a), e1[2])], 0.0042, steel, 8); tube([(e1[0]-s*math.sin(a), e1[1]+s*math.cos(a), e1[2]), (e2[0]-s*math.sin(a), e2[1]+s*math.cos(a), e2[2])], 0.0042, steel, 8)
    cyl(0.013, 0.03, e1, steel, seg=14, rot=(math.pi/2, 0, a)); h = (e2[0]+0.05*math.cos(a), e2[1]+0.05*math.sin(a), e2[2]-0.03); R = Matrix.Translation(h)@Matrix.Rotation(a, 4, 'Z')@Matrix.Rotation(-0.42, 4, 'Y')
    o = lathe([(0.012, 0.085), (0.026, 0.08), (0.034, 0.045), (0.088, -0.045), (0.0865, -0.046), (0.032, 0.042), (0.0001, 0.05)], (0, 0, 0), m, seg=40, dens=1.4); o.data.transform(R); b = lathe([(0.0001, -0.03), (0.018, -0.022), (0.024, 0), (0.014, 0.028), (0.0001, 0.03)], (0, 0, 0), ice, seg=16, part='bulb%d' % k); b.data.transform(R)
    c = R@Vector((0, 0, -0.012)); t = R@Vector((0, 0, -1)); lamp('SPOT', c, 26, 0.03, 1+k, to=t, spot=math.radians(135), blend=0.5); lamp('POINT', c, 1.1, 0.02, 1+k); LAMPS.append([round(q, 4) for q in c])
def cabinet(x, y, w, col, kind):
    box((w, 0.78, 1.72), (x, y, 0.90), col, bevel=0.012, dens=1.1); box((w-0.05, 0.02, 1.60), (x, y-0.395, 0.90), beige if kind != 'tape' else grey, bevel=0.006, dens=1.5)
    if kind == 'tape':
        box((w-0.12, 0.012, 0.98), (x, y-0.41, 1.17), black, bevel=0.004, dens=1.2)
        for s, r in ((-1, 0.125), (1, 0.125)):
            c = (x+s*0.145, y-0.43, 1.42); f = rs.rand()*0.06+0.05
            cyl(r, 0.006, (c[0], c[1]-0.012, c[2]), reel, seg=40, rot=(math.pi/2, 0, 0), dens=1.3); cyl(f+0.03, 0.02, c, tapem, seg=36, rot=(math.pi/2, 0, 0)); cyl(0.036, 0.034, (c[0], c[1]-0.006, c[2]), blue, seg=24, rot=(math.pi/2, 0, 0))
        box((0.30, 0.03, 0.12), (x, y-0.42, 1.02), steel, bevel=0.01); tube(curve([(x-0.26, y-0.43, 1.40), (x-0.20, y-0.43, 1.12), (x-0.10, y-0.44, 1.06), (x+0.10, y-0.44, 1.06), (x+0.20, y-0.43, 1.12), (x+0.26, y-0.43, 1.40)], 8), 0.003, tapem, 6)
    elif kind == 'panel':
        box((w-0.12, 0.012, 0.42), (x, y-0.41, 1.38), black, bevel=0.004, dens=1.4)
        for i in range(4): [cyl(0.006, 0.006, (x-w/2+0.13+j*(w-0.26)/13, y-0.418, 1.26+i*0.075), ice, seg=8, rot=(math.pi/2, 0, 0), part='leds') for j in range(14)]
        for i in range(12): box((w-0.16, 0.008, 0.012), (x, y-0.408, 0.28+i*0.055), beiged, bevel=0.002)
    else:
        for i in range(3): box((w-0.12, 0.012, 0.44), (x, y-0.408, 0.36+i*0.49), col, bevel=0.008); box((0.12, 0.02, 0.018), (x, y-0.42, 0.52+i*0.49), steel, bevel=0.004)
    drift(x-w/2+0.01, x+w/2-0.01, y-0.38, y+0.38, 1.76, 0.10+0.05*rs.rand(), rs.rand()*9)

# four people's desks
desk(-2.55, 0.35); terminal(-2.75, 0.48, 0.12); dlamp(-2.02, 0.50, 0, math.pi+0.35); books(-1.98, 0.22, 0.745, 5, 0.2); sheets(-2.42, 0.13, 0.745, 6); chair(-2.55, -0.50, math.pi+0.4)
desk(1.35, 1.35); terminal(1.62, 1.50, -0.18); dlamp(0.80, 1.50, 1, 0.25); books(0.78, 1.22, 0.745, 7, -0.3); sheets(1.18, 1.10, 0.745, 9); chair(1.5, 0.52, math.pi-0.5)
desk(-1.55, 3.55); terminal(-1.35, 3.70, -0.1); dlamp(-2.10, 3.68, 2, 0.2); books(-0.95, 3.45, 0.745, 4, 0.6); sheets(-1.75, 3.30, 0.745, 5); chair(-1.55, 2.72, math.pi+0.2)
desk(3.25, 4.15); terminal(3.05, 4.30, 0.15); dlamp(3.80, 4.28, 3, math.pi-0.3); books(3.85, 3.98, 0.745, 8, 0.1); sheets(3.4, 3.92, 0.745, 7); chair(3.2, 3.32, math.pi-0.2)
# machines along the right and the back, and desks nobody sits at any more
for k, (c, t) in enumerate(((blue, 'tape'), (blue, 'tape'), (grey, 'panel'), (blue, 'tape'), (grey, 'x'))): cabinet(-3.6+k*0.74, 6.45, 0.72, c, t)
q = len(STILL); m = {k: len(v) for k, v in MOVE.items()}
for k, (c, t) in enumerate(((grey, 'panel'), (blue, 'tape'), (blue, 'tape'), (beiged, 'x'))): cabinet(-1.1+k*0.74, 0, 0.72, c, t)
T = Matrix.Translation((4.55, -0.9, 0))@Matrix.Rotation(-math.pi/2, 4, 'Z')
for o in STILL[q:]+[o for k, v in MOVE.items() for o in v[m.get(k, 0):]]: o.data.transform(T)
desk(-3.0, -2.6); terminal(-3.1, -2.45, 0.2); chair(-2.6, -3.5, 2.2); desk(2.5, -1.6, drawers=1); terminal(2.4, -1.45, -0.3); chair(1.7, -2.5, 0.8)
for x, y, s in ((-3.0, -2.6, 1), (2.5, -1.6, 2)): drift(x-0.77, x+0.77, y-0.38, y+0.38, 0.744, 0.13, s*3.3)
for x, y in ((-3.12, -2.36), (2.44, -1.36)): drift(x-0.20, x+0.20, y-0.16, y+0.18, 1.10, 0.09, x, nu=14, nv=12)
for (x, y) in ((-2.72, 0.56), (1.66, 1.58), (-1.33, 3.78), (3.02, 4.38)): drift(x-0.18, x+0.18, y-0.13, y+0.15, 1.10, 0.05, y, nu=14, nv=12)
for k in range(46): x, y = rs.rand()*8.4-4.2, rs.rand()*10-4.6; box((0.21, 0.297, 0.0012), (x, y, 0.003+0.002*k/46), paper, (0, 0, rs.rand()*6), 0.0002, 1, dens=0.9)
for x, y in ((0.2, -2.7), (3.9, 2.2), (-4.2, 2.3)): box((0.42, 0.32, 0.30), (x, y, 0.15), bookc[2], (0, 0, rs.rand()*2), 0.006, dens=0.8); books(x, y, 0.30, 3)
# snow on the floor, deep by the windows
def floor_snow(u, v):
    x = -X+0.02+(2*X-0.1)*u; y = Y0+0.1+(Y1-Y0-0.2)*v; k = math.exp(-u*6.5); q = nz(x*0.7, y*0.7, 4)+0.5*nz(x*1.9, y*1.9, 8); near = min([1.0]+[math.hypot((x-a)/1.25, (y-b)/0.95) for a, b in ((-2.5, 0.1), (1.4, 0.9), (-1.5, 3.1), (3.2, 3.7))]); path = min(1, max(0, abs(x-0.1-0.7*math.sin(y*0.5))-0.25)/0.55)
    w = sum(math.exp(-((y-(a+b)/2)/1.15)**2) for a, b in wins); return (x, y, -0.03+(0.62*k*w+0.10*max(0, q+0.35)*(1-u*0.5))*(0.15+0.85*min(1, near**2))*(0.25+0.75*path))
sheet(floor_snow, 120, 130, snowm, part='soft', smooth=180)

for a, b in wins: lamp('AREA', (-X-0.35, (a+b)/2, 2.1), 34, 1.9, 0, to=(0, (a+b)/2, 0.6), sizey=1.9)
lamp('SUN', (-6, 0, 5), 0.5, 0.05, 0, to=(-1.2, 1.2, 1.2))
for y in (-3.2, -0.6, 2.0, 4.6):
    for x in (-2.3, 2.3): lamp('AREA', (x, y, H-0.30), 20, 1.25, 5, to=(x, y, 0), sizey=0.16)
if HOW == 'look':
    for i, (e_, t, g) in enumerate((((0.15, -4.6, 1.72), (0.0, 2.0, 0.95), [0, 1, 2, 3, 4]), ((-2.2, -0.75, 1.32), (-2.55, 0.5, 0.9), [0, 1]), ((0.15, -4.6, 1.72), (0.0, 2.0, 0.95), [0, 5]))): look(f'{OUT}/lab-{i}.jpg', e_, t, on=g, samples=int(40*Q), w=860, h=484, lens=40)
else:
    for k in ('ice', 'leds', 'tubes'): [setattr(o, 'hide_render', True) for o in MOVE[k]]
    finish(OUT, 'lab', 6, int(1024*min(1, Q)), int(64*Q), int(2048*min(1, Q)), {'lamps': LAMPS, 'win': [-X, SILL, HEAD, wins]}, solid=())
