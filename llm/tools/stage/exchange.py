# An old telephone exchange at night.   python exchange.py OUT_DIR [look|bake|pack] [quality]
#   lights: 0 the green lamps over the switchboard, 1 the lamp on the card cabinet, 2 the moon through the window,
#           3 what the board's own little lamps throw, 4 what the call board throws, 5 the low light in the back
# The jacks, the names, the cords, the call board, the clock's hands and the cards are drawn live by the page.
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1
fresh(); rs = np.random.RandomState(8); pi = math.pi
plaster = mat('plaster', (0.165, 0.190, 0.165), (0.130, 0.152, 0.132), rough=0.95, scale=1.6, fine=0.06, dirt=0.35); ceil = mat('ceil', (0.24, 0.235, 0.21), rough=0.95, scale=2, fine=0.04, dirt=0.2)
oak = mat('oak', (0.250, 0.128, 0.055), (0.145, 0.068, 0.028), rough=0.36, kind='wood', scale=3, stretch=(0.35, 3, 3), dirt=0.2, fine=0.14); oakv = mat('oakv', (0.250, 0.128, 0.055), (0.150, 0.071, 0.029), rough=0.38, kind='wood', scale=3, stretch=(3, 3, 0.3), dirt=0.2, fine=0.14)
floor = mat('floor', (0.125, 0.070, 0.038), (0.072, 0.040, 0.022), rough=0.32, kind='wood', scale=1.4, stretch=(4, 0.25, 3), dirt=0.3, fine=0.18); black = mat('black', (0.020, 0.019, 0.019), (0.013, 0.013, 0.013), rough=0.35, scale=8, fine=0.08, dirt=0.1, dirtc=(0.07, 0.06, 0.05))
brass = mat('brass', (0.62, 0.42, 0.16), (0.44, 0.28, 0.09), rough=0.27, metal=1, scale=9, fine=0.1, dirt=0.2); iron = mat('iron', (0.070, 0.070, 0.072), (0.050, 0.050, 0.052), rough=0.5, metal=0.6, scale=9, fine=0.1, dirt=0.15)
green = mat('green', (0.020, 0.150, 0.085), (0.012, 0.105, 0.060), rough=0.22, scale=5, fine=0.03); white = mat('white', (0.75, 0.73, 0.66), rough=0.4, scale=6, fine=0.03); leather = mat('leather', (0.120, 0.036, 0.022), (0.080, 0.024, 0.016), rough=0.45, scale=14, fine=0.2, dirt=0.15)
paper = mat('paper', (0.62, 0.55, 0.40), (0.52, 0.45, 0.31), rough=0.95, scale=7, fine=0.05, dirt=0.15); cordr = mat('cordr', (0.240, 0.030, 0.024), rough=0.9, scale=40, fine=0.4); cordg = mat('cordg', (0.050, 0.120, 0.060), rough=0.9, scale=40, fine=0.4)
night = mat('night', (0.010, 0.016, 0.034), rough=1, fine=0)

X0, X1, Y0, H = -2.8, 2.7, -5.5, 3.1
box((X1-X0, -Y0, 0.03), ((X0+X1)/2, Y0/2, -0.015), floor, bevel=0, dens=0.9); box((X1-X0, -Y0, 0.05), ((X0+X1)/2, Y0/2, H+0.025), ceil, bevel=0, dens=0.35); box((X1-X0, 0.1, H), ((X0+X1)/2, 0.05, H/2), plaster, bevel=0, dens=0.7); box((X1-X0, 0.1, H), ((X0+X1)/2, Y0-0.05, H/2), plaster, bevel=0, dens=0.15); box((0.1, -Y0, H), (X1+0.05, Y0/2, H/2), plaster, bevel=0, dens=0.5)
# the left wall, with one tall window the moon comes through
wy, ww, wz0, wz1 = -2.1, 1.30, 0.85, 2.65
for y0, y1, z0, z1 in ((Y0, wy-ww/2, 0, H), (wy+ww/2, 0, 0, H), (wy-ww/2, wy+ww/2, 0, wz0), (wy-ww/2, wy+ww/2, wz1, H)): box((0.16, y1-y0, z1-z0), (X0-0.08, (y0+y1)/2, (z0+z1)/2), plaster, bevel=0, dens=0.5)
for s in (-1, 1): box((0.10, 0.06, wz1-wz0+0.12), (X0-0.02, wy+s*(ww/2+0.0), (wz0+wz1)/2), white, bevel=0.008); box((0.12 if s < 0 else 0.08, ww+0.16, 0.05), (X0+0.0, wy, wz0 if s < 0 else wz1), white, bevel=0.008)
[box((0.03, 0.025, wz1-wz0), (X0-0.07, wy+k*ww/3, (wz0+wz1)/2), white, bevel=0.003) for k in (-0.5, 0.5)]; [box((0.03, ww, 0.025), (X0-0.07, wy, wz0+k*(wz1-wz0)/4), white, bevel=0.003) for k in (1, 2, 3)]
box((0.02, 5, 4), (X0-1.2, wy, 1.6), night, bevel=0, dens=0.05)
for s in (0, 1): box((X1-X0, 0.02, 0.05), ((X0+X1)/2, -0.01, 1.02+s*0.0), oak, bevel=0.006) if s == 0 else box((X1-X0, 0.02, 0.16), ((X0+X1)/2, -0.01, 0.08), oak, bevel=0.006)

# the switchboard: an oak cabinet, the face for the jacks, a key shelf with cords in pairs
BX, BW = -0.98, 2.62; FY, Z0, Z1 = -0.42, 1.08, 1.94    # middle and width, front of the face, its foot and its top
box((BW, 0.42, 0.10), (BX, -0.21, Z1+0.17), oak, bevel=0.012, seg=3); box((BW+0.10, 0.50, 0.035), (BX, -0.23, Z1+0.235), oak, bevel=0.012, seg=3); box((BW, 0.38, Z1+0.1-0.72), (BX, -0.19, (Z1+0.1+0.72)/2), black, bevel=0, dens=0.3)
for s in (-1, 1): box((0.09, 0.50, Z1+0.22), (BX+s*(BW/2+0.0), -0.24, (Z1+0.22)/2), oakv, bevel=0.012, seg=3); box((0.07, 0.42, 0.10), (BX+s*(BW/2), -0.66, 0.77), oak, bevel=0.02, seg=3)
for z, h in ((Z0-0.03, 0.05), (Z1+0.06, 0.12)): box((BW-0.09, 0.05, h), (BX, FY+0.015, z), oak, bevel=0.007)
box((BW-0.09, 0.02, Z1-Z0), (BX, FY+0.030, (Z0+Z1)/2), black, bevel=0, dens=0.4)
box((BW-0.09, 0.44, 0.035), (BX, -0.64, 0.80), oak, bevel=0.010, seg=3, dens=1.2); box((BW-0.09, 0.22, 0.03), (BX, -0.50, 0.875), black, (0.45, 0, 0), 0.004, dens=1.1); box((BW-0.09, 0.03, 0.74), (BX, -0.42, 0.40), oakv, bevel=0.004, dens=0.7)
[box((0.72, 0.012, 0.52), (BX+k*0.84, -0.440, 0.40), oakv, bevel=0.01, dens=0.8) for k in (-1, 0, 1)]
for k in range(20):   # plugs waiting in their holes, a small switch and a lamp for each pair
    x = BX-BW/2+0.16+k*0.1215
    for j, c in ((0, cordr), (1, cordg)):
        y, z = -0.565+j*0.075, 0.862+j*0.037; lathe([(0.0125, 0), (0.0125, 0.006), (0.0075, 0.008), (0.0075, 0.016), (0.0092, 0.018), (0.0092, 0.052), (0.0045, 0.056), (0.0045, 0.082), (0.0028, 0.088), (0.0001, 0.090)], (x, y, z), brass, seg=14, rot=(0.45, 0, 0), cap=False, dens=0.7); lathe([(0.0100, 0.017), (0.0104, 0.020), (0.0104, 0.050), (0.0092, 0.053)], (x, y, z), c, seg=14, rot=(0.45, 0, 0), cap=False, dens=0.7)
    lathe([(0.009, 0), (0.009, 0.003), (0.0045, 0.004), (0.0055, 0.028), (0.0001, 0.032)], (x, -0.735, 0.817), black, seg=12, cap=False, dens=0.6); lathe([(0.0085, 0), (0.0085, 0.004), (0.0001, 0.007)], (x, -0.685, 0.817), white, seg=12, cap=False, dens=0.6)
# three high chairs, headsets, a mouthpiece on a bent arm for every place
for k in (-1, 0, 1):
    cx, cy, r = BX+k*0.84+(0.05 if k else -0.03), -1.18-0.12*(k == 0), (0.35, -0.2, -0.5)[k+1]; q = len(STILL)
    lathe([(0.0001, 0.62), (0.17, 0.62), (0.19, 0.60), (0.19, 0.575), (0.17, 0.56), (0.0001, 0.56)], (0, 0, 0), leather, seg=36); tube([(0, 0, 0.56), (0, 0, 0.10)], 0.018, iron, 12); [tube(curve([(0, 0, 0.18), (0.11*math.cos(t), 0.11*math.sin(t), 0.13), (0.24*math.cos(t), 0.24*math.sin(t), 0.012)], 6), 0.012, iron, 8) for t in np.linspace(0.4, 0.4+2*pi, 5)[:-1]]
    tube([(0.17*math.cos(t), 0.17*math.sin(t), 0.27) for t in np.linspace(0, 2*pi, 28)[:-1]], 0.007, iron, 8, closed=True); [tube([(s*0.09, -0.15, 0.57), (s*0.10, -0.20, 0.92)], 0.008, iron, 8) for s in (-1, 1)]; sheet(lambda u, v: ((u-0.5)*0.32, -0.205-0.045*math.cos((u-0.5)*pi)+0.0, 0.80+v*0.17), 14, 5, oak, thick=0.014)
    for o in STILL[q:]: o.data.transform(Matrix.Translation((cx, cy, 0)) @ Matrix.Rotation(r, 4, 'Z'))
    mx = BX+k*0.84+0.30; tube(curve([(mx, -0.44, 1.99), (mx, -0.62, 2.00), (mx-0.02, -0.76, 1.90), (mx-0.03, -0.80, 1.79)], 8), 0.006, brass, 8) if False else None
hx = BX+BW/2-0.02; q = len(STILL); tube([(0.078*math.cos(t), 0, 0.092*math.sin(t)) for t in np.linspace(0, pi, 22)], 0.005, brass, 8); [lathe([(0.030, -0.014), (0.036, 0), (0.030, 0.014), (0.0001, 0.012)], (s*0.078, 0, -0.012), black, seg=26, rot=(0, s*pi/2, 0)) for s in (-1, 1)]; tube(curve([(0.078, 0, -0.03), (0.08, -0.05, -0.09), (0.02, -0.10, -0.12)], 8), 0.004, brass, 8); lathe([(0.010, 0), (0.022, 0.018), (0.020, 0.018), (0.0001, 0.004)], (0.02, -0.10, -0.12), black, seg=20, rot=(1.2, 0, 0), cap=False)
for o in STILL[q:]: o.data.transform(Matrix.Translation((BX+0.42, -0.70, 0.835)) @ Matrix.Rotation(1.35, 4, 'X') @ Matrix.Rotation(0.5, 4, 'Z'))
# three green lamps on long rods
for k in (-1, 0, 1):
    x, y, z = BX+k*0.86, -0.92, 2.36; tube([(x, y, H), (x, y, z+0.10)], 0.006, brass, 8); lathe([(0.030, 0.115), (0.034, 0.090), (0.060, 0.075), (0.130, 0.030), (0.165, -0.010), (0.170, -0.016)], (x, y, z), green, seg=48, cap=False); lathe([(0.168, -0.0155), (0.128, 0.026), (0.058, 0.070), (0.0001, 0.078)], (x, y, z), white, seg=48, cap=False)

# the call board, in an oak frame, and under it a cabinet full of little drawers
SX, SZ, SW, SH = 1.42, 1.86, 1.52, 0.94
for s in (-1, 1): box((SW+0.14, 0.07, 0.07), (SX, -0.03, SZ+s*(SH/2+0.035)), oak, bevel=0.012, seg=3, dens=1.2); box((0.07, 0.07, SH), (SX+s*(SW/2+0.035), -0.03, SZ), oakv, bevel=0.012, seg=3, dens=1.2)
box((SW, 0.012, SH), (SX, -0.006, SZ), black, bevel=0, dens=0.3)
CX, CW, CH, CD = 1.42, 1.56, 1.10, 0.46
box((CW, CD-0.02, CH-0.06), (CX, -CD/2+0.01, CH/2+0.02), oakv, bevel=0.004, dens=0.6); box((CW+0.08, CD+0.06, 0.035), (CX, -CD/2-0.01, CH+0.01), oak, bevel=0.012, seg=3, dens=1.4); box((CW+0.04, CD+0.02, 0.08), (CX, -CD/2, 0.04), oak, bevel=0.01)
nx, nz = 8, 6
for i in range(nx):
    for j in range(nz):
        w, h = (CW-0.06)/nx, (CH-0.16)/nz; x, z = CX-CW/2+0.03+(i+0.5)*w, 0.11+(j+0.5)*h; out = 0.13 if (i, j) in ((5, 4), (1, 2)) else 0.0
        box((w-0.014, 0.018+out, h-0.014), (x, -CD-0.004-out/2, z), oak, bevel=0.004, dens=1.1); box((0.070, 0.003, 0.030), (x, -CD-0.0145-out, z+0.030), brass, bevel=0.001, seg=1, dens=1.0); box((0.060, 0.002, 0.021), (x, -CD-0.0165-out, z+0.030), paper, bevel=0, dens=1.0); lathe([(0.0045, 0), (0.0045, 0.010), (0.011, 0.016), (0.0105, 0.021), (0.0001, 0.024)], (x, -CD-0.013-out, z-0.020), brass, seg=16, rot=(pi/2, 0, 0), cap=False, dens=0.9)
        if out: [box((w-0.034, 0.0016, h-0.055), (x, -CD-0.008-out+0.02+k*0.0062, z+0.012+rs.rand()*0.006), paper, bevel=0, dens=0.5) for k in range(16)]
lx, ly, lz = CX+0.62, -0.20, CH+0.028; lathe([(0.075, 0), (0.078, 0.008), (0.030, 0.020), (0.010, 0.034), (0.010, 0.25), (0.0001, 0.255)], (lx, ly, lz), brass, seg=32); q = len(STILL)
sheet(lambda u, v: ((u-0.5)*0.24, 0.062*math.sin((v-0.5)*pi*0.92), 0.052*math.cos((v-0.5)*pi*0.92)), 4, 16, green, thick=0.004)
for o in STILL[q:]: o.data.transform(Matrix.Translation((lx, ly-0.02, lz+0.23)))
# a clock without hands, a bell, a coat hook with a coat, a stool with a cup
ckx, ckz = -0.98, 2.72; lathe([(0.185, 0), (0.200, 0.012), (0.200, 0.040), (0.176, 0.050), (0.172, 0.030)], (ckx, 0.0, ckz), oak, seg=56, rot=(pi/2, 0, 0), cap=False); lathe([(0.176, 0.028), (0.0001, 0.028)], (ckx, 0, ckz), white, seg=56, rot=(pi/2, 0, 0), cap=False); [box((0.006 if k % 3 else 0.011, 0.002, 0.024 if k % 3 else 0.034), (ckx+0.145*math.sin(k*pi/6), -0.030, ckz+0.145*math.cos(k*pi/6)), black, (0, k*pi/6, 0), 0) for k in range(12)]
for s in (-1, 1): lathe([(0.046, 0), (0.044, 0.016), (0.028, 0.034), (0.0001, 0.040)], (0.50+s*0.052, -0.012, 2.66), brass, seg=30, rot=(pi/2, 0, 0), cap=False)
box((0.10, 0.03, 0.12), (0.50, -0.015, 2.53), oak, bevel=0.008); tube([(0.50, -0.03, 2.58), (0.50, -0.034, 2.655)], 0.003, iron, 6); lathe([(0.0001, -0.009), (0.009, 0), (0.0001, 0.009)], (0.50, -0.034, 2.66), brass, seg=12)
sx, sy = 2.28, -1.55; lathe([(0.0001, 0.45), (0.16, 0.45), (0.165, 0.44), (0.165, 0.425), (0.0001, 0.42)], (sx, sy, 0), oak, seg=36); [tube([(sx+0.10*math.cos(t), sy+0.10*math.sin(t), 0.43), (sx+0.16*math.cos(t), sy+0.16*math.sin(t), 0)], 0.013, oak, 8) for t in np.linspace(0.3, 0.3+2*pi, 5)[:-1]]; lathe([(0.030, 0), (0.036, 0.004), (0.040, 0.075), (0.037, 0.075), (0.033, 0.010), (0.0001, 0.008)], (sx, sy, 0.45), white, seg=32)

[lamp('SPOT', (BX+k*0.86, -0.92, 2.36), 52, 0.05, 0, to=(BX+k*0.86, -0.72, 0.8), spot=2.75, blend=0.35) for k in (-1, 0, 1)]
lamp('AREA', (lx, ly-0.02, lz+0.225), 7, 0.20, 1, to=(lx, ly-0.05, 0), sizey=0.05); lamp('POINT', (lx, ly-0.04, lz+0.215), 2.0, 0.03, 1)
lamp('SUN', (X0-3, wy-1.2, 4), 5.0, 0.012, 2, to=(X0+1.35, wy-0.35, 0.0)); lamp('AREA', (X0-0.25, wy, 1.8), 14, ww, 2, to=(0, wy, 1.3), sizey=1.8)
lamp('AREA', (BX, FY-0.05, (Z0+Z1)/2), 26, BW-0.2, 3, to=(BX, -3, 1.3), sizey=0.8); lamp('AREA', (SX, -0.09, SZ), 34, SW, 4, to=(SX, -4, SZ-0.3), sizey=SH)
lamp('AREA', (0.4, -4.3, H-0.05), 34, 1.6, 5, to=(0.2, -2.2, 0), sizey=0.8); lamp('SPOT', (0.6, -3.2, H-0.1), 60, 0.2, 5, to=(1.2, 0, 1.6), spot=1.4, blend=1)
if HOW == 'look':
    for i, (e, t, f) in enumerate((((0.30, -5.1, 1.70), (0.10, -0.4, 1.45), 42), ((-0.98, -2.6, 1.72), (-0.98, -0.42, 1.44), 42), ((0.5, -2.6, 1.6), (1.35, -0.3, 0.95), 42))): look(f'{OUT}/ex-{i}.jpg', e, t, samples=int(36*Q), w=860, h=484, lens=f)
else:
    w = BW-0.09
    finish(OUT, 'exchange', 6, int(1536*min(1, Q)), int(32*Q), int(2048*min(1, Q)), {'face': [BX, FY+0.018, Z0, Z1, w], 'screen': [[SX-SW/2, -0.014, SZ-SH/2], [SX+SW/2, -0.014, SZ-SH/2], [SX-SW/2, -0.014, SZ+SH/2]], 'clock': [ckx, -0.032, ckz], 'top': [CX, CW, CH+0.028, CD]})
