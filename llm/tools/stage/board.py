# The wall where the maths gets proved: a detective's board, late at night.   python board.py OUT_DIR [look|bake|pack] [quality]
#   lights: 0 the brass lamp over the board (the page adds a real one, for shadows), 1 the street, through the blinds, 2 the green lamp on the desk
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1
fresh(); rs = np.random.RandomState(11)
wallp = mat('wallp', (0.105, 0.122, 0.112), (0.078, 0.094, 0.088), rough=0.92, scale=1.0, dirt=0.5, fine=0.14, dirtc=(0.04, 0.034, 0.024))
panel = mat('panel', (0.105, 0.050, 0.024), (0.055, 0.025, 0.012), rough=0.42, kind='wood', scale=3, stretch=(0.35, 3, 0.35), dirt=0.25, fine=0.2)
oak = mat('oak', (0.26, 0.140, 0.062), (0.15, 0.073, 0.030), rough=0.4, kind='wood', scale=4, stretch=(0.4, 3, 3), dirt=0.2, fine=0.2)
deskw = mat('deskw', (0.17, 0.082, 0.038), (0.085, 0.038, 0.017), rough=0.35, kind='wood', scale=4, stretch=(0.35, 3, 3), dirt=0.2, fine=0.2)
cork = mat('cork', (0.40, 0.235, 0.115), (0.31, 0.170, 0.078), rough=0.95, scale=3, dirt=0.16, fine=0.25, dirtc=(0.16, 0.08, 0.035))
floor = mat('floor', (0.09, 0.05, 0.028), (0.05, 0.027, 0.015), rough=0.45, kind='wood', scale=2, stretch=(0.4, 4, 1), dirt=0.4)
ceil = mat('ceil', (0.13, 0.125, 0.115), rough=0.95, scale=2, dirt=0.4)
steel = mat('steel', (0.30, 0.31, 0.32), (0.20, 0.21, 0.22), rough=0.32, metal=0.85, scale=6, dirt=0.25, fine=0.15)
cab = mat('cab', (0.085, 0.105, 0.095), (0.062, 0.078, 0.072), rough=0.45, metal=0.35, scale=3, dirt=0.45, fine=0.12)
dark = mat('dark', (0.03, 0.031, 0.033), (0.02, 0.02, 0.022), rough=0.5, scale=8, dirt=0.2)
brass = mat('brass', (0.52, 0.35, 0.13), (0.42, 0.27, 0.09), rough=0.28, metal=1, scale=9, fine=0.1)
paper = mat('paper', (0.62, 0.58, 0.48), (0.54, 0.49, 0.39), rough=0.95, scale=5, fine=0.08, dirt=0.12)
card = mat('card', (0.40, 0.27, 0.13), (0.34, 0.22, 0.10), rough=0.9, scale=5, fine=0.15)
cup = mat('cup', (0.66, 0.63, 0.56), rough=0.75, scale=6, fine=0.06); coffee = mat('coffee', (0.03, 0.014, 0.006), rough=0.12)
red = mat('red', (0.42, 0.020, 0.018), (0.30, 0.012, 0.012), rough=0.8, scale=40); rubber = mat('rubber', (0.018, 0.018, 0.02), rough=0.7)
horn = mat('horn', (0.05, 0.028, 0.014), rough=0.3)
gglass = mat('gglass', (0.010, 0.10, 0.050), rough=0.12); enamel = mat('enamel', (0.62, 0.60, 0.54), rough=0.4)
pink = mat('pink', (0.72, 0.22, 0.30), rough=0.35, scale=20); dough = mat('dough', (0.42, 0.22, 0.08), (0.34, 0.16, 0.05), rough=0.7, scale=20)

X, Yb, Yf, H = 2.75, 0.045, -3.3, 2.95      # the board's face is y = 0
box((2*X, Yb-Yf, 0.06), (0, (Yb+Yf)/2, -0.03), floor, bevel=0, dens=0.4); box((2*X, Yb-Yf, 0.06), (0, (Yb+Yf)/2, H+0.03), ceil, bevel=0, dens=0.4)
box((2*X, 0.08, H-0.98), (0, Yb+0.04, 0.98+(H-0.98)/2), wallp, bevel=0, dens=1.25); box((2*X, 0.08, 0.98), (0, Yb+0.045, 0.49), panel, bevel=0, dens=0.7)
box((2*X, 0.035, 0.045), (0, Yb-0.012, 0.985), panel, bevel=0.008); box((2*X, 0.05, 0.09), (0, Yb-0.02, H-0.045), panel, bevel=0.012, dens=0.6)
for k in range(9): x = -2.4+k*0.6; box((0.07, 0.016, 0.86), (x, Yb-0.006, 0.52), panel, bevel=0.005, dens=0.6)
box((0.08, Yb-Yf, H), (X+0.04, (Yb+Yf)/2, H/2), wallp, bevel=0, dens=0.45); box((2*X, 0.08, H), (0, Yf-0.04, H/2), wallp, bevel=0, dens=0.2)
# the left wall has the window. Its blinds are half open
wy, ww, wz, wh = -1.35, 1.5, 1.72, 1.35
box((0.08, Yb-(wy+ww/2), H), (-X-0.04, (Yb+wy+ww/2)/2, H/2), wallp, bevel=0, dens=0.6); box((0.08, wy-ww/2-Yf, H), (-X-0.04, (wy-ww/2+Yf)/2, H/2), wallp, bevel=0, dens=0.3)
box((0.08, ww, wz-wh/2), (-X-0.04, wy, (wz-wh/2)/2), wallp, bevel=0, dens=0.4); box((0.08, ww, H-wz-wh/2), (-X-0.04, wy, (H+wz+wh/2)/2), wallp, bevel=0, dens=0.4)
for s in (-1, 1): box((0.06, 0.05, wh+0.1), (-X+0.01, wy+s*(ww/2+0.02), wz), panel, bevel=0.006); box((0.06, ww+0.1, 0.05), (-X+0.01, wy, wz+s*(wh/2+0.02)), panel, bevel=0.006)
for k in range(27): box((0.043, ww-0.02, 0.0022), (-X+0.012, wy, wz-wh/2+0.03+k*0.05), enamel, (0, math.radians(-14), 0), bevel=0, dens=0.4)
for y in (wy-0.5, wy+0.5): box((0.003, 0.014, wh), (-X+0.036, y, wz), enamel, bevel=0, dens=0.4)

# the board
BW, BH, BZ = 3.10, 1.46, 1.70; TAG[0] = 1
box((BW, 0.022, BH), (0, 0.011, BZ), cork, bevel=0, dens=1.5); TAG[0] = 0
for s in (-1, 1): box((BW+0.13, 0.052, 0.065), (0, 0.010, BZ+s*(BH/2+0.032)), oak, bevel=0.010, seg=3, dens=1.6); box((0.065, 0.052, BH+0.002), (s*(BW/2+0.032), 0.010, BZ), oak, (0, 0, 0), 0.010, 3, dens=1.6)
for sx in (-1, 1):
    for sz in (-1, 1): cyl(0.006, 0.006, (sx*(BW/2+0.032), -0.018, BZ+sz*(BH/2+0.032)), brass, seg=14, rot=(math.pi/2, 0, 0), dens=2)
# the brass lamp above it: a long shade on two arms
Lz, Ly = BZ+BH/2+0.235, -0.34
for x in (-0.36, 0.36): tube(curve([(x, 0.03, Lz-0.10), (x, -0.03, Lz-0.085), (x, -0.13, Lz+0.05), (x, -0.24, Lz+0.075), (x, Ly+0.01, Lz+0.022)], 10), 0.0085, brass, 12, dens=1.6); lathe([(0.0001, 0), (0.038, 0), (0.038, 0.006), (0.030, 0.012), (0.012, 0.016), (0.0001, 0.016)], (x, 0.044, Lz-0.10), brass, seg=30, rot=(math.pi/2, 0, 0), dens=2)
sheet(lambda u, v: ((u-0.5)*1.12, Ly-0.048*math.cos(math.pi*(v*1.08-0.12)), Lz-0.012+0.044*math.sin(math.pi*(v*1.08-0.12))), 2, 22, brass, dens=2.2, thick=0.003)
for s in (-1, 1): cyl(0.0465, 0.005, (s*0.56, Ly, Lz-0.010), brass, seg=36, rot=(0, math.pi/2, 0), dens=1.6)
cyl(0.014, 1.04, (0, Ly, Lz-0.004), mat('tubeg', (1, 0.9, 0.7), rough=0.3), seg=16, rot=(0, math.pi/2, 0), part='bulb')

# the desk, pushed against the wall
T = 0.80; q = len(STILL)
box((2.9, 0.66, 0.045), (0.1, -0.33, T-0.0225), deskw, bevel=0.010, seg=3, dens=1.5); box((2.7, 0.55, 0.12), (0.1, -0.31, T-0.105), deskw, bevel=0.004, dens=0.5); [box((0.5, 0.56, T-0.12), (x, -0.31, (T-0.16)/2), deskw, bevel=0.006, dens=0.4) for x in (-1.05, 1.25)]
def at(first, x, y, z=T, r=0.0):
    for o in STILL[first:]: o.data.transform(Matrix.Translation((x, y, z))@Matrix.Rotation(r, 4, 'Z'))
# the green lamp
q = len(STILL); lathe([(0.0001, 0), (0.085, 0), (0.088, 0.008), (0.080, 0.018), (0.030, 0.026), (0.012, 0.040), (0.010, 0.27), (0.016, 0.275), (0.016, 0.29), (0.0001, 0.292)], (0, 0, 0), brass, seg=44, dens=2)
sheet(lambda u, v: ((u-0.5)*0.25*(1-0.10*abs(2*v-1)**3), -0.02-0.062*math.cos(math.pi*(v*1.0)), 0.262+0.062*math.sin(math.pi*v)), 10, 24, gglass, dens=2, thick=0.004); [lathe([(0.0001, 0), (0.0525, 0), (0.0525, 0.003), (0.0001, 0.003)], (s*0.1245, -0.02, 0.272), brass, seg=30, rot=(0, s*math.pi/2, 0), dens=1.2) for s in (-1, 1)]; at(q, -1.02, -0.30, T, 0.12)
# a spool of red string, two empty cups, a doughnut, a pile of files, a tin of pins, a magnifying glass
q = len(STILL); [lathe([(0.0001, a), (0.034, a), (0.036, a+0.003), (0.034, a+0.006), (0.0001, a+0.006)], (0, 0, 0), oak, seg=40, dens=2) for a in (0, 0.062)]; lathe([(0.012, 0.005)]+[(0.030-0.0022*abs(math.sin(k*1.7))+(0.0016 if k % 2 else 0), 0.006+k*0.0014) for k in range(41)]+[(0.012, 0.063)], (0, 0, 0), red, seg=40, dens=2.4); at(q, 0.62, -0.30)
tube(curve([(0.648, -0.31, T+0.03), (0.70, -0.34, T+0.006), (0.78, -0.30, T+0.003), (0.84, -0.24, T+0.003), (0.80, -0.20, T+0.003), (0.74, -0.23, T+0.003), (0.79, -0.29, T+0.004), (0.90, -0.30, T+0.003), (0.98, -0.25, T+0.003)], 12), 0.0016, red, 7, dens=1.6)
def mug(x, y): lathe([(0.0001, 0.003), (0.028, 0.003), (0.0285, 0), (0.0305, 0), (0.0405, 0.098), (0.042, 0.098), (0.042, 0.102), (0.0385, 0.101), (0.030, 0.01), (0.0001, 0.008)], (x, y, T), cup, seg=40, dens=2.2); cyl(0.0345, 0.002, (x, y, T+0.052), coffee, seg=36)
mug(-0.42, -0.24); mug(-0.31, -0.17)
def ring(R0, r, m, z): sheet(lambda u, v: ((R0+r*math.cos(2*math.pi*v))*math.cos(2*math.pi*u), (R0+r*math.cos(2*math.pi*v))*math.sin(2*math.pi*u), z+r*0.86*math.sin(2*math.pi*v) if m is dough else z+max(r*0.9*math.sin(2*math.pi*v), -0.002+0.004*math.sin(u*31)*math.sin(u*12))), 48, 20, m, dens=2, smooth=180)
q = len(STILL); box((0.17, 0.17, 0.0012), (0, 0, 0.001), paper, (0, 0, 0.5), 0.0003, dens=2); ring(0.028, 0.0165, dough, 0.0155); ring(0.028, 0.0175, pink, 0.0165); at(q, -0.10, -0.27)
q = len(STILL); zz = 0
for k in range(7): h = 0.006+rs.rand()*0.012; r = (rs.rand()-0.5)*0.22; box((0.33, 0.24, 0.0016), (rs.rand()*0.012, rs.rand()*0.012, zz+0.0008), card, (0, 0, r), 0.0004, dens=1.4); box((0.30, 0.215, h-0.003), (0, 0, zz+h/2), paper, (0, 0, r), 0.0008, dens=1.2); box((0.33, 0.24, 0.0016), (rs.rand()*0.012, rs.rand()*0.012, zz+h), card, (0, 0, r+0.01), 0.0004, dens=1.6); zz += h+0.0025
at(q, 1.24, -0.28, T, 0.18)
q = len(STILL); lathe([(0.0001, 0), (0.042, 0), (0.042, 0.022), (0.0405, 0.022), (0.0405, 0.002), (0.0001, 0.002)], (0, 0, 0), steel, seg=40, dens=2)
for k in range(60): a, r = rs.rand()*6.28, 0.034*rs.rand()**0.5; lathe([(0.0001, -0.0045), (0.0032, -0.0032), (0.0045, 0), (0.0032, 0.0032), (0.0001, 0.0045)], (r*math.cos(a), r*math.sin(a), 0.008+rs.rand()*0.012), (red, brass, enamel, dark)[k % 4], seg=10, dens=1.2)
at(q, 0.36, -0.22)
q = len(STILL); ring2 = [(0.052*math.cos(2*math.pi*k/48), 0.052*math.sin(2*math.pi*k/48), 0.008) for k in range(48)]; tube(ring2, 0.005, brass, 10, closed=True, dens=2); lathe([(0.0001, 0), (0.0055, 0.004), (0.008, 0.05), (0.0075, 0.10), (0.0001, 0.108)], (0.056, 0, 0.008), horn, seg=20, rot=(0, math.pi/2, 0), dens=2); at(q, 0.12, -0.36, T, -0.5)
# a filing cabinet on the far left, one drawer open a little
fx = -2.28
box((0.48, 0.60, 1.34), (fx, -0.28, 0.67), cab, bevel=0.010, dens=0.9)
for k in range(4): out = 0.055 if k == 2 else 0; box((0.43, 0.022, 0.29), (fx, -0.588-out, 0.19+k*0.32), cab, bevel=0.007, dens=1.1); tube(curve([(fx-0.06, -0.60-out, 0.23+k*0.32), (fx-0.055, -0.63-out, 0.23+k*0.32), (fx+0.055, -0.63-out, 0.23+k*0.32), (fx+0.06, -0.60-out, 0.23+k*0.32)], 6), 0.006, steel, 8); box((0.075, 0.004, 0.035), (fx, -0.601-out, 0.295+k*0.32), paper, bevel=0.001, dens=1.6)
for k in range(3): box((0.30-k*0.02, 0.36, 0.05), (fx+0.02*(k-1), -0.28, 1.365+k*0.052), (card, paper, card)[k], (0, 0, 0.1*(k-1)), 0.006, dens=1.0)
# what the page moves: a pin, and the knob
lathe([(0.0001, 0.030), (0.0035, 0.0296), (0.0062, 0.0275), (0.0070, 0.0245), (0.0062, 0.0215), (0.0040, 0.0195), (0.0036, 0.0130), (0.0050, 0.0118), (0.0052, 0.0108), (0.0036, 0.0100), (0.0001, 0.0100)], (0, 0, 0), mat('pinh', (0.9, 0.9, 0.9), rough=0.22), seg=28, part='pin'); cyl(0.0006, 0.0125, (0, 0, 0.0045), steel, seg=8, part='pin', bevel=0)
cyl(0.0500, 0.0030, (0, 0, 0), mat('lens', (0.6, 0.7, 0.7), rough=0.1), seg=48, part='lens')
def fl(k, r, a): return r*(1-a*(0.5+0.5*math.cos(k*24))**3)
n = 192; rings = [(0.0475, 0, 0), (0.050, 0.003, 0), (0.050, 0.010, 0), (0.0465, 0.013, 0.0), (0.0400, 0.0145, 0.02), (0.0390, 0.017, 0.09), (0.0360, 0.050, 0.09), (0.0350, 0.0545, 0.05), (0.0325, 0.0570, 0.0), (0.0290, 0.0578, 0.0), (0.0280, 0.0570, 0)]
v = [(fl(2*math.pi*k/n, r, a)*math.cos(2*math.pi*k/n), fl(2*math.pi*k/n, r, a)*math.sin(2*math.pi*k/n), z) for r, z, a in rings for k in range(n)]+[(0, 0, 0.0568)]; f = [[i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k] for i in range(len(rings)-1) for k in range(n)]+[[(len(rings)-1)*n+k, (len(rings)-1)*n+(k+1) % n, len(v)-1] for k in range(n)]
put(new('knob', v, f), mat('bakelite', (0.020, 0.0125, 0.010), rough=0.22), 'knob', smooth=40); cyl(0.0275, 0.0012, (0, 0, 0.0574), mat('cap', (0.60, 0.58, 0.54), rough=0.25, metal=1), seg=48, part='knob'); box((0.0035, 0.024, 0.0016), (0, 0.026, 0.0580), enamel, bevel=0.0005, part='knob'); box((0.0028, 0.010, 0.0012), (0, 0.0445, 0.0136), enamel, bevel=0.0004, part='knob')

lamp('AREA', (0, Ly, Lz-0.02), 26, 1.04, 0, to=(0, 0.02, BZ-0.15), sizey=0.03)
s = lamp('SUN', (0, 0, 0), 3.6, math.radians(0.35), 1); s.rotation_euler = Vector((2.9, 1.42, -0.62)).to_track_quat('-Z', 'Y').to_euler()
lamp('POINT', (-1.02, -0.32, T+0.262), 5, 0.02, 2)
if HOW == 'look':
    for o in MOVE['bulb']+MOVE['pin']+MOVE['knob']+MOVE['lens']: o.hide_render = True
    V = (((0.0, -3.0, 1.60), (0.0, 0, 1.52), None), ((0.1, -1.1, 1.3), (0.25, -0.2, 0.86), None))
    for i, (e, t, g) in enumerate(V): look(f'{OUT}/board-{i}.jpg', e, t, on=g, samples=int(40*Q), w=860, h=484)
else:
    for k in ('bulb', 'pin', 'knob', 'lens'): [setattr(o, 'hide_render', True) for o in MOVE[k]]
    finish(OUT, 'board', 3, int(1536*min(1, Q)), int(64*Q), int(2048*min(1, Q)), {'board': [0, BZ, BW, BH], 'lamp': [0, Ly, Lz], 'desk': T, 'lens': [0.12, -0.36, T+0.008]})
