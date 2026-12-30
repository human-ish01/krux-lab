# A recording studio at night.   python booth.py OUT_DIR [look|bake|pack] [quality]
#   lights: 0 the two little lamps on the mixing desk, 1 the lamp over the keys, 2 the wash down the wooden wall,
#           3 what the wall of lamps throws into the room, 4 what the screen throws, 5 the strips behind the panels
# The wall of lamps, the screen, the keys, the big brass knob and its scale are drawn live by the page.
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1
fresh(); rs = np.random.RandomState(7); pi = math.pi
wall = mat('wall', (0.105, 0.110, 0.120), (0.085, 0.090, 0.100), rough=0.95, scale=2, fine=0.06, dirt=0.1); ceil = mat('ceil', (0.16, 0.16, 0.165), rough=0.95, scale=2, fine=0.04)
wal = mat('walnut', (0.215, 0.112, 0.052), (0.130, 0.064, 0.028), rough=0.38, kind='wood', scale=3, stretch=(0.4, 3, 3), dirt=0.1, fine=0.12); walv = mat('walnutv', (0.225, 0.118, 0.055), (0.140, 0.070, 0.031), rough=0.42, kind='wood', scale=3, stretch=(3, 3, 0.35), dirt=0.1, fine=0.12)
floor = mat('floor', (0.150, 0.090, 0.050), (0.088, 0.052, 0.028), rough=0.34, kind='wood', scale=1.4, stretch=(4, 0.25, 3), dirt=0.18, fine=0.15); rug = mat('rug', (0.105, 0.030, 0.032), (0.050, 0.030, 0.048), rough=1, scale=8, kind='brick', fine=0.4, dirt=0.15)
cloth = mat('cloth', (0.085, 0.098, 0.112), (0.066, 0.078, 0.090), rough=1, scale=26, fine=0.35); cloth2 = mat('cloth2', (0.260, 0.120, 0.070), (0.210, 0.095, 0.055), rough=1, scale=26, fine=0.35)
black = mat('black', (0.022, 0.022, 0.024), (0.015, 0.015, 0.016), rough=0.42, scale=8, fine=0.08, dirt=0.08, dirtc=(0.08, 0.08, 0.08)); grey = mat('grey', (0.105, 0.108, 0.112), (0.088, 0.090, 0.094), rough=0.5, metal=0.25, scale=6, fine=0.08, dirt=0.14)
steel = mat('steel', (0.50, 0.51, 0.52), (0.40, 0.41, 0.42), rough=0.3, metal=0.95, scale=8, fine=0.05, dirt=0.1); brass = mat('brass', (0.56, 0.38, 0.14), (0.42, 0.27, 0.09), rough=0.28, metal=1, scale=9, fine=0.1, dirt=0.15)
leather = mat('leather', (0.060, 0.040, 0.032), (0.042, 0.028, 0.022), rough=0.5, scale=14, fine=0.2, dirt=0.1); cone = mat('cone', (0.045, 0.045, 0.048), rough=0.85, scale=20, fine=0.1); cream = mat('cream', (0.66, 0.62, 0.52), rough=0.4, scale=6, fine=0.03)
dots = [mat(f'dot{k}', c, rough=0.4, scale=9, fine=0.03) for k, c in enumerate(((0.62, 0.10, 0.07), (0.06, 0.36, 0.33), (0.60, 0.40, 0.08), (0.60, 0.59, 0.55), (0.08, 0.16, 0.42)))]

X0, X1, Y0, H = -2.7, 2.7, -5.4, 2.9
box((X1-X0, -Y0, 0.03), (0, Y0/2, -0.015), floor, bevel=0, dens=0.9); box((X1-X0, -Y0, 0.05), (0, Y0/2, H+0.025), ceil, bevel=0, dens=0.3); box((X1-X0, 0.1, H), (0, 0.12, H/2), wall, bevel=0, dens=0.4)
[box((0.1, -Y0, H), (x, Y0/2, H/2), wall, bevel=0, dens=0.4) for x in (X0-0.05, X1+0.05)]; box((X1-X0, 0.1, H), (0, Y0-0.05, H/2), wall, bevel=0, dens=0.15); box((3.6, 2.5, 0.012), (-0.2, -3.0, 0.006), rug, bevel=0.004, dens=0.9)
# the front wall: upright walnut slats, with the panel and the screen let into it
PX, PZ, PS = -0.74, 1.80, 1.50; SX, SZ, SW, SH = 1.02, 1.80, 1.52, 0.94
for i in range(74):
    x = X0+0.04+i*0.0728
    for lo, hi in ([(0, H)] if not (PX-PS/2-0.07 < x < PX+PS/2+0.07 or SX-SW/2-0.05 < x < SX+SW/2+0.05) else [(0, PZ-PS/2-0.05), (PZ+PS/2+0.05, H)] if x < 0.15 else [(0, SZ-SH/2-0.05), (SZ+SH/2+0.05, H)]): box((0.036, 0.05, hi-lo), (x, 0.045, (lo+hi)/2), walv, bevel=0.004, seg=1, dens=0.75)
for cx, cz, w, h, t in ((PX, PZ, PS, PS, 0.055), (SX, SZ, SW, SH, 0.03)):
    for s in (-1, 1): box((w+2*t, 0.12, t), (cx, 0.0, cz+s*(h/2+t/2)), black, bevel=0.006, dens=1.1); box((t, 0.12, h), (cx+s*(w/2+t/2), 0.0, cz), black, bevel=0.006, dens=1.1)
    box((w, 0.02, h), (cx, 0.045, cz), black, bevel=0, dens=0.3)
# soft panels on the side walls and one hanging from the ceiling
for s, x in ((1, X0+0.05), (-1, X1-0.05)): [box((0.09, 0.86, 1.72), (x, -0.95-k*1.05, 1.52), cloth2 if k == 1 else cloth, bevel=0.025, seg=3, dens=0.7) for k in range(4)]
box((3.4, 1.5, 0.08), (0, -2.1, H-0.24), cloth, bevel=0.025, seg=3, dens=0.6)

# the mixing desk: a slanted top full of small knobs and sliders, walnut cheeks, a bridge of little meters
W, F, B, zf, zb = 3.30, -1.62, -0.72, 0.80, 0.95; a = math.atan2(zb-zf, B-F); D_ = math.hypot(B-F, zb-zf); T = lambda x, v, d=0.0: (x, F+v*math.cos(a)-d*math.sin(a), zf+v*math.sin(a)+d*math.cos(a))
box((W, D_, 0.05), T(0, D_/2, -0.025), grey, (a, 0, 0), 0.006, dens=1.25); box((W, 0.09, 0.05), (0, F-0.045, zf-0.02), leather, bevel=0.022, seg=4, dens=1.0); box((W-0.2, 0.60, zf-0.10), (0, -1.05, (zf-0.10)/2), black, bevel=0.01, dens=0.4)
for s in (-1, 1): box((0.06, 1.06, 0.36), (s*(W/2+0.03), -1.16, 0.83), wal, bevel=0.016, seg=3, dens=1.0); box((0.10, 0.9, 0.68), (s*(W/2-0.12), -1.10, 0.34), walv, bevel=0.01, dens=0.6)
box((W, 0.16, 0.17), (0, B+0.06, zb+0.04), grey, (0.25, 0, 0), 0.008, dens=1.2); [box((0.092, 0.006, 0.062), (-W/2+0.12+k*0.128, B-0.030, zb+0.062), cream if k % 4 else black, (0.25, 0, 0), 0.003, seg=1, dens=1.0) for k in range(25)]
KX = 1.12   # the middle of the big knob
for k in range(31):
    x = -W/2+0.10+k*0.083
    if x > KX-0.36: break
    for r in range(5): c = dots[(r+(k//8)) % 5]; lathe([(0.013, 0), (0.0115, 0.013), (0.0095, 0.015), (0.0001, 0.015)], T(x, 0.45+r*0.092, 0), c, seg=12, rot=(a, 0, 0), dens=0.8, cap=False); 
    box((0.006, 0.27, 0.002), T(x, 0.23, 0.0005), black, (a, 0, 0), 0, dens=0.6); y = 0.13+0.2*rs.rand()**1.5; box((0.021, 0.042, 0.016), T(x, y, 0.010), cream if k % 8 else dots[0], (a, 0, 0), 0.004, seg=2, dens=1.1); box((0.022, 0.003, 0.0166), T(x, y, 0.0105), black, (a, 0, 0), 0, dens=0.5)
box((0.62, 0.62, 0.010), T(KX, 0.42, 0.003), black, (a, 0, 0), 0.004, dens=1.4); [lathe([(0.009, 0), (0.009, 0.004), (0.0001, 0.005)], T(KX+i*0.285, 0.42+j*0.285, 0.008), steel, seg=10, rot=(a, 0, 0), cap=False) for i in (-1, 1) for j in (-1, 1)]
for s in (-1, 1):   # the two little lamps, bent over the desk
    x = s*1.46 if s < 0 else 0.62; b = T(x, 0.86, 0); tube(curve([b, (x, b[1]+0.02, b[2]+0.18), (x-0.02*s, b[1]-0.05, b[2]+0.33), (x-0.03*s, b[1]-0.18, b[2]+0.36)], 10), 0.005, steel, 8); lathe([(0.012, 0.05), (0.022, 0.045), (0.043, 0.0), (0.040, 0.0), (0.018, 0.040)], (x-0.03*s, b[1]-0.20, b[2]+0.32), brass, seg=28, rot=(-0.35, 0, 0), cap=False)
# speakers on stands, either side
for s in (-1, 1):
    x, y, z, r = s*2.16, -0.62, 1.22, -s*0.32; q = len(STILL); box((0.27, 0.30, 0.44), (0, 0, 0), wal, bevel=0.012, seg=3); box((0.245, 0.012, 0.415), (0, -0.150, 0), black, bevel=0.004)
    for zz, rr in ((-0.075, 0.092), (0.125, 0.036)): lathe([(rr, 0), (rr*1.06, 0.010), (rr*1.10, 0.0)], (0, -0.156, zz), steel, seg=36, rot=(pi/2, 0, 0), cap=False); lathe([(rr, 0.006), (rr*0.86, 0.010), (rr*0.34, -0.018), (rr*0.30, -0.006), (0.0001, 0.004)], (0, -0.158, zz), cone, seg=36, rot=(pi/2, 0, 0), cap=False)
    tube([(0, 0.02, -0.22), (0, 0.02, -z+0.02)], 0.022, black, 12); box((0.30, 0.30, 0.02), (0, 0.02, -z+0.01), black, bevel=0.005)
    for o in STILL[q:]: o.data.transform(Matrix.Translation((x, y, z)) @ Matrix.Rotation(r, 4, 'Z'))
# the electric piano, front left: a walnut case with a gap for the keys
KBX, KBY, KBZ, KW = -1.06, -3.30, 0.80, 0.850    # middle of the keys, their front edge, their top, their width (36 white keys)
yb = KBY+0.47
for s in (-1, 1): box((0.055, 0.50, 0.125), (KBX+s*(KW/2+0.032), KBY+0.225, KBZ-0.028), wal, bevel=0.014, seg=3, dens=1.2)
box((KW+0.01, 0.022, 0.050), (KBX, KBY-0.013, KBZ-0.055), wal, bevel=0.006, dens=1.2); box((KW+0.01, 0.50, 0.03), (KBX, KBY+0.22, KBZ-0.078), black, bevel=0.003, dens=0.7); box((KW+0.01, 0.31, 0.075), (KBX, KBY+0.315, KBZ+0.010), black, bevel=0.006, dens=1.2); box((KW+0.01, 0.004, 0.012), (KBX, KBY+0.158, KBZ-0.004), dots[0], bevel=0, dens=1.0)
box((0.32, 0.002, 0.018), (KBX+0.20, KBY+0.1585, KBZ+0.026), steel, bevel=0, dens=0.8); [lathe([(0.013, 0), (0.012, 0.016), (0.0001, 0.018)], (KBX-0.36+k*0.05, KBY+0.22, KBZ+0.047), steel, seg=18, cap=False) for k in range(4)]
for sx in (-1, 1): [tube([(KBX+sx*0.42, KBY+0.05+sy*0.36, KBZ-0.09), (KBX+sx*0.49, KBY+0.02+sy*0.42, 0.012)], [0.020, 0.013], steel, 14) for sy in (0, 1)]; tube([(KBX+sx*0.45, KBY+0.05, 0.42), (KBX+sx*0.45, KBY+0.41, 0.42)], 0.008, steel, 8)
tube(curve([(KBX+0.37, yb-0.10, KBZ+0.045), (KBX+0.38, yb-0.08, KBZ+0.28), (KBX+0.24, yb-0.13, KBZ+0.46), (KBX+0.05, yb-0.20, KBZ+0.47)], 10), 0.007, brass, 10); lathe([(0.016, 0.085), (0.030, 0.078), (0.072, 0.0), (0.069, 0.0), (0.026, 0.072)], (KBX+0.0, yb-0.22, KBZ+0.40), brass, seg=36, rot=(-0.3, -0.12, 0), cap=False)
# a microphone on a stand, headphones on the desk, a mug, a chair pushed aside
mx, my = 1.75, -2.75; lathe([(0.15, 0), (0.15, 0.012), (0.03, 0.022), (0.0001, 0.022)], (mx, my, 0), black, seg=36); tube([(mx, my, 0.02), (mx, my, 1.52)], 0.009, steel, 10); tube([(mx, my, 1.50), (mx-0.30, my-0.05, 1.62)], 0.007, steel, 10)
lathe([(0.0001, -0.085), (0.022, -0.085), (0.026, -0.07), (0.026, 0.02), (0.030, 0.025), (0.030, 0.075), (0.020, 0.098), (0.0001, 0.104)], (mx-0.33, my-0.055, 1.62), steel, seg=32); lathe([(0.075, 0), (0.079, 0.012), (0.075, 0.024)], (mx-0.33, my-0.055, 1.60), black, seg=36, cap=False)
hp = T(-0.95, 0.30, 0.10); q = len(STILL); tube([(0.085*math.cos(t), 0, 0.10*math.sin(t)) for t in np.linspace(0, pi, 22)], 0.007, black, 8); [lathe([(0.036, -0.018), (0.042, 0), (0.036, 0.018), (0.0001, 0.016)], (s*0.085, 0, -0.012), leather, seg=26, rot=(0, s*pi/2, 0)) for s in (-1, 1)]
for o in STILL[q:]: o.data.transform(Matrix.Translation((hp[0], hp[1], hp[2]-0.045)) @ Matrix.Rotation(1.25, 4, 'X') @ Matrix.Rotation(0.4, 4, 'Z'))
lathe([(0.036, 0), (0.040, 0.004), (0.041, 0.092), (0.037, 0.092), (0.036, 0.010), (0.0001, 0.010)], (-1.10, F+0.95, zb+0.130), cream, seg=32)
cx, cy = 0.55, -2.50; box((0.50, 0.48, 0.09), (cx, cy, 0.48), leather, bevel=0.035, seg=4); box((0.46, 0.08, 0.50), (cx+0.02, cy-0.26, 0.80), leather, (-0.12, 0, 0), 0.03, 4); tube([(cx, cy, 0.44), (cx, cy, 0.09)], 0.026, steel, 14); [tube([(cx, cy, 0.09), (cx+0.29*math.cos(t), cy+0.29*math.sin(t), 0.035)], 0.014, black, 8) for t in np.linspace(0, 2*pi, 6)[:-1]]; box((0.05, 0.10, 0.34), (cx, cy-0.24, 0.55), black, (-0.1, 0, 0), 0.01)
for s in (-1, 1): box((0.05, 0.05, H-0.1), (s*(X1-0.03), -0.06, H/2), black, bevel=0.006, dens=0.4)

for x in (-1.43, 0.59): lamp('POINT', (x, T(x, 0.62, 0)[1], zb+0.24), 7, 0.03, 0)
lamp('SPOT', (KBX+0.0, yb-0.23, KBZ+0.43), 26, 0.035, 1, to=(KBX-0.02, KBY+0.02, KBZ), spot=2.4, blend=0.8)
[lamp('SPOT', (x, -0.42, H-0.08), 34, 0.05, 2, to=(x, 0.0, 0.9), spot=1.15, blend=0.9) for x in (-2.2, -1.2, 0.05, 1.1, 2.2)]
lamp('AREA', (PX, -0.10, PZ), 46, PS, 3, to=(PX, -4, PZ-0.3), sizey=PS); lamp('AREA', (SX, -0.10, SZ), 34, SW, 4, to=(SX, -4, SZ-0.3), sizey=SH)
[lamp('AREA', (s*(X1-0.02), -2.5, 0.63), 9, 0.03, 5, to=(s*1.5, -2.5, 0.2), sizey=4.0) for s in (-1, 1)]; lamp('AREA', (0, -2.1, H-0.13), 14, 3.2, 5, to=(0, -2.1, H), sizey=1.3)
if HOW == 'look':
    for i, (e, t) in enumerate((((0.30, -5.1, 1.62), (0.05, -0.4, 1.36)), ((KX, -2.35, 1.72), (KX, -1.20, 0.90)), ((KBX, -4.05, 1.38), (KBX, KBY+0.08, KBZ)))): look(f'{OUT}/booth-{i}.jpg', e, t, samples=int(40*Q), w=860, h=484, lens=42)
else:
    kn = T(KX, 0.42, 0.010); pl = [list(T(KX+i*0.27, 0.42+j*0.27, 0.0092)) for i, j in ((-1, -1), (1, -1), (-1, 1))]
    finish(OUT, 'booth', 6, int(1536*min(1, Q)), int(32*Q), int(2048*min(1, Q)), {'panel': [PX, -0.02, PZ, PS], 'screen': [[SX-SW/2, 0.0, SZ-SH/2], [SX+SW/2, 0.0, SZ-SH/2], [SX-SW/2, 0.0, SZ+SH/2]], 'knob': [*kn, a], 'plate': pl, 'keys': [KBX, KBY, KBZ, KW]})
