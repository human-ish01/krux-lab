# ENIAC's room at the Moore School, about 1946.   python eniac.py OUT_DIR room|panel look|bake [quality]
#   room:  the walls, the lamps, the card reader, the card punch, a table. The panels are plain boxes here, for their shadows only.
#   panel: two panels side by side, lit where they stand. The page repeats this pair along the walls.
#   lights: 0 the ceiling lamps, 1 the glow of the little neon lamps, 2 the work lamp over the table
# Sizes from the record: 40 panels, each about 2 feet wide, 8 feet tall, 3 feet deep, along three walls.
# Not to the record: where each switch sits. The layout keeps the order (lamps on top, switches, then plugs and trunk lines).
import sys
OUT, WHAT, HOW = sys.argv[1:4]; Q = float(sys.argv[4]) if len(sys.argv) > 4 else 1
sys.argv = [sys.argv[0], OUT, HOW]
from stage import *
fresh(); rs = np.random.RandomState(1946); PI = math.pi
W, DP, HT = 0.61, 0.86, 2.44          # one panel
X, YB, YF, H = 4.75, 5.6, -7.6, 3.7   # the room
FX, FY = 3.45, 4.55                   # where the fronts of the panels stand

black = mat('black', (0.030, 0.031, 0.033), (0.018, 0.019, 0.021), rough=0.46, metal=0.25, scale=7, dirt=0.25, fine=0.3, dirtc=(0.05, 0.045, 0.04))
plate = mat('plate', (0.045, 0.046, 0.048), (0.030, 0.031, 0.033), rough=0.4, metal=0.35, scale=9, fine=0.2)
steel = mat('steel', (0.34, 0.34, 0.34), (0.24, 0.24, 0.25), rough=0.3, metal=0.9, scale=7, dirt=0.25, fine=0.15)
chrome = mat('chrome', (0.6, 0.6, 0.6), rough=0.16, metal=1, scale=7, fine=0.05)
bake_ = mat('bakelite', (0.022, 0.014, 0.011), (0.012, 0.008, 0.007), rough=0.24, scale=12)
white = mat('white', (0.62, 0.60, 0.54), rough=0.5, scale=9, fine=0.05)
brass = mat('brass', (0.52, 0.36, 0.14), rough=0.32, metal=1, scale=9)
wall = mat('wall', (0.40, 0.38, 0.32), (0.33, 0.31, 0.26), rough=0.92, scale=0.8, dirt=0.3, fine=0.08, dirtc=(0.12, 0.1, 0.075))
dado = mat('dado', (0.13, 0.155, 0.13), (0.10, 0.125, 0.105), rough=0.55, scale=1.1, dirt=0.4, fine=0.08)
ceil = mat('ceil', (0.46, 0.44, 0.39), (0.38, 0.36, 0.31), rough=0.95, scale=1, dirt=0.3, fine=0.05)
floor = mat('floor', (0.088, 0.052, 0.031), (0.070, 0.040, 0.024), rough=0.36, kind='wood', scale=3.4, stretch=(5, 0.22, 1), dirt=0.4, fine=0.16)
wood = mat('wood', (0.21, 0.115, 0.05), (0.12, 0.06, 0.025), rough=0.42, kind='wood', scale=4, stretch=(0.35, 3, 3), dirt=0.15, fine=0.2)
grey = mat('grey', (0.115, 0.120, 0.120), (0.085, 0.090, 0.092), rough=0.42, metal=0.35, scale=5, dirt=0.3, fine=0.2)
manila = mat('manila', (0.60, 0.50, 0.32), (0.55, 0.45, 0.28), rough=0.9, scale=9, fine=0.06)
paper = mat('paper', (0.64, 0.61, 0.52), rough=0.95, scale=6, fine=0.05)
green = mat('green', (0.02, 0.085, 0.055), rough=0.28, metal=0.2, scale=8)
rubber = mat('rubber', (0.016, 0.016, 0.017), rough=0.65, scale=9); red = mat('red', (0.36, 0.03, 0.02), rough=0.4, scale=9)

def lampshade(x, y, z=2.95):
    cyl(0.008, H-z-0.1, (x, y, z+0.1+(H-z-0.1)/2), black, seg=8, dens=0.6); lathe([(0.0001, 0), (0.06, 0), (0.05, -0.03), (0.0001, -0.03)], (x, y, H), black, seg=20)
    lathe([(0.03, 0.12), (0.05, 0.10), (0.07, 0.06), (0.21, 0.0), (0.215, -0.02), (0.205, -0.018), (0.06, 0.05), (0.0001, 0.055)], (x, y, z), green, seg=36, dens=1.2)
CEIL = [(x, y) for y in (3.0, 0.2, -2.6, -5.4) for x in (-1.55, 1.55)]
def lights():
    for x, y in CEIL: lamp('SPOT', (x, y, 2.98), 330, 0.09, 0, to=(x, y, 0), spot=math.radians(150), blend=0.5)
    # the ceiling catches a little light too, or it would be a black lid
    for y in (2.4, -3): lamp('AREA', (0, y, 1.0), 26, 4.5, 0, to=(0, y, 4))
    for s in (-1, 1): lamp('AREA', (s*(FX-0.05), -1.0, 1.95), 13, 0.4, 1, to=(0, -1.0, 1.6), sizey=9)
    lamp('AREA', (0, FY-0.05, 1.95), 8, 4.6, 1, to=(0, 0, 1.6), sizey=0.4)
    lamp('SPOT', (0.45, -1.55, 1.36), 26, 0.04, 2, to=(0.12, -1.72, 0.76), spot=math.radians(110), blend=0.35)
def rows():  # (x, y, turn) of every pair of panels: 4 on the back wall, 8 on each side, 40 panels in all
    out = [(-1.5*2*W+k*2*W, FY, 0) for k in range(4)]
    for k in range(8): y = FY-0.75-W-k*2*W; out += [(-FX, y, PI/2), (FX, y, -PI/2)]
    return out
def place(objs, x, y, turn):
    for o in objs: o.data.transform(Matrix.Translation((x, y, 0))@Matrix.Rotation(turn, 4, 'Z'))

if WHAT == 'room':
    L = YB-YF; my = (YB+YF)/2
    box((2*X, L, 0.06), (0, my, -0.03), floor, bevel=0, dens=1.5); box((2*X, L, 0.06), (0, my, H+0.03), ceil, bevel=0, dens=0.45)
    for s in (-1, 1): box((0.1, L, H-1.2), (s*(X+0.05), my, 1.2+(H-1.2)/2), wall, bevel=0, dens=0.5); box((0.1, L, 1.2), (s*(X+0.05), my, 0.6), dado, bevel=0, dens=0.3)
    for y, d in ((YB+0.05, 0.7), (YF-0.05, 0.45)): box((2*X, 0.1, H-1.2), (0, y, 1.2+(H-1.2)/2), wall, bevel=0, dens=d); box((2*X, 0.1, 1.2), (0, y, 0.6), dado, bevel=0, dens=d*0.6)
    for y in (4.4, 1.6, -1.2, -4.0, -6.8): box((2*X, 0.26, 0.3), (0, y, H-0.15), ceil, bevel=0.01, dens=0.45)
    for x in (-2.9, 2.9): cyl(0.05, L, (x, my, H-0.42), steel, rot=(PI/2, 0, 0), seg=16, dens=0.5)
    for x, y in CEIL: lampshade(x, y)
    # the panels, as plain boxes: they throw shadows and bounce light, the page puts the real ones on top
    q = len(STILL)
    for x, y, t in rows():
        o = box((2*W-0.004, DP-0.04, HT-0.02), (0, DP/2+0.03, HT/2), black, bevel=0, dens=0.12); place([o], x, y, t)
    # hot air goes out through the roof of every row
    for s in (-1, 1): box((0.5, 9.6, 0.34), (s*(FX+0.5), -0.95, HT+0.17), grey, bevel=0.02, dens=0.4)
    box((4.9, 0.5, 0.34), (0, FY+0.45, HT+0.17), grey, bevel=0.02, dens=0.5)

    # ---- the card reader (left) and the card punch (right). They face the door.
    def cabinet(x, y, w, d, h, legs=0.16):
        a = len(STILL); box((w, d, h-legs), (0, 0, legs+(h-legs)/2), grey, bevel=0.02, seg=3, dens=1.8); box((w-0.08, 0.012, h-legs-0.22), (0, -d/2-0.004, legs+(h-legs)/2-0.05), black, bevel=0.006, dens=1.6)
        for sx in (-1, 1):
            for sy in (-1, 1): cyl(0.02, legs, (sx*(w/2-0.06), sy*(d/2-0.06), legs/2), steel, seg=14)
            cyl(0.008, 0.16, (sx*0.05, -d/2-0.035, 0.62), chrome, seg=12)
            for z in (0.55, 0.69): cyl(0.006, 0.035, (sx*0.05, -d/2-0.018, z), chrome, rot=(PI/2, 0, 0), seg=10)
        box((0.16, 0.006, 0.05), (0, -d/2-0.012, h-0.22), brass, bevel=0.002, dens=2); return a
    a = cabinet(0, 0, 0.92, 0.62, 0.98)
    # a slanted feed bed, a hopper full of cards, two rollers, a stacker
    box((0.80, 0.52, 0.05), (0, 0, 1.00), steel, bevel=0.012, seg=3, dens=2.4); box((0.26, 0.30, 0.24), (0.24, 0.05, 1.14), grey, bevel=0.03, seg=4, dens=2)
    for y in (-0.10, 0.20): box((0.235, 0.012, 0.30), (-0.2, y, 1.17), steel, bevel=0.003, dens=1.8)
    box((0.012, 0.10, 0.30), (-0.32, 0.16, 1.17), steel, bevel=0.003); box((0.19, 0.084, 0.16), (-0.2, 0.05, 1.12), manila, bevel=0.001, dens=2.4)
    for k in range(16): box((0.187, 0.083, 0.0012), (-0.2+rs.randn()*0.0012, 0.05+rs.randn()*0.0012, 1.203+k*0.0022), manila, (0, 0, rs.randn()*0.006), 0.0002, dens=2)
    for x in (0.03, 0.075): cyl(0.017, 0.24, (x, 0.05, 1.05), rubber if x < 0.05 else chrome, rot=(PI/2, 0, 0), seg=24)
    for k, c in enumerate((red, bake_, white)): cyl(0.014, 0.02, (0.16+k*0.05, -0.27, 1.035), c, seg=20, dens=2)
    tube(curve([(0.36, 0.26, 0.4), (0.36, 0.42, 0.3), (0.42, 0.7, 0.03), (0.6, 1.4, 0.02), (0.7, 2.6, 0.02), (0.5, 3.3, 0.02)], 10), 0.02, rubber, 10, dens=0.8)
    place(STILL[a:], -1.35, 0.35, 0.10)
    a = cabinet(0, 0, 0.98, 0.62, 0.92)
    box((0.42, 0.50, 0.30), (0.24, 0, 1.07), grey, bevel=0.035, seg=4, dens=2); box((0.012, 0.21, 0.02), (0.027, -0.02, 1.02), black, bevel=0.002, dens=1.5)
    box((0.44, 0.40, 0.03), (-0.24, 0, 0.935), steel, bevel=0.01, seg=3, dens=2.4); box((0.02, 0.24, 0.10), (-0.40, -0.02, 0.99), chrome, bevel=0.006, dens=1.6)
    for k in range(5): box((0.187, 0.083, 0.0012), (-0.28+rs.randn()*0.002, -0.02+rs.randn()*0.002, 0.952+k*0.0016), manila, (0, 0, rs.randn()*0.012), 0.0002, dens=2.4)
    cyl(0.055, 0.03, (0.46, -0.02, 1.08), bake_, rot=(0, PI/2, 0), seg=30, dens=1.8); cyl(0.008, 0.05, (0.485, 0.02, 1.08), chrome, rot=(0, PI/2, 0), seg=12)
    for k, c in enumerate((white, red)): cyl(0.014, 0.02, (0.12+k*0.06, -0.255, 1.10), c, rot=(PI/2, 0, 0), seg=20, dens=2)
    tube(curve([(-0.30, 0.26, 0.4), (-0.30, 0.42, 0.3), (-0.38, 0.8, 0.03), (-0.5, 1.6, 0.02), (-0.45, 2.7, 0.02), (-0.3, 3.3, 0.02)], 10), 0.02, rubber, 10, dens=0.8)
    place(STILL[a:], 1.35, 0.35, -0.10)
    # ---- a work table: a green lamp, a pile of cards, a sheet of sums
    T = 0.76; a = len(STILL); box((1.35, 0.72, 0.035), (0, 0, T-0.0175), wood, bevel=0.008, seg=3, dens=3.2); box((1.22, 0.60, 0.07), (0, 0, T-0.07), wood, bevel=0.004, dens=0.8)
    for sx in (-1, 1):
        for sy in (-1, 1): box((0.055, 0.055, T-0.1), (sx*0.58, sy*0.27, (T-0.1)/2), wood, bevel=0.008, dens=0.9)
    lathe([(0.0001, 0), (0.075, 0), (0.078, 0.008), (0.06, 0.02), (0.014, 0.03), (0.009, 0.05), (0.009, 0.44), (0.0001, 0.44)], (0.50, 0.2, T), brass, seg=36, dens=1.8)
    tube(curve([(0.50, 0.2, T+0.43), (0.49, 0.19, T+0.52), (0.40, 0.13, T+0.60), (0.30, 0.07, T+0.60)], 8), 0.007, brass, 10)
    lathe([(0.02, 0.06), (0.05, 0.05), (0.12, 0.0), (0.123, -0.008), (0.114, -0.004), (0.045, 0.04), (0.0001, 0.042)], (0.30, 0.07, T+0.545), green, seg=40, rot=(0.1, -0.16, 0), dens=1.6)
    box((0.19, 0.0835, 0.05), (-0.42, 0.12, T+0.025), manila, (0, 0, 0.12), 0.0006, dens=2.6)
    for k in range(10): box((0.187, 0.083, 0.0012), (-0.42+rs.randn()*0.002, 0.12+rs.randn()*0.002, T+0.051+k*0.0016), manila, (0, 0, 0.12+rs.randn()*0.015), 0.0002, dens=2.4)
    for r, dx in ((0.12, 0), (-0.05, 0.03)): box((0.21, 0.28, 0.0012), (-0.36+dx, -0.17, T+0.001+0.0015*(dx > 0)), paper, (0, 0, r), 0.0003, dens=2.6)
    cyl(0.0036, 0.17, (-0.25, -0.13, T+0.007), mat('pencil', (0.55, 0.33, 0.03), rough=0.4, scale=30), seg=6, rot=(PI/2, 0, 0.6), dens=2)
    place(STILL[a:], 0, -1.75, 0)
    # a round stool, pushed back
    lathe([(0.0001, 0), (0.16, 0), (0.17, 0.012), (0.165, 0.03), (0.0001, 0.034)], (-0.75, -2.5, 0.56), wood, seg=36, dens=1.2)
    for k in range(4): b = PI/4+k*PI/2; tube([(-0.75+0.10*math.cos(b), -2.5+0.10*math.sin(b), 0.56), (-0.75+0.19*math.cos(b), -2.5+0.19*math.sin(b), 0)], 0.013, wood, 10)
    # ---- a function table: a frame on wheels, covered with switches that hold numbers
    a = len(STILL); box((1.7, 0.09, 1.25), (0, 0, 1.15), black, bevel=0.01, dens=1.1)
    for i in range(24):
        for j in range(16): lathe([(0.015, 0), (0.013, 0.016), (0.0001, 0.017)], (-0.78+i*0.0678, -0.046, 0.62+j*0.071), bake_ if (i//4) % 2 else rubber, seg=8, rot=(PI/2, 0, 0), dens=0.8)
    for s in (-1, 1):
        box((0.06, 0.07, 1.8), (s*0.86, 0, 0.98), steel, bevel=0.006); box((0.06, 0.62, 0.05), (s*0.86, 0, 0.11), steel, bevel=0.006)
        for t in (-1, 1): cyl(0.04, 0.03, (s*0.86, t*0.27, 0.04), rubber, rot=(0, PI/2, 0), seg=20)
    place(STILL[a:], -1.75, -4.1, 0.35)
    # the trunk lines: long flat trays that carry the beats from panel to panel
    for k, z in enumerate((0.50, 0.555, 0.61)):
        d = 0.05
        for s in (-1, 1): box((d, 8*2*W, 0.036), (s*(FX-0.045), FY-0.75-8*W, z), steel if k == 1 else grey, bevel=0.004, dens=0.9)
        box((8*W, d, 0.036), (0, FY-0.045, z), steel if k == 1 else grey, bevel=0.004, dens=1.2)
    lights()
    if HOW == 'look':
        for i, (e, t, l, g) in enumerate((((0.1, -7.0, 1.75), (0, 3, 1.35), 48, [0, 1]), ((0.0, -2.75, 1.5), (0.0, -1.7, 0.78), 44, [0, 2]), ((-1.1, -1.35, 1.65), (-1.35, 0.4, 1.05), 44, [0, 2]), ((1.1, -1.35, 1.65), (1.35, 0.4, 1.0), 44, [0]))): look(f'{OUT}/room-{i}.jpg', e, t, 860, 484, l, int(32*Q), on=g)
    else: finish(OUT, 'room', 3, int(2048*min(1, Q)), max(2, int(26*Q)), int(2048*min(1, Q)), {'panels': [[round(float(c), 4) for c in r] for r in rows()], 'front': [FX, FY], 'pair': 2*W, 'table': [0, -1.75, T], 'reader': [-1.35, 0.35, 0.10], 'punch': [1.35, 0.35, -0.10], 'work': [0.30, -1.68, T+0.52]})
else:
    # ---- two panels, front at y = 0, facing -y
    for s in (-1, 1):
        c = s*W/2; w = W-0.012
        box((w, 0.05, HT-0.14), (c, 0.03, 0.12+(HT-0.14)/2), black, bevel=0.008, seg=2, dens=1.0); box((w, 0.03, 0.12), (c, 0.05, 0.06), rubber, bevel=0.003, dens=0.5)
        # the lamp window: ten columns of ten. The lamps themselves belong to the page
        box((0.50, 0.012, 0.56), (c, 0.0, 1.93), plate, bevel=0.005, dens=1.7)
        for u in (-1, 1): box((0.012, 0.022, 0.58), (c+u*0.253, -0.003, 1.93), steel, bevel=0.002); box((0.518, 0.022, 0.012), (c, -0.003, 1.93+u*0.286), steel, bevel=0.002)
        for i in range(10):
            for j in range(10): lathe([(0.0125, 0), (0.0125, 0.006), (0.0095, 0.006), (0.009, 0.001)], (c-0.207+i*0.046, -0.006, 1.93-0.225+j*0.05), steel, seg=8, rot=(PI/2, 0, 0), dens=0.6, cap=False)
        for k in range(7): box((0.44, 0.012, 0.008), (c, -0.001, 2.27+k*0.018), rubber, (0.5, 0, 0), 0.001, dens=0.5)
        # switches, with their little white scales
        for j, z in enumerate((1.50, 1.34, 1.18)):
            box((0.53, 0.006, 0.13), (c, 0.002, z), plate, bevel=0.002, dens=1.2)
            for i in range(6 if s < 0 or j else 4):
                x = c-0.215+i*(0.086 if s < 0 or j else 0.143); a = rs.randint(-3, 4)*0.45
                cyl(0.031, 0.003, (x, -0.002, z), white, rot=(PI/2, 0, 0), seg=18, dens=1.3); lathe([(0.021, 0), (0.020, 0.018), (0.017, 0.022), (0.0001, 0.022)], (x, -0.003, z), bake_, seg=14, rot=(PI/2, 0, 0), dens=1.2)
                box((0.006, 0.012, 0.034), (x, -0.027, z), bake_, (0, a, 0), 0.002, dens=1); box((0.0025, 0.002, 0.013), (x+0.012*math.sin(a), -0.034, z+0.012*math.cos(a)), white, (0, a, 0), 0, dens=1)
        # plugs: two rows of round sockets, and one row of small holes
        for z, n, r in ((0.98, 10, 0.013), (0.90, 10, 0.013), (0.80, 14, 0.008)):
            box((0.53, 0.006, 0.05), (c, 0.002, z), plate, bevel=0.002, dens=0.9)
            for i in range(n): lathe([(r, 0), (r, 0.007), (r*0.62, 0.007), (r*0.55, 0.0), (0.0001, 0.0)], (c-0.235+i*0.47/(n-1), -0.001, z), brass if n == 14 else steel, seg=10, rot=(PI/2, 0, 0), dens=0.7)
        box((0.15, 0.004, 0.035), (c, -0.001, 1.605), white, bevel=0.001, dens=1.4)
        for u in (-1, 1):
            for z in (0.22, 2.38, 1.63): cyl(0.007, 0.005, (c+u*0.27, 0.002, z), steel, rot=(PI/2, 0, 0), seg=8)
        box((0.50, 0.006, 0.24), (c, 0.002, 0.30), black, bevel=0.003, dens=0.7); cyl(0.007, 0.13, (c+0.19, -0.035, 0.30), chrome, seg=10); [cyl(0.005, 0.035, (c+0.19, -0.017, 0.30+u*0.055), chrome, rot=(PI/2, 0, 0), seg=8) for u in (-1, 1)]
    # cables from the sockets down to the trunk lines
    def cable(x0, z0, x1, z1, m, sag=0.1):
        tube(curve([(x0, -0.004, z0), (x0, -0.05, z0-0.005), (x0*0.7+x1*0.3, -0.10, min(z0, z1)-sag*0.2+0.06), (x1, -0.105, z1+0.05), (x1, -0.075, z1)], 6), 0.0065, m, 7, dens=0.8); cyl(0.011, 0.035, (x0, -0.02, z0), bake_, rot=(PI/2, 0, 0), seg=10)
        cyl(0.011, 0.03, (x1, -0.075, z1), bake_, rot=(PI/2, 0, 0), seg=10)
    for x0, z0, x1, z1 in ((-0.54, 0.98, -0.50, 0.61), (-0.43, 0.90, -0.46, 0.555), (-0.17, 0.98, -0.24, 0.61), (-0.12, 0.90, -0.07, 0.50), (0.17, 0.90, 0.10, 0.61), (0.28, 0.98, 0.33, 0.555), (0.49, 0.98, 0.44, 0.50), (0.54, 0.90, 0.57, 0.61)): cable(x0, z0, x1, z1, rubber if rs.rand() < 0.7 else bake_)
    # stand it on the left wall, half way, and light it there
    # still at the origin: turn the light round it instead
    x, y, t = rows()[4+2*3]
    P = Matrix.Rotation(-t, 4, 'Z')@Matrix.Translation((-x, -y, 0)); a = len(STILL)
    g = []
    L = YB-YF; my = (YB+YF)/2
    TAG[0] = 9
    for o in (box((2*X, L, 0.06), (0, my, -0.03), floor, bevel=0), box((2*X, L, 0.06), (0, my, H+0.03), ceil, bevel=0), box((0.1, L, H), (X, my, H/2), wall, bevel=0), box((2*X, 0.1, H), (0, YB, H/2), wall, bevel=0), box((2*X, 0.1, H), (0, YF, H/2), wall, bevel=0), box((0.05, 9.76, HT), (FX+0.1, FY-0.75-8*W, HT/2), black, bevel=0), box((0.05, 8*W, HT), (0, FY+0.1, HT/2), black, bevel=0)): g.append(o)
    for dy in (-1, 1): o = box((0.8, 4*W, HT), (-FX-0.43, y+dy*3*W, HT/2), black, bevel=0); g.append(o)
    for k, z in enumerate((0.50, 0.555, 0.61)): g.append(box((0.05, 8*W, 0.036), (-(FX-0.045), y, z), grey, bevel=0.004))
    for o in g: o.data.transform(P); STILL.remove(o)
    lights()
    for o in [q for q in bpy.context.scene.objects if q.type == 'LIGHT']: bpy.context.view_layer.update(); o.matrix_world = P@o.matrix_world
    if HOW == 'look':
        for i, (e, tt, l, gg) in enumerate((((0.7, -2.6, 1.7), (0, 0, 1.25), 52, [0, 1]), ((-0.5, -0.9, 1.5), (-0.25, 0, 1.45), 60, [0, 1]))): look(f'{OUT}/panel-{i}.jpg', e, tt, 860, 700, l, int(40*Q), on=gg)
    else: finish(OUT, 'panel', 3, int(1536*min(1, Q)), int(64*Q), int(2048*min(1, Q)), {'lamp': [0.207, 0.046, 1.705, 0.05], 'w': W})
