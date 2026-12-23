# A film studio with a wall of coloured lamps, and a smaller one beside it.   python studio.py OUT_DIR [look|bake|pack] [quality]
#   lights: 0 the left half of the big wall, 1 its right half, 2 the small wall, 3 the lamps on the ceiling,
#           4 a warm lamp on the work table, 5 a cold rim from the big door
# The walls themselves are drawn live by the page. So are the rails' carriage and the slide it carries.
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1
fresh(); rs = np.random.RandomState(5); pi = math.pi
floor = mat('floor', (0.050, 0.050, 0.054), (0.030, 0.030, 0.033), rough=0.30, scale=0.9, dirt=0.35, dirtc=(0.085, 0.080, 0.075), fine=0.12)
wall = mat('wall', (0.060, 0.060, 0.064), (0.040, 0.040, 0.043), rough=0.95, scale=1.2, dirt=0.3, fine=0.15)
drape = mat('drape', (0.034, 0.030, 0.036), (0.020, 0.017, 0.022), rough=0.98, scale=7, fine=0.25)
case = mat('case', (0.030, 0.032, 0.036), (0.022, 0.024, 0.027), rough=0.55, scale=6, dirt=0.3, dirtc=(0.12, 0.11, 0.10), fine=0.2)
alu = mat('alu', (0.52, 0.53, 0.55), (0.40, 0.41, 0.43), rough=0.34, metal=0.9, scale=9, dirt=0.25, fine=0.12); steel = mat('steel', (0.10, 0.10, 0.11), (0.06, 0.06, 0.065), rough=0.42, metal=0.6, scale=8, dirt=0.25, fine=0.15)
rubber = mat('rubber', (0.016, 0.016, 0.017), (0.024, 0.024, 0.026), rough=0.75, scale=9, fine=0.1); ply = mat('ply', (0.42, 0.29, 0.165), (0.30, 0.20, 0.11), rough=0.7, kind='wood', scale=5, stretch=(3, 0.4, 3), dirt=0.3, fine=0.15)
canvas = mat('canvas', (0.075, 0.068, 0.060), (0.055, 0.050, 0.044), rough=0.95, scale=22, fine=0.2); wood = mat('wood', (0.235, 0.125, 0.060), (0.140, 0.070, 0.033), rough=0.5, kind='wood', scale=5, stretch=(3, 3, 0.4), dirt=0.2, fine=0.15)
rope = mat('rope', (0.50, 0.40, 0.26), (0.36, 0.28, 0.17), rough=0.98, scale=30, stretch=(1, 1, 6), fine=0.3); plush = mat('plush', (0.36, 0.33, 0.30), (0.27, 0.25, 0.23), rough=1, scale=26, fine=0.35); bowl = mat('bowl', (0.60, 0.13, 0.09), (0.50, 0.10, 0.07), rough=0.25, scale=5); paper = mat('paper', (0.74, 0.72, 0.66), (0.66, 0.64, 0.58), rough=0.9, scale=5, fine=0.04); tape = mat('tape', (0.62, 0.50, 0.10), (0.50, 0.40, 0.08), rough=0.7, scale=9, dirt=0.4); mug = mat('mug', (0.62, 0.62, 0.60), rough=0.3); red = mat('red', (0.45, 0.035, 0.030), rough=0.4)

W, HH, D0, D1 = 6.4, 5.9, -9.4, 1.2          # the room: half its width, height, front and back
A = dict(x=-1.75, z=2.62, s=4.0); B = dict(x=3.35, z=2.02, s=2.4, turn=-0.30)   # the two walls: middle, middle, side
box((2*W, D1-D0, 0.06), (0, (D0+D1)/2, -0.03), floor, bevel=0, dens=0.85)
box((2*W, 0.1, HH), (0, D1+0.05, HH/2), wall, bevel=0, dens=0.45); box((2*W, D1-D0, 0.1), (0, (D0+D1)/2, HH+0.05), wall, bevel=0, dens=0.35)
for s in (-1, 1):
    box((0.1, D1-D0, HH), (s*(W+0.05), (D0+D1)/2, HH/2), wall, bevel=0, dens=0.35)
    sheet(lambda u, v, s=s: (s*(W-0.30-0.13*math.sin(u*62+0.7*math.sin(u*17))-0.05*math.sin(u*141)*(1-v)), D0+0.8+u*(D1-D0-0.9), 0.02+v*5.05), 300, 12, drape, dens=0.42)
    tube([(s*(W-0.3), D0, 5.10), (s*(W-0.3), D1, 5.10)], 0.024, steel, 10, dens=0.6)
sheet(lambda u, v: (-W+0.2+u*(2*W-0.4), D1-0.22-0.12*math.sin(u*74+0.9*math.sin(u*13)), 0.02+v*5.05), 330, 10, drape, dens=0.42); tube([(-W, D1-0.22, 5.10), (W, D1-0.22, 5.10)], 0.024, steel, 10, dens=0.6)

def truss(a, b, w=0.29, m=alu):   # the square aluminium ladder everything hangs from
    a, b = Vector(a), Vector(b); d = b-a; L = d.length; d.normalize(); p = d.cross(Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0))).normalized(); q = d.cross(p)
    C = [(p*i+q*j)*w/2 for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; n = max(1, round(L/w))
    for c in C: tube([a+c, b+c], 0.024, m, 10, dens=0.6)
    for k in range(n):
        for i in range(4):
            u, v = C[i], C[(i+1) % 4]; tube([a+d*(k*L/n)+(u if k % 2 else v), a+d*((k+1)*L/n)+(v if k % 2 else u)], 0.009, m, 6, dens=0.35)
def screen(c, turn=0):   # a wall of half-metre boxes on a frame. The lamps are the page's job
    q = len(STILL); s = c['s']; n = round(s/0.5) if s > 3 else round(s/0.4); e = s/n
    for i in range(n):
        for j in range(n): box((e-0.003, 0.085, e-0.003), (-s/2+e*(i+0.5), 0.16, -s/2+e*(j+0.5)), case, bevel=0.004, seg=1, dens=0.5)
    for a, b, w, h in ((0, s/2+0.03, s+0.12, 0.06), (0, -s/2-0.03, s+0.12, 0.06), (s/2+0.03, 0, 0.06, s), (-s/2-0.03, 0, 0.06, s)): box((w, 0.14, h), (a, 0.03, b), steel, bevel=0.008, dens=0.9)
    for x in (-s*0.36, s*0.36):
        truss((x, 0.32, -c['z']+0.02), (x, 0.32, s/2+0.1)); box((0.7, 0.9, 0.05), (x, 0.42, -c['z']+0.025), steel, bevel=0.01, dens=0.7)
        for k in range(3): box((0.30, 0.22, 0.16), (x+0.02*k, 0.68, -c['z']+0.13+k*0.165), rubber, (0, 0, 0.05*k), 0.02, dens=0.6)
    M = Matrix.Translation((c['x'], 0 if s > 3 else -0.35, c['z']))@Matrix.Rotation(turn, 4, 'Z')
    for o in STILL[q:]: o.data.transform(M)
screen(A); screen(B, B['turn'])

# The rails in front of the big wall, and what rides on them
for z in (A['z']-2.20, A['z']+2.20):
    box((4.62, 0.055, 0.075), (A['x'], -0.30, z), alu, bevel=0.010, dens=1.1); [tube([(A['x']+x, -0.30, z), (A['x']+x, 0.02, z)], 0.017, steel, 10, dens=0.7) for x in (-2.15, -0.7, 0.7, 2.15)]
    for x in (-2.33, 2.33): box((0.05, 0.09, 0.12), (A['x']+x, -0.30, z), rubber, bevel=0.012)
for d in (-0.232, 0.232): box((0.014, 0.020, 4.40), (d, 0, 0), alu, bevel=0.003, part='beam')   # two rods, and the slide between them
for z in (-2.20, 2.20): box((0.54, 0.05, 0.05), (0, 0, z), steel, bevel=0.008, part='beam'); box((0.13, 0.24, 0.10), (0, -0.10, z), steel, bevel=0.012, part='beam'); [cyl(0.022, 0.012, (x, -0.225, z), alu, 20, (pi/2, 0, 0), 'beam') for x in (-0.036, 0.036)]
# the slide: a mount like the ones photographers used, with a square hole 11 lamps wide
h, o = 4.0*11/224/2, 0.205
for a, b, w, t in ((0, (h+o)/2, 2*o, o-h), (0, -(h+o)/2, 2*o, o-h), ((h+o)/2, 0, o-h, 2*h), (-(h+o)/2, 0, o-h, 2*h)): box((w, 0.020, t), (a, 0, b), mug, bevel=0.0035, part='mount')
for a, b, w, t in ((0, h+0.006, 2*h+0.024, 0.012), (0, -h-0.006, 2*h+0.024, 0.012), (h+0.006, 0, 0.012, 2*h), (-h-0.006, 0, 0.012, 2*h)): box((w, 0.026, t), (a, 0, b), steel, bevel=0.002, part='mount')
[box((0.05, 0.034, 0.10), (x, 0, 0), steel, bevel=0.006, part='mount') for x in (-0.232, 0.232)]; [cyl(0.010, 0.012, (x, -0.012, z), alu, 14, (pi/2, 0, 0), 'mount') for x in (-0.17, 0.17) for z in (-0.17, 0.17)]
cyl(0.021, 0.016, (0.165, -0.012, 0.0), red, 24, (pi/2, 0, 0), 'bulb')

# up there: trusses and lamps
for y in (-1.6, -5.2): truss((-W+0.4, y, 5.25), (W-0.4, y, 5.25))
for x in (-4.6, 4.6): truss((x, -7.2, 5.55), (x, 0.4, 5.55))
def head(x, y, to):
    q = len(STILL); lathe([(0.0001, -0.17), (0.10, -0.165), (0.115, -0.10), (0.115, 0.13), (0.135, 0.16), (0.128, 0.165), (0.105, 0.135), (0.0001, 0.12)], (0, 0, 0), case, seg=28, dens=0.7); box((0.25, 0.02, 0.05), (0, 0, 0.0), steel, bevel=0.004); [box((0.008, 0.035, 0.30), (s*0.135, 0, -0.10), steel, bevel=0.002) for s in (-1, 1)]
    for k in range(4): a = k*pi/2; box((0.19, 0.004, 0.13), (0.155*math.sin(a), 0.155*math.cos(a), 0.215), case, (0.55*math.cos(a), -0.55*math.sin(a), -a), 0, dens=0.5)
    M = Matrix.Translation((x, y, 4.92))@(Vector(to)-Vector((x, y, 4.92))).to_track_quat('Z', 'Y').to_matrix().to_4x4()
    for z in STILL[q:]: z.data.transform(M)
    tube([(x, y, 4.92), (x, y, 5.16)], 0.014, steel, 8)
for x, y, t in ((-3.9, -5.2, (-2.4, -1.2, 0)), (-0.6, -5.2, (-0.6, -0.8, 0)), (2.6, -5.2, (2.6, -1.0, 0)), (4.9, -1.6, (3.4, -3.4, 0)), (-5.3, -1.6, (-3.6, -4.0, 0))): head(x, y, t)

# left: flight cases. Right: a work table with a lamp, a chair, and a post for the cat
def flight(x, y, w, d, hh, r=0.0, z=0.0):
    q = len(STILL); box((w, d, hh), (0, 0, z+hh/2), case, bevel=0.012, dens=0.9)
    for a in (-1, 1):
        for b in (-1, 1): box((0.028, 0.028, hh+0.012), (a*w/2, b*d/2, z+hh/2), alu, bevel=0.006, dens=0.8)
        for zz in (z, z+hh, z+hh*0.72): box((w, 0.026, 0.026), (0, a*d/2, zz), alu, bevel=0.005, dens=0.8); box((0.026, d, 0.026), (a*w/2, 0, zz), alu, bevel=0.005, dens=0.8)
    box((0.16, 0.012, 0.11), (0, -d/2-0.004, z+hh*0.36), alu, bevel=0.003); box((0.10, 0.02, 0.075), (-w*0.28, -d/2-0.004, z+hh*0.70), alu, bevel=0.003); box((0.10, 0.02, 0.075), (w*0.28, -d/2-0.004, z+hh*0.70), alu, bevel=0.003)
    if not z: [cyl(0.05, 0.035, (a*(w/2-0.09), b*(d/2-0.09), -0.0), rubber, 20, (0, pi/2, 0)) for a in (-1, 1) for b in (-1, 1)]
    for o in STILL[q:]: o.data.transform(Matrix.Translation((x, y, 0.05))@Matrix.Rotation(r, 4, 'Z'))
flight(-5.05, -2.1, 1.1, 0.62, 0.80, 0.22); flight(-5.12, -2.05, 0.80, 0.52, 0.46, 0.05, 0.82); flight(-4.95, -3.35, 0.9, 0.60, 0.66, -0.18)
tx, ty = 4.55, -3.15
box((1.45, 0.72, 0.035), (tx, ty, 0.74), ply, bevel=0.006, dens=1.1); [tube([(tx+a*0.62, ty+b*0.30, 0.73), (tx+a*0.62, ty-b*0.30, 0.02)], 0.014, steel, 8) for a in (-1, 1) for b in (-1, 1)]
box((0.44, 0.30, 0.02), (tx-0.25, ty, 0.768), case, bevel=0.006); box((0.44, 0.014, 0.29), (tx-0.25, ty+0.175, 0.905), case, (-0.28, 0, 0), 0.005)
lathe([(0.0001, 0), (0.040, 0), (0.042, 0.005), (0.042, 0.095), (0.038, 0.095), (0.037, 0.012), (0.0001, 0.010)], (tx+0.18, ty-0.12, 0.758), mug, seg=28); [box((0.21, 0.297, 0.002), (tx+0.34+0.03*k, ty+0.02*k, 0.759+0.002*k), paper, (0, 0, 0.12*k-0.1), 0) for k in range(3)]
lathe([(0.0001, 0), (0.085, 0), (0.09, 0.012), (0.03, 0.02), (0.0001, 0.022)], (tx+0.56, ty+0.18, 0.757), steel, seg=28); tube(curve([(tx+0.56, ty+0.18, 0.77), (tx+0.60, ty+0.20, 1.00), (tx+0.50, ty+0.14, 1.20)], 8), 0.007, steel, 8); lathe([(0.03, 0.10), (0.032, 0.05), (0.085, -0.03), (0.082, -0.03), (0.028, 0.05)], (tx+0.47, ty+0.12, 1.19), red, seg=32, rot=(0, 0.35, 0), cap=False)
cx, cy, q = 1.30, -4.55, len(STILL)   # the director's chair, seen from behind
for a in (-1, 1):
    tube([(a*0.27, -0.21, 0.02), (a*0.27, 0.21, 0.02)], 0.013, wood, 8); [tube([(a*0.27, b*0.20, 0.03), (a*0.27, b*0.20, 0.62)], 0.013, wood, 8) for b in (-1, 1)]; box((0.055, 0.48, 0.022), (a*0.27, 0, 0.635), wood, bevel=0.007); tube([(a*0.27, -0.20, 0.62), (a*0.27, -0.24, 0.98)], 0.013, wood, 8)
    tube([(a*0.27, -0.18, 0.03), (-a*0.25, -0.18, 0.44)], 0.011, wood, 8); tube([(a*0.27, 0.18, 0.03), (-a*0.25, 0.18, 0.44)], 0.011, wood, 8)
sheet(lambda u, v: (-0.265+0.53*u, -0.20+0.40*v, 0.45-0.05*math.sin(pi*u)), 18, 6, canvas, thick=0.006, dens=1.2); sheet(lambda u, v: (-0.275+0.55*u, -0.232-0.02*math.sin(pi*u), 0.80+0.17*v), 18, 5, canvas, thick=0.006, dens=1.2)
for o in STILL[q:]: o.data.transform(Matrix.Translation((cx, cy, 0))@Matrix.Rotation(0.42, 4, 'Z'))
px, py = 5.35, -4.75
box((0.55, 0.55, 0.05), (px, py, 0.025), plush, bevel=0.018, seg=3); cyl(0.050, 0.62, (px, py, 0.36), rope, 28); box((0.42, 0.42, 0.05), (px, py, 0.69), plush, bevel=0.02, seg=3); cyl(0.042, 0.42, (px+0.10, py+0.08, 0.92), rope, 24); lathe([(0.0001, 0.02), (0.13, 0.015), (0.19, 0.05), (0.20, 0.10), (0.185, 0.12), (0.155, 0.10), (0.12, 0.06), (0.0001, 0.05)], (px+0.10, py+0.08, 1.12), plush, seg=36)
lathe([(0.0001, 0), (0.085, 0), (0.075, 0.045), (0.068, 0.045), (0.060, 0.015), (0.0001, 0.012)], (px-0.62, py-0.12, 0.0), bowl, seg=32)
for k, (x, y) in enumerate(((-3.0, -4.9), (3.0, -2.1))):   # cables, coiled and loose
    tube([(x+(0.19+0.02*math.sin(t*3.1+k))*math.cos(t), y+(0.19+0.02*math.cos(t*2.3))*math.sin(t), 0.012+0.006*t/6.28) for t in np.linspace(0, 6.28*5, 150)], 0.0085, rubber, 7, dens=0.8)
tube(curve([(-3.0, -4.7, 0.010), (-2.5, -3.6, 0.010), (-3.2, -2.4, 0.010), (-2.9, -1.0, 0.010), (-3.1, 0.3, 0.010)], 16), 0.0085, rubber, 7, dens=0.7); tube(curve([(3.0, -1.9, 0.010), (2.4, -1.2, 0.010), (2.6, -0.2, 0.010), (2.5, 0.5, 0.010)], 14), 0.0085, rubber, 7, dens=0.7); tube(curve([(4.0, -2.9, 0.010), (3.4, -2.6, 0.010), (3.05, -2.2, 0.010)], 12), 0.0085, rubber, 7, dens=0.7)
for x, y, r in ((-1.75, -3.4, 0), (0.55, -3.4, 0.0)): [box((0.30, 0.05, 0.0012), (x, y, 0.0008), tape, (0, 0, r+t), 0) for t in (0, pi/2)]

# light
for g, x in ((0, A['x']-1.0), (1, A['x']+1.0)): lamp('AREA', (x, -0.07, A['z']), 150, 2.0, g, to=(x, -5, A['z']), sizey=4.0)
bx, by = B['x'], -0.35; n = Vector((math.sin(B['turn']), -math.cos(B['turn']), 0)); lamp('AREA', Vector((bx, by, B['z']))+n*0.05, 80, 2.4, 2, to=Vector((bx, by, B['z']))+n*4, sizey=2.4)
for x, y, t in ((-3.9, -5.0, (-2.4, -1.2, 0)), (-0.6, -5.0, (-0.6, -0.8, 0)), (2.6, -5.0, (2.6, -1.0, 0))): lamp('SPOT', (x, y, 4.70), 420, 0.09, 3, to=t, spot=1.25, blend=0.8)
for x, y, t in ((4.9, -1.75, (3.4, -3.4, 0)), (-5.3, -1.75, (-3.6, -4.0, 0))): lamp('SPOT', (x, y, 4.70), 260, 0.09, 3, to=t, spot=1.1, blend=0.8)
lamp('SPOT', (tx+0.45, ty+0.11, 1.17), 34, 0.03, 4, to=(tx+0.28, ty-0.02, 0.76), spot=1.9, blend=0.6); lamp('POINT', (tx+0.44, ty+0.10, 1.14), 3.5, 0.04, 4)
lamp('AREA', (-W+0.5, D0+0.4, 3.0), 170, 1.2, 5, to=(-0.5, -1.0, 1.2), sizey=3.4)
if HOW == 'look':
    for i, (e, t, g) in enumerate((((-0.2, -8.6, 1.7), (0.5, 0, 2.0), None), ((3.0, -6.8, 1.5), (-0.6, -0.6, 1.7), {0, 1, 2, 4}))): look(f'{OUT}/studio-{i}.jpg', e, t, on=g, samples=int(40*Q), w=860, h=484, lens=40)
else:
    for k in MOVE: [setattr(o, 'hide_render', True) for o in MOVE[k]]
    finish(OUT, 'studio', 6, int(1408*min(1, Q)), int(56*Q), int(1792*min(1, Q)), {'a': [A['x'], 0, A['z'], A['s']], 'b': [B['x'], -0.35, B['z'], B['s'], B['turn']], 'hole': h, 'rail': [-0.10, 2.20], 'size': [W, D0, D1, HH]})
