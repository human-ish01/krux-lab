# A student's bedroom at his parents' house, in 2012. The computer on the floor is open.   python bedroom.py OUT_DIR [look|bake|pack] [quality]
#   lights: 0 the computer screen, 1 the desk lamp, 2 the light inside the open computer, 3 the sun, low, through the window,
#           4 the sky through the window, 5 the hall light, under the door
# The two graphics cards, their fans, what the screen says and the sky are drawn live by the page.
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1
fresh(); rs = np.random.RandomState(4); pi = math.pi
paint = mat('paint', (0.385, 0.430, 0.465), (0.345, 0.390, 0.425), rough=0.92, scale=1.3, dirt=0.18, fine=0.05); trim = mat('trim', (0.66, 0.65, 0.61), (0.60, 0.59, 0.55), rough=0.55, scale=3, dirt=0.15); ceil = mat('ceil', (0.62, 0.62, 0.60), rough=0.95, scale=2, fine=0.04)
carpet = mat('carpet', (0.235, 0.205, 0.175), (0.175, 0.150, 0.125), rough=1, scale=34, fine=0.35, dirt=0.18); pine = mat('pine', (0.470, 0.300, 0.150), (0.350, 0.205, 0.090), rough=0.45, kind='wood', scale=4, stretch=(0.5, 3, 3), dirt=0.15, fine=0.12); pinev = mat('pinev', (0.450, 0.285, 0.142), (0.330, 0.195, 0.086), rough=0.5, kind='wood', scale=4, stretch=(3, 3, 0.5), dirt=0.15, fine=0.12)
blue = mat('blue', (0.045, 0.085, 0.190), (0.034, 0.066, 0.155), rough=0.98, scale=20, fine=0.25); sheetm = mat('sheetm', (0.60, 0.60, 0.58), (0.54, 0.54, 0.52), rough=0.97, scale=12, fine=0.08); check = mat('check', (0.330, 0.060, 0.050), (0.080, 0.075, 0.090), rough=0.98, scale=9, kind='brick', fine=0.15)
black = mat('black', (0.018, 0.018, 0.020), (0.012, 0.012, 0.014), rough=0.35, scale=8, dirt=0.12, dirtc=(0.10, 0.10, 0.10), fine=0.08); plastic = mat('plastic', (0.055, 0.056, 0.060), (0.040, 0.041, 0.045), rough=0.5, scale=8, dirt=0.15, dirtc=(0.12, 0.12, 0.12), fine=0.08); alu = mat('alu', (0.48, 0.49, 0.50), (0.36, 0.37, 0.38), rough=0.36, metal=0.9, scale=8, dirt=0.2, fine=0.1); steel = mat('steel', (0.16, 0.165, 0.17), (0.11, 0.115, 0.12), rough=0.4, metal=0.7, scale=8, dirt=0.2, fine=0.1)
pcb = mat('pcb', (0.020, 0.024, 0.030), (0.012, 0.016, 0.022), rough=0.5, scale=40, fine=0.5); gold = mat('gold', (0.62, 0.43, 0.14), rough=0.25, metal=1); redm = mat('redm', (0.46, 0.035, 0.030), (0.36, 0.024, 0.022), rough=0.5, scale=6); paper = mat('paper', (0.72, 0.71, 0.66), (0.66, 0.65, 0.60), rough=0.92, scale=6, fine=0.03); green = mat('green', (0.10, 0.20, 0.10), (0.07, 0.15, 0.07), rough=0.7, scale=6); yellow = mat('yellow', (0.62, 0.43, 0.06), rough=0.6); mug = mat('mug', (0.62, 0.62, 0.60), rough=0.3); wire = mat('wire', (0.015, 0.015, 0.016), rough=0.5); denim = mat('denim', (0.060, 0.080, 0.120), (0.040, 0.056, 0.090), rough=0.98, scale=24, fine=0.3)

X0, X1, Y0, Y1, H = -1.75, 1.95, -3.6, 0.0, 2.45
box((X1-X0, Y1-Y0, 0.03), (0.1, (Y0+Y1)/2, -0.015), carpet, bevel=0, dens=0.9); box((X1-X0, Y1-Y0, 0.05), (0.1, (Y0+Y1)/2, H+0.025), ceil, bevel=0, dens=0.35)
wx0, wx1, wz0, wz1 = -0.35, 0.95, 1.12, 2.10   # the window, over the desk
for a, b, c, d in ((X0, wx0, 0, H), (wx1, X1, 0, H), (wx0, wx1, 0, wz0), (wx0, wx1, wz1, H)): box((b-a, 0.12, d-c), ((a+b)/2, 0.06, (c+d)/2), paint, bevel=0, dens=0.9)
box((0.08, Y1-Y0, H), (X0-0.04, (Y0+Y1)/2, H/2), paint, bevel=0, dens=0.6); box((0.08, Y1-Y0, H), (X1+0.04, (Y0+Y1)/2, H/2), paint, bevel=0, dens=0.6)
for s, x in ((1, X0), (-1, X1)): box((0.016, Y1-Y0, 0.10), (x+s*0.008, (Y0+Y1)/2, 0.05), trim, bevel=0.004, dens=0.7)
box((X1-X0, 0.016, 0.10), (0.1, -0.008, 0.05), trim, bevel=0.004, dens=0.7)
cx, cz, w, h = (wx0+wx1)/2, (wz0+wz1)/2, wx1-wx0, wz1-wz0
for a, b, c, d in ((0, h/2, w+0.10, 0.055), (0, -h/2, w+0.10, 0.055), (w/2, 0, 0.055, h), (-w/2, 0, 0.055, h)): box((c, 0.055, d), (cx+a, -0.012, cz+b), trim, bevel=0.006, dens=1.1); box((c-0.02 if c > d else 0.035, 0.05, d-0.02 if d > c else 0.035), (cx+a*0.96, 0.05, cz+b*0.95), trim, bevel=0.004, dens=0.8)
box((0.032, 0.04, h), (cx, 0.055, cz), trim, bevel=0.004, dens=0.9); box((w+0.16, 0.13, 0.025), (cx, -0.055, wz0-0.035), trim, bevel=0.006, dens=1.1)
for s in (-1, 1): sheet(lambda u, v, s=s: (cx+s*(w/2+0.02+0.23*u*(0.72+0.28*v)), -0.075-0.022*math.sin(u*31+s)-0.01*math.sin(u*71), wz1+0.14-v*1.36), 90, 12, blue, thick=0.004, dens=0.9)
tube([(cx-w/2-0.36, -0.075, wz1+0.15), (cx+w/2+0.36, -0.075, wz1+0.15)], 0.011, steel, 12)

# the desk
dx, dy, dz = 0.35, -0.36, 0.74
box((1.72, 0.66, 0.030), (dx, dy, dz-0.015), pine, bevel=0.005, dens=1.3); box((0.40, 0.58, 0.60), (dx+0.62, dy+0.02, 0.40), pinev, bevel=0.005, dens=0.8); box((0.030, 0.60, 0.71), (dx-0.82, dy+0.01, 0.355), pinev, bevel=0.004, dens=0.8); box((1.02, 0.018, 0.30), (dx-0.20, dy+0.28, 0.56), pine, bevel=0.003, dens=0.6)
for k in range(3): box((0.36, 0.018, 0.175), (dx+0.62, dy-0.278, 0.20+k*0.192), pine, bevel=0.005, dens=1.0); box((0.09, 0.016, 0.012), (dx+0.62, dy-0.292, 0.235+k*0.192), alu, bevel=0.003)
mx, my, mw, mh = dx-0.20, dy+0.10, 0.535, 0.305   # the screen: 24 inches
box((mw+0.034, 0.030, mh+0.038), (mx, my, dz+0.315), black, bevel=0.006, dens=1.4); box((0.30, 0.045, 0.20), (mx, my+0.030, dz+0.315), plastic, bevel=0.015, dens=0.8); TAG[0] = 1; box((mw, 0.002, mh), (mx, my-0.0165, dz+0.318), black, bevel=0, dens=1.0); TAG[0] = 0
box((0.055, 0.030, 0.16), (mx, my+0.045, dz+0.09), black, bevel=0.006); lathe([(0.0001, 0), (0.125, 0), (0.128, 0.004), (0.118, 0.012), (0.0001, 0.014)], (mx, my+0.035, dz), black, seg=48, squash=(1, 0.75, 1), dens=1.2)
kb = len(STILL); box((0.44, 0.145, 0.016), (mx-0.02, my-0.26, dz+0.010), black, (0.03, 0, 0), 0.005, dens=1.4)
for r in range(5):
    n, w0 = 15, 0.0272
    for k in range(n):
        if r == 4 and 3 < k < 9: continue
        box((w0-0.004, 0.0205, 0.007), (mx-0.02-0.42/2+0.018+k*w0+(r % 2)*0.004, my-0.26+0.052-r*0.0255, dz+0.021+0.0016*(2-r)*0.0), plastic, (0.03, 0, 0), 0.002, 1, dens=1.2)
box((0.135, 0.0205, 0.007), (mx-0.02-0.03, my-0.26-0.05, dz+0.021), plastic, (0.03, 0, 0), 0.002, 1)
sheet(lambda u, v: (mx+0.285+0.056*(u-0.5), my-0.26+0.10*(v-0.5), dz+0.004+0.030*(math.sin(pi*(0.08+0.84*u))**0.6)*(math.sin(pi*(0.06+0.80*v))**0.55)), 20, 24, black, dens=1.2); box((0.23, 0.19, 0.003), (mx+0.285, my-0.262, dz+0.0015), blue, (0, 0, 0.05), 0.001, dens=1.0)
lx = dx-0.72; lathe([(0.0001, 0), (0.078, 0), (0.080, 0.016), (0.0001, 0.020)], (lx, dy+0.12, dz), steel, seg=40, dens=1.1); tube([(lx, dy+0.12, dz+0.01), (lx-0.06, dy+0.16, dz+0.24), (lx+0.10, dy+0.06, dz+0.43)], 0.007, steel, 10); lathe([(0.018, 0.070), (0.026, 0.062), (0.062, 0.000), (0.076, -0.035), (0.073, -0.035), (0.058, 0.000), (0.020, 0.058)], (lx+0.125, dy+0.045, dz+0.405), steel, seg=44, rot=(0.15, 0.38, 0), cap=False, dens=1.2)
for k in range(9): box((0.19+rs.rand()*0.02, 0.26, 0.006+rs.rand()*0.022), (dx+0.60+rs.rand()*0.02, dy+0.10, dz+0.012+k*0.0225), [paper, redm, blue, green, paper, yellow, black, paper, redm][k], (0, 0, rs.rand()*0.3-0.15), 0.002, dens=0.9)
[box((0.21, 0.297, 0.0016), (dx+0.50-0.03*k, dy-0.17+0.012*k, dz+0.001+0.0017*k), paper, (0, 0, 0.24*k-0.3), 0, dens=1.3) for k in range(4)]; tube([(dx+0.44, dy-0.22, dz+0.010), (dx+0.56, dy-0.12, dz+0.010)], 0.0036, yellow, 6)
lathe([(0.0001, 0), (0.036, 0), (0.040, 0.004), (0.041, 0.092), (0.038, 0.092), (0.036, 0.008), (0.0001, 0.007)], (dx+0.30, dy+0.02, dz), mug, seg=32, dens=1.3); tube(curve([(dx+0.34, dy+0.02, dz+0.074), (dx+0.368, dy+0.02, dz+0.066), (dx+0.366, dy+0.02, dz+0.034), (dx+0.338, dy+0.02, dz+0.022)], 7), 0.0052, mug, 8)
[lathe([(0.0001, 0), (0.031, 0), (0.033, 0.004), (0.033, 0.106), (0.027, 0.115), (0.026, 0.117), (0.0001, 0.115)], (dx+0.24+0.075*k, dy+0.21-0.03*k, dz), [redm, green, redm][k], seg=28) for k in range(3)]
box((0.32, 0.23, 0.045), (dx+0.40, dy-0.02, 0.022), paper, (0, 0, 0.3), 0.003, dens=0.8)

# the computer, on the floor to the left of the desk, its side off
px, py, pw, pd, ph = -0.92, -0.86, 0.215, 0.50, 0.50   # it faces the window; the open side looks into the room, to the camera
q = len(STILL)
T = 0.004   # built with the open side toward -y, front toward +x
for a, b, c, d, e, f in ((0, 0, T, pd, pw, T), (0, 0, ph-T, pd, pw, T), (-pd/2, 0, ph/2, T, pw, ph), (0, pw/2, ph/2, pd, T, ph)): box((d, e, f), (a, b, c), plastic, bevel=0.0015, dens=1.6)
box((0.045, pw+0.004, ph+0.004), (pd/2+0.018, 0, ph/2), black, bevel=0.010, dens=1.0)
[box((0.004, 0.17, 0.04), (pd/2+0.042, 0, ph-0.06-k*0.052), plastic, bevel=0.002) for k in range(3)]; [tube([(pd/2+0.041, 0.075*math.cos(t), 0.14+0.075*math.sin(t)) for t in np.linspace(0, 2*pi, 30)][:-1], 0.003, steel, 6, closed=True) for _ in range(1)]
box((0.245, 0.003, 0.305), (-0.095, pw/2-0.018, 0.325), pcb, bevel=0, dens=2.4)   # the board everything plugs into
bz = lambda x, z, w, h, d, m, **k: box((w, d, h), (x, pw/2-0.019-d/2, z), m, bevel=0.001, dens=1.6, **k)
bz(-0.105, 0.405, 0.090, 0.090, 0.050, alu); [bz(-0.105, 0.365+k*0.0072, 0.088, 0.0022, 0.075, alu) for k in range(12)]; lathe([(0.040, 0), (0.044, 0.002), (0.044, 0.022), (0.040, 0.024)], (-0.105, pw/2-0.095, 0.405), black, seg=36, rot=(pi/2, 0, 0), cap=False); [box((0.034, 0.002, 0.011), (-0.105+0.022*math.cos(t), pw/2-0.108, 0.405+0.022*math.sin(t)), black, (0.5, -t, 0), 0.001) for t in np.linspace(0, 2*pi, 8)[:-1]]
[bz(-0.028+k*0.0105, 0.405, 0.005, 0.135, 0.032, blue if k % 2 else black) for k in range(4)]; [bz(-0.205+rs.rand()*0.03, 0.30+k*0.022, 0.012, 0.012, 0.014, steel) for k in range(7)]; bz(-0.190, 0.42, 0.030, 0.14, 0.026, steel); bz(-0.02, 0.24, 0.04, 0.04, 0.010, alu)
SL = (0.282, 0.215)   # where the two cards go
for z in SL: bz(-0.105, z, 0.100, 0.0075, 0.012, black)
bz(-0.075, 0.250, 0.030, 0.006, 0.010, black); bz(-0.075, 0.185, 0.080, 0.006, 0.010, blue)
box((0.165, 0.15, 0.088), (-0.155, 0.015, 0.050), black, bevel=0.003, dens=1.4); [box((0.120, 0.002, 0.0025), (-0.155, -0.061, 0.022+k*0.008), steel, bevel=0) for k in range(8)]
box((0.150, 0.16, 0.30), (0.155, 0.02, 0.20), plastic, bevel=0.002, dens=0.8); [box((0.146, 0.012, 0.024), (0.155, -0.062, 0.085+k*0.040), alu if k in (2, 4) else black, bevel=0.002, dens=1.2) for k in range(7)]; box((0.150, 0.16, 0.10), (0.155, 0.02, 0.425), black, bevel=0.002)
for k in range(9): a, b = 0.004*rs.randn(2); tube(curve([(-0.075, -0.02+0.010*(k % 3), 0.075), (0.02+0.012*k*0.6, -0.055+a*3, 0.11+0.004*k), (0.045+0.006*(k % 4), -0.062+b*3, 0.24+0.01*k), (0.025, -0.02, 0.34+0.012*(k % 5)), (0.012, pw/2-0.045, 0.36+0.013*(k % 5))], 9), 0.0026, [wire, wire, redm, yellow, wire][k % 5], 6, dens=0.8)
M = Matrix.Translation((px, py, 0.012))@Matrix.Rotation(-0.42, 4, 'Z')
for o in STILL[q:]: o.data.transform(M)
box((0.205, 0.004, 0.48), (px-0.44, py+0.42, 0.25), plastic, (-0.16, 0, 0.7), 0.0015, dens=0.8)   # the lid, leaning on the wall
[tube(curve([(px+0.12, py+0.22, 0.10), (px+0.2, py+0.42, 0.03+0.01*k), (px+0.42, -0.10-0.02*k, 0.04), (mx+0.05*k, -0.06, 0.34), (mx+0.03*k, my+0.06, dz+0.20)], 12), 0.0042, wire, 7, dens=0.6) for k in range(3)]
# one graphics card: a long black box with a round fan at its end, fingers of gold below, its metal bracket at the back
L, W, TH = 0.267, 0.105, 0.036   # 267 mm long, the real length of a GTX 580
box((L, 0.0016, W), (0, 0, 0), pcb, bevel=0, part='card'); box((L-0.004, TH-0.004, W-0.004), (0, -TH/2, 0.0), black, bevel=0.004, part='card'); box((L*0.60, 0.0012, W*0.52), (-0.035, -TH+0.0014, 0.004), plastic, bevel=0.0005, part='card')
[box((L-0.012, 0.002, 0.0016), (0, -TH+0.003, -W/2+0.006+k*(W-0.012)), steel, bevel=0, part='card') for k in (0, 1)]; tube([(0.088+0.036*math.cos(t), -TH+0.0010, 0.036*math.sin(t)) for t in np.linspace(0, 2*pi, 40)][:-1], 0.0022, steel, 8, 'card', closed=True); lathe([(0.0001, 0), (0.0345, 0)], (0.088, -TH+0.0018, 0), wire, seg=36, rot=(pi/2, 0, 0), part='card', cap=False)
box((0.0012, 0.040, 0.120), (-L/2-0.001, -0.018, 0.0), alu, bevel=0, part='card'); [box((0.0016, 0.007, 0.030), (-L/2-0.0018, -0.026, -0.030+k*0.040), wire, bevel=0, part='card') for k in range(3)]; box((0.085, 0.0018, 0.008), (-0.045, 0, -W/2-0.004), gold, bevel=0, part='card'); box((0.040, 0.012, 0.009), (0.10, -0.012, W/2+0.002), wire, bevel=0.001, part='card')
lathe([(0.0001, 0.0), (0.0125, 0.0), (0.0125, 0.010), (0.011, 0.012), (0.0001, 0.012)], (0, 0, 0), black, seg=28, rot=(pi/2, 0, 0), part='fan')
for k in range(31): t = 2*pi*k/31; box((0.017, 0.010, 0.0011), (0.0225*math.cos(t), -0.004, 0.0225*math.sin(t)), black, (0, -t+0.55, 0), 0, part='fan')

# the bed, on the left; the shelves, on the right; a door behind us
bx, by = -1.24, -2.45
box((0.98, 2.02, 0.26), (bx, by, 0.17), pinev, bevel=0.01, dens=0.6); box((0.95, 1.96, 0.20), (bx, by, 0.39), sheetm, bevel=0.05, seg=4, dens=0.7); box((1.0, 0.05, 0.86), (bx, by-1.0, 0.43), pinev, bevel=0.012, dens=0.6)
wv = lambda u, v: 0.018*math.sin(u*9+v*7)+0.014*math.sin(u*17-v*11+1)+0.010*math.sin(v*31+u*5)
sheet(lambda u, v: (bx-0.50+1.06*u+0.02*math.sin(v*9), by+0.98-1.42*v, (0.535+wv(u, v)) if u < 0.88 else 0.535+wv(u, v)-(u-0.88)*2.4), 60, 70, check, thick=0.030, dens=0.8)
sheet(lambda u, v: (bx-0.31+0.62*u, by-0.93+0.40*v, 0.49+0.135*(max(0.0, math.sin(pi*u))**0.42)*(max(0.0, math.sin(pi*v))**0.42)+0.008*math.sin(u*13+v*9)), 36, 28, sheetm, dens=1.0)
sheet(lambda u, v: (bx+0.12+0.42*u+0.05*math.sin(v*6), by+0.35-0.44*v+0.04*math.sin(u*7), 0.600+0.035*math.sin(u*8+1)*math.sin(v*7)+0.02*math.sin(u*19+v*13)), 40, 36, denim, thick=0.012, dens=0.9)
gx = X1-0.17
for y in (-0.62, -1.62): box((0.30, 0.025, 1.92), (gx, y, 0.96), pinev, bevel=0.003, dens=0.7)
for z in (0.10, 0.52, 0.94, 1.34, 1.72, 1.91): box((0.30, 1.0, 0.022), (gx, -1.12, z), pine, bevel=0.003, dens=0.8)
for z in (0.111, 0.531, 0.951, 1.351):
    y = -0.66
    while y > -1.50+0.4*rs.rand():
        t = 0.018+rs.rand()*0.035; hh = min(0.33, 0.19+rs.rand()*0.10); box((0.17+rs.rand()*0.05, t, hh), (gx+0.02, y-t/2, z+hh/2), [redm, blue, green, paper, black, yellow, plastic, paper][rs.randint(8)], (rs.rand()*0.04, 0, 0), 0.002, dens=0.7); y -= t+0.0025
lathe([(0.0001, 0), (0.045, 0), (0.030, 0.012), (0.010, 0.03), (0.010, 0.075), (0.040, 0.10), (0.052, 0.17), (0.049, 0.17), (0.036, 0.105), (0.0001, 0.09)], (gx-0.02, -0.95, 1.731), gold, seg=36); box((0.13, 0.20, 0.13), (gx, -1.35, 1.797), plastic, bevel=0.01)
box((0.004, 0.58, 0.82), (X1-0.004, -2.35, 1.52), blue, bevel=0, dens=0.9); box((0.004, 0.42, 0.56), (X0+0.004, -1.10, 1.62), redm, bevel=0, dens=0.9)
q = len(STILL)   # the chair, pushed back
lathe([(0.0001, 0), (0.028, 0), (0.028, 0.34), (0.0001, 0.34)], (0, 0, 0.09), steel, seg=20)
for k in range(5): t = 2*pi*k/5+0.3; tube([(0.02*math.cos(t), 0.02*math.sin(t), 0.115), (0.27*math.cos(t), 0.27*math.sin(t), 0.065)], [0.018, 0.011], black, 10); lathe([(0.0001, -0.011), (0.026, -0.011), (0.026, 0.011), (0.0001, 0.011)], (0.27*math.cos(t), 0.27*math.sin(t), 0.028), black, seg=20, rot=(pi/2, 0, t))
sheet(lambda u, v: (0.46*(u-0.5), 0.44*(v-0.5), 0.45-0.022*math.sin(pi*u)*math.sin(pi*v)), 14, 14, black, thick=0.06, dens=1.0); sheet(lambda u, v: (0.42*(u-0.5), -0.23-0.05*math.sin(pi*v)*0.6-0.02*v+0.045*(2*u-1)**2, 0.58+0.50*v), 14, 16, black, thick=0.045, dens=1.0); tube([(0, -0.10, 0.43), (0, -0.27, 0.46), (0, -0.285, 0.72)], 0.014, steel, 10)
for o in STILL[q:]: o.data.transform(Matrix.Translation((0.36, -1.22, 0))@Matrix.Rotation(-0.7, 4, 'Z'))
box((0.26, 0.09, 0.085), (0.95, -2.05, 0.045), mug, (0, 0, 0.5), 0.03, 4); box((0.26, 0.09, 0.085), (1.16, -1.92, 0.045), mug, (0, 0.0, 0.9), 0.03, 4); sheet(lambda u, v: (0.62+0.42*u+0.05*math.sin(v*8), -2.75+0.36*v, 0.02+0.045*abs(math.sin(u*7+v*5))), 34, 26, denim, thick=0.010, dens=0.8)

# light
lamp('AREA', (mx, my-0.022, dz+0.318), 9, mw, 0, to=(mx, my-2, dz+0.25), sizey=mh)
a = Vector((lx+0.135, dy+0.035, dz+0.385)); lamp('SPOT', a, 13, 0.03, 1, to=a+Vector((0.17, -0.09, -0.45)), spot=2.3, blend=0.5); lamp('POINT', a, 1.6, 0.03, 1)
R = lambda x, y, z: M@Vector((x, y, z))
lamp('POINT', R(0.02, -0.03, 0.44), 1.6, 0.03, 2); lamp('POINT', R(-0.03, -0.05, 0.15), 1.1, 0.03, 2)
lamp('SUN', (2.2, 3.0, 1.9), 5.0, 0.012, 3, to=(-0.9, -2.2, 0.0)); lamp('AREA', (cx, 0.32, cz), 70, w, 4, to=(cx-0.1, -3, 0.3), sizey=h); lamp('AREA', (0.9, Y0+0.03, 0.10), 5, 0.8, 5, to=(0.5, 0, 0.0), sizey=0.05); lamp('POINT', (1.2, Y0+0.1, 1.9), 3, 0.2, 5)
if HOW == 'look':
    for i, (e, t, g) in enumerate((((1.05, -3.35, 1.45), (-0.10, -0.4, 0.80), {0, 1, 2, 4, 5}), ((-0.42, -1.72, 0.52), (-0.93, -0.86, 0.27), {0, 1, 2, 4}))): look(f'{OUT}/bedroom-{i}.jpg', e, t, on=g, samples=int(40*Q), w=860, h=484, lens=42)
else:
    for k in MOVE: [setattr(o, 'hide_render', True) for o in MOVE[k]]
    slot = [list(M@Vector((-0.105+0.045, pw/2-0.032, z+0.061))) for z in SL]
    finish(OUT, 'bedroom', 6, int(1152*min(1, Q)), int(40*Q), int(1792*min(1, Q)), {'screen': [mx, my-0.0185, dz+0.318, mw, mh], 'slots': slot, 'turn': -0.42, 'fan': [0.088, -TH+0.0005, 0], 'window': [cx, 0.12, cz, w, h]})
