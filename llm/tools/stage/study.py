# A physicist's study at night, 2020.   python study.py OUT_DIR [look|bake|pack] [quality]
#   lights: 0 the green lamp on the desk, 1 the lamp clamped to the drafting table, 2 the lamp over the workbench,
#           3 the light over the blackboard, 4 the night outside the window
# What the blackboard, the graph paper, the meter's dial and the window show is drawn live by the page, and so are
# the meter's needle, the envelope, and the beads, tiles and cubes on the workbench.
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1
fresh(); rs = np.random.RandomState(6); pi = math.pi
plaster = mat('plaster', (0.415, 0.385, 0.330), (0.370, 0.340, 0.288), rough=0.93, scale=1.6, dirt=0.16, fine=0.05); ceil = mat('ceil', (0.56, 0.54, 0.49), rough=0.95, scale=2, fine=0.04)
oak = mat('oak', (0.250, 0.150, 0.075), (0.165, 0.092, 0.042), rough=0.42, kind='wood', scale=3, stretch=(0.4, 3, 3), dirt=0.14, fine=0.12); oakv = mat('oakv', (0.240, 0.140, 0.070), (0.155, 0.085, 0.040), rough=0.45, kind='wood', scale=3, stretch=(3, 3, 0.4), dirt=0.12, fine=0.12)
floor = mat('floor', (0.205, 0.120, 0.060), (0.120, 0.068, 0.032), rough=0.38, kind='wood', scale=1.4, stretch=(0.25, 4, 3), dirt=0.2, fine=0.15); rug = mat('rug', (0.300, 0.070, 0.055), (0.090, 0.075, 0.110), rough=1, scale=7, kind='brick', fine=0.4, dirt=0.15)
slate = mat('slate', (0.040, 0.052, 0.046), (0.030, 0.040, 0.036), rough=0.82, scale=3, dirt=0.25, dirtc=(0.20, 0.21, 0.20), fine=0.1); chalk = mat('chalk', (0.80, 0.79, 0.74), rough=0.95, scale=20, fine=0.1)
brass = mat('brass', (0.56, 0.38, 0.14), (0.42, 0.27, 0.09), rough=0.28, metal=1, scale=9, fine=0.1, dirt=0.15); steel = mat('steel', (0.50, 0.51, 0.52), (0.40, 0.41, 0.42), rough=0.32, metal=0.95, scale=8, fine=0.05, dirt=0.1)
black = mat('black', (0.020, 0.020, 0.021), (0.014, 0.014, 0.015), rough=0.45, scale=8, fine=0.08, dirt=0.1, dirtc=(0.08, 0.08, 0.08)); paper = mat('paper', (0.72, 0.71, 0.66), (0.66, 0.65, 0.60), rough=0.92, scale=6, fine=0.03)
greenglass = mat('greenglass', (0.020, 0.150, 0.070), (0.012, 0.100, 0.045), rough=0.18, scale=5, fine=0.05); felt = mat('felt', (0.045, 0.080, 0.060), (0.032, 0.060, 0.045), rough=1, scale=18, fine=0.3, dirt=0.15)
leather = mat('leather', (0.110, 0.045, 0.022), (0.070, 0.028, 0.014), rough=0.45, scale=14, fine=0.2, dirt=0.15); drape = mat('drape', (0.135, 0.150, 0.110), (0.105, 0.118, 0.085), rough=0.98, scale=14, fine=0.2); mug = mat('mug', (0.70, 0.69, 0.64), rough=0.25, scale=6, fine=0.02)
book = [mat(f'book{k}', c, [q*0.75 for q in c], rough=0.7, scale=12, fine=0.15, dirt=0.1) for k, c in enumerate(((0.30, 0.06, 0.05), (0.06, 0.12, 0.22), (0.08, 0.18, 0.10), (0.45, 0.38, 0.25), (0.18, 0.10, 0.06), (0.04, 0.04, 0.05), (0.50, 0.46, 0.40), (0.30, 0.20, 0.05)))]

X0, X1, Y0, Y1, H = -2.6, 2.6, -5.2, 0.0, 2.9
box((X1-X0, Y1-Y0, 0.03), (0, (Y0+Y1)/2, -0.015), floor, bevel=0, dens=0.9); box((X1-X0, Y1-Y0, 0.05), (0, (Y0+Y1)/2, H+0.025), ceil, bevel=0, dens=0.35)
box((X1-X0, 0.10, H), (0, 0.05, H/2), plaster, bevel=0, dens=0.7); box((X1-X0, 0.03, 0.92), (0, -0.015, 0.46), oak, bevel=0.004, dens=0.7); box((X1-X0, 0.05, 0.04), (0, -0.03, 0.93), oak, bevel=0.01, dens=0.8)
for k in range(13): box((0.012, 0.01, 0.78), (X0+0.2+k*0.4, -0.032, 0.47), oakv, bevel=0.003)
box((X1-X0, 0.02, 0.12), (0, -0.01, 0.06), oak, bevel=0.004, dens=0.7)
# the window, right wall
wy, wz0, wz1, ww = -2.3, 0.85, 2.45, 1.30
for a, b, c, d in ((Y0, wy-ww/2, 0, H), (wy+ww/2, Y1, 0, H), (wy-ww/2, wy+ww/2, 0, wz0), (wy-ww/2, wy+ww/2, wz1, H)): box((0.12, b-a, d-c), (X1+0.06, (a+b)/2, (c+d)/2), plaster, bevel=0, dens=0.7)
box((0.08, Y1-Y0, H), (X0-0.04, (Y0+Y1)/2, H/2), plaster, bevel=0, dens=0.6); box((X1-X0, 0.08, H), (0, Y0-0.04, H/2), plaster, bevel=0, dens=0.6)
for s, x in ((1, X0), (-1, X1)): box((0.02, Y1-Y0, 0.12), (x+s*0.01, (Y0+Y1)/2, 0.06), oak, bevel=0.004, dens=0.7)
cz, wh = (wz0+wz1)/2, wz1-wz0
for a, b, c, d in ((0, wh/2, ww+0.12, 0.07), (0, -wh/2, ww+0.12, 0.07), (ww/2, 0, 0.07, wh), (-ww/2, 0, 0.07, wh)): box((0.07, c, d), (X1-0.01, wy+a, cz+b), oak if c > d else oakv, bevel=0.008, dens=1.0)
[box((0.04, 0.035, wh), (X1+0.03, wy+x, cz), oakv, bevel=0.004) for x in (-0.22, 0.22)]; [box((0.04, ww, 0.035), (X1+0.03, wy, cz+z), oak, bevel=0.004) for z in (-0.27, 0.27)]
box((0.16, ww+0.18, 0.035), (X1-0.06, wy, wz0-0.03), oak, bevel=0.008, dens=1.0)
for s in (-1, 1): sheet(lambda u, v, s=s: (X1-0.10-0.03*math.sin(u*33+s)-0.012*math.sin(u*79), wy+s*(ww/2+0.04+0.30*u*(0.7+0.3*v)), wz1+0.18-v*2.55), 90, 12, drape, thick=0.004, dens=0.8)
tube([(X1-0.10, wy-ww/2-0.45, wz1+0.19), (X1-0.10, wy+ww/2+0.45, wz1+0.19)], 0.012, brass, 12)

# the blackboard, back wall
bx, bz, bw, bh = -0.95, 1.62, 2.30, 1.18
box((bw, 0.03, bh), (bx, -0.025, bz), slate, bevel=0.002, dens=1.2)
for a, b, c, d in ((0, bh/2+0.03, bw+0.12, 0.06), (0, -bh/2-0.03, bw+0.12, 0.06), (bw/2+0.03, 0, 0.06, bh), (-bw/2-0.03, 0, 0.06, bh)): box((c, 0.05, d), (bx+a, -0.035, bz+b), oak if c > d else oakv, bevel=0.01, dens=1.0)
box((bw+0.10, 0.10, 0.025), (bx, -0.09, bz-bh/2-0.07), oak, bevel=0.006, dens=1.1); box((bw+0.10, 0.012, 0.035), (bx, -0.138, bz-bh/2-0.050), oak, bevel=0.004)
[box((0.085-rs.rand()*0.04, 0.011, 0.011), (bx-0.6+k*0.13+rs.rand()*0.05, -0.085-rs.rand()*0.02, bz-bh/2-0.050), chalk, (0, 0, rs.rand()*0.4-0.2), 0.004) for k in range(4)]; box((0.13, 0.05, 0.035), (bx+0.55, -0.09, bz-bh/2-0.040), felt, bevel=0.008); box((0.13, 0.05, 0.012), (bx+0.55, -0.09, bz-bh/2-0.016), oak, bevel=0.004)
lathe([(0.0001, 0), (0.035, 0), (0.035, 0.012), (0.0001, 0.012)], (bx, -0.05, bz+bh/2+0.16), brass, seg=24, rot=(pi/2, 0, 0)); tube([(bx, -0.06, bz+bh/2+0.16), (bx, -0.20, bz+bh/2+0.22)], 0.008, brass, 10); lathe([(0.03, 0), (0.045, 0.02), (0.045, 0.40), (0.03, 0.42)], (bx-0.2, -0.22, bz+bh/2+0.20), brass, seg=24, rot=(0, pi/2, 0), cap=False)

# books, left wall
for sx in range(4):
    y0 = -0.65-sx*0.82
    box((0.36, 0.80, 0.03), (X0+0.18, y0-0.40, 2.30), oak, bevel=0.004, dens=0.8); [box((0.36, 0.025, 2.30), (X0+0.18, y0-a, 1.15), oakv, bevel=0.004, dens=0.8) for a in (0.0125, 0.7875)]
    for sh in range(5):
        z = 0.10+sh*0.44; box((0.34, 0.77, 0.022), (X0+0.18, y0-0.40, z-0.011), oak, bevel=0.003, dens=0.9)
        y = y0-0.03
        while y > y0-0.76:
            t = 0.022+rs.rand()*0.035; hgt = 0.21+rs.rand()*0.12
            if y-t < y0-0.77: break
            if rs.rand() < 0.06: y -= t+0.03; continue
            lean = 0 if rs.rand() < 0.9 else 0.18
            box((0.20+rs.rand()*0.06, t-0.002, hgt), (X0+0.20, y-t/2, z+hgt/2), book[rs.randint(8)], (lean, 0, 0), 0.003, dens=1.0); y -= t
box((0.38, 3.32, 0.10), (X0+0.19, -2.29, 0.05), oak, bevel=0.004, dens=0.7)

# the rug and the desk, with the green lamp and the meter
sheet(lambda u, v: (-1.95+2.5*u, -3.15+2.1*v, 0.004+0.003*math.sin(u*40)*math.sin(v*31)), 6, 6, rug, dens=0.8)
dx, dy, dz = -0.70, -1.95, 0.76
box((1.55, 0.78, 0.045), (dx, dy, dz-0.0225), oak, bevel=0.008, dens=1.2); box((1.42, 0.70, 0.010), (dx, dy, dz+0.002), leather, bevel=0.003, dens=1.2)
for s in (-1, 1): box((0.42, 0.72, 0.70), (dx+s*0.52, dy+0.01, 0.37), oakv, bevel=0.008, dens=0.8); [box((0.38, 0.02, 0.20), (dx+s*0.52, dy-0.355, 0.13+k*0.215), oak, bevel=0.008) for k in range(3)]; [lathe([(0.0001, 0.022), (0.011, 0.018), (0.007, 0), (0.0001, 0)], (dx+s*0.52, dy-0.37, 0.13+k*0.215), brass, seg=16, rot=(pi/2, 0, 0)) for k in range(3)]
box((0.62, 0.02, 0.18), (dx, dy+0.35, 0.62), oakv, bevel=0.004)
lx, ly = dx-0.55, dy+0.18   # the banker's lamp
lathe([(0.0001, 0), (0.090, 0), (0.092, 0.018), (0.060, 0.030), (0.0001, 0.032)], (lx, ly, dz), brass, seg=44, squash=(1.3, 1, 1)); tube([(lx, ly, dz+0.03), (lx, ly, dz+0.30)], 0.010, brass, 12); tube([(lx-0.12, ly, dz+0.30), (lx+0.12, ly, dz+0.30)], 0.008, brass, 10)
sheet(lambda u, v: (lx-0.17+0.34*u, ly-0.11*math.cos(pi*v)+0.012, dz+0.33+0.08*math.sin(pi*v)), 20, 20, greenglass, thick=0.004, dens=1.2)
mx, my = dx+0.18, dy+0.05   # the meter
box((0.34, 0.20, 0.045), (mx, my, dz+0.0225), oak, bevel=0.008, dens=1.3); box((0.32, 0.18, 0.008), (mx, my, dz+0.047), oakv, bevel=0.003)
mt = 0.42; F = lambda u, v, d=0.0: (mx+u, my+0.02+v*math.sin(mt)+d*math.cos(mt), dz+0.05+0.105+v*math.cos(mt)-d*math.sin(mt))   # the face leans back: u across, v up, d out of it
box((0.290, 0.075, 0.215), F(0, 0, 0.034), black, (-mt, 0, 0), 0.012, 3, dens=1.4)
for a, b, c, d in ((0, 0.098, 0.27, 0.016), (0, -0.098, 0.27, 0.016), (0.130, 0, 0.016, 0.21), (-0.130, 0, 0.016, 0.21)): box((c, 0.010, d), F(a, b, -0.004), brass, (-mt, 0, 0), 0.004, dens=1.2)
[lathe([(0.0001, 0), (0.011, 0), (0.011, 0.012), (0.0001, 0.014)], F(x, -0.085, -0.008), brass, seg=18, rot=(pi/2-mt, 0, 0)) for x in (-0.115, 0.115)]
[lathe([(0.0001, 0), (0.013, 0), (0.013, 0.026), (0.017, 0.030), (0.0001, 0.036)], (mx+s*0.13, my-0.06, dz+0.047), brass, seg=20) for s in (-1, 1)]
tube(curve([(mx+0.13, my-0.06, dz+0.07), (mx+0.28, my+0.12, dz+0.06), (mx+0.36, my+0.10, dz+0.01)], 8), 0.004, mat('redm', (0.40, 0.035, 0.030), rough=0.5), 8); tube(curve([(mx-0.13, my-0.06, dz+0.07), (mx-0.22, my+0.20, dz+0.06), (mx-0.32, my+0.22, dz+0.01)], 8), 0.004, black, 8)
dial = [list(F(-0.122, -0.090, -0.0045)), list(F(0.122, -0.090, -0.0045)), list(F(-0.122, 0.090, -0.0045))]   # the dial: 24 by 18 centimetres, drawn by the page
[box((0.21, 0.297, 0.0016), (dx+0.32+0.02*k, dy-0.12+0.01*k, dz+0.005+0.0017*k), paper, (0, 0, 0.18*k-0.3), 0, dens=1.3) for k in range(3)]
for k in range(5): box((0.17+rs.rand()*0.03, 0.24, 0.018+rs.rand()*0.02), (dx-0.35+rs.rand()*0.01, dy+0.20, dz+0.012+k*0.03), book[rs.randint(8)], (0, 0, rs.rand()*0.2-0.1), 0.002, dens=1.0)
lathe([(0.0001, 0), (0.038, 0), (0.042, 0.004), (0.043, 0.095), (0.040, 0.095), (0.038, 0.008), (0.0001, 0.007)], (dx+0.62, dy+0.20, dz), mug, seg=32, dens=1.3); tube(curve([(dx+0.662, dy+0.20, dz+0.074), (dx+0.69, dy+0.20, dz+0.066), (dx+0.688, dy+0.20, dz+0.034), (dx+0.66, dy+0.20, dz+0.022)], 7), 0.0055, mug, 8)
tube([(dx+0.05, dy-0.22, dz+0.006), (dx+0.21, dy-0.17, dz+0.006)], 0.0040, mat('yellow', (0.60, 0.42, 0.05), rough=0.5), 6)
envelope = [dx-0.12, dy-0.10, dz+0.008]
# the chair
q = len(STILL); box((0.50, 0.48, 0.07), (0, 0, 0.47), leather, bevel=0.025, seg=3, dens=0.9); box((0.50, 0.06, 0.48), (0, 0.24, 0.76), leather, (-0.12, 0, 0), 0.025, 3, dens=0.9); [tube([(sx*0.21, sy*0.20, 0.44), (sx*0.23, sy*0.22, 0)], 0.018, oakv, 10) for sx in (-1, 1) for sy in (-1, 1)]
for o in STILL[q:]: o.data.transform(Matrix.Translation((dx-0.05, dy-0.78, 0))@Matrix.Rotation(pi+0.25, 4, 'Z'))

# the drafting table by the window, its board tilted toward the room
tx, ty, tilt = 1.25, -1.75, 0.30
for s in (-1, 1): tube([(tx+s*0.48, ty+0.22, 0), (tx+s*0.46, ty, 0.84)], 0.024, oakv, 12); tube([(tx+s*0.48, ty-0.30, 0), (tx+s*0.46, ty-0.05, 0.84)], 0.024, oakv, 12); tube([(tx+s*0.48, ty+0.22, 0.25), (tx+s*0.48, ty-0.28, 0.25)], 0.016, oakv, 10)
tube([(tx-0.48, ty-0.04, 0.25), (tx+0.48, ty-0.04, 0.25)], 0.016, oakv, 10)
B = lambda u, v, d=0.0: (tx+u, ty+v*math.cos(tilt)+d*math.sin(tilt), 0.95+v*math.sin(tilt)+d*math.cos(tilt))   # u across, v up the board
box((1.16, 0.84, 0.03), B(0, 0, -0.015), oak, (tilt, 0, 0), 0.006, dens=1.1); box((1.18, 0.035, 0.045), B(0, -0.43, 0.01), oak, (tilt, 0, 0), 0.006)
tube([B(-0.60, 0.36, 0.02), B(0.60, 0.36, 0.02)], 0.004, steel, 6); tube([B(-0.60, -0.36, 0.02), B(0.60, -0.36, 0.02)], 0.004, steel, 6)
box((1.0, 0.032, 0.008), B(0, -0.30, 0.008), mat('rule', (0.62, 0.56, 0.38), rough=0.4, scale=8, fine=0.05), (tilt, 0, 0), 0.002)
sheetc = [list(B(-0.42, -0.27, 0.0035)), list(B(0.42, -0.27, 0.0035)), list(B(-0.42, 0.32, 0.0035))]   # the graph paper: 84 by 59 centimetres
[box((0.028, 0.028, 0.006), B(x, y, 0.006), steel, (tilt, 0, 0), 0.002) for x in (-0.42, 0.42) for y in (-0.27, 0.32)]
la = (tx+0.58, ty+0.30, 0.95+0.40*math.sin(tilt)+0.05); tube([la, (la[0]+0.02, la[1]-0.10, la[2]+0.42), (la[0]-0.18, la[1]-0.38, la[2]+0.50)], 0.009, steel, 10)
lathe([(0.018, 0.075), (0.028, 0.066), (0.070, 0.0), (0.082, -0.03), (0.079, -0.03), (0.066, 0.0), (0.022, 0.062)], (la[0]-0.22, la[1]-0.46, la[2]+0.47), steel, seg=40, rot=(0.6, 0.35, 0), cap=False, dens=1.2)
q = len(STILL); lathe([(0.0001, 0.66), (0.19, 0.66), (0.19, 0.70), (0.0001, 0.70)], (0, 0, 0), leather, seg=40); tube([(0, 0, 0.66), (0, 0, 0.1)], 0.02, steel, 10); [tube([(0, 0, 0.12), (0.24*math.cos(a), 0.24*math.sin(a), 0.0)], 0.012, steel, 8) for a in np.linspace(0, 2*pi, 5)[:-1]]
for o in STILL[q:]: o.data.transform(Matrix.Translation((tx-0.25, ty-0.75, 0)))

# the workbench, front left, under a pendant lamp
kx, ky, kz = -1.30, -3.70, 0.86
box((1.50, 0.72, 0.06), (kx, ky, kz-0.03), oak, bevel=0.008, dens=1.1); box((1.36, 0.60, 0.008), (kx, ky, kz+0.001), felt, bevel=0.002, dens=1.1)
for sx in (-1, 1):
    for sy in (-1, 1): box((0.07, 0.07, kz-0.06), (kx+sx*0.68, ky+sy*0.30, (kz-0.06)/2), oakv, bevel=0.008, dens=0.8)
box((1.36, 0.04, 0.08), (kx, ky+0.30, 0.18), oak, bevel=0.006); box((1.40, 0.64, 0.025), (kx, ky, 0.14), oak, bevel=0.004, dens=0.8)
wa, wb = (kx-0.55, ky+0.14, kz+0.11), (kx+0.55, ky+0.14, kz+0.11)   # the wire, 1.10 metres
for p in (wa, wb): lathe([(0.0001, 0), (0.04, 0), (0.042, 0.012), (0.012, 0.02), (0.010, 0.13), (0.0001, 0.135)], (p[0], p[1], kz), brass, seg=28)
tube([wa, wb], 0.0018, steel, 8)
trc, trs = (kx-0.28, ky-0.10, kz+0.008), 0.34   # the tray for tiles
[box((trs+0.04, 0.02, 0.03), (trc[0], trc[1]+s*(trs/2+0.01), kz+0.015), oak, bevel=0.003) for s in (-1, 1)]; [box((0.02, trs, 0.03), (trc[0]+s*(trs/2+0.01), trc[1], kz+0.015), oakv, bevel=0.003) for s in (-1, 1)]
box((trs, trs, 0.006), (trc[0], trc[1], kz+0.003), paper, bevel=0.001, dens=1.2)
gbc, gbs = (kx+0.32, ky-0.10, kz), 0.26   # where the glass box stands
box((gbs+0.03, gbs+0.03, 0.012), (gbc[0], gbc[1], kz+0.006), oak, bevel=0.003)
tube([(kx, ky, H), (kx, ky, 1.75)], 0.006, black, 8); lathe([(0.016, 0.12), (0.03, 0.10), (0.20, 0.0), (0.21, -0.012), (0.205, -0.012), (0.19, 0.002), (0.026, 0.098)], (kx, ky, 1.62), mat('enamel', (0.08, 0.20, 0.17), (0.06, 0.16, 0.13), rough=0.3, scale=6, fine=0.05), seg=56, cap=False, dens=1.2)

L0 = lamp('POINT', (lx, ly-0.03, dz+0.31), 22, 0.05, 0); lamp('SPOT', (la[0]-0.22, la[1]-0.46, la[2]+0.44), 60, 0.04, 1, to=B(0, 0.02, 0), spot=1.5, blend=0.6)
lamp('POINT', (kx, ky, 1.58), 55, 0.06, 2); lamp('AREA', (bx, -0.32, bz+bh/2+0.18), 30, 1.6, 3, to=(bx, -0.0, bz-0.1), sizey=0.12)
lamp('AREA', (X1+0.4, wy, cz), 30, ww, 4, to=(0.0, -2.0, 0.6), sizey=wh); bpy.context.scene['sky4'] = 0.03
if HOW == 'look':
    for i, (e, t) in enumerate((((0.25, -4.9, 1.65), (-0.1, -1.4, 1.05)), ((-0.52, -2.55, 1.10), (-0.52, -1.92, 0.88)), ((1.25, -2.55, 1.60), (1.25, -1.70, 1.00)), ((-1.30, -4.75, 1.40), (-1.30, -3.70, 0.90)), ((-0.95, -3.4, 1.55), (-0.95, 0, 1.60)))): look(f'{OUT}/study-{i}.jpg', e, t, samples=int(40*Q), w=860, h=484, lens=42)
else:
    finish(OUT, 'study', 5, int(2048*min(1, Q)), int(48*Q), int(2048*min(1, Q)), {'board': [[bx-bw/2, -0.042, bz-bh/2], [bx+bw/2, -0.042, bz-bh/2], [bx-bw/2, -0.042, bz+bh/2]], 'sheet': sheetc, 'dial': dial, 'envelope': envelope, 'window': [X1, wy, cz, ww, wh], 'wire': [wa, wb], 'tray': [*trc, trs], 'box': [*gbc, gbs]})
