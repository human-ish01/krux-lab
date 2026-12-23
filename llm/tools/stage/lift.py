# An old hotel lift, and one of the many floors it passes.   python lift.py OUT_DIR [look|bake|pack] [quality] [cabin|landing]
#   cabin    lights: 0 its own lamp, 1 to 3 the light of a floor coming in through the gate, from below, level, from above
#   landing  lights: 0 its lamps, 1 the light of the lift when it stands there
# The page stacks as many landings as it needs and slides them past the gate.
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1; PART = sys.argv[4] if len(sys.argv) > 4 else 'cabin'
fresh(); rs = np.random.RandomState(7); pi = math.pi
walnut = mat('walnut', (0.190, 0.082, 0.034), (0.088, 0.034, 0.014), rough=0.24, kind='wood', scale=4, stretch=(3, 3, 0.35), dirt=0.12, fine=0.2)
walnuth = mat('walnuth', (0.165, 0.070, 0.029), (0.076, 0.029, 0.012), rough=0.24, kind='wood', scale=4, stretch=(0.35, 3, 3), dirt=0.12, fine=0.2)
brass = mat('brass', (0.60, 0.41, 0.15), (0.46, 0.29, 0.09), rough=0.22, metal=1, scale=9, fine=0.1, dirt=0.15, dirtc=(0.08, 0.05, 0.02))
black = mat('black', (0.020, 0.019, 0.020), (0.012, 0.011, 0.012), rough=0.3, scale=8, fine=0.1); marb = mat('marb', (0.62, 0.59, 0.53), (0.47, 0.44, 0.39), rough=0.16, scale=2.2, dirt=0.18, fine=0.05); marbd = mat('marbd', (0.035, 0.038, 0.040), (0.075, 0.078, 0.080), rough=0.14, scale=2.6, fine=0.05)
cream = mat('cream', (0.62, 0.53, 0.39), (0.54, 0.45, 0.32), rough=0.85, scale=1.6, dirt=0.28, fine=0.06); plaster = mat('plaster', (0.66, 0.60, 0.50), (0.58, 0.52, 0.42), rough=0.9, scale=1.4, dirt=0.2)
green = mat('green', (0.050, 0.110, 0.080), (0.034, 0.080, 0.058), rough=0.45, scale=3, dirt=0.25, fine=0.1); brick = mat('brick', (0.200, 0.090, 0.055), (0.120, 0.050, 0.032), rough=0.95, scale=11, dirt=0.65, fine=0.3); mortar = mat('mortar', (0.150, 0.135, 0.115), (0.090, 0.080, 0.068), rough=1, scale=9, dirt=0.6)
steel = mat('steel', (0.26, 0.27, 0.28), (0.15, 0.155, 0.16), rough=0.5, metal=0.7, scale=9, dirt=0.5, fine=0.2); concrete = mat('concrete', (0.21, 0.20, 0.185), (0.14, 0.132, 0.12), rough=0.95, scale=5, dirt=0.5, fine=0.25)
carpet = mat('carpet', (0.230, 0.020, 0.022), (0.170, 0.012, 0.015), rough=0.97, scale=18, fine=0.2, dirt=0.15); trim = mat('trim', (0.50, 0.36, 0.13), rough=0.95, scale=20, fine=0.2); glass = mat('glass', (0.62, 0.55, 0.40), (0.52, 0.45, 0.31), rough=0.35, scale=6); leaf = mat('leaf', (0.030, 0.085, 0.022), (0.055, 0.125, 0.030), rough=0.5, scale=9, fine=0.2); pot = mat('pot', (0.13, 0.20, 0.24), (0.09, 0.15, 0.18), rough=0.2, scale=5)
def frame(cx, y, cz, w, h, m, s=1, t=0.030, d=0.016, dens=1.0, plane='y'):  # a raised moulding around a panel
    for a, b, c, e in ((0, h/2, w, t), (0, -h/2, w, t), (w/2, 0, t, h), (-w/2, 0, t, h)):
        if plane == 'y': box((c+(t if e == t else 0), d, e), (cx+a, y, cz+b), m, bevel=d*0.45, dens=dens)
        else: box((d, c+(t if e == t else 0), e), (y, cx+a, cz+b), m, bevel=d*0.45, dens=dens)

if PART == 'cabin':
    X, H, YB, OX, OZ = 0.95, 2.52, -3.3, 0.64, 1.94
    for i in range(10):
        for j in range(17): box((0.189, 0.193, 0.02), (-X+0.095+i*0.19, YB+0.1+j*0.194, -0.010), marb if (i+j) % 2 else marbd, bevel=0.0012, seg=1, dens=1.2)
    box((2*OX, 0.10, 0.012), (0, 0.02, 0.0), brass, bevel=0.004, dens=1.4)
    for s in (-1, 1):  # the side walls: panels, a rail, and a plate of buttons
        box((0.05, -YB, H), (s*(X+0.025), YB/2, H/2), walnut, bevel=0, dens=1.0)
        for k in range(4):
            y = -0.42-k*0.80
            for z, h in ((0.50, 0.66), (1.62, 1.16)): frame(y, s*(X-0.008), z, 0.60, h, walnut, plane='x', dens=1.1); box((0.006, 0.52, h-0.09), (s*(X-0.004), y, z), walnut, bevel=0.003, dens=1.1)
        box((0.030, -YB, 0.13), (s*(X-0.015), YB/2, 0.065), walnuth, bevel=0.008, dens=0.9); box((0.036, -YB, 0.07), (s*(X-0.016), YB/2, H-0.09), walnuth, bevel=0.012, dens=0.9)
        tube([(s*(X-0.065), -0.16, 0.965), (s*(X-0.065), YB, 0.965)], 0.0165, brass, 16, dens=1.4)
        for k in range(5): y = -0.24-k*0.72; tube([(s*(X-0.002), y, 0.965), (s*(X-0.065), y, 0.965)], 0.009, brass, 10); lathe([(0.0001, 0), (0.026, 0), (0.024, 0.006), (0.0001, 0.008)], (s*(X-0.001), y, 0.965), brass, seg=20, rot=(0, -s*pi/2, 0))
        box((X-OX, 0.05, H), (s*(OX+X)/2, 0.025, H/2), walnut, bevel=0, dens=1.3)
        for z, h in ((0.50, 0.66), (1.40, 0.90)): frame(s*(OX+X)/2, -0.008, z, 0.17, h, walnut, dens=1.4)
        box((0.030, 0.075, OZ), (s*(OX+0.006), 0.012, OZ/2), brass, bevel=0.006, dens=1.4)
    box((2*OX, 0.05, H-OZ), (0, 0.025, (H+OZ)/2), walnuth, bevel=0, dens=1.3); box((2*OX+0.04, 0.075, 0.030), (0, 0.012, OZ+0.006), brass, bevel=0.006, dens=1.4)
    # the dial over the gate: half a clock
    R, DZ = 0.215, 2.075; TAG[0] = 1
    q = [(0.0001, 0)]+[(R*math.cos(a), R*math.sin(a)) for a in np.linspace(0, pi, 40)]; o = new('dial', [(x, -0.020, DZ+z) for x, z in q], [[k, k+1, 0][::1] for k in range(1, 40)]); put(o, marb, None, 2.2); TAG[0] = 0
    tube([(R*math.cos(a), -0.022, DZ+R*math.sin(a)) for a in np.linspace(0, pi, 48)], 0.011, brass, 12, dens=1.6); tube([(-R-0.005, -0.022, DZ), (R+0.005, -0.022, DZ)], 0.011, brass, 12, dens=1.6)
    for k in range(13): a = pi*(k+0.5)/13; tube([((R-0.018)*math.cos(a), -0.0225, DZ+(R-0.018)*math.sin(a)), ((R-0.045)*math.cos(a), -0.0225, DZ+(R-0.045)*math.sin(a))], 0.0024, black, 6, dens=1.6)
    for s in (-1, 1): [tube(curve([(s*(R+0.012), -0.012, DZ+0.01), (s*(R+0.10), -0.012, DZ+0.06), (s*(R+0.21), -0.012, DZ+0.02), (s*(R+0.18), -0.012, DZ-0.03), (s*(R+0.13), -0.012, DZ-0.005)], 10), [0.009*(1-k/62) for k in range(41)], brass, 8, dens=1.3)]
    # the plate that carries the passenger's card, and the operator's crank
    q = len(STILL); box((0.150, 0.020, 0.42), (OX+0.155, -0.014, 1.22), brass, bevel=0.006, dens=1.6)
    for i in range(3):
        for j in range(8): lathe([(0.0001, 0.012), (0.012, 0.012), (0.0145, 0.008), (0.0145, 0), (0.017, -0.001), (0.0001, -0.002)], (OX+0.155+(i-1)*0.042, -0.026, 1.045+j*0.050), marb, seg=18, rot=(pi/2, 0, 0), dens=1.8)
    box((2*X, -YB, 0.05), (0, YB/2, H+0.025), plaster, bevel=0, dens=0.7); lathe([(0.0001, -0.10), (0.10, -0.085), (0.16, -0.045), (0.175, 0.0), (0.0001, 0.0)], (0, -1.15, H), glass, seg=40, dens=1.0); lathe([(0.17, 0.0), (0.19, -0.02), (0.20, 0.0)], (0, -1.15, H), brass, seg=40)
    # what moves: the needle, and one half of the folding gate, from its hinge at x = 0 to x = 1
    tube([(0, 0, -0.03), (0, 0, 0.165)], [0.0052, 0.0016], black, 10, 'needle'); lathe([(0.0001, 0.010), (0.012, 0.008), (0.015, 0), (0.0001, 0)], (0, 0, 0), brass, seg=20, rot=(pi/2, 0, 0), part='needle')
    n = 5; W = 1/n
    for k in range(n+1): box((0.020, 0.010, 1.86), (k*W, 0, 0.945), brass, bevel=0.003, part='gate')
    for k in range(n):
        for z in np.arange(0.06, 1.80, 0.31): [tube([(k*W, d, z+(0 if s > 0 else 0.31)), ((k+1)*W, d, z+(0.31 if s > 0 else 0))], 0.0052, brass, 6, 'gate') for s, d in ((1, 0.008), (-1, -0.008))]
    lamp('AREA', (0, -1.15, H-0.12), 46, 0.34, 0, to=(0, -1.15, 0)); lamp('POINT', (0, -1.15, H-0.25), 9, 0.08, 0)
    for g, dz in ((1, -1.30), (2, 0.0), (3, 1.30)): lamp('AREA', (0, 0.75, 1.10+dz), 42, 1.25, g, to=(0, -1, 1.10+dz*0.55), sizey=1.9)
    V = (((0, -3.15, 1.28), (0, 0.6, 1.22), None), ((0.3, -1.7, 1.75), (0, 0, 1.95), None)); SZ, G, EX = 1280, 4, {'dial': [0, -0.022, DZ, R], 'open': [OX, OZ], 'size': [X, H, YB]}
else:
    H, OX, OZ, X, Y0, Y1 = 3.5, 0.68, 2.08, 1.75, 0.44, 4.3
    # the shaft side: rough brick, the edge of the floor, a doorway
    for k in range(47):
        z = -0.78+k*0.0752
        if -0.36 < z < 0.03 or z > H-0.80: continue
        for j in range(15):
            x = -1.55+j*0.222+(0.111 if k % 2 else 0)
            if abs(x)-0.105 < OX+0.10 and 0 < z < OZ+0.14: continue
            box((0.212, 0.10, 0.066), (x, 0.21+rs.rand()*0.006, z), brick, bevel=0.004, seg=1, dens=0.45)
    for a, b, c in (((-1.6-OX-0.06)/2, 0.94, 0), ((1.6+OX+0.06)/2, 0.94, 0)): box((0.94, 0.20, OZ+0.10), (a, 0.33, (OZ+0.10)/2), mortar, bevel=0, dens=0.4)
    box((3.3, 0.20, H-OZ-0.44), (0, 0.33, OZ+0.09+(H-OZ-0.44)/2), mortar, bevel=0, dens=0.4); box((3.3, 0.22, 0.44), (0, 0.33, -0.60), mortar, bevel=0, dens=0.4)
    box((3.4, 0.30, 0.36), (0, 0.29, -0.18), concrete, bevel=0.012, dens=0.9); box((3.4, 0.05, 0.05), (0, 0.145, -0.03), steel, bevel=0.006, dens=1.0); box((3.4, 0.05, 0.05), (0, 0.145, -0.335), steel, bevel=0.006, dens=1.0)
    for s in (-1, 1): box((0.055, 0.075, H), (s*1.20, 0.10, H/2-0.8), steel, bevel=0.004, dens=0.7)
    for s in (-1, 1): box((0.16, 0.32, OZ+0.08), (s*(OX+0.075), 0.31, (OZ+0.08)/2), marb, bevel=0.012, dens=1.2)
    box((2*OX+0.36, 0.32, 0.16), (0, 0.31, OZ+0.08), marb, bevel=0.012, dens=1.2); box((2*OX, 0.32, 0.02), (0, 0.31, 0.001), brass, bevel=0.004, dens=1.2)
    # the corridor
    n = 9; a = 2*X/n
    for i in range(n):
        for j in range(10): box((a-0.002, a-0.002, 0.02), (-X+a*(i+0.5), Y0+a*(j+0.5), -0.010), marb if (i+j) % 2 else marbd, bevel=0.0012, seg=1, dens=1.0)
    box((1.02, 3.3, 0.012), (0, 2.45, 0.006), carpet, bevel=0.004, dens=0.9); [box((0.045, 3.3, 0.0135), (s*0.44, 2.45, 0.0065), trim, bevel=0, dens=0.9) for s in (-1, 1)]
    ZC = 2.78; box((2*X+0.1, Y1-Y0+0.1, 0.05), (0, (Y0+Y1)/2, ZC+0.025), plaster, bevel=0, dens=0.6)
    for s in (-1, 1):
        box((0.06, Y1-Y0, ZC), (s*(X+0.03), (Y0+Y1)/2, ZC/2), cream, bevel=0, dens=0.7); box((0.035, Y1-Y0, 0.98), (s*(X-0.012), (Y0+Y1)/2, 0.49), green, bevel=0, dens=0.7); box((0.06, Y1-Y0, 0.05), (s*(X-0.02), (Y0+Y1)/2, 1.0), walnuth, bevel=0.014, dens=0.8); box((0.05, Y1-Y0, 0.15), (s*(X-0.024), (Y0+Y1)/2, 0.075), walnuth, bevel=0.012, dens=0.8); box((0.09, Y1-Y0, 0.10), (s*(X-0.03), (Y0+Y1)/2, ZC-0.05), plaster, bevel=0.03, seg=3, dens=0.7)
        for k in range(4): frame(Y0+0.55+k*0.92, s*(X-0.030), 0.55, 0.66, 0.62, green, plane='x', dens=0.8)
        box((X-OX-0.1, 0.05, ZC), (s*(X+OX+0.1)/2, Y0+0.02, ZC/2), cream, bevel=0, dens=0.5)
    box((2*X, 0.05, ZC-OZ-0.1), (0, Y0+0.02, (ZC+OZ+0.1)/2), cream, bevel=0, dens=0.5)
    box((2*X, 0.06, ZC), (0, Y1+0.03, ZC/2), cream, bevel=0, dens=0.9); box((2*X, 0.09, 0.10), (0, Y1-0.03, ZC-0.05), plaster, bevel=0.03, seg=3, dens=0.8)
    for s in (-1, 1): box((X-0.78, 0.035, 0.98), (s*(X+0.78)/2, Y1-0.012, 0.49), green, bevel=0, dens=0.9); box((X-0.78, 0.06, 0.05), (s*(X+0.78)/2, Y1-0.02, 1.0), walnuth, bevel=0.014, dens=0.9); frame(s*(X+0.78)/2, Y1-0.030, 0.55, 0.62, 0.62, green, dens=0.9)
    # double doors with milky glass, light behind them
    for s in (-1, 1):
        box((0.09, 0.09, 2.18), (s*0.80, Y1-0.03, 1.09), walnut, bevel=0.016, dens=1.0); box((0.72, 0.045, 0.62), (s*0.375, Y1-0.02, 0.33), walnut, bevel=0.004, dens=1.0); frame(s*0.375, Y1-0.045, 0.34, 0.46, 0.36, walnut, dens=1.0)
        box((0.72, 0.045, 0.14), (s*0.375, Y1-0.02, 2.04), walnuth, bevel=0.004, dens=1.0); [box((0.13, 0.045, 1.36), (s*0.375+o*0.295, Y1-0.02, 1.30), walnut, bevel=0.004, dens=1.0) for o in (-1, 1)]
        tube([(s*0.10, Y1-0.075, 0.92), (s*0.10, Y1-0.075, 1.24)], 0.010, brass, 12); TAG[0] = 2; box((0.47, 0.012, 1.36), (s*0.375, Y1-0.015, 1.31), glass, bevel=0, dens=1.2); TAG[0] = 0
    box((1.78, 0.10, 0.10), (0, Y1-0.03, 2.22), walnuth, bevel=0.016, dens=1.0); box((0.50, 0.03, 0.27), (0, Y1-0.03, 2.47), brass, bevel=0.010, dens=1.2)
    # lamps on the wall and one from the ceiling
    for s in (-1, 1):
        lathe([(0.0001, 0), (0.060, 0), (0.055, 0.012), (0.018, 0.022), (0.0001, 0.024)], (s*1.24, Y1, 1.62), brass, seg=28, rot=(pi/2, 0, 0)); tube(curve([(s*1.24, Y1-0.02, 1.62), (s*1.24, Y1-0.10, 1.57), (s*1.24, Y1-0.14, 1.66)], 10), 0.009, brass, 10); lathe([(0.035, 0), (0.085, 0.16), (0.083, 0.16), (0.033, 0.002)], (s*1.24, Y1-0.14, 1.68), glass, seg=36, part='shade', cap=False)
    tube([(0, 2.15, ZC), (0, 2.15, ZC-0.30)], 0.008, brass, 10); lathe([(0.0001, 0), (0.055, 0), (0.045, -0.018), (0.0001, -0.02)], (0, 2.15, ZC), brass, seg=28); lathe([(0.012, 0.09), (0.05, 0.075), (0.150, 0.02), (0.170, -0.045), (0.150, -0.11), (0.09, -0.155), (0.0001, -0.17)], (0, 2.15, ZC-0.38), glass, seg=44, part='shade')
    # a palm, a chair, a picture on each side
    lathe([(0.0001, 0), (0.13, 0), (0.15, 0.03), (0.20, 0.20), (0.215, 0.36), (0.225, 0.38), (0.20, 0.385), (0.185, 0.34), (0.0001, 0.33)], (-1.30, 3.55, 0), pot, seg=44, dens=1.2)
    for k in range(17):
        a, l, u = rs.rand()*6.28, 0.62+rs.rand()*0.5, 0.75+rs.rand()*0.7; e = lambda t, a=a, l=l, u=u: Vector((-1.30+math.cos(a)*l*t**1.2, 3.55+math.sin(a)*l*t**1.2, 0.33+u*(1.55*t-0.78*t*t*(1+0.5*l))))
        w = lambda v, a=a: Vector((-math.sin(a), math.cos(a), 0))*v
        sheet(lambda q, v, e=e, w=w: e(q)+w((v-0.5)*0.115*math.sin(pi*min(1, q*0.93+0.06))**0.7)+Vector((0, 0, -0.030*abs(v-0.5)*2*math.sin(pi*q))), 16, 5, leaf, dens=0.8)
    q = len(STILL)
    box((0.50, 0.48, 0.08), (0, 0, 0.45), carpet, bevel=0.03, seg=3); box((0.52, 0.50, 0.05), (0, 0, 0.395), walnuth, bevel=0.01); [lathe([(0.0001, 0), (0.014, 0), (0.024, 0.36), (0.0001, 0.37)], (sx*0.22, sy*0.21, 0), walnut, seg=16) for sx in (-1, 1) for sy in (-1, 1)]; box((0.46, 0.05, 0.44), (0, 0.23, 0.76), carpet, (-0.12, 0, 0), 0.022, 3); [tube([(s*0.245, 0.21, 0.38), (s*0.245, 0.275, 1.04)], 0.018, walnut, 12) for s in (-1, 1)]; tube(curve([(-0.245, 0.275, 1.04), (0, 0.285, 1.10), (0.245, 0.275, 1.04)], 10), 0.020, walnut, 12)
    for o in STILL[q:]: o.data.transform(Matrix.Translation((1.34, 3.30, 0))@Matrix.Rotation(-0.95, 4, 'Z'))
    for s in (-1, 1): frame(1.7, s*(X-0.012), 1.72, 0.52, 0.66, brass, plane='x', t=0.045, d=0.026, dens=1.0); box((0.008, 0.50, 0.64), (s*(X-0.006), 1.7, 1.72), marbd, bevel=0, dens=0.9)
    for s in (-1, 1): lamp('POINT', (s*1.24, Y1-0.16, 1.80), 11, 0.05, 0)
    lamp('POINT', (0, 2.15, ZC-0.46), 34, 0.10, 0); lamp('AREA', (0, Y1-0.06, 1.35), 10, 1.0, 0, to=(0, 0, 0.9), sizey=1.3); lamp('AREA', (0, 0.06, 1.05), 26, 1.2, 1, to=(0, 4, 0.6), sizey=1.8)
    for o in MOVE['shade']: o.visible_shadow = False
    V = (((0, -3.15, 1.28), (0, 0.6, 1.22), None), ((0.35, 0.7, 1.6), (-0.3, 4.2, 1.2), None)); SZ, G, EX = 1280, 2, {'storey': H, 'plate': [0, Y1-0.047, 2.47], 'edge': [0, 0.137, -0.18], 'open': [OX, OZ]}
if HOW == 'look':
    for i, (e, t, g) in enumerate(V): look(f'{OUT}/{PART}-{i}.jpg', e, t, on=g, samples=int(40*Q), w=860, h=484)
else:
    for k in MOVE: [setattr(o, 'hide_render', True) for o in MOVE[k]]
    finish(OUT, PART, G, int(SZ*min(1, Q)), int(56*Q), int(1792*min(1, Q)), EX)
