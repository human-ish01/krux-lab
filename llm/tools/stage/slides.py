# A small lab at night, about 1958. A light table for slides, a projector, a screen, an oscilloscope.   python slides.py OUT_DIR [look|bake|pack] [quality]
#   lights: 0 the light table, 1 the screen with the projector's light on it, 2 the desk lamp, 3 the oscilloscope, 4 the window
# The 64 slides, the picture on the screen and the green trace are drawn live by the page.
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1
fresh(); rs = np.random.RandomState(11); pi = math.pi
lino = mat('lino', (0.105, 0.080, 0.055), (0.075, 0.056, 0.038), rough=0.42, scale=2.2, dirt=0.45, fine=0.12); green = mat('green', (0.115, 0.165, 0.130), (0.090, 0.135, 0.105), rough=0.55, scale=1.5, dirt=0.35, fine=0.08); cream = mat('cream', (0.50, 0.46, 0.36), (0.43, 0.39, 0.30), rough=0.9, scale=1.4, dirt=0.35, fine=0.08)
oak = mat('oak', (0.270, 0.150, 0.070), (0.165, 0.085, 0.038), rough=0.42, kind='wood', scale=4, stretch=(0.5, 3, 3), dirt=0.25, fine=0.15); oakv = mat('oakv', (0.240, 0.130, 0.060), (0.150, 0.076, 0.034), rough=0.45, kind='wood', scale=4, stretch=(3, 3, 0.5), dirt=0.25, fine=0.15)
alu = mat('alu', (0.50, 0.51, 0.52), (0.38, 0.39, 0.40), rough=0.32, metal=0.9, scale=8, dirt=0.25, fine=0.12); steel = mat('steel', (0.13, 0.13, 0.135), (0.08, 0.08, 0.085), rough=0.4, metal=0.6, scale=8, dirt=0.25, fine=0.12); black = mat('black', (0.022, 0.021, 0.022), (0.014, 0.013, 0.014), rough=0.45, scale=8, dirt=0.15, fine=0.1)
grey = mat('grey', (0.20, 0.215, 0.215), (0.155, 0.168, 0.168), rough=0.5, scale=6, dirt=0.35, fine=0.18); milk = mat('milk', (0.86, 0.86, 0.84), rough=0.4, scale=3, fine=0.0); mount = mat('mount', (0.74, 0.72, 0.66), (0.68, 0.66, 0.60), rough=0.85, scale=9, fine=0.05); paper = mat('paper', (0.70, 0.66, 0.56), (0.62, 0.58, 0.48), rough=0.92, scale=5, fine=0.04)
bake_ = mat('bake', (0.040, 0.022, 0.014), (0.028, 0.015, 0.010), rough=0.3, scale=6, fine=0.1); brass = mat('brass', (0.56, 0.38, 0.14), (0.44, 0.28, 0.09), rough=0.28, metal=1, scale=9, fine=0.1, dirt=0.2); glassy = mat('glassy', (0.10, 0.12, 0.12), rough=0.08); redm = mat('redm', (0.40, 0.030, 0.026), (0.32, 0.022, 0.020), rough=0.45, scale=5); blue = mat('blue', (0.055, 0.095, 0.180), (0.040, 0.072, 0.140), rough=0.7, scale=5); shade = mat('shade', (0.045, 0.130, 0.085), (0.035, 0.105, 0.068), rough=0.25, scale=5); amber = mat('amber', (0.24, 0.095, 0.020), rough=0.12); white = mat('white', (0.80, 0.80, 0.78), rough=0.95)

X0, X1, Y0, Y1, H = -2.7, 2.7, -4.2, 0.0, 2.95
for i in range(18):
    for j in range(14): box((0.298, 0.298, 0.02), (X0+0.15+i*0.3, Y1-0.15-j*0.3, -0.010), lino, bevel=0.0015, seg=1, dens=0.8)
for a, b, ax in (((X1-X0), 0, 'b'), ((Y1-Y0), X0, 'l'), ((Y1-Y0), X1, 'r')):
    at = lambda z, d=0.0: ((X0+X1)/2, Y1+0.04-d, z) if ax == 'b' else (b+(-0.04+d if ax == 'l' else 0.04-d), (Y0+Y1)/2, z); sz = lambda t, h: (a, t, h) if ax == 'b' else (t, a, h)
    box(sz(0.08, 1.30), at(0.65), green, bevel=0, dens=0.6); box(sz(0.08, H-1.30), at(1.30+(H-1.30)/2), cream, bevel=0, dens=0.6); box(sz(0.10, 0.035), at(1.30), oak, bevel=0.008, dens=0.8); box(sz(0.11, 0.12), at(0.06), black, bevel=0.008, dens=0.7)
box((X1-X0, Y1-Y0, 0.06), (0, (Y0+Y1)/2, H+0.03), cream, bevel=0, dens=0.35)
for x in (-1.4, 1.4): tube([(x, Y0, H-0.12), (x, Y1, H-0.12)], 0.030, cream, 14, dens=0.4)

# the desk and what lies on it
dx, dy, dz = -1.05, -1.75, 0.76
box((2.20, 1.06, 0.045), (dx, dy, dz-0.0225), oak, bevel=0.007, dens=1.3)
for s in (-1, 1):
    box((0.46, 0.92, 0.62), (dx+s*0.80, dy, 0.38), oakv, bevel=0.006, dens=0.6); [box((0.07, 0.07, 0.10), (dx+s*0.80+a*0.18, dy+b*0.40, 0.05), oakv, bevel=0.006) for a in (-1, 1) for b in (-1, 1)]
    for k in range(3): box((0.41, 0.022, 0.185), (dx+s*0.80, dy-0.465, 0.17+k*0.205), oak, bevel=0.006, dens=0.9); lathe([(0.0001, 0.022), (0.014, 0.018), (0.009, 0.006), (0.012, 0), (0.0001, 0)], (dx+s*0.80, dy-0.476, 0.17+k*0.205), brass, seg=20, rot=(pi/2, 0, 0))
tx, ty, ts = dx+0.02, dy-0.02, 0.86   # the light table: a shallow box with milky glass
for a, b, w, d in ((0, ts/2, ts+0.04, 0.03), (0, -ts/2, ts+0.04, 0.03), (ts/2, 0, 0.03, ts), (-ts/2, 0, 0.03, ts)): box((w, d, 0.075), (tx+a, ty+b, dz+0.0375), alu, bevel=0.005, dens=1.6)
TAG[0] = 3; box((ts-0.01, ts-0.01, 0.006), (tx, ty, dz+0.062), milk, bevel=0, dens=1.8); TAG[0] = 0
cyl(0.011, 0.014, (tx+0.36, ty-ts/2-0.020, dz+0.035), redm, 20, (pi/2, 0, 0)); tube(curve([(tx+0.2, ty+ts/2+0.01, dz+0.03), (tx+0.3, ty+0.62, dz+0.02), (tx+0.62, dy+0.55, dz-0.05), (tx+0.7, dy+0.62, 0.2), (tx+1.1, dy+0.9, 0.012), (tx+1.5, -0.1, 0.012)], 12), 0.006, black, 8)
lx, ly = tx+0.62, ty-0.20   # the loupe, a box of slides, a notebook, a pencil, an ashtray of clips
lathe([(0.030, 0), (0.032, 0.002), (0.030, 0.034), (0.036, 0.040), (0.036, 0.060), (0.031, 0.066)], (lx, ly, dz), black, seg=40, cap=False, dens=1.6); lathe([(0.0001, 0.060), (0.018, 0.058), (0.030, 0.050)], (lx, ly, dz), glassy, seg=36, cap=False, dens=1.6)
box((0.19, 0.27, 0.055), (tx-0.66, ty-0.18, dz+0.0275), blue, (0, 0, 0.18), 0.004, dens=1.2); [box((0.050, 0.0018, 0.050), (tx-0.70+0.055*(k % 2), ty-0.27+0.006*k, dz+0.055), mount, (0.2, 0, 0.18), 0) for k in range(22)]
box((0.165, 0.225, 0.014), (lx+0.10, ly+0.34, dz+0.007), redm, (0, 0, -0.16), 0.003, dens=1.3); box((0.155, 0.215, 0.012), (lx+0.10, ly+0.34, dz+0.019), paper, (0, 0, -0.16), 0.002, dens=1.6); tube([(lx+0.03, ly+0.30, dz+0.030), (lx+0.17, ly+0.40, dz+0.030)], 0.0036, brass, 6)
lathe([(0.0001, 0), (0.030, 0), (0.038, 0.004), (0.041, 0.075), (0.038, 0.075), (0.035, 0.008), (0.0001, 0.006)], (lx+0.24, ly-0.06, dz), mount, seg=32, dens=1.3)
q = (tx-0.74, ty+0.33)   # the desk lamp
lathe([(0.0001, 0), (0.092, 0), (0.095, 0.012), (0.070, 0.026), (0.018, 0.034), (0.0001, 0.036)], (*q, dz), brass, seg=44); tube(curve([(*q, dz+0.03), (q[0], q[1]+0.01, dz+0.26), (q[0]+0.10, q[1]-0.02, dz+0.44), (q[0]+0.20, q[1]-0.05, dz+0.43)], 10), 0.0075, brass, 12); lathe([(0.020, 0.060), (0.034, 0.050), (0.090, -0.020), (0.105, -0.052), (0.102, -0.052), (0.086, -0.020), (0.030, 0.044)], (q[0]+0.22, q[1]-0.055, dz+0.405), shade, seg=48, rot=(0.10, 0.22, 0), cap=False, dens=1.2)
box((0.42, 0.42, 0.04), (dx+0.25, dy-1.02, 0.50), bake_, bevel=0.018, seg=3); [tube([(dx+0.25+a*0.15, dy-1.02+b*0.15, 0.49), (dx+0.25+a*0.20, dy-1.02+b*0.20, 0.0)], 0.011, steel, 10) for a in (-1, 1) for b in (-1, 1)]

# the screen on its stand
sx, sy, sz_, ss = 1.42, -0.34, 1.62, 1.50
box((ss+0.05, 0.012, ss+0.05), (sx, sy+0.008, sz_), black, bevel=0.002, dens=1.2); TAG[0] = 4; box((ss, 0.004, ss), (sx, sy, sz_), white, bevel=0, dens=1.4); TAG[0] = 0
lathe([(0.0001, -ss/2-0.09), (0.030, -ss/2-0.09), (0.034, -ss/2-0.06), (0.034, ss/2+0.06), (0.030, ss/2+0.09), (0.0001, ss/2+0.09)], (sx, sy+0.02, sz_-ss/2-0.045), grey, seg=24, rot=(0, pi/2, 0), dens=0.9); tube([(sx, sy+0.05, 0.05), (sx, sy+0.05, sz_+ss/2+0.05)], 0.013, alu, 12); tube([(sx-0.06, sy+0.03, sz_+ss/2+0.035), (sx+0.06, sy+0.03, sz_+ss/2+0.035)], 0.007, alu, 8)
for a in (0.4, 2.5, 4.6): tube([(sx, sy+0.05, 0.42), (sx+0.40*math.cos(a), sy+0.05+0.30*math.sin(a) if a > 3 else sy+0.05+0.22*math.sin(a), 0.01)], 0.010, alu, 10)

# the projector on its table
px, py, pz = 1.42, -3.30, 0.98
box((0.62, 0.56, 0.03), (px, py, pz-0.015), oak, bevel=0.006, dens=1.0); [tube([(px+a*0.26, py+b*0.23, pz-0.03), (px+a*0.29, py+b*0.26, 0.0)], 0.014, steel, 10) for a in (-1, 1) for b in (-1, 1)]; box((0.56, 0.50, 0.02), (px, py, 0.36), oak, bevel=0.005, dens=0.7)
box((0.23, 0.36, 0.17), (px, py-0.03, pz+0.115), grey, bevel=0.022, seg=4, dens=1.3); box((0.19, 0.20, 0.075), (px, py-0.08, pz+0.235), grey, bevel=0.018, seg=3, dens=1.2); [box((0.15, 0.007, 0.004), (px, py-0.15+k*0.020, pz+0.274), black, bevel=0.001) for k in range(8)]; [lathe([(0.0001, 0), (0.017, 0), (0.017, 0.022), (0.0001, 0.022)], (px+a*0.085, py-0.03+b*0.13, pz), black, seg=18) for a in (-1, 1) for b in (-1, 1)]
lathe([(0.046, 0), (0.050, 0.004), (0.050, 0.060), (0.056, 0.066), (0.056, 0.105), (0.046, 0.108), (0.043, 0.060)], (px, py+0.145, pz+0.125), black, seg=44, rot=(-pi/2, 0, 0), cap=False, dens=1.4); TAG[0] = 5; lathe([(0.0001, 0.088), (0.026, 0.084), (0.044, 0.070)], (px, py+0.145, pz+0.125), glassy, seg=40, rot=(-pi/2, 0, 0), cap=False, dens=1.4); TAG[0] = 0
[cyl(0.017, 0.018, (px+0.121, py-0.13+k*0.055, pz+0.10), bake_, 24, (0, pi/2, 0)) for k in range(2)]; box((0.012, 0.055, 0.062), (px-0.12, py+0.075, pz+0.125), black, bevel=0.002, dens=1.3)
box((0.030, 0.064, 0.064), (px-0.150, py+0.075, pz+0.125), alu, bevel=0.003, part='gate')   # the little frame that carries a slide in and out
box((0.0022, 0.050, 0.050), (px-0.185, py+0.075, pz+0.125), mount, bevel=0, part='gate')
tube(curve([(px, py-0.21, pz+0.08), (px+0.05, py-0.35, pz-0.1), (px+0.2, py-0.4, 0.3), (px+0.5, py-0.1, 0.012), (px+0.9, py+0.6, 0.012)], 12), 0.006, black, 8)

# the rack: an oscilloscope and a loudspeaker on a trolley
ox, oy, oz = 0.28, -0.62, 0.92
for z in (0.10, 0.50, oz-0.012): box((0.52, 0.50, 0.024), (ox, oy, z), steel, bevel=0.005, dens=0.8)
for a in (-1, 1):
    for b in (-1, 1): tube([(ox+a*0.245, oy+b*0.235, 0.05), (ox+a*0.245, oy+b*0.235, oz)], 0.012, alu, 10); cyl(0.030, 0.020, (ox+a*0.245, oy+b*0.235, 0.030), black, 20, (0, pi/2, 0))
box((0.44, 0.42, 0.36), (ox, oy+0.01, oz+0.185), grey, bevel=0.012, seg=3, dens=1.2); box((0.425, 0.012, 0.345), (ox, oy-0.206, oz+0.185), grey, bevel=0.004, dens=1.6)
lathe([(0.105, 0), (0.112, 0.004), (0.112, 0.016), (0.098, 0.022), (0.094, 0.004)], (ox-0.085, oy-0.211, oz+0.225), black, seg=48, rot=(pi/2, 0, 0), cap=False, dens=1.6); TAG[0] = 6; lathe([(0.0001, 0.010), (0.06, 0.008), (0.097, 0.003)], (ox-0.085, oy-0.211, oz+0.225), glassy, seg=44, rot=(pi/2, 0, 0), cap=False, dens=1.6); TAG[0] = 0
for i in range(2):
    for j in range(4): lathe([(0.0001, 0.026), (0.013, 0.026), (0.015, 0.022), (0.016, 0.004), (0.022, 0.002), (0.022, 0), (0.0001, 0)], (ox+0.085+i*0.070, oy-0.212, oz+0.305-j*0.072), black, seg=26, rot=(pi/2, 0, 0), dens=1.4)
[lathe([(0.0001, 0.016), (0.008, 0.016), (0.010, 0), (0.0001, 0)], (ox-0.17+k*0.05, oy-0.212, oz+0.055), brass, seg=18, rot=(pi/2, 0, 0)) for k in range(4)]
box((0.34, 0.26, 0.30), (ox-0.02, oy, 0.50+0.165), oakv, bevel=0.012, dens=1.0); box((0.28, 0.008, 0.24), (ox-0.02, oy-0.131, 0.50+0.165), bake_, bevel=0.002, dens=1.0); [box((0.27, 0.006, 0.006), (ox-0.02, oy-0.137, 0.57+k*0.024), oak, bevel=0.002) for k in range(9)]
tube(curve([(ox+0.1, oy+0.22, oz+0.1), (ox+0.3, oy+0.3, 0.6), (ox+0.35, oy+0.35, 0.02), (ox+0.9, -0.12, 0.012), (sx+0.7, -0.10, 0.012)], 12), 0.006, black, 8)

# shelves with bottles and books, a clock, a window, a coat, a calendar
for z in (1.62, 2.02):
    box((1.70, 0.24, 0.026), (-1.45, -0.13, z), oak, bevel=0.004, dens=0.9); [box((0.02, 0.20, 0.14), (-1.45+a*0.7, -0.11, z-0.08), steel, bevel=0.003) for a in (-1, 1)]
x = -2.24
while x < -1.50: w = 0.022+rs.rand()*0.032; h = 0.19+rs.rand()*0.09; box((w, 0.16+rs.rand()*0.03, h), (x+w/2, -0.13, 2.033+h/2), [redm, blue, bake_, paper, green, black][rs.randint(6)], (0, rs.rand()*0.03, 0), 0.003, dens=0.9); x += w+0.003
for k in range(7): r = 0.028+rs.rand()*0.022; h = 0.11+rs.rand()*0.09; lathe([(0.0001, 0), (r, 0), (r, h*0.72), (r*0.45, h*0.86), (r*0.45, h), (r*0.55, h), (0.0001, h+0.001)], (-2.18+k*0.125, -0.13-rs.rand()*0.03, 1.633), [amber, glassy, amber, shade][rs.randint(4)], seg=26)
for k in range(3): box((0.17, 0.20, 0.10), (-1.12+k*0.01, -0.13, 1.685+k*0.104), [grey, steel, grey][k], (0, 0, 0.05*k), 0.008)
for k in range(3): box((0.16, 0.17, 0.07), (-0.98, -0.13, 2.07+k*0.072), blue if k % 2 else redm, (0, 0, 0.06*k-0.05), 0.004)
lathe([(0.0001, 0), (0.150, 0), (0.158, 0.012), (0.158, 0.040), (0.146, 0.046), (0.142, 0.030), (0.0001, 0.030)], (0.28, 0.0, 2.36), black, seg=52, rot=(pi/2, 0, 0)); lathe([(0.0001, 0.031), (0.141, 0.031)], (0.28, 0.0, 2.36), mount, seg=48, rot=(pi/2, 0, 0), cap=False); tube([(0.28, -0.034, 2.36), (0.30, -0.034, 2.45)], 0.004, black, 6); tube([(0.28, -0.034, 2.36), (0.17, -0.034, 2.39)], 0.003, black, 6)
wx, wy = X0+0.02, -2.0   # the window, on the left wall
for a, b, w, h in ((0, 0.62, 1.10, 0.05), (0, -0.62, 1.16, 0.06), (0.55, 0, 0.05, 1.24), (-0.55, 0, 0.05, 1.24), (0, 0, 0.03, 1.20), (0, 0.1, 1.06, 0.03)): box((0.07, w, h), (wx, wy+a, 1.75+b), oak, bevel=0.006, dens=0.8)
TAG[0] = 7; box((0.01, 1.06, 1.20), (wx-0.01, wy, 1.75), glassy, bevel=0, dens=0.8); TAG[0] = 0
for k in range(15): box((0.030, 1.02, 0.0022), (wx+0.055, wy, 2.33-k*0.036), cream, (0, 0.6, 0), 0, dens=0.6)
tube([(X1-0.02, -1.5, 1.86), (X1-0.10, -1.5, 1.86)], 0.010, brass, 10); sheet(lambda u, v: (X1-0.09-0.05*math.sin(pi*u)*(0.4+v)-0.02*math.sin(u*17+v*3), -1.5+(u-0.5)*(0.16+0.34*v), 1.84-v*1.02), 34, 16, white, thick=0.005, dens=0.8)

lamp('AREA', (tx, ty, dz+0.075), 26, ts-0.06, 0, to=(tx, ty, 3))
lamp('AREA', (sx, sy-0.03, sz_), 34, ss, 1, to=(sx, -4, sz_-0.3)); lamp('SPOT', (px, py+0.27, pz+0.125), 6, 0.02, 1, to=(sx, sy, sz_), spot=0.7, blend=0.5)
a = Vector((q[0]+0.225, q[1]-0.06, dz+0.375)); lamp('SPOT', a, 30, 0.035, 2, to=a+Vector((0.10, -0.06, -0.4)), spot=2.2, blend=0.5); lamp('POINT', a, 4, 0.04, 2)
lamp('AREA', (ox-0.085, oy-0.24, oz+0.225), 5, 0.18, 3, to=(ox-0.1, -3, oz+0.1))
lamp('AREA', (X0+0.10, wy, 1.80), 55, 1.0, 4, to=(1.0, -1.6, 0.4), sizey=1.15)
if HOW == 'look':
    for i, (e, t, g) in enumerate((((0.35, -4.9, 1.75), (-0.05, -0.8, 1.15), None), ((-1.03, -3.0, 2.15), (-1.03, -1.72, 0.8), {0, 2, 4}))): look(f'{OUT}/slides-{i}.jpg', e, t, on=g, samples=int(40*Q), w=860, h=484, lens=40)
else:
    for k in MOVE: [setattr(o, 'hide_render', True) for o in MOVE[k]]
    finish(OUT, 'slides', 5, int(1152*min(1, Q)), int(40*Q), int(1792*min(1, Q)), {'table': [tx, ty, dz+0.066, ts], 'screen': [sx, sy-0.004, sz_, ss], 'scope': [ox-0.085, oy-0.223, oz+0.225, 0.095], 'gate': [px-0.150, py+0.075, pz+0.125], 'lens': [px, py+0.25, pz+0.125]})
