# The Manchester Baby in its lab, June 1948.   python baby.py OUT_DIR look|bake [quality]
#   lights: 0 the ceiling lamps, 1 the glow of the valves, 2 the green glow of the screen
# Sizes from the record: about 5.2 m long and 2.24 m tall, on open Post Office racks, about 550 valves,
# one small round screen to look at, and a block of push buttons and switches to key the dots in.
# Not to the record: where each chassis, valve and switch sits.
import sys
OUT, HOW = sys.argv[1:3]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1
from stage import *
fresh(); rs = np.random.RandomState(1948); PI = math.pi
X, YB, YF, H = 3.7, 2.75, -3.9, 3.1     # the room
FY, RW, RH, N = 2.0, 0.65, 2.24, 8       # the front of the racks, one rack's width and height, how many
SX, SZ = -RW/2, 1.52                     # the middle of the screen
BX, BZ = -RW/2, 1.13                     # the middle of the block of buttons

steel = mat('steel', (0.20, 0.20, 0.20), (0.13, 0.13, 0.14), rough=0.36, metal=0.9, scale=7, dirt=0.3, fine=0.2)
grey = mat('grey', (0.16, 0.17, 0.17), (0.11, 0.12, 0.12), rough=0.5, metal=0.4, scale=5, dirt=0.35, fine=0.2)
black = mat('black', (0.03, 0.03, 0.033), (0.018, 0.019, 0.021), rough=0.45, metal=0.2, scale=7, dirt=0.2, fine=0.3)
bake_ = mat('bakelite', (0.03, 0.018, 0.013), (0.015, 0.01, 0.008), rough=0.25, scale=12)
glass = mat('glass', (0.36, 0.37, 0.37), (0.24, 0.25, 0.25), rough=0.12, metal=0.75, scale=30, fine=0.05)
face = mat('face', (0.012, 0.02, 0.016), rough=0.08, metal=0.3, scale=9, fine=0.02)
white = mat('white', (0.62, 0.60, 0.54), rough=0.45, scale=9, fine=0.05)
red = mat('red', (0.36, 0.03, 0.02), rough=0.4, scale=9)
brass = mat('brass', (0.52, 0.36, 0.14), rough=0.32, metal=1, scale=9)
chrome = mat('chrome', (0.6, 0.6, 0.6), rough=0.16, metal=1, scale=7, fine=0.05)
rubber = mat('rubber', (0.02, 0.02, 0.022), rough=0.65, scale=9)
wire = [mat('wire%d' % k, c, rough=0.5, scale=9) for k, c in enumerate(((0.30, 0.04, 0.03), (0.42, 0.34, 0.08), (0.05, 0.12, 0.25), (0.05, 0.05, 0.05), (0.45, 0.43, 0.38)))]
wall = mat('wall', (0.42, 0.40, 0.33), (0.30, 0.28, 0.23), rough=0.9, scale=0.8, dirt=0.35, fine=0.1, dirtc=(0.12, 0.1, 0.075))
ceil = mat('ceil', (0.46, 0.44, 0.39), (0.38, 0.36, 0.31), rough=0.95, scale=1, dirt=0.3, fine=0.05)
floor = mat('floor', (0.10, 0.058, 0.034), (0.075, 0.043, 0.026), rough=0.4, kind='wood', scale=3.4, stretch=(5, 0.22, 1), dirt=0.45, fine=0.16)
wood = mat('wood', (0.21, 0.115, 0.05), (0.12, 0.06, 0.025), rough=0.42, kind='wood', scale=4, stretch=(0.35, 3, 3), dirt=0.15, fine=0.2)
paper = mat('paper', (0.64, 0.61, 0.52), rough=0.95, scale=6, fine=0.05)
green = mat('green', (0.02, 0.085, 0.055), rough=0.28, metal=0.2, scale=8)

VALVES = []
def valve(x, z, y=FY-0.012):  # a glass valve that sticks out of its chassis, towards the room
    cyl(0.0165, 0.016, (x, y-0.008, z), bake_, rot=(PI/2, 0, 0), seg=12, dens=0.7)
    lathe([(0.0145, 0), (0.0145, 0.045), (0.012, 0.056), (0.006, 0.062), (0.0001, 0.063)], (x, y-0.016, z), glass, seg=12, rot=(PI/2, 0, 0), dens=0.8)
    VALVES.append([round(x, 4), round(y-0.05, 4), round(z, 4)])
def rack(k):
    c = (k-(N-1)/2)*RW
    for s in (-1, 1): box((0.045, 0.06, RH), (c+s*(RW/2-0.025), FY+0.03, RH/2), grey, bevel=0.004, dens=0.7)
    box((RW, 0.4, 0.05), (c, FY+0.2, 0.025), grey, bevel=0.004, dens=0.5); box((RW, 0.07, 0.05), (c, FY+0.03, RH-0.025), grey, bevel=0.004, dens=0.6)
    z = 0.2
    while z < RH-0.32:
        h = float(rs.choice([0.2, 0.26, 0.3])); mid = z+h/2
        if k == 3 and 0.85 < mid < 1.8: z += h+0.02; continue      # the screen and the buttons live here
        box((RW-0.1, 0.012, h), (c, FY+0.01, mid), steel if rs.rand() < 0.75 else black, bevel=0.003, dens=1.0); box((RW-0.12, 0.3, 0.012), (c, FY+0.16, z+0.006), steel, bevel=0.002, dens=0.3)
        kind = rs.rand()
        if kind < 0.62:
            n = int(rs.choice([5, 6, 7])); rows_ = 2 if h > 0.22 else 1
            for j in range(rows_):
                for i in range(n): valve(c-0.21+i*0.42/(n-1), mid+(j-(rows_-1)/2)*0.11)
        elif kind < 0.85:   # a board of small parts
            for i in range(9):
                for j in range(int(h/0.05)-1): box((0.03, 0.012, 0.012), (c-0.2+i*0.05, FY-0.004, z+0.05+j*0.05), wire[rs.randint(5)] if rs.rand() < 0.8 else brass, bevel=0.003, dens=0.6)
        else:               # dials and knobs
            for i in range(3):
                cyl(0.045, 0.012, (c-0.17+i*0.17, FY-0.004, mid), chrome, rot=(PI/2, 0, 0), seg=24); cyl(0.039, 0.014, (c-0.17+i*0.17, FY-0.006, mid), white, rot=(PI/2, 0, 0), seg=24, dens=1.4)
                box((0.004, 0.003, 0.034), (c-0.17+i*0.17, FY-0.014, mid+0.008), black, (0, rs.uniform(-0.8, 0.8), 0), 0.001)
        # loose wires that hang from one chassis to the next
        for i in range(int(rs.randint(1, 4))):
            a = c+rs.uniform(-0.24, 0.24); b = c+rs.uniform(-0.24, 0.24)
            tube(curve([(a, FY+0.02, z+h), (a, FY-0.03, z+h+0.01), ((a+b)/2, FY-0.045, z+h+0.012-rs.uniform(0.02, 0.05)), (b, FY-0.03, z+h+0.025), (b, FY+0.02, z+h+0.03)], 5), 0.0035, wire[rs.randint(5)], 6, dens=0.6)
        z += h+0.02
for k in range(N): rack(k)
# the cable tray over the racks, and thick cables down to the floor
box((N*RW+0.2, 0.3, 0.04), (0, FY+0.2, RH+0.05), grey, bevel=0.004, dens=0.5)
for k in range(9): y = FY+0.08+k*0.028; tube(curve([(-N*RW/2+rs.uniform(0, 0.4), y, RH+0.085), (rs.uniform(-0.5, 0.5), y+rs.uniform(-0.02, 0.02), RH+0.09), (N*RW/2-rs.uniform(0, 0.4), y, RH+0.085)], 6), 0.012, rubber if k % 3 else wire[k % 5], 8, dens=0.5)

# ---- the screen: a small round tube in a metal front, with a hood over it
box((RW-0.1, 0.014, 0.42), (SX, FY+0.008, SZ), black, bevel=0.004, dens=1.6)
lathe([(0.112, 0.0), (0.112, 0.022), (0.094, 0.022), (0.09, 0.004), (0.0001, 0.004)], (SX, FY+0.001, SZ), grey, seg=48, rot=(PI/2, 0, 0), dens=1.8)
lathe([(0.0001, 0.012), (0.05, 0.010), (0.085, 0.004), (0.09, 0.0)], (SX, FY-0.003, SZ), face, seg=48, rot=(PI/2, 0, 0), dens=1.5)
for s in (-1, 1): cyl(0.012, 0.02, (SX+s*0.2, FY-0.01, SZ-0.17), bake_, rot=(PI/2, 0, 0), seg=16); cyl(0.006, 0.006, (SX+s*0.22, FY-0.001, SZ+0.18), chrome, rot=(PI/2, 0, 0), seg=10)
# three more tubes hold the memory. They sit in long metal cans, next door
for i, z in enumerate((1.75, 1.45, 1.15)):
    c = (2-(N-1)/2)*RW
    lathe([(0.105, 0.0), (0.105, 0.02), (0.09, 0.02), (0.088, 0.0)], (c, FY-0.002, z), steel, seg=36, rot=(PI/2, 0, 0), dens=1.2)
    lathe([(0.0001, 0.006), (0.088, 0.0)], (c, FY-0.004, z), black, seg=36, rot=(PI/2, 0, 0), dens=0.8)
# ---- the buttons: five rows of eight push buttons, then a row of switches
box((RW-0.1, 0.03, 0.40), (BX, FY-0.002, BZ-0.02), grey, bevel=0.006, dens=1.6)
for j in range(5):
    for i in range(8): cyl(0.0125, 0.016, (BX-0.1925+i*0.055, FY-0.022, BZ+0.11-j*0.047), (red if j == 0 else white if (i//4+j) % 2 else bake_), rot=(PI/2, 0, 0), seg=18, dens=1.6)
for i in range(8):
    x = BX-0.1925+i*0.055; cyl(0.009, 0.008, (x, FY-0.02, BZ-0.16), chrome, rot=(PI/2, 0, 0), seg=12); cyl(0.0035, 0.03, (x, FY-0.035, BZ-0.16+(0.006 if rs.rand() < 0.5 else -0.006)), chrome, rot=(PI/2+(0.4 if rs.rand() < 0.5 else -0.4), 0, 0), seg=8)
box((0.2, 0.004, 0.03), (BX, FY-0.019, BZ+0.16), white, bevel=0.001, dens=1.4)

# ---- the room
L = YB-YF; my = (YB+YF)/2
box((2*X, L, 0.06), (0, my, -0.03), floor, bevel=0, dens=1.4); box((2*X, L, 0.06), (0, my, H+0.03), ceil, bevel=0, dens=0.4)
for s in (-1, 1): box((0.1, L, H), (s*(X+0.05), my, H/2), wall, bevel=0, dens=0.5)
for y, d in ((YB+0.05, 0.6), (YF-0.05, 0.4)): box((2*X, 0.1, H), (0, y, H/2), wall, bevel=0, dens=d)
for x in (-1.6, 1.6): box((0.2, L, 0.24), (x, my, H-0.12), ceil, bevel=0.01, dens=0.4)
CEIL = [(-1.5, 0.6), (1.5, 0.6), (0, -1.9)]
for x, y in CEIL:
    cyl(0.008, H-2.6, (x, y, 2.6+(H-2.6)/2), black, seg=8, dens=0.6)
    lathe([(0.03, 0.12), (0.05, 0.10), (0.07, 0.06), (0.21, 0.0), (0.215, -0.02), (0.205, -0.018), (0.06, 0.05), (0.0001, 0.055)], (x, y, 2.5), green, seg=36, dens=1.2)
# a table with papers, and a stool in front of the buttons
T = 0.76; a = len(STILL); box((1.3, 0.7, 0.035), (0, 0, T-0.0175), wood, bevel=0.008, seg=3, dens=3); box((1.18, 0.58, 0.07), (0, 0, T-0.07), wood, bevel=0.004, dens=0.8)
for sx in (-1, 1):
    for sy in (-1, 1): box((0.055, 0.055, T-0.1), (sx*0.56, sy*0.26, (T-0.1)/2), wood, bevel=0.008, dens=0.9)
for r, dx, dy in ((0.12, -0.3, 0.05), (-0.2, -0.1, -0.08), (0.4, 0.25, 0.1)): box((0.21, 0.28, 0.0012), (dx, dy, T+0.001+0.001*abs(dx)), paper, (0, 0, r), 0.0003, dens=2.6)
cyl(0.0036, 0.17, (0.05, -0.2, T+0.007), mat('pencil', (0.55, 0.33, 0.03), rough=0.4, scale=30), seg=6, rot=(PI/2, 0, 0.6), dens=2)
for o in STILL[a:]: o.data.transform(Matrix.Translation((2.1, -1.4, 0))@Matrix.Rotation(-0.5, 4, 'Z'))
lathe([(0.0001, 0), (0.16, 0), (0.17, 0.012), (0.165, 0.03), (0.0001, 0.034)], (SX+0.1, 1.2, 0.6), wood, seg=36, dens=1.2)
for k in range(4): b = PI/4+k*PI/2; tube([(SX+0.1+0.10*math.cos(b), 1.2+0.10*math.sin(b), 0.6), (SX+0.1+0.19*math.cos(b), 1.2+0.19*math.sin(b), 0)], 0.013, wood, 10)

for x, y in CEIL: lamp('SPOT', (x, y, 2.52), 300, 0.09, 0, to=(x, y, 0), spot=math.radians(150), blend=0.5)
lamp('AREA', (0, -0.5, 1.0), 22, 4, 0, to=(0, -0.5, 4))
lamp('AREA', (0, FY-0.12, 1.2), 70, N*RW, 1, to=(0, -3, 1.3), sizey=1.9)
lamp('AREA', (SX, FY-0.03, SZ), 4, 0.16, 2, to=(SX, -3, SZ))
if HOW == 'look':
    for i, (e, t, l, g) in enumerate((((0.4, -3.7, 1.7), (0, 2, 1.25), 52, [0, 1, 2]), ((SX+0.15, 0.9, 1.5), (SX, FY, 1.33), 50, [0, 1, 2]), ((1.6, 0.6, 1.5), (0.6, FY, 1.3), 50, [0, 1]), ((0.4, -3.7, 1.7), (0, 2, 1.25), 52, [1, 2]))): look(f'{OUT}/baby-{i}.jpg', e, t, 860, 484, l, int(32*Q), on=g)
else: finish(OUT, 'baby', 3, int(2048*min(1, Q)), max(2, int(26*Q)), int(2048*min(1, Q)), {'front': FY, 'screen': [SX, FY-0.016, SZ, 0.082], 'buttons': [BX, FY-0.03, BZ], 'valves': VALVES, 'racks': [N, RW, RH]})
