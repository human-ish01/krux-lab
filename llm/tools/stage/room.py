# The room where knobs get asked questions.   python room.py OUT_DIR [look|bake|pack] [quality]
#   lights: 0 the hanging lamp, bounced only (the page swings the real one), 1 the light behind the door, 2 a cold tube over the height chart
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1
fresh(); rs = np.random.RandomState(5)
conc = mat('conc', (0.155, 0.158, 0.15), (0.105, 0.108, 0.105), rough=0.9, scale=1.1, dirt=0.55, fine=0.2, dirtc=(0.028, 0.03, 0.028))
paint = mat('paint', (0.115, 0.165, 0.150), (0.085, 0.130, 0.120), rough=0.55, scale=1.3, dirt=0.6, fine=0.12, dirtc=(0.04, 0.035, 0.025))
floor = mat('floor', (0.12, 0.118, 0.112), (0.06, 0.06, 0.058), rough=0.38, scale=1.6, dirt=0.5, fine=0.2)
ceil = mat('ceil', (0.14, 0.14, 0.135), (0.10, 0.10, 0.095), rough=0.95, scale=2, dirt=0.5)
steel = mat('steel', (0.30, 0.31, 0.32), (0.20, 0.21, 0.22), rough=0.32, metal=0.85, scale=6, dirt=0.25, fine=0.15)
tabl = mat('tabl', (0.21, 0.22, 0.225), (0.14, 0.148, 0.155), rough=0.34, metal=0.6, scale=5, dirt=0.4, fine=0.2)
dark = mat('dark', (0.03, 0.031, 0.033), (0.02, 0.02, 0.022), rough=0.5, scale=8, dirt=0.2)
wood = mat('wood', (0.17, 0.092, 0.045), (0.09, 0.045, 0.02), rough=0.5, kind='wood', scale=5, stretch=(3, 0.3, 3), dirt=0.12, fine=0.2)
paper = mat('paper', (0.62, 0.58, 0.48), (0.54, 0.49, 0.39), rough=0.95, scale=5, fine=0.08, dirt=0.12)
card = mat('card', (0.40, 0.27, 0.13), (0.34, 0.22, 0.10), rough=0.9, scale=5, fine=0.15)
cup = mat('cup', (0.66, 0.63, 0.56), rough=0.75, scale=6, fine=0.06); coffee = mat('coffee', (0.03, 0.014, 0.006), rough=0.12)
green = mat('green', (0.015, 0.05, 0.035), rough=0.3, metal=0.3); enamel = mat('enamel', (0.62, 0.60, 0.54), rough=0.4)
brass = mat('brass', (0.52, 0.35, 0.13), rough=0.32, metal=1); red = mat('red', (0.36, 0.025, 0.02), rough=0.35); rubber = mat('rubber', (0.018, 0.018, 0.02), rough=0.7)
pink = mat('pink', (0.72, 0.22, 0.30), rough=0.35, scale=20); dough = mat('dough', (0.42, 0.22, 0.08), (0.34, 0.16, 0.05), rough=0.7, scale=20)
glassd = mat('glassd', (0.02, 0.026, 0.028), rough=0.06, metal=0.3)

X, Yb, Yf, H = 2.1, 1.75, -2.6, 2.75
box((2*X, Yb-Yf, 0.06), (0, (Yb+Yf)/2, -0.03), floor, bevel=0, dens=1.3); box((2*X, Yb-Yf, 0.06), (0, (Yb+Yf)/2, H+0.03), ceil, bevel=0, dens=0.5)
for s in (-1, 1):
    box((0.08, Yb-Yf, H-1.15), (s*(X+0.04), (Yb+Yf)/2, 1.15+(H-1.15)/2), conc, bevel=0, dens=0.9 if s < 0 else 0.7); box((0.08, Yb-Yf, 1.15), (s*(X+0.04), (Yb+Yf)/2, 0.575), paint, bevel=0, dens=0.9 if s < 0 else 0.7)
    box((0.012, Yb-Yf, 0.03), (s*(X-0.004), (Yb+Yf)/2, 1.15), dark, bevel=0.003)
box((2*X, 0.08, H-1.15), (0, Yb+0.04, 1.15+(H-1.15)/2), conc, bevel=0, dens=1.4); box((2*X, 0.08, 1.15), (0, Yb+0.04, 0.575), paint, bevel=0, dens=1.4); box((2*X, 0.012, 0.03), (0, Yb-0.004, 1.15), dark, bevel=0.003)
box((2*X, 0.08, H), (0, Yf-0.04, H/2), conc, bevel=0, dens=0.3); box((2*X, 0.02, 0.11), (0, Yb-0.01, 0.055), dark, bevel=0.004)
# the one-way mirror
mx, mw, mh, mz = -1.56, 0.84, 0.74, 1.62
box((mw+0.12, 0.05, 0.06), (mx, Yb-0.02, mz+mh/2+0.03), steel, bevel=0.006); box((mw+0.12, 0.05, 0.06), (mx, Yb-0.02, mz-mh/2-0.03), steel, bevel=0.006)
for s in (-1, 1): box((0.06, 0.05, mh), (mx+s*(mw/2+0.03), Yb-0.02, mz), steel, bevel=0.006)
box((mw, 0.01, mh), (mx, Yb-0.008, mz), glassd, bevel=0, part='mirror')
# the door, with light behind its window
dx = 1.38; box((0.86, 0.05, 2.02), (dx, Yb-0.02, 1.01), dark, bevel=0.01, dens=1.2)
for s in (-1, 1): box((0.07, 0.09, 2.12), (dx+s*0.47, Yb-0.03, 1.06), steel, bevel=0.008)
box((1.01, 0.09, 0.07), (dx, Yb-0.03, 2.09), steel, bevel=0.008); cyl(0.013, 0.14, (dx-0.33, Yb-0.09, 0.98), steel, rot=(0, math.pi/2, 0)); cyl(0.026, 0.02, (dx-0.33, Yb-0.05, 0.98), steel, rot=(math.pi/2, 0, 0))
for x0, z0, w, h in ((dx, 1.80, 0.40, 0.03), (dx, 1.40, 0.40, 0.03), (dx-0.19, 1.60, 0.03, 0.42), (dx+0.19, 1.60, 0.03, 0.42)): box((w, 0.025, h), (x0, Yb-0.05, z0), steel, bevel=0.004)
box((0.35, 0.004, 0.37), (dx, Yb-0.047, 1.60), mat('pane', (0.5, 0.45, 0.35), rough=0.3), bevel=0, part='pane')
for k in range(5): box((0.35, 0.005, 0.004), (dx, Yb-0.051, 1.45+k*0.075), dark, bevel=0); box((0.004, 0.005, 0.37), (dx-0.14+k*0.07, Yb-0.051, 1.60), dark, bevel=0)
# pipes, a vent, a switch box, a clock
for k, (z, r) in enumerate(((2.52, 0.035), (2.41, 0.022))): cyl(r, 2*X, (0, Yb-0.10-k*0.02, z), steel, rot=(0, math.pi/2, 0), dens=1.2); [cyl(r+0.008, 0.03, (x, Yb-0.10-k*0.02, z), dark, rot=(0, math.pi/2, 0)) for x in (-1.6, -0.5, 0.6, 1.7)]
tube(curve([(-1.95, Yb-0.05, 2.41), (-1.95, Yb-0.05, 1.9), (-1.95, Yb-0.05, 1.2), (-1.95, Yb-0.05, 0.15)], 8), 0.014, steel, 10)
lathe([(0.0001, 0), (0.135, 0), (0.15, 0.01), (0.152, 0.04), (0.14, 0.05), (0.132, 0.038), (0.0001, 0.036)], (0.36, Yb-0.0, 2.02), dark, seg=56, rot=(math.pi/2, 0, 0), dens=2); cyl(0.131, 0.002, (0.36, Yb-0.0385, 2.02), enamel, seg=56, rot=(math.pi/2, 0, 0), dens=2)
for k in range(12): a = k*math.pi/6; box((0.005, 0.001, 0.02 if k % 3 else 0.034), (0.36+0.112*math.sin(a), Yb-0.0398, 2.02+0.112*math.cos(a)), dark, (0, a, 0), bevel=0)
for a, L, w in ((math.radians(33.5), 0.066, 0.008), (math.radians(42), 0.10, 0.005)): box((w, 0.0015, L), (0.36+L/2*math.sin(a), Yb-0.0405, 2.02+L/2*math.cos(a)), dark, (0, a, 0), bevel=0)
box((0.11, 0.05, 0.17), (0.82, Yb-0.03, 1.35), steel, bevel=0.01); box((0.03, 0.03, 0.04), (0.82, Yb-0.06, 1.37), red, bevel=0.004)

# the table
T = 0.76; box((1.28, 0.76, 0.035), (0, 0, T-0.0175), tabl, bevel=0.008, seg=3, dens=3.4); box((1.18, 0.66, 0.06), (0, 0, T-0.065), dark, bevel=0.004)
for sx in (-1, 1):
    for sy in (-1, 1): box((0.045, 0.045, T-0.09), (sx*0.55, sy*0.29, (T-0.09)/2), steel, bevel=0.006); box((0.07, 0.07, 0.012), (sx*0.55, sy*0.29, 0.006), dark, bevel=0.003)
# the suspect's chair, a wooden one, with a pile of phone books on it
def chair(cx, cy, rot, back=True):
    R = Matrix.Translation((cx, cy, 0))@Matrix.Rotation(rot, 4, 'Z'); a = len(STILL)
    box((0.42, 0.42, 0.03), (0, 0, 0.445), wood, bevel=0.012, seg=3, dens=1.8)
    for sx in (-1, 1):
        cyl(0.017, 0.44, (sx*0.17, -0.17, 0.22), wood, rot=(0.05, sx*0.05, 0), dens=1.2); tube(curve([(sx*0.18, 0.20, 0.0), (sx*0.175, 0.18, 0.45), (sx*0.172, 0.215, 0.72), (sx*0.165, 0.26, 0.97)], 8), 0.016, wood, 10, dens=1.3); box((0.022, 0.34, 0.022), (sx*0.172, 0.0, 0.24), wood, bevel=0.005)
    for z, d in ((0.93, 0.25), (0.80, 0.232), (0.67, 0.21)): sheet(lambda u, v, z=z, d=d: (-0.17+0.34*u, d+0.035*math.sin(u*math.pi)+0.004*(v-0.5), z-0.035+0.07*v), 14, 4, wood, dens=1.6, thick=0.012)
    for o in STILL[a:]: o.data.transform(R)
chair(0, 0.72, 0.0); chair(0.12, -0.95, math.pi+0.25)
z = 0.46
for w, d, h, c, r in ((0.30, 0.235, 0.062, mat('b1', (0.42, 0.33, 0.06), (0.36, 0.28, 0.05), rough=0.8, scale=14), 0.06), (0.285, 0.225, 0.058, mat('b1', (0.42, 0.33, 0.06)), -0.07), (0.27, 0.22, 0.05, mat('b4', (0.05, 0.09, 0.14), rough=0.7, scale=14), 0.1), (0.29, 0.23, 0.055, mat('b2', (0.40, 0.36, 0.28), rough=0.85, scale=14), -0.10), (0.27, 0.215, 0.05, mat('b3', (0.12, 0.055, 0.04), rough=0.7, scale=14), 0.13)):
    box((w, d, 0.004), (0, 0.70, z+0.002), c, (0, 0, r), 0.001, dens=2); box((w, d, 0.004), (0, 0.70, z+h-0.002), c, (0, 0, r), 0.001, dens=2.2); box((w-0.012, d-0.01, h-0.008), (0, 0.70, z+h/2), paper, (0, 0, r), 0.002, dens=2); q = Matrix.Rotation(r, 3, 'Z')@Vector((-w/2+0.002, 0, 0)); box((0.004, d, h), (q.x, 0.70+q.y, z+h/2), c, (0, 0, r), 0.001, dens=2); z += h
# on the table: a meter, a folder, coffee, a doughnut, a pencil
mxx, myy = 0.335, 0.045; tilt = -0.10
q = len(STILL)
box((0.25, 0.13, 0.17), (0, 0, 0.085), green, bevel=0.012, seg=3, dens=2.4); box((0.222, 0.012, 0.122), (0, -0.066, 0.098), dark, bevel=0.004, dens=2)
for sx in (-1, 1):
    for sz in (0.015, 0.155): cyl(0.0055, 0.006, (sx*0.112, -0.068, sz), brass, seg=14, rot=(math.pi/2, 0, 0))
    lathe([(0.0001, 0), (0.007, 0), (0.007, 0.012), (0.011, 0.014), (0.011, 0.03), (0.007, 0.034), (0.0001, 0.034)], (sx*0.07, 0.02, 0.17), red if sx > 0 else rubber, seg=20)
tube(curve([(-0.08, 0, 0.172), (-0.082, 0, 0.215), (0, 0, 0.232), (0.082, 0, 0.215), (0.08, 0, 0.172)], 8), 0.0075, dark, 10)
for o in STILL[q:]: o.data.transform(Matrix.Translation((mxx, myy, T))@Matrix.Rotation(tilt, 4, 'Z'))
tube(curve([(mxx+0.07, myy+0.02, T+0.19), (mxx+0.10, myy+0.13, T+0.12), (0.30, 0.27, T+0.004), (0.16, 0.345, T+0.003), (0.10, 0.385, T-0.03), (0.09, 0.47, T-0.13), (0.05, 0.60, 0.66), (0.02, 0.66, 0.655)], 12), 0.0035, red, 8, dens=1.6)
box((0.32, 0.235, 0.004), (-0.24, -0.16, T+0.002), card, (0, 0, 0.22), 0.001, dens=2.6); box((0.20, 0.285, 0.0015), (-0.255, -0.155, T+0.006), paper, (0, 0, 0.22+math.pi/2-0.06), 0.0005, dens=2.6); box((0.205, 0.29, 0.0015), (-0.235, -0.165, T+0.0078), paper, (0, 0, 0.22+math.pi/2+0.05), 0.0005, dens=2.6)
cyl(0.0036, 0.165, (-0.09, -0.22, T+0.012), mat('pencil', (0.55, 0.33, 0.03), rough=0.4), seg=6, rot=(math.pi/2, 0, -0.7), dens=2)
cx, cy = -0.45, 0.13; lathe([(0.0001, 0.003), (0.028, 0.003), (0.0285, 0), (0.0305, 0), (0.0405, 0.098), (0.042, 0.098), (0.042, 0.102), (0.0385, 0.101), (0.030, 0.01), (0.0001, 0.008)], (cx, cy, T), cup, seg=40, dens=2.4); cyl(0.0375, 0.002, (cx, cy, T+0.080), coffee, seg=36)
box((0.17, 0.17, 0.0012), (-0.15, 0.17, T+0.001), paper, (0, 0, 0.5), 0.0003, dens=2)
def ring(R0, r, m, z, lo=0.0, k=1.0): sheet(lambda u, v: ((R0+r*math.cos(2*math.pi*v)*k)*math.cos(2*math.pi*u), (R0+r*math.cos(2*math.pi*v)*k)*math.sin(2*math.pi*u), z+r*0.86*math.sin(2*math.pi*v) if m is dough else z+max(r*0.9*math.sin(2*math.pi*v), -0.002+0.004*math.sin(u*31)*math.sin(u*12))), 48, 20, m, dens=2, smooth=180)
q = len(STILL); ring(0.028, 0.0165, dough, 0.0145); ring(0.028, 0.0175, pink, 0.0155)
for k in range(46): a, b = rs.rand()*6.28, rs.rand()*1.7+0.7; rr = 0.0178; box((0.0045, 0.0013, 0.0013), ((0.028+rr*math.cos(b))*math.cos(a), (0.028+rr*math.cos(b))*math.sin(a), 0.0155+rr*0.92*math.sin(b)), (enamel, brass, red, green)[k % 4], (0, 0, rs.rand()*3), 0.0004)
for o in STILL[q:]: o.data.transform(Matrix.Translation((-0.15, 0.17, T+0.002)))
# the hanging lamp: a tin shade on a wire. The page swings it
L = (0, 0.12, 1.98)
def moved(objs, part):
    for o in objs: STILL.remove(o) if o in STILL else None
P = 'lamp'; lathe([(0.030, 0.13), (0.034, 0.125), (0.040, 0.085), (0.19, 0.0), (0.196, -0.012), (0.1925, -0.012), (0.186, -0.001), (0.036, 0.082), (0.028, 0.125)], (0, 0, 0), green, seg=64, part=P); lathe([(0.184, -0.0015), (0.034, 0.0805), (0.0001, 0.081)], (0, 0, 0), enamel, seg=64, part='tin'); lathe([(0.0001, 0.17), (0.016, 0.168), (0.02, 0.15), (0.024, 0.128), (0.0001, 0.126)], (0, 0, 0), brass, seg=28, part=P)
lathe([(0.0001, -0.036), (0.012, -0.034), (0.024, -0.022), (0.029, -0.004), (0.026, 0.016), (0.015, 0.036), (0.012, 0.06), (0.0001, 0.06)], (0, 0, 0.012), mat('bulb', (1, 0.9, 0.7), rough=0.3), seg=28, part='bulb'); cyl(0.004, H-L[2]-0.17, (0, 0, 0.17+(H-L[2]-0.17)/2), rubber, seg=10, part=P)
lathe([(0.0001, 0), (0.05, 0), (0.045, -0.02), (0.012, -0.028), (0.0001, -0.028)], (L[0], L[1], H), dark, seg=28)
# the suspect: an old bakelite knob. One mesh, used for everybody
def fl(k, r, a): return r*(1-a*(0.5+0.5*math.cos(k*24))**3)
n = 192; rings = [(0.0475, 0, 0), (0.050, 0.003, 0), (0.050, 0.010, 0), (0.0465, 0.013, 0.0), (0.0400, 0.0145, 0.02), (0.0390, 0.017, 0.09), (0.0360, 0.050, 0.09), (0.0350, 0.0545, 0.05), (0.0325, 0.0570, 0.0), (0.0290, 0.0578, 0.0), (0.0280, 0.0570, 0)]
v = [(fl(2*math.pi*k/n, r, a)*math.cos(2*math.pi*k/n), fl(2*math.pi*k/n, r, a)*math.sin(2*math.pi*k/n), z) for r, z, a in rings for k in range(n)]+[(0, 0, 0.0568)]; f = [[i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k] for i in range(len(rings)-1) for k in range(n)]+[[(len(rings)-1)*n+k, (len(rings)-1)*n+(k+1) % n, len(v)-1] for k in range(n)]
put(new('knob', v, f), mat('bakelite', (0.020, 0.0125, 0.010), rough=0.22), 'knob', smooth=40); cyl(0.0275, 0.0012, (0, 0, 0.0574), mat('cap', (0.60, 0.58, 0.54), rough=0.25, metal=1), seg=48, part='knob'); box((0.0035, 0.024, 0.0016), (0, 0.026, 0.0580), enamel, bevel=0.0005, part='knob'); box((0.0028, 0.010, 0.0012), (0, 0.0445, 0.0136), enamel, bevel=0.0004, part='knob')
# the shelf for the line-up, under the height chart
box((1.65, 0.16, 0.035), (-0.30, Yb-0.085, 1.0), wood, bevel=0.006, dens=1.6); [box((0.03, 0.12, 0.09), (x, Yb-0.07, 0.94), steel, bevel=0.004) for x in (-1.02, 0.42)]

lamp('SPOT', (L[0], L[1], L[2]-0.01), 95, 0.05, 0, to=(L[0], L[1], 0), spot=math.radians(128), blend=0.12); lamp('AREA', (dx, Yb-0.07, 1.60), 7, 0.33, 1, to=(dx-0.1, 0, 1.0), sizey=0.35); lamp('AREA', (0.4, -2.4, 2.4), 10, 1.2, 2, to=(-0.2, 1.4, 1.1))
if HOW == 'look':
    for o in MOVE['lamp']+MOVE['tin']+MOVE['bulb']: o.location = L
    for o in MOVE['knob']: o.location = (0, 0.70, z)
    for o in MOVE['bulb']: o.hide_render = True
    for i, (e, t, g) in enumerate((((0.75, -2.0, 1.50), (0, 0.4, 0.98), None), ((0.12, -0.52, 1.12), (0.05, 0.5, 0.78), None), ((-0.2, -0.9, 1.35), (-0.3, 1.7, 1.25), [2, 1]))): look(f'{OUT}/room-{i}.jpg', e, t, on=g, samples=int(40*Q), w=860, h=484)
else:
    for o in MOVE['lamp']+MOVE['tin']: o['home'] = 1; o.location = L
    for k in ('bulb', 'knob', 'pane'): [setattr(o, 'hide_render', True) for o in MOVE[k]]
    bpy.context.view_layer.update()
    finish(OUT, 'room', 3, int(1024*min(1, Q)), int(64*Q), int(2048*min(1, Q)), {'lamp': list(L), 'seat': [0, 0.70, z], 'meter': [mxx, myy, T, tilt], 'mirror': [mx, Yb, mz, mw, mh], 'back': Yb, 'shelf': [-0.30, Yb-0.085, 1.0175, 1.65], 'table': T}, solid=('lamp', 'tin'), bounce=(0,))
