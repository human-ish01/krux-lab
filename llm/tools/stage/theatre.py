# An old theatre, after everyone has gone home, and a magician's table.   python theatre.py OUT_DIR [look|bake|pack] [quality]
#   lights: 0 the spotlight on the table (the page adds the real one, for shadows, so only its bounce is baked),
#           1 the footlights and the glow on the curtain, 2 the house: wall lamps over the empty seats
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]; Q = float(sys.argv[3]) if len(sys.argv) > 3 else 1
fresh(); rs = np.random.RandomState(4)
from mathutils import noise as N
nz = lambda x, y=0.0, z=0.0: N.noise(Vector((x, y, z)))
boards = mat('boards', (0.20, 0.108, 0.052), (0.105, 0.052, 0.025), rough=0.42, kind='wood', scale=2.0, stretch=(0.25, 5, 1), dirt=0.45, fine=0.22)
walnut = mat('walnut', (0.155, 0.066, 0.028), (0.070, 0.027, 0.012), rough=0.28, kind='wood', scale=4, stretch=(0.35, 3, 3), dirt=0.12, fine=0.2)
baize = mat('baize', (0.020, 0.080, 0.056), (0.015, 0.064, 0.045), rough=0.97, scale=5, fine=0.10, dirt=0.05)
velvet = mat('velvet', (0.300, 0.014, 0.018), (0.215, 0.008, 0.013), rough=0.92, scale=1.6, fine=0.12, dirt=0.18, dirtc=(0.05, 0.003, 0.005))
gilt = mat('gilt', (0.60, 0.385, 0.125), (0.40, 0.235, 0.065), rough=0.36, metal=0.9, scale=5, dirt=0.45, dirtc=(0.07, 0.035, 0.012), fine=0.15)
plaster = mat('plaster', (0.215, 0.135, 0.098), (0.165, 0.098, 0.070), rough=0.9, scale=1.4, dirt=0.4, fine=0.1)
cream = mat('cream', (0.52, 0.44, 0.33), (0.43, 0.35, 0.25), rough=0.8, scale=2, dirt=0.35)
brass = mat('brass', (0.56, 0.38, 0.14), (0.44, 0.28, 0.09), rough=0.24, metal=1, scale=9, fine=0.1)
steel = mat('steel', (0.55, 0.56, 0.57), (0.44, 0.45, 0.46), rough=0.2, metal=1, scale=9, fine=0.1)
black = mat('black', (0.016, 0.015, 0.016), (0.010, 0.009, 0.010), rough=0.35, scale=8, fine=0.1); silk = mat('silk', (0.018, 0.017, 0.020), rough=0.45, scale=30, fine=0.2)
ribbon = mat('ribbon', (0.05, 0.048, 0.055), rough=0.22); ivory = mat('ivory', (0.66, 0.61, 0.50), (0.58, 0.52, 0.41), rough=0.5, scale=6, fine=0.05)
leather = mat('leather', (0.150, 0.066, 0.030), (0.090, 0.036, 0.016), rough=0.5, scale=6, dirt=0.4, fine=0.2); wall2 = mat('wall2', (0.10, 0.035, 0.030), (0.075, 0.026, 0.022), rough=0.9, scale=2, dirt=0.4)
seatv = mat('seatv', (0.20, 0.012, 0.016), (0.145, 0.008, 0.012), rough=0.9, scale=6, fine=0.12, dirt=0.2); cardb = mat('cardb', (0.40, 0.030, 0.028), rough=0.5, scale=60); wax = mat('wax', (0.72, 0.66, 0.52), rough=0.45)

# ---------- the stage ----------
W, YB, YF = 5.2, 2.75, -2.3  # half the width, the back, the front edge
for k in range(27): y = YF+0.1+k*0.19; box((2*W, 0.186, 0.05), (0, y, -0.025), boards, bevel=0.004, seg=1, dens=1.5 if y < 1.6 else 0.7)
box((2*W, 0.10, 0.12), (0, YF-0.02, -0.03), walnut, bevel=0.03, seg=3, dens=1.0); box((2*W, 0.06, 1.0), (0, YF-0.03, -0.56), plaster, bevel=0, dens=0.6)
TAG[0] = 2
def folds(u, v, n, deep, seed): a = u*n*2*math.pi+1.6*nz(u*n*0.55, seed); return deep*(0.55+0.45*(1-v))*(math.sin(a)+0.32*math.sin(2*a+1.1+2*nz(u*9, v*1.2, seed))+0.5*nz(u*n*0.3, v*0.6, seed))
sheet(lambda u, v: ((u-0.5)*2*W, YB-0.22+folds(u, v, 30, 0.085, 3), 0.015+v*5.6), 520, 14, velvet, dens=0.8, smooth=180)
for s in (-1, 1): sheet(lambda u, v, s=s: (s*(W-1.25*u-0.05*math.sin(v*3)), 0.9+folds(u, v, 7, 0.075, 9+s), 0.015+v*5.6), 120, 12, velvet, dens=0.7, smooth=180)
sheet(lambda u, v: ((u-0.5)*2*W, YF+0.45+folds(u, v, 34, 0.05, 21), 5.6-(1-v)*(0.72+0.30*abs(math.cos(u*math.pi*5))**0.7)), 420, 8, velvet, dens=0.5, smooth=180)
TAG[0] = 0
for k in range(420): u = (k+0.5)/420; cyl(0.011, 0.075, ((u-0.5)*2*W, YF+0.44+folds(u, 0, 34, 0.05, 21), 5.6-(0.72+0.30*abs(math.cos(u*math.pi*5))**0.7)-0.03), gilt, seg=5, dens=0.5, bevel=0)
# the arch around it
for s in (-1, 1):
    box((0.62, 0.55, 6.0), (s*(W-0.02), YF-0.02, 2.6), cream, bevel=0.03, dens=0.55); [tube([(s*(W-0.33+o), YF-0.30, -0.35), (s*(W-0.33+o), YF-0.30, 5.0)], 0.028, gilt, 8, dens=0.6) for o in (0.03, 0.58)]
    for k in range(9): lathe([(0.0001, -0.02), (0.10, -0.01), (0.12, 0.01), (0.075, 0.035), (0.05, 0.03), (0.0001, 0.055)], (s*(W-0.02), YF-0.295, 0.0+k*0.58), gilt, seg=12, rot=(math.pi/2, 0, 0), dens=0.7)
box((2*W+0.7, 0.55, 0.75), (0, YF-0.02, 5.35), cream, bevel=0.03, dens=0.55); [tube([(-W-0.3, YF-0.30, z), (W+0.3, YF-0.30, z)], 0.028, gilt, 8, dens=0.6) for z in (5.0, 5.70)]
for k in range(17): lathe([(0.0001, -0.02), (0.10, -0.01), (0.12, 0.01), (0.075, 0.035), (0.05, 0.03), (0.0001, 0.055)], (-W+0.3+k*(2*W-0.6)/16, YF-0.295, 5.35), gilt, seg=12, rot=(math.pi/2, 0, 0), dens=0.7)
# footlights, each in a tin shell
for k in range(13):
    x = -4.2+k*0.7; sheet(lambda u, v, x=x: (x+0.13*math.sin((u-0.5)*2.6)*(0.55+0.45*v), YF+0.10-0.13*math.cos((u-0.5)*2.6)*(0.65+0.35*v), 0.005+0.165*v+0.02*math.sin(u*math.pi)*v), 12, 6, brass, dens=1.0, thick=0.003); lathe([(0.0001, 0), (0.016, 0), (0.018, 0.012), (0.030, 0.034), (0.027, 0.056), (0.0001, 0.070)], (x, YF+0.13, 0.03), wax, seg=14, part='bulbs')

# ---------- the table ----------
TX, TY, TZ = 0.92, 0.55, 0.86
TAG[0] = 1; box((2*TX-0.17, 2*TY-0.17, 0.020), (0, 0, TZ-0.010), baize, bevel=0, dens=2.6); TAG[0] = 0
for s in (-1, 1): box((2*TX, 0.088, 0.046), (0, s*(TY-0.044), TZ-0.020), walnut, bevel=0.013, seg=4, dens=2.0); box((0.088, 2*TY-0.17, 0.046), (s*(TX-0.044), 0, TZ-0.020), walnut, bevel=0.013, seg=4, dens=2.0)
box((2*TX-0.12, 2*TY-0.12, 0.10), (0, 0, TZ-0.092), walnut, bevel=0.006, dens=0.9)
for s in (-1, 1): [tube([(-TX+0.075, s*(TY-0.0585), TZ-0.115), (TX-0.075, s*(TY-0.0585), TZ-0.115)], 0.005, brass, 8, dens=1.2)]
for sx in (-1, 1):
    for sy in (-1, 1):
        lathe([(0.0001, 0), (0.020, 0), (0.028, 0.02), (0.022, 0.05), (0.016, 0.06), (0.024, 0.09), (0.020, 0.30), (0.030, 0.42), (0.038, 0.52), (0.030, 0.58), (0.022, 0.60), (0.034, 0.63), (0.036, 0.72), (0.0001, 0.72)], (sx*(TX-0.10), sy*(TY-0.10), 0), walnut, seg=26, dens=0.9)
        box((0.10, 0.10, 0.004), (sx*(TX-0.050), sy*(TY-0.050), TZ+0.0018), brass, bevel=0.0012, dens=2.0)
def at(first, x, y, z=TZ, r=0.0):
    for o in STILL[first:]: o.data.transform(Matrix.Translation((x, y, z))@Matrix.Rotation(r, 4, 'Z'))
# a top hat, a pack of cards, a wand, a candlestick
q = len(STILL); lathe([(0.0001, 0.150), (0.070, 0.150), (0.0790, 0.147), (0.0800, 0.140), (0.0745, 0.09), (0.0730, 0.05), (0.0760, 0.012), (0.0800, 0.006), (0.112, 0.008), (0.127, 0.018), (0.1290, 0.017), (0.1130, 0.004), (0.0780, 0.0005), (0.070, 0.0)], (0, 0, 0), silk, seg=64, dens=2, squash=(1, 1.16, 1), cap=False); lathe([(0.0745, 0.012), (0.0772, 0.013), (0.0742, 0.045), (0.0730, 0.046)], (0, 0, 0), ribbon, seg=64, dens=2, squash=(1, 1.16, 1), cap=False); at(q, -0.705, 0.335, TZ, 0.5)
q = len(STILL)
for k in range(30): box((0.0635, 0.0889, 0.00042), (rs.randn()*0.0006, rs.randn()*0.0006, 0.00025+k*0.00052), ivory, (0, 0, rs.randn()*0.012), 0, dens=1.0 if k < 29 else 2.5)
box((0.056, 0.081, 0.0002), (0, 0, 0.0161), cardb, bevel=0, dens=2.4); at(q, 0.730, 0.330, TZ, -0.35)
q = len(STILL); [box((0.0635, 0.0889, 0.0004), (0.05*math.sin(a), 0.05*math.cos(a), 0.0006+k*0.0007), ivory, (0, 0, -a), 0, dens=2.2) for k, a in enumerate(np.linspace(-0.55, 0.55, 5))]; at(q, 0.715, 0.17, TZ, 0.6)
q = len(STILL); cyl(0.0065, 0.26, (0, 0, 0.0066), black, seg=18, rot=(0, math.pi/2, 0), dens=2); [cyl(0.0068, 0.045, (s*0.1525, 0, 0.0068), ivory, seg=18, rot=(0, math.pi/2, 0), dens=2) for s in (-1, 1)]; at(q, 0.0, 0.440, TZ, 0.04)
CX, CY = 0.60, 0.415
lathe([(0.0001, 0), (0.050, 0), (0.052, 0.006), (0.040, 0.014), (0.014, 0.022), (0.009, 0.040), (0.013, 0.055), (0.009, 0.070), (0.008, 0.130), (0.013, 0.140), (0.024, 0.146), (0.024, 0.150), (0.012, 0.150), (0.0001, 0.150)], (CX, CY, TZ), brass, seg=40, dens=2); lathe([(0.0105, 0), (0.0105, 0.082), (0.0085, 0.088), (0.0001, 0.085)], (CX, CY, TZ+0.150), wax, seg=22, dens=2); lathe([(0.0001, 0), (0.0045, 0.006), (0.0055, 0.012), (0.0030, 0.026), (0.0001, 0.038)], (0, 0, 0), wax, seg=14, part='flame')

# ---------- things standing around ----------
# the easel, with room for a card
EX, EY, ER = 1.62, 0.55, -0.30
q = len(STILL)
for s in (-1, 1): tube([(s*0.36, -0.02, 0.0), (s*0.10, 0.03, 2.12)], [0.020, 0.014], gilt, 10, dens=0.9)
tube([(0, 0.62, 0.0), (0, 0.06, 2.05)], 0.014, gilt, 10, dens=0.8); box((1.02, 0.075, 0.022), (0, -0.045, 0.99), gilt, bevel=0.007, dens=1.2); box((1.02, 0.012, 0.040), (0, -0.080, 1.005), gilt, bevel=0.004, dens=1.2)
lathe([(0.0001, -0.02), (0.05, -0.012), (0.075, 0.0), (0.045, 0.02), (0.0001, 0.03)], (0, 0.0, 2.16), gilt, seg=24, rot=(math.pi/2, 0, 0), dens=1.0); [tube(curve([(0, 0.0, 2.16), (s*0.09, 0.0, 2.21), (s*0.17, 0.0, 2.15), (s*0.14, 0.0, 2.09), (s*0.10, 0.0, 2.13)], 8), [0.014*(1-k/34) for k in range(33)], gilt, 8, dens=1.0) for s in (-1, 1)]
at(q, EX, EY, 0, ER)
# a travelling trunk, a birdcage on a stand, a stool, a tall mirror cabinet
q = len(STILL); box((0.95, 0.52, 0.42), (0, 0, 0.22), leather, bevel=0.012, dens=0.9); lathe([(0.26, -0.475), (0.26, 0.475)], (0, 0, 0.44), leather, seg=30, rot=(0, math.pi/2, 0), dens=0.8, squash=(0.55, 1, 1)); [box((0.05, 0.545, 0.45), (x, 0, 0.225), walnut, bevel=0.008, dens=0.8) for x in (-0.30, 0.30)]; [box((0.075, 0.03, 0.09), (x, -0.27, 0.40), brass, bevel=0.006, dens=1.0) for x in (-0.18, 0.18)]
for sx in (-1, 1): [box((0.07, 0.07, 0.07), (sx*0.452, sy*0.237, z), brass, bevel=0.012, dens=0.8) for sy in (-1, 1) for z in (0.04, 0.40)]
at(q, -1.95, 1.45, 0, 0.35)
q = len(STILL); lathe([(0.0001, 0), (0.17, 0), (0.17, 0.015), (0.04, 0.05), (0.016, 0.09), (0.014, 1.10), (0.03, 1.13), (0.19, 1.14), (0.20, 1.17), (0.0001, 1.17)], (0, 0, 0), brass, seg=30, dens=0.8)
for k in range(22): a = 2*math.pi*k/22; tube([(0.185*math.cos(a), 0.185*math.sin(a), 1.16), (0.185*math.cos(a), 0.185*math.sin(a), 1.50), (0.165*math.cos(a), 0.165*math.sin(a), 1.60), (0.10*math.cos(a), 0.10*math.sin(a), 1.70), (0.012*math.cos(a), 0.012*math.sin(a), 1.735)], 0.0032, brass, 5, dens=0.6, caps=False)
for z in (1.33, 1.50): tube([(0.186*math.cos(2*math.pi*k/40), 0.186*math.sin(2*math.pi*k/40), z) for k in range(40)], 0.004, brass, 6, closed=True, dens=0.6)
tube([(0.03*math.cos(2*math.pi*k/20), 0, 1.77+0.03*math.sin(2*math.pi*k/20)) for k in range(20)], 0.004, brass, 6, closed=True); tube([(-0.09, 0, 1.36), (0.09, 0, 1.36)], 0.005, walnut, 8); at(q, -1.42, 0.85, 0)
q = len(STILL); box((0.92, 0.55, 2.10), (0, 0, 1.12), black, bevel=0.012, dens=0.7); box((1.04, 0.66, 0.08), (0, 0, 2.20), gilt, bevel=0.02, dens=0.7); box((1.04, 0.66, 0.10), (0, 0, 0.06), gilt, bevel=0.02, dens=0.7); [box((0.40, 0.012, 1.86), (s*0.215, -0.28, 1.12), wall2, bevel=0.004, dens=0.8) for s in (-1, 1)]; [tube([(s*0.215+a*0.17, -0.292, 1.12+b*0.86) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], 0.008, gilt, 6, closed=True, dens=0.8) for s in (-1, 1)]; [lathe([(0.0001, 0), (0.012, 0), (0.020, 0.018), (0.014, 0.034), (0.0001, 0.038)], (s*0.035, -0.285, 1.12), brass, seg=16, rot=(math.pi/2, 0, 0)) for s in (-1, 1)]
lathe([(0.0001, -0.004), (0.10, -0.004), (0.10, 0.0), (0.0001, 0.0)], (0, -0.292, 1.86), gilt, seg=5, rot=(math.pi/2, 0, 0)); at(q, 3.15, 1.60, 0, -0.32)
q = len(STILL); lathe([(0.0001, 0.46), (0.17, 0.46), (0.185, 0.48), (0.17, 0.515), (0.0001, 0.525)], (0, 0, 0), seatv, seg=36, dens=1.0); [tube([(0.10*math.cos(a), 0.10*math.sin(a), 0.46), (0.17*math.cos(a), 0.17*math.sin(a), 0.0)], 0.013, walnut, 10, dens=0.8) for a in (0.5, 2.07, 3.64, 5.21)]; at(q, -1.42, -0.62, 0)

# ---------- the empty house ----------
def floorz(y): return -1.05+0.105*(YF-0.9-y)
sheet(lambda u, v: ((u-0.5)*13, YF-0.06-v*12, -1.05 if v < 0.07 else floorz(YF-0.06-v*12)), 2, 14, wall2, dens=0.5)
for r in range(9):
    y = YF-1.75-r*0.98; z = floorz(y); n = 15; bow = lambda x: 0.028*x*x
    for k in range(n):
        x = (k-(n-1)/2)*0.60; q = len(STILL); d = 0.75 if r < 3 else 0.5
        box((0.50, 0.075, 0.62), (0, -0.05, 0.62), seatv, (0.16, 0, 0), 0.035, 2, dens=d); box((0.48, 0.085, 0.40), (0, 0.07, 0.50), seatv, (-0.10, 0, 0), 0.03, 1, dens=d*0.8); box((0.53, 0.022, 0.70), (0, -0.095, 0.58), walnut, (0.16, 0, 0), 0.008, 1, dens=d); box((0.045, 0.40, 0.05), (-0.29, 0.04, 0.64), walnut, bevel=0.012, seg=1, dens=d*0.8); box((0.035, 0.30, 0.62), (-0.29, 0.02, 0.31), gilt if k % 7 == 0 else walnut, bevel=0, dens=d*0.4)
        at(q, x, y-bow(x)*-1, z, 0.045*x*-1)
for s in (-1, 1):
    box((0.2, 12, 8.2), (s*6.35, YF-6, 2.9), wall2, bevel=0, dens=0.35)
    for k in range(5): y = YF-1.6-k*2.3; box((0.10, 0.34, 6.4), (s*6.22, y, 2.6), cream, bevel=0.02, dens=0.35); q = len(STILL); lathe([(0.0001, -0.02), (0.07, -0.01), (0.09, 0.01), (0.03, 0.03), (0.0001, 0.03)], (s*6.16, y, 1.75), gilt, seg=16, rot=(0, -s*math.pi/2, 0), dens=0.6); tube(curve([(s*6.12, y, 1.75), (s*6.02, y, 1.68), (s*5.94, y, 1.78)], 6), 0.012, brass, 8, dens=0.6); lathe([(0.0001, 0), (0.02, 0.0), (0.055, 0.05), (0.06, 0.10), (0.040, 0.14), (0.0001, 0.145)], (s*5.94, y, 1.78), wax, seg=16, part='sconce')
# a balcony, with a gilded front
sheet(lambda u, v: ((u-0.5)*12.6, YF-8.1-1.4*(1-(2*u-1)**2)+0.10*math.sin(v*math.pi), 2.35+v*0.85), 60, 10, cream, dens=0.6, smooth=60); sheet(lambda u, v: ((u-0.5)*12.6, YF-8.1-1.4*(1-(2*u-1)**2)-v*4, 2.35), 40, 2, wall2, dens=0.3)
for z, r in ((2.35, 0.05), (3.22, 0.055)): tube([((u-0.5)*12.6, YF-8.06-1.4*(1-(2*u-1)**2), z) for u in np.linspace(0, 1, 50)], r, gilt, 10, dens=0.6)
for u in np.linspace(0.04, 0.96, 21): lathe([(0.0001, -0.03), (0.16, -0.015), (0.18, 0.01), (0.10, 0.04), (0.06, 0.03), (0.0001, 0.07)], ((u-0.5)*12.6, YF-8.02-1.4*(1-(2*u-1)**2)+0.03, 2.78), gilt, seg=14, rot=(-math.pi/2, 0, 0), dens=0.6)
for k in range(20): q = len(STILL); x = (k-9.5)*0.6; box((0.50, 0.10, 0.5), (0, 0, 0), seatv, (0.16, 0, 0), 0.05, 1, dens=0.3); at(q, x, YF-9.1-1.35*(1-(x/6.3)**2), 3.2)
box((13, 0.2, 8.2), (0, YF-12.1, 2.9), wall2, bevel=0, dens=0.25); box((13, 12.2, 0.2), (0, YF-6, 7.0), plaster, bevel=0, dens=0.25); lathe([(0.0001, 0.12), (0.9, 0.10), (1.5, 0.0), (1.62, 0.02), (1.62, 0.10), (0.0001, 0.2)], (0, YF-5.5, 6.75), gilt, seg=40, dens=0.4)
box((2*W, 0.1, 6), (0, YB+0.15, 3), black, bevel=0, dens=0.1); [box((0.1, YB-YF, 6), (s*(W+0.05), (YB+YF)/2, 3), black, bevel=0, dens=0.1) for s in (-1, 1)]; box((2*W, YB-YF, 0.1), (0, (YB+YF)/2, 6.0), black, bevel=0, dens=0.1)

# ---------- the scissors: two halves around one screw, lying flat, points towards +x ----------
def slab(pts, h, m, part, z=0.0, bev=0.0008):
    n = len(pts); v = [(x, y, z+s*h/2) for s in (-1, 1) for x, y in pts]; f = [list(range(n))[::-1], [n+k for k in range(n)]]+[[k, (k+1) % n, n+(k+1) % n, n+k] for k in range(n)]
    o = new('slab', v, f); b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2; b.limit_method = 'ANGLE'; bpy.context.view_layer.update(); return put(bake_mods(o), m, part, 1.0, 30)
for s, part in ((1, 'sa'), (-1, 'sb')):
    z = s*0.0017
    slab([(x, s*y) for x, y in ((0.160, -0.0004), (0.150, 0.0042), (0.100, 0.0120), (0.030, 0.0165), (0.0, 0.0125), (-0.016, 0.0040), (-0.016, -0.0100), (0.0, -0.0095), (0.020, -0.0020), (0.100, -0.0012))][::s], 0.0030, steel, part, z)
    tube(curve([(-0.010, -s*0.004, z), (-0.040, -s*0.013, z), (-0.066, -s*0.020, z)], 8), [0.0062-0.0010*k/16 for k in range(17)], black, 10, part)
    cx, cy, rx, ry, t = -0.103, -s*0.034, 0.040, 0.0235 if s > 0 else 0.026, s*0.24
    tube([(cx+rx*math.cos(a)*math.cos(t)-ry*math.sin(a)*math.sin(t), cy+rx*math.cos(a)*math.sin(t)+ry*math.sin(a)*math.cos(t), z) for a in np.linspace(0, 2*math.pi, 48, endpoint=False)], 0.0054, black, 10, part, closed=True)
cyl(0.0058, 0.0090, (0, 0, 0), brass, seg=24, part='sa', bevel=0.0012)

# ---------- lamps ----------
lamp('SPOT', (0.35, -1.7, 4.7), 2400, 0.07, 0, to=(0, 0.02, TZ), spot=math.radians(30), blend=0.55)
for k in range(13): lamp('POINT', (-4.2+k*0.7, YF+0.16, 0.10), 5.5, 0.03, 1)
lamp('AREA', (-2.6, 0.9, 5.3), 80, 0.8, 1, to=(-1.2, 2.6, 1.6)); lamp('AREA', (2.6, 0.9, 5.3), 80, 0.8, 1, to=(1.2, 2.6, 1.6))
for s in (-1, 1): [lamp('POINT', (s*5.80, YF-1.6-k*2.3, 1.98), 16, 0.06, 2) for k in range(5)]
if HOW == 'look':
    for k in ('sa', 'sb', 'flame'): [setattr(o, 'hide_render', True) for o in MOVE[k]]
    V = (((0.0, -8.6, 1.15), (0.0, 1.0, 1.75), None), ((0.15, -2.6, 1.95), (0.05, 0.1, 0.95), None), ((-1.4, 1.75, 1.75), (0.5, -4.5, 0.75), None), ((0.95, -1.2, 1.75), (1.55, 0.6, 1.40), None))
    for i, (e, t, g) in enumerate(V): look(f'{OUT}/theatre-{i}.jpg', e, t, on=g, samples=int(40*Q), w=860, h=484)
else:
    for k in MOVE: [setattr(o, 'hide_render', True) for o in MOVE[k]]
    finish(OUT, 'theatre', 3, int(1536*min(1, Q)), int(64*Q), int(2048*min(1, Q)), {'table': [TX, TY, TZ], 'easel': [EX, EY, ER], 'flame': [CX, CY, TZ+0.235], 'spot': [0.35, -1.7, 4.7], 'front': YF, 'back': YB}, bounce=(0,))
