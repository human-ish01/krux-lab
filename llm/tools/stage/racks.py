# One aisle of a data hall full of graphics cards.   python racks.py OUT_DIR [look|bake|pack] [quality]
#   lights: 0 the strip lights over the aisle, 1 the cool glow of the servers
# The aisle has no side walls and no ceiling, so the page can lay copies of it side by side, as many as
# the story needs. The little lights on the servers and the cards on the cart are drawn live by the page.
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1
fresh(); rs = np.random.RandomState(3); pi = math.pi
tile = mat('tile', (0.44, 0.45, 0.46), (0.38, 0.39, 0.40), rough=0.55, kind='brick', scale=1.67, fine=0.08, dirt=0.1); perf = mat('perf', (0.30, 0.31, 0.32), (0.08, 0.08, 0.09), rough=0.5, kind='brick', scale=40, fine=0.1)
frame = mat('frame', (0.030, 0.031, 0.034), (0.022, 0.023, 0.026), rough=0.42, metal=0.6, scale=8, fine=0.08, dirt=0.08, dirtc=(0.10, 0.10, 0.11)); bezel = mat('bezel', (0.050, 0.052, 0.056), (0.035, 0.036, 0.040), rough=0.42, metal=0.2, scale=8, fine=0.1)
grill = mat('grill', (0.10, 0.10, 0.11), (0.012, 0.012, 0.014), rough=0.5, metal=0.6, kind='brick', scale=90, fine=0.05); silver = mat('silver', (0.55, 0.56, 0.58), (0.46, 0.47, 0.49), rough=0.30, metal=0.9, scale=8, fine=0.05)
tray = mat('tray', (0.62, 0.48, 0.05), (0.55, 0.42, 0.04), rough=0.5, scale=6, fine=0.05); cable = mat('cable', (0.05, 0.20, 0.42), (0.03, 0.14, 0.32), rough=0.55, scale=30, fine=0.2); white = mat('white', (0.62, 0.63, 0.64), rough=0.6, scale=4, fine=0.03)
glass = mat('glassd', (0.10, 0.12, 0.13), rough=0.1, scale=4, fine=0.02); steel = mat('steel', (0.50, 0.51, 0.52), (0.40, 0.41, 0.42), rough=0.32, metal=0.95, scale=8, fine=0.05, dirt=0.1)
N, RW, RD, RH, AW = 12, 0.60, 1.20, 2.20, 1.20   # racks a side, rack width, depth, height; the cold aisle between the fronts
W = AW+2*RD+2*0.6   # one aisle repeats every W metres across
Y0, Y1 = -1.6, N*RW+0.9
box((W, Y1-Y0, 0.04), (0, (Y0+Y1)/2, -0.02), tile, bevel=0, dens=0.6); box((AW, N*RW, 0.042), (0, N*RW/2, -0.019), perf, bevel=0, dens=0.6)
def rack(net):   # one rack at the origin, its servers facing -x
    q = len(STILL); x, y, s = 0, 0, 1
    box((RD, RW-0.01, 0.04), (x, y, RH-0.02), frame, bevel=0.004, dens=0.8); box((RD, RW-0.01, 0.06), (x, y, 0.03), frame, bevel=0.004, dens=0.8)
    for a in (-1, 1): box((RD, 0.03, RH), (x, y+a*(RW/2-0.02), RH/2), frame, bevel=0.004, dens=0.8)
    fx = x-s*(RD/2-0.03); z = 0.10
    for p in (['switch', 'switch', 'net', 'net', 'net', 'net', 'pdu', 'pdu'] if net else ['switch', 'gpu', 'gpu', 'gpu', 'gpu', 'gpu', 'gpu', 'pdu']):
        hh = {'gpu': 0.265, 'switch': 0.044, 'net': 0.088, 'pdu': 0.088}[p]
        box((0.04, RW-0.08, hh-0.006), (fx, y, z+hh/2), bezel, bevel=0.004, dens=1.0)
        if p == 'gpu':
            for c in range(4): box((0.012, 0.10, 0.10), (fx-s*0.021, y-0.18+c*0.12, z+hh*0.62), grill, bevel=0, dens=1.4)
            for c in range(8): box((0.012, 0.055, 0.020), (fx-s*0.021, y-0.21+c*0.06, z+0.045), silver, bevel=0, dens=1.2)
            box((0.014, 0.03, 0.015), (fx-s*0.022, y+0.235, z+hh-0.025), white, bevel=0)
        elif p == 'switch':
            box((0.012, 0.50, 0.014), (fx-s*0.021, y, z+hh/2), silver, bevel=0, dens=1.4)
            for c in range(12): tube(curve([(fx-s*0.03, y-0.24+c*0.042, z+hh/2), (fx-s*0.10, y-0.24+c*0.042+0.01, z+hh/2-0.03), (fx-s*0.11, y+0.27, z+hh/2+0.02)], 3), 0.0025, cable, 4)
        else: box((0.012, RW-0.14, hh*0.5), (fx-s*0.021, y, z+hh/2), grill, bevel=0, dens=1.2)
        z += hh+0.006
    box((0.012, RW-0.08, RH-0.10-z-0.04), (fx, y, (z+RH-0.10)/2), frame, bevel=0.003, dens=0.8)
    o = join(STILL[q:], 'rack'); del STILL[q:]; o.hide_render = True; return o
T = [rack(False), rack(True)]
for s in (-1, 1):
    x = s*(AW/2+RD/2)
    for k in range(N):
        t = T[k % 6 == 5]; o = D.objects.new('r', t.data.copy()); bpy.context.collection.objects.link(o)
        o.data.transform(Matrix.Translation((x, RW/2+k*RW, 0))@Matrix.Rotation(0 if s > 0 else pi, 4, 'Z')); o['dens'] = 1.0; o['soft'] = 0; STILL.append(o)
for t in T: D.objects.remove(t)
for s in (-1, 1):
    x = s*(AW/2+RD/2)
    # the yellow tray over the racks, with its fibres
    box((0.30, N*RW, 0.012), (x, N*RW/2, RH+0.42), tray, bevel=0.003, dens=0.5); [box((0.012, N*RW, 0.08), (x+a*0.15, N*RW/2, RH+0.46), tray, bevel=0.003, dens=0.5) for a in (-1, 1)]
    for k in range(0, N+1, 2): tube([(x+a*0.15, k*RW, RH+0.42) for a in (-1,)]+[(x-0.15, k*RW, RH+1.6)], 0.008, steel, 6); tube([(x+0.15, k*RW, RH+0.42), (x+0.15, k*RW, RH+1.6)], 0.008, steel, 6)
    for c in range(9): tube([(x-0.12+c*0.03, -0.02, RH+0.44), (x-0.12+c*0.03, N*RW+0.02, RH+0.44)], 0.007, cable if c % 3 else tray, 6)
    # the back half of the rows: a solid hot-aisle wall, so copies side by side read as one hall
    box((0.6, N*RW, RH), (s*(AW/2+RD+0.3), N*RW/2, RH/2), frame, bevel=0, dens=0.4)
# the strip lights over the cold aisle, hung from rods
for k in range(4):
    y = 0.6+k*(N*RW-1.2)/3
    box((0.10, 1.4, 0.05), (0, y, RH+0.9), silver, bevel=0.01, dens=1.0); box((0.07, 1.36, 0.006), (0, y, RH+0.872), white, bevel=0.001)
    [tube([(0, y+a*0.6, RH+0.92), (0, y+a*0.6, RH+2.2)], 0.004, steel, 6) for a in (-1, 1)]
# the doors at the far end of the cold aisle, and the cart at the near end
box((AW+0.1, 0.06, RH+0.05), (0, N*RW+0.03, (RH+0.05)/2), frame, bevel=0.01, dens=0.6); box((AW-0.12, 0.02, RH-0.20), (0, N*RW+0.02, RH/2), glass, bevel=0.002, dens=0.6)
box((AW+0.1, 0.05, 0.25), (0, N*RW+0.03, RH+0.15), frame, bevel=0.006)
cx, cy, cz = 1.55, -0.95, 0.86   # the cart's top
box((0.92, 0.62, 0.025), (cx, cy, cz-0.0125), steel, bevel=0.006, dens=1.0); box((0.88, 0.58, 0.02), (cx, cy, 0.22), steel, bevel=0.006, dens=1.0)
[tube([(cx+a*0.43, cy+b*0.28, cz-0.02), (cx+a*0.43, cy+b*0.28, 0.10)], 0.014, steel, 10) for a in (-1, 1) for b in (-1, 1)]
[lathe([(0.0001, -0.035), (0.035, -0.035), (0.035, 0.035), (0.0001, 0.035)], (cx+a*0.43, cy+b*0.28, 0.06), frame, seg=20, rot=(0, pi/2, 0)) for a in (-1, 1) for b in (-1, 1)]
tube([(cx-0.46, cy+0.31, cz+0.02), (cx-0.46, cy+0.31, cz+0.25), (cx+0.46, cy+0.31, cz+0.25), (cx+0.46, cy+0.31, cz+0.02)], 0.012, steel, 10)

for k in range(4): lamp('AREA', (0, 0.6+k*(N*RW-1.2)/3, RH+0.86), 70, 0.06, 0, to=(0, 0.6+k*(N*RW-1.2)/3, 0), sizey=1.3)
for s in (-1, 1): lamp('AREA', (s*(AW/2-0.05), N*RW/2, 1.1), 26, 0.05, 1, to=(s*(AW/2+0.5), N*RW/2, 1.1), sizey=N*RW)
if HOW == 'look':
    for i, (e, t) in enumerate((((0.15, -2.4, 1.55), (0, 5, 1.1)), ((1.55, -2.0, 1.45), (1.55, -0.95, 0.86)), ((-0.25, 3.5, 1.2), (0.95, 3.6, 1.0)))): look(f'{OUT}/racks-{i}.jpg', e, t, samples=int(40*Q), w=860, h=484, lens=48)
else:
    finish(OUT, 'racks', 2, int(2048*min(1, Q)), int(48*Q), int(2048*min(1, Q)), {'pitch': W, 'n': N, 'rack': [RW, RD, RH, AW], 'cart': [cx, cy, cz]})
