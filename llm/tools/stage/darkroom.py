# A photographer's darkroom at night.   python darkroom.py OUT_DIR [look|bake|pack] [quality]
#   lights: 0 the red safelights, 1 what the projector screen throws, 2 the old TV, 3 what the big tray throws,
#           4 the white tube on the ceiling, 5 a low red fill from the back
# The prints on the line, the dots and arrows in the big tray, the screen and the TV picture are drawn live by the page.
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1
fresh(); rs = np.random.RandomState(9); pi = math.pi
wall = mat('wall', (0.300, 0.285, 0.270), (0.235, 0.222, 0.210), rough=0.92, scale=1.5, fine=0.06, dirt=0.35); ceil = mat('ceil', (0.26, 0.25, 0.24), rough=0.95, scale=2, fine=0.04, dirt=0.2)
tile = mat('tile', (0.420, 0.410, 0.390), (0.350, 0.340, 0.325), rough=0.22, scale=6, fine=0.03, dirt=0.18); grout = mat('grout', (0.10, 0.095, 0.09), rough=0.95, scale=10, fine=0.1)
floor = mat('floor', (0.075, 0.072, 0.072), (0.050, 0.048, 0.048), rough=0.30, scale=2.4, fine=0.14, dirt=0.3); wood = mat('wood', (0.230, 0.125, 0.060), (0.140, 0.070, 0.032), rough=0.42, kind='wood', scale=3, stretch=(0.35, 3, 3), dirt=0.25, fine=0.14); woodv = mat('woodv', (0.230, 0.125, 0.060), (0.140, 0.070, 0.032), rough=0.44, kind='wood', scale=3, stretch=(3, 3, 0.3), dirt=0.25, fine=0.14)
steel = mat('steel', (0.52, 0.52, 0.53), (0.40, 0.40, 0.41), rough=0.26, metal=1, scale=9, fine=0.1, dirt=0.2); black = mat('black', (0.022, 0.021, 0.021), (0.014, 0.014, 0.014), rough=0.38, scale=8, fine=0.08, dirt=0.12, dirtc=(0.07, 0.06, 0.05)); grey = mat('grey', (0.17, 0.18, 0.18), (0.13, 0.135, 0.135), rough=0.45, scale=7, fine=0.08, dirt=0.2)
white = mat('white', (0.72, 0.71, 0.68), rough=0.35, scale=6, fine=0.03, dirt=0.12); red = mat('red', (0.55, 0.020, 0.012), rough=0.25, scale=6, fine=0.02); amber = mat('amber', (0.130, 0.045, 0.012), (0.080, 0.026, 0.008), rough=0.12, scale=6, fine=0.03); paper = mat('paper', (0.66, 0.62, 0.52), (0.56, 0.52, 0.42), rough=0.95, scale=7, fine=0.05, dirt=0.15); brass = mat('brass', (0.62, 0.42, 0.16), rough=0.3, metal=1, scale=9, fine=0.1)
rubber = mat('rubber', (0.36, 0.06, 0.035), rough=0.7, scale=8, fine=0.05); cloth = mat('cloth', (0.10, 0.10, 0.11), (0.07, 0.07, 0.08), rough=0.98, scale=30, fine=0.4)

X0, X1, Y0, H = -2.9, 2.75, -5.4, 2.95
box((X1-X0, -Y0, 0.03), ((X0+X1)/2, Y0/2, -0.015), floor, bevel=0, dens=0.9); box((X1-X0, -Y0, 0.05), ((X0+X1)/2, Y0/2, H+0.025), ceil, bevel=0, dens=0.35); box((X1-X0, 0.1, H), ((X0+X1)/2, 0.05, H/2), wall, bevel=0, dens=0.8); box((X1-X0, 0.1, H), ((X0+X1)/2, Y0-0.05, H/2), wall, bevel=0, dens=0.15)
for x in (X0-0.05, X1+0.05): box((0.1, -Y0, H), (x, Y0/2, H/2), wall, bevel=0, dens=0.5)
box((X1-X0, 0.018, 0.12), ((X0+X1)/2, -0.009, 0.06), wood, bevel=0.005)
# tiles behind the wet bench
TX0, TX1 = X0+0.0, 0.62; box((TX1-TX0, 0.010, 0.62), ((TX0+TX1)/2, -0.005, 1.20), grout, bevel=0, dens=0.4); n = int((TX1-TX0)/0.152)
[box((0.147, 0.008, 0.147), (TX0+0.076+i*0.152, -0.012, 0.965+j*0.152), tile, bevel=0.003, seg=1, dens=0.9) for i in range(n+0) for j in range(4)]

# the wet bench: a steel top with a lip, wooden frame, bottles below
BX0, BX1, BD, BZ = -2.86, 0.60, 0.92, 0.88; bx = (BX0+BX1)/2; bw = BX1-BX0
box((bw, BD, 0.035), (bx, -BD/2-0.01, BZ-0.0175), steel, bevel=0.006, dens=1.2); box((bw, 0.018, 0.055), (bx, -BD-0.012, BZ-0.008), steel, bevel=0.006, seg=3, dens=1.1); box((0.018, BD, 0.055), (BX1, -BD/2-0.01, BZ-0.008), steel, bevel=0.006)
for x in (BX0+0.05, bx, BX1-0.05): [box((0.07, 0.07, BZ-0.035), (x, y, (BZ-0.035)/2), woodv, bevel=0.008) for y in (-0.08, -BD+0.06)]
box((bw, 0.03, 0.10), (bx, -BD+0.03, BZ-0.10), wood, bevel=0.006); box((bw-0.1, BD-0.16, 0.025), (bx, -BD/2, 0.26), wood, bevel=0.005)
def tray(x, y, w, d, h, m, z=BZ):   # a developing tray: sloped sides and a rolled lip
    t = 0.012; a = 0.022
    box((w, d, t), (x, y, z+t/2+0.004), m, bevel=0.004, dens=1.6)
    for s in (-1, 1): box((w+2*a, t, h), (x, y+s*(d/2+a/2), z+h/2), m, (-s*0.30, 0, 0), 0.004, dens=1.2); box((t, d+2*a, h), (x+s*(w/2+a/2), y, z+h/2), m, (0, s*0.30, 0), 0.004, dens=1.2)
    c = [(x-w/2-a, y-d/2-a, z+h), (x+w/2+a, y-d/2-a, z+h), (x+w/2+a, y+d/2+a, z+h), (x-w/2-a, y+d/2+a, z+h)]; P = []
    for k in range(4): p, q = np.array(c[k]), np.array(c[(k+1) % 4]); u = (q-p)/np.linalg.norm(q-p); P += [tuple(p+u*0.02), tuple(q-u*0.02)]
    tube(P, 0.0085, m, 10, closed=True)
TX, TY, TW, TD = -0.62, -0.49, 0.98, 0.66    # the big tray
tray(TX, TY, TW, TD, 0.062, black); tray(0.28, -0.46, 0.34, 0.44, 0.060, rubber); tray(-1.50, -0.48, 0.38, 0.48, 0.060, white)
[box((0.24, 0.30, 0.001), (0.28, -0.46, BZ+0.022), paper, (0, 0, 0.12), 0)]; [box((0.012, 0.21, 0.004), (0.18+k*0.02, -0.62+0.02*k, BZ+0.070+k*0.003), wood, (0.06, 0, 0.5+0.16*k), 0.002) for k in (0, 1)]
# tap and pipe
tube(curve([(-1.16, -0.02, 1.32), (-1.16, -0.12, 1.33), (-1.16, -0.23, 1.32), (-1.16, -0.27, 1.27), (-1.16, -0.275, 1.21)], 8), 0.013, steel, 14); lathe([(0.030, 0), (0.030, 0.012), (0.018, 0.020)], (-1.16, -0.012, 1.32), steel, seg=26, rot=(pi/2, 0, 0)); tube([(-1.205, -0.09, 1.375), (-1.115, -0.09, 1.375)], 0.006, steel, 10); lathe([(0.008, 0), (0.008, 0.045)], (-1.16, -0.09, 1.335), steel, seg=16)
# the enlarger: board, column, head with a bellows and a lens
ex, ey = -2.36, -0.40; box((0.46, 0.50, 0.03), (ex, ey, BZ+0.02), wood, bevel=0.006, dens=1.2); box((0.30, 0.38, 0.012), (ex, ey-0.04, BZ+0.041), black, bevel=0.003); box((0.24, 0.30, 0.002), (ex, ey-0.04, BZ+0.048), white, bevel=0)
box((0.05, 0.05, 1.05), (ex, ey+0.19, BZ+0.55), steel, (0.0, 0, 0), 0.006); box((0.10, 0.10, 0.12), (ex, ey+0.17, BZ+0.72), grey, bevel=0.012, seg=3); box((0.07, 0.24, 0.05), (ex, ey+0.05, BZ+0.72), grey, bevel=0.01, seg=3)
hz = BZ+0.66; lathe([(0.030, 0), (0.034, 0.006), (0.034, 0.040), (0.050, 0.046), (0.050, 0.060)], (ex, ey-0.04, hz-0.12), black, seg=36); [lathe([(0.060, 0), (0.078, 0.009), (0.060, 0.018)], (ex, ey-0.04, hz-0.06+k*0.018), black, seg=4, rot=(0, 0, pi/4), smooth=10) for k in range(5)]
lathe([(0.105, 0), (0.110, 0.012), (0.110, 0.05), (0.095, 0.16), (0.078, 0.27), (0.060, 0.30), (0.0001, 0.305)], (ex, ey-0.04, hz+0.03), grey, seg=48); lathe([(0.016, 0), (0.019, 0.004), (0.019, 0.026), (0.0001, 0.030)], (ex+0.052, ey+0.17, BZ+0.72), black, seg=22, rot=(0, pi/2, 0))
# a shelf with bottles and jars, above
sz = 1.74; box((1.02, 0.20, 0.028), (-2.36, -0.10, sz), wood, bevel=0.005, dens=1.2); [box((0.03, 0.16, 0.14), (-2.36+s*0.42, -0.08, sz-0.08), wood, bevel=0.005) for s in (-1, 1)]
def bottle(x, y, z, r, h, m, cap=black): lathe([(r*0.92, 0), (r, 0.008), (r, h*0.62), (r*0.86, h*0.72), (r*0.36, h*0.84), (r*0.34, h*0.93)], (x, y, z), m, seg=34); lathe([(r*0.42, 0), (r*0.42, h*0.09), (0.0001, h*0.092)], (x, y, z+h*0.91), cap, seg=22); sheet(lambda u, v: (x+(r+0.0012)*math.sin((u-0.5)*2.0), y-(r+0.0012)*math.cos((u-0.5)*2.0), z+h*(0.16+0.34*v)), 12, 2, paper)
for k, (r, h, m) in enumerate(((0.052, 0.24, amber), (0.046, 0.20, amber), (0.058, 0.27, amber), (0.040, 0.16, white), (0.050, 0.23, amber), (0.044, 0.18, grey), (0.056, 0.25, amber))): bottle(-2.80+k*0.142, -0.105+0.01*(k % 2), sz+0.014, r, h, m, red if k == 3 else black)
for k, (r, h) in enumerate(((0.085, 0.36), (0.085, 0.36), (0.07, 0.30), (0.09, 0.38), (0.075, 0.32), (0.085, 0.36))): bottle(-2.55+k*0.40+0.05*(k % 3), -0.42, 0.273, r, h, amber if k % 2 else white)
[box((0.30, 0.24, 0.045), (-0.10+0.01*k, -0.40, 0.296+k*0.046), (black, paper, grey)[k % 3], (0, 0, 0.05*k), 0.004) for k in range(4)]; lathe([(0.10, 0), (0.12, 0.02), (0.13, 0.26), (0.125, 0.26), (0.11, 0.02), (0.0001, 0.015)], (0.36, -0.44, 0.273), steel, seg=40)
# a big timer on the tiles, a thermometer, tongs on a hook, an apron
tx, tz = -1.62, 1.72; box((0.27, 0.075, 0.29), (tx, -0.04, tz), black, bevel=0.02, seg=4); lathe([(0.112, 0), (0.118, 0.006), (0.118, 0.012), (0.106, 0.012)], (tx, -0.078, tz+0.005), steel, seg=56, rot=(pi/2, 0, 0), cap=False); lathe([(0.108, 0.004), (0.0001, 0.004)], (tx, -0.078, tz+0.005), white, seg=56, rot=(pi/2, 0, 0), cap=False)
[box((0.004 if k % 5 else 0.007, 0.0015, 0.010 if k % 5 else 0.020), (tx+0.093*math.sin(k*pi/30), -0.0835, tz+0.005+0.093*math.cos(k*pi/30)), black, (0, k*pi/30, 0), 0, dens=0.5) for k in range(60)]; box((0.007, 0.002, 0.085), (tx+0.028, -0.086, tz+0.034), red, (0, 0.78, 0), 0); lathe([(0.010, 0), (0.0001, 0.006)], (tx, -0.085, tz+0.005), black, seg=18, rot=(pi/2, 0, 0))
sheet(lambda u, v: (X0+0.03+0.02*math.sin(u*9), -1.75+(u-0.5)*(0.50-0.18*v**3), 0.75+v*0.95), 18, 8, cloth, thick=0.004); lathe([(0.012, 0), (0.008, 0.05), (0.016, 0.06), (0.0001, 0.07)], (X0, -1.75, 1.74), brass, seg=18, rot=(0, pi/2, 0))
# the line for the prints: a cord between two hooks
LX0, LX1, LZ = -1.34, 0.36, 2.02; LY = -0.62
for x in (LX0-0.24, LX1+0.24): tube([(x, 0, LZ+0.16), (x, LY, LZ+0.16)], 0.008, steel, 10); lathe([(0.022, 0), (0.022, 0.010)], (x, -0.001, LZ+0.16), steel, seg=20, rot=(pi/2, 0, 0)); tube([(x, LY, LZ+0.16), (x, LY, LZ)], 0.004, steel, 8)
tube([(LX0-0.24+(LX1-LX0+0.48)*k/24, LY, LZ-0.012*math.sin(pi*k/24)) for k in range(25)], 0.0024, white, 8)

# a pull-down screen on the right, and under it an old TV on a cabinet
SX, SZ, SW, SH = 1.62, 1.93, 1.52, 0.94
lathe([(0.032, 0), (0.032, SW+0.16)], (SX-SW/2-0.08, -0.055, SZ+SH/2+0.06), steel, seg=28, rot=(0, pi/2, 0)); [box((0.05, 0.09, 0.10), (SX+s*(SW/2+0.09), -0.045, SZ+SH/2+0.06), black, bevel=0.01) for s in (-1, 1)]; box((SW+0.05, 0.004, SH+0.05), (SX, -0.048, SZ), black, bevel=0, dens=0.5); box((SW+0.07, 0.020, 0.028), (SX, -0.050, SZ-SH/2-0.036), steel, bevel=0.008, seg=3)
box((SW, 0.003, SH), (SX, -0.051, SZ), white, bevel=0, dens=0.3)
CX, CW, CD, CH = 1.62, 1.44, 0.50, 0.62; box((CW, CD, 0.035), (CX, -CD/2-0.02, CH), wood, bevel=0.008, seg=3, dens=1.2); [box((0.035, CD-0.02, CH-0.06), (CX+s*(CW/2-0.03), -CD/2-0.02, CH/2), woodv, bevel=0.005) for s in (-1, 0, 1)]; box((CW-0.06, CD-0.04, 0.025), (CX, -CD/2-0.02, 0.09), wood, bevel=0.004); box((CW-0.08, 0.02, CH-0.12), (CX, -0.04, CH/2), woodv, bevel=0, dens=0.4)
[box((0.055, 0.20, 0.27), (CX-CW/2+0.10+k*0.062, -0.30+0.01*(k % 3), 0.24), (red, black, grey, paper, amber)[k % 5], (0, 0.0, 0), 0.004) for k in range(9)]; [box((0.40, 0.30, 0.05), (CX+0.35, -0.28, 0.13+k*0.054), (black, paper, grey)[k % 3], (0, 0, 0.04*(k-2)), 0.004) for k in range(5)]
VX, VY, VZ, VW, VH = 1.44, -0.30, CH+0.018+0.255, 0.44, 0.33   # the TV: a wooden box, a dark face, a fat glass
box((0.68, 0.40, 0.46), (VX, VY, VZ), wood, bevel=0.022, seg=4, dens=1.3); box((0.64, 0.02, 0.42), (VX, VY-0.200, VZ), black, bevel=0.012, seg=3, dens=1.1)
for s in (-1, 1): box((VW+0.044, 0.026, 0.024), (VX-0.075, VY-0.212, VZ+s*(VH/2+0.011)), grey, bevel=0.008, seg=3); box((0.024, 0.026, VH), (VX-0.075+s*(VW/2+0.011), VY-0.212, VZ), grey, bevel=0.008, seg=3)
[lathe([(0.026, 0), (0.026, 0.012), (0.020, 0.022), (0.0001, 0.023)], (VX+0.245, VY-0.210, VZ+z), steel, seg=32, rot=(pi/2, 0, 0)) for z in (0.13, 0.055)]; [box((0.085, 0.003, 0.004), (VX+0.245, VY-0.2115, VZ-0.04-0.012*k), grey, bevel=0.001, seg=1) for k in range(10)]
[tube([(VX+0.02, VY+0.05, VZ+0.23), (VX+0.02+s*0.17, VY+0.06, VZ+0.42)], 0.0028, steel, 8) for s in (-1, 1)]; lathe([(0.045, 0), (0.040, 0.02), (0.0001, 0.032)], (VX+0.02, VY+0.05, VZ+0.228), black, seg=30)
lathe([(0.032, 0), (0.038, 0.004), (0.042, 0.080), (0.039, 0.080), (0.035, 0.010), (0.0001, 0.008)], (VX+0.55, -0.33, CH+0.018), white, seg=32)
# a stool, three red lamps, a white tube, a red box over the shelf
px, py = 0.98, -1.35; lathe([(0.0001, 0.64), (0.165, 0.64), (0.17, 0.63), (0.17, 0.612), (0.0001, 0.605)], (px, py, 0), wood, seg=40); [tube([(px+0.10*math.cos(t), py+0.10*math.sin(t), 0.61), (px+0.19*math.cos(t), py+0.19*math.sin(t), 0)], 0.013, woodv, 10) for t in np.linspace(0.5, 0.5+2*pi, 5)[:-1]]; tube([(px+0.155*math.cos(t), py+0.155*math.sin(t), 0.24) for t in np.linspace(0, 2*pi, 28)[:-1]], 0.007, steel, 8, closed=True)
SAFE = ((-1.95, -0.98, 2.34), (-0.36, -1.02, 2.42), (1.10, -1.30, 2.44))
for x, y, z in SAFE: tube([(x, y, H), (x, y, z+0.13)], 0.005, black, 8); lathe([(0.022, 0.15), (0.030, 0.12), (0.060, 0.105), (0.120, 0.03), (0.135, 0.0), (0.137, -0.006)], (x, y, z), black, seg=48, cap=False); lathe([(0.131, 0.004), (0.090, -0.012), (0.0001, -0.020)], (x, y, z), red, seg=48, cap=False)
box((1.30, 0.07, 0.04), (0.2, -2.2, H-0.02), grey, bevel=0.008); lathe([(0.013, 0), (0.013, 1.18)], (-0.39, -2.2, H-0.055), white, seg=20, rot=(0, pi/2, 0))

[lamp('SPOT', (x, y, z-0.02), 46, 0.10, 0, to=(x+(0.10 if x < 0 else 0.0), y+0.32, 0), spot=2.7, blend=0.5) for x, y, z in SAFE]; [lamp('POINT', (x, y, z-0.06), 3.0, 0.07, 0) for x, y, z in SAFE]
lamp('AREA', (SX, -0.09, SZ), 40, SW, 1, to=(SX, -4, SZ-0.35), sizey=SH); lamp('AREA', (VX-0.075, VY-0.25, VZ), 11, VW, 2, to=(VX-0.1, -3, VZ-0.1), sizey=VH); lamp('AREA', (TX, TY, BZ+0.06), 14, TW, 3, to=(TX, TY-0.05, 3), sizey=TD)
lamp('AREA', (0.2, -2.2, H-0.09), 120, 1.2, 4, to=(0.2, -2.0, 0), sizey=0.08); lamp('AREA', (0.2, -4.4, H-0.1), 40, 2.0, 5, to=(0, -1.6, 0.6), sizey=0.8)
if HOW == 'look':
    on = [int(c) for c in sys.argv[4]] if len(sys.argv) > 4 else None
    for i, (e, t, f) in enumerate((((0.25, -5.0, 1.62), (-0.10, -0.4, 1.32), 42), ((-0.62, -1.75, 1.92), (-0.62, -0.42, 0.93), 42), ((0.75, -2.7, 1.5), (1.45, -0.3, 1.22), 42))): look(f'{OUT}/dk-{i}.jpg', e, t, samples=int(36*Q), w=860, h=484, lens=f, on=on)
else:
    b = [VX-0.075-VW/2, VY-0.216, VZ-VH/2]
    finish(OUT, 'darkroom', 6, int(1536*min(1, Q)), int(32*Q), int(2048*min(1, Q)), {'screen': [[SX-SW/2, -0.056, SZ-SH/2], [SX+SW/2, -0.056, SZ-SH/2], [SX-SW/2, -0.056, SZ+SH/2]], 'tv': [b, [b[0]+VW, b[1], b[2]], [b[0], b[1], b[2]+VH]], 'tray': [TX, TY, BZ+0.040, TW, TD], 'line': [LX0, LX1, LY, LZ]})
