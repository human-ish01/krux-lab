# A hotel room by a lake in Nevada, at night, December 2012.   python hotel.py OUT_DIR [look|bake|pack] [quality]
#   lights: 0 the laptop, 1 the lamp by the bed, 2 the lamp by the window, 3 the lights of the casinos outside, 4 the hall
# The laptop stands on an upside-down waste bin, on the table, because Geoffrey Hinton could not sit down.
# What its screen says and the view are drawn live by the page.
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1
fresh(); rs = np.random.RandomState(9); pi = math.pi
paper_ = mat('wallp', (0.420, 0.335, 0.225), (0.375, 0.295, 0.195), rough=0.9, scale=2.2, dirt=0.14, fine=0.08); trim = mat('trim', (0.200, 0.092, 0.042), (0.120, 0.052, 0.024), rough=0.32, kind='wood', scale=4, stretch=(0.5, 3, 3), dirt=0.1, fine=0.12); trimv = mat('trimv', (0.190, 0.087, 0.040), (0.112, 0.048, 0.022), rough=0.32, kind='wood', scale=4, stretch=(3, 3, 0.5), dirt=0.1, fine=0.12)
carpet = mat('carpet', (0.210, 0.052, 0.040), (0.120, 0.046, 0.040), rough=1, scale=16, fine=0.3, dirt=0.12); ceil = mat('ceil', (0.55, 0.52, 0.45), rough=0.95, scale=2, fine=0.05); sheetm = mat('sheetm', (0.68, 0.66, 0.60), (0.62, 0.60, 0.54), rough=0.97, scale=10, fine=0.05); cover = mat('cover', (0.120, 0.150, 0.130), (0.200, 0.160, 0.085), rough=0.95, scale=11, fine=0.25)
drape = mat('drape', (0.270, 0.170, 0.075), (0.225, 0.138, 0.060), rough=0.98, scale=14, fine=0.2); brass = mat('brass', (0.56, 0.38, 0.14), (0.44, 0.28, 0.09), rough=0.26, metal=1, scale=9, fine=0.1, dirt=0.12); shade = mat('shade', (0.80, 0.68, 0.46), rough=0.9, scale=5, fine=0.04); alu = mat('alu', (0.56, 0.57, 0.58), (0.50, 0.51, 0.52), rough=0.38, metal=0.85, scale=8, fine=0.05); black = mat('black', (0.018, 0.018, 0.019), rough=0.4, scale=8, fine=0.08)
bin_ = mat('bin', (0.040, 0.034, 0.030), (0.028, 0.024, 0.021), rough=0.55, scale=9, dirt=0.2, dirtc=(0.13, 0.11, 0.09), fine=0.15); velvet = mat('velvet', (0.085, 0.150, 0.145), (0.062, 0.115, 0.110), rough=0.95, scale=12, fine=0.2); paper = mat('paper', (0.74, 0.72, 0.66), rough=0.92, scale=6, fine=0.03); glassy = mat('glassy', (0.30, 0.32, 0.32), rough=0.06); marb = mat('marb', (0.40, 0.36, 0.31), (0.28, 0.25, 0.21), rough=0.16, scale=4, fine=0.05); redm = mat('redm', (0.40, 0.035, 0.030), rough=0.5); leather = mat('leather', (0.085, 0.042, 0.022), (0.055, 0.027, 0.014), rough=0.45, scale=14, fine=0.2, dirt=0.15)
X0, X1, Y0, Y1, H = -2.3, 2.3, -4.6, 0.0, 2.6
box((X1-X0, Y1-Y0, 0.03), (0, (Y0+Y1)/2, -0.015), carpet, bevel=0, dens=0.9); box((X1-X0, Y1-Y0, 0.05), (0, (Y0+Y1)/2, H+0.025), ceil, bevel=0, dens=0.35)
wx0, wx1, wz0, wz1 = -1.35, 1.35, 0.42, 2.28
for a, b, c, d in ((X0, wx0, 0, H), (wx1, X1, 0, H), (wx0, wx1, 0, wz0), (wx0, wx1, wz1, H)): box((b-a, 0.14, d-c), ((a+b)/2, 0.07, (c+d)/2), paper_, bevel=0, dens=0.9)
for s, x in ((1, X0), (-1, X1)): box((0.08, Y1-Y0, H), (x-s*0.04, (Y0+Y1)/2, H/2), paper_, bevel=0, dens=0.6); box((0.020, Y1-Y0, 0.13), (x+s*0.010, (Y0+Y1)/2, 0.065), trim, bevel=0.005, dens=0.7); box((0.05, Y1-Y0, 0.07), (x+s*0.02, (Y0+Y1)/2, H-0.035), trim, bevel=0.012, dens=0.6)
box((X1-X0, 0.020, 0.13), (0, -0.010, 0.065), trim, bevel=0.005, dens=0.8); box((X1-X0, 0.05, 0.07), (0, -0.02, H-0.035), trim, bevel=0.012, dens=0.6)
cx, cz, w, h = 0, (wz0+wz1)/2, wx1-wx0, wz1-wz0
for a, b, c, d in ((0, h/2, w+0.12, 0.07), (0, -h/2, w+0.12, 0.07), (w/2, 0, 0.07, h), (-w/2, 0, 0.07, h)): box((c, 0.07, d), (cx+a, -0.012, cz+b), trim if c > d else trimv, bevel=0.008, dens=1.0)
for x in (-0.45, 0.45): box((0.035, 0.05, h), (x, 0.045, cz), alu, bevel=0.004, dens=0.8)
for s in (-1, 1): sheet(lambda u, v, s=s: (s*(w/2+0.28-0.48*u), -0.11-0.036*math.sin(u*37+s)-0.014*math.sin(u*83), wz1+0.16-v*2.42), 130, 12, drape, thick=0.004, dens=0.8)
box((w+1.1, 0.16, 0.20), (0, -0.10, wz1+0.19), drape, bevel=0.01, dens=0.9)

# the table at the window, the bin on it, the laptop on the bin
tx, ty, tz = 0.12, -1.02, 0.74
lathe([(0.0001, 0), (0.29, 0), (0.30, 0.02), (0.10, 0.06), (0.045, 0.10), (0.040, 0.36), (0.055, 0.56), (0.12, 0.665), (0.40, 0.690), (0.46, 0.700), (0.475, 0.715), (0.470, 0.738), (0.0001, 0.740)], (tx, ty, 0), trimv, seg=72, dens=1.3)
bh = 0.29; lathe([(0.112, bh), (0.108, bh+0.003), (0.0001, bh+0.003)], (tx-0.02, ty-0.02, tz), bin_, seg=60, dens=1.3); lathe([(0.151, 0), (0.156, 0.002), (0.156, 0.016), (0.150, 0.018), (0.113, bh-0.003), (0.112, bh)], (tx-0.02, ty-0.02, tz), bin_, seg=60, cap=False, dens=1.3)
lz = tz+bh+0.003; q = len(STILL)
box((0.325, 0.225, 0.012), (0, 0, 0.0075), alu, bevel=0.004, seg=3, dens=1.6); box((0.285, 0.100, 0.0012), (0, 0.040, 0.0140), black, bevel=0, dens=1.8); [box((0.0165, 0.0150, 0.0016), (-0.133+c*0.0190, 0.080-r*0.0190, 0.0150), black, bevel=0.0006, seg=1, dens=1.6) for r in range(5) for c in range(15) if not (r == 4 and 3 < c < 10)]; box((0.108, 0.0150, 0.0016), (-0.010, 0.004, 0.0150), black, bevel=0.0006); box((0.100, 0.070, 0.0008), (0, -0.060, 0.0138), alu, bevel=0)
tilt = -0.26; L = lambda x, z, d=0.0: (x, 0.1125+(z)*math.sin(-tilt)+d*math.cos(tilt), 0.014+z*math.cos(tilt)+d*math.sin(tilt))
box((0.325, 0.0065, 0.222), L(0, 0.111, 0.003), alu, (tilt, 0, 0), 0.003, 3, dens=1.6); box((0.317, 0.0010, 0.212), L(0, 0.111, -0.0007), black, (tilt, 0, 0), 0, dens=1.4)
tube([(-0.150, 0.1130, 0.013), (0.150, 0.1130, 0.013)], 0.0052, black, 12)
M = Matrix.Translation((tx-0.02, ty-0.03, lz))@Matrix.Rotation(0.06, 4, 'Z')
for o in STILL[q:]: o.data.transform(M)
tube(curve([tuple(M@Vector((-0.162, 0.06, 0.008))), (tx-0.30, ty+0.02, lz-0.10), (tx-0.33, ty+0.05, tz+0.012), (tx-0.42, ty+0.12, tz-0.01), (tx-0.50, ty+0.2, 0.30), (tx-0.6, ty+0.5, 0.012), (tx-0.7, -0.1, 0.012)], 12), 0.0036, sheetm, 8)
[box((0.21, 0.297, 0.0016), (tx+0.27+0.015*k, ty-0.10+0.02*k, tz+0.001+0.0017*k), paper, (0, 0, 0.30*k-0.35), 0, dens=1.3) for k in range(3)]; tube([(tx+0.20, ty-0.20, tz+0.010), (tx+0.33, ty-0.16, tz+0.010)], 0.0042, black, 8); lathe([(0.0001, 0), (0.030, 0), (0.033, 0.095), (0.031, 0.095), (0.028, 0.006), (0.0001, 0.005)], (tx+0.10, ty-0.31, tz), glassy, seg=32); box((0.115, 0.058, 0.008), (tx-0.24, ty-0.22, tz+0.004), black, (0, 0, 0.5), 0.003)

def lampstand(x, y, z, k=1.0):
    lathe([(0.0001, 0), (0.075*k, 0), (0.078*k, 0.012), (0.030*k, 0.030), (0.022*k, 0.07), (0.050*k, 0.14), (0.055*k, 0.20), (0.020*k, 0.28), (0.012*k, 0.30), (0.012*k, 0.40)], (x, y, z), brass, seg=44, dens=1.1); lathe([(0.185*k, 0.33), (0.110*k, 0.58), (0.108*k, 0.58), (0.182*k, 0.33)], (x, y, z), shade, seg=52, part='shade', cap=False)
def armchair(x, y, r):
    q = len(STILL); box((0.70, 0.68, 0.20), (0, 0, 0.28), velvet, bevel=0.05, seg=4, dens=0.8); box((0.52, 0.54, 0.14), (0, -0.04, 0.42), velvet, bevel=0.055, seg=5, dens=0.9); box((0.70, 0.17, 0.62), (0, 0.29, 0.62), velvet, (-0.14, 0, 0), 0.07, 5, dens=0.9); [box((0.13, 0.62, 0.30), (s*0.31, -0.01, 0.50), velvet, bevel=0.055, seg=5, dens=0.8) for s in (-1, 1)]; [lathe([(0.0001, 0), (0.014, 0), (0.024, 0.18), (0.0001, 0.18)], (sx*0.28, sy*0.26, 0), trimv, seg=16) for sx in (-1, 1) for sy in (-1, 1)]
    for o in STILL[q:]: o.data.transform(Matrix.Translation((x, y, 0))@Matrix.Rotation(r, 4, 'Z'))
armchair(-1.15, -1.05, 0.95); armchair(1.35, -1.00, -0.95)
lampstand(-1.85, -0.42, 0.62, 1.1); lathe([(0.0001, 0), (0.17, 0), (0.18, 0.02), (0.03, 0.05), (0.025, 0.56), (0.24, 0.59), (0.25, 0.61), (0.0001, 0.62)], (-1.85, -0.42, 0), trimv, seg=48)

# two beds on the right, a table between them, a picture, a suitcase, a coat
for by in (-2.35, -4.02):
    box((1.95, 1.18, 0.30), (X1-1.02, by, 0.17), trimv, bevel=0.01, dens=0.5); box((1.92, 1.15, 0.26), (X1-1.02, by, 0.44), sheetm, bevel=0.06, seg=5, dens=0.6)
    sheet(lambda u, v, by=by: (X1-2.02+1.38*u, by-0.63+1.26*v, 0.592+0.008*math.sin(u*9+v*11)+0.006*math.sin(u*23-v*7)-0.30*max(0, abs(v-0.5)*2-0.93)*14*0.5-0.30*max(0, 0.045-u)*11), 60, 44, cover, thick=0.020, dens=0.8)
    for d in (-0.28, 0.28): sheet(lambda u, v, by=by, d=d: (X1-0.58+0.42*u, by+d-0.25+0.50*v, 0.575+0.15*(max(0.0, math.sin(pi*u))**0.42)*(max(0.0, math.sin(pi*v))**0.42)+0.006*math.sin(u*13+v*9+d)), 28, 28, sheetm, dens=0.9)
    box((0.06, 1.24, 0.72), (X1-0.03, by, 0.72), trimv, bevel=0.015, dens=0.8)
box((0.40, 0.38, 0.52), (X1-0.21, -3.18, 0.26), trimv, bevel=0.008, dens=0.8); lampstand(X1-0.21, -3.18, 0.52); box((0.10, 0.16, 0.05), (X1-0.24, -3.06, 0.545), black, bevel=0.012)
box((0.03, 0.92, 0.62), (X1-0.015, -2.35, 1.62), brass, bevel=0.010, dens=0.9); box((0.012, 0.82, 0.52), (X1-0.031, -2.35, 1.62), velvet, bevel=0, dens=0.9)
box((0.70, 0.40, 0.23), (-1.86, -3.0, 0.40), leather, bevel=0.03, seg=4, dens=0.9); [box((0.035, 0.41, 0.24), (-1.86+a*0.2, -3.0, 0.40), trimv, bevel=0.006) for a in (-1, 1)]; [tube([(-1.86+a*0.34, -3.0+b*0.18, 0.28), (-1.86-a*0.30, -3.0+b*0.18, 0.0)], 0.011, trimv, 8) for a in (-1, 1) for b in (-1, 1)]
box((0.55, 1.50, 0.76), (X0+0.29, -1.75, 0.38), trimv, bevel=0.010, dens=0.7); box((0.58, 1.54, 0.03), (X0+0.29, -1.75, 0.775), marb, bevel=0.006, dens=1.0); [box((0.018, 0.66, 0.27), (X0+0.575, -1.75+a*0.36, 0.55-b*0.31), trim, bevel=0.006) for a in (-1, 1) for b in (0, 1)]; [lathe([(0.0001, 0.022), (0.012, 0.018), (0.008, 0), (0.0001, 0)], (X0+0.584, -1.75+a*0.36, 0.55-b*0.31), brass, seg=18, rot=(0, pi/2, 0)) for a in (-1, 1) for b in (0, 1)]
box((0.05, 0.98, 0.58), (X0+0.20, -1.75, 1.12), black, bevel=0.010, dens=0.9); box((0.16, 0.34, 0.03), (X0+0.24, -1.75, 0.805), black, bevel=0.006)

lamp('AREA', M@Vector(L(0, 0.111, -0.006)), 4.5, 0.31, 0, to=M@Vector((0, -1.0, 0.16)), sizey=0.20)
lamp('POINT', (X1-0.21, -3.18, 0.98), 26, 0.07, 1); lamp('POINT', (-1.85, -0.42, 1.12), 30, 0.07, 2)
lamp('AREA', (cx, 0.40, cz-0.2), 60, w, 3, to=(cx+0.2, -3.0, 0.8), sizey=h*0.8); lamp('AREA', (-1.4, Y0+0.05, 1.3), 20, 0.9, 4, to=(0.0, -1.0, 0.9), sizey=2.0)
for o in MOVE['shade']: o.visible_shadow = False
if HOW == 'look':
    for i, (e, t, g) in enumerate((((-0.55, -4.45, 1.55), (0.15, -0.8, 1.02), None), ((0.05, -2.15, 1.38), (0.10, -1.02, 1.10), None))): look(f'{OUT}/hotel-{i}.jpg', e, t, on=g, samples=int(40*Q), w=860, h=484, lens=42)
else:
    for k in MOVE: [setattr(o, 'hide_render', True) for o in MOVE[k]]
    c = [list(M@Vector(L(x, z, -0.0014))) for x, z in ((-0.1545, 0.009), (0.1545, 0.009), (-0.1545, 0.213))]
    finish(OUT, 'hotel', 5, int(1152*min(1, Q)), int(40*Q), int(1792*min(1, Q)), {'screen': c, 'window': [cx, 0.14, cz, w, h]})
