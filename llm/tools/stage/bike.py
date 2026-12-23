# A bicycle, part by part, so the page can turn it.   python bike.py OUT_DIR [look|pack]
# x is forward, y is to the rider's left, z is up. The wheel rolls exactly 2 m a turn. The chainring has 48 teeth, the back gears 24, 16 and 12.
from stage import *
OUT, HOW = sys.argv[1], sys.argv[2]
fresh()
paint = mat('paint', (0.012, 0.115, 0.108), rough=0.25, metal=0.2); chrome = mat('chrome', (0.62, 0.63, 0.65), rough=0.16, metal=1); alu = mat('alu', (0.45, 0.46, 0.48), rough=0.3, metal=1); steel = mat('steel', (0.28, 0.285, 0.29), rough=0.3, metal=1)
rubber = mat('rubber', (0.014, 0.014, 0.015), rough=0.85); leather = mat('leather', (0.21, 0.085, 0.032), rough=0.5); black = mat('black', (0.02, 0.02, 0.022), rough=0.45); gum = mat('gum', (0.30, 0.17, 0.075), rough=0.75); cream = mat('cream', (0.60, 0.55, 0.42), rough=0.5); brass = mat('brass', (0.55, 0.38, 0.14), rough=0.25, metal=1); red = mat('red', (0.45, 0.015, 0.012), rough=0.2)
RW = 1/math.pi  # 2 m round
Rz = RW; BB, RA, FA = (0.0, 0.275), (-0.425, Rz), (0.605, Rz); ST, SEAT, HT, HB = (-0.148, 0.765), (-0.172, 0.845), (0.372, 0.815), (0.408, 0.690)
P = lambda q, y=0.0: (q[0], y, q[1])
F = 'frame'
def t(a, b, r, m=paint, part=F, seg=20): return tube([a, b], r, m, seg, part)
t(P(BB), P(ST), 0.0143); t(P(ST), P(HT), 0.0130); t(P(BB), P(HB), 0.0160); t(P(HB), P(HT), 0.0180)
for s in (-1, 1):
    tube(curve([P(BB, s*0.020), (-0.10, s*0.043, 0.281), P(RA, s*0.066)], 10), 0.0088, paint, 14, F); tube(curve([(ST[0], s*0.012, ST[1]-0.02), (-0.22, s*0.045, 0.66), P(RA, s*0.066)], 10), 0.0072, paint, 14, F)
    tube(curve([(0.425, s*0.043, 0.655), (0.470, s*0.052, 0.545), (0.540, s*0.052, 0.415), P(FA, s*0.052)], 12), [0.0115-0.004*k/36 for k in range(37)], paint, 14, F)
    box((0.035, 0.006, 0.05), P(RA, s*0.066), chrome, bevel=0.003, part=F); box((0.03, 0.006, 0.04), P(FA, s*0.052), chrome, bevel=0.003, part=F)
cyl(0.0215, 0.072, P(BB), paint, rot=(math.pi/2, 0, 0), part=F); d = Vector(P(HT))-Vector(P(HB)); d.normalize()
for q, s in ((HT, 1), (HB, -1)): c = Vector(P(q))+d*s*0.004; cyl(0.0215, 0.016, c, chrome, rot=(0, math.atan2(d.x, d.z), 0), part=F)
box((0.030, 0.10, 0.020), (0.425, 0, 0.660), paint, (0, -0.28, 0), 0.008, 3, F); t(P(HT), tuple(Vector(P(HT))+d*0.055), 0.0125, alu)
S0 = Vector(P(HT))+d*0.05; tube(curve([S0, S0+Vector((0.03, 0, 0.012)), S0+Vector((0.10, 0, 0.016))], 8), 0.0125, alu, 16, F); H = S0+Vector((0.10, 0, 0.016))
bar = [(H.x-0.13, s*0.0, 0) for s in (0,)]; half = [(0, 0, 0), (0.0, 0.10, 0.002), (-0.012, 0.19, 0.022), (-0.055, 0.245, 0.034), (-0.12, 0.272, 0.030), (-0.185, 0.285, 0.022)]
full = [(H.x+x, -y, H.z+z) for x, y, z in half[::-1]]+[(H.x+x, y, H.z+z) for x, y, z in half[1:]]; tube(curve(full, 10), 0.0111, chrome, 16, F)
for s in (-1, 1):
    a, b = Vector((H.x-0.085, s*0.262, H.z+0.0325)), Vector((H.x-0.195, s*0.2865, H.z+0.021)); tube([a, b], 0.0162, leather, 18, F); cyl(0.0175, 0.006, b, black, rot=(0, math.pi/2, 0), part=F, seg=20)
    tube(curve([(H.x-0.025, s*0.215, H.z+0.026), (H.x+0.018, s*0.225, H.z+0.018), (H.x-0.03, s*0.262, H.z-0.004), (H.x-0.115, s*0.286, H.z-0.012)], 10), [0.0055-0.002*k/30 for k in range(31)], chrome, 10, F)
    tube(curve([(H.x+0.015, s*0.22, H.z+0.018), (H.x+0.075, s*0.13, H.z-0.01), (H.x+0.03, s*0.02, H.z-0.10), (0.40, s*0.012, 0.70)], 14), 0.0024, black, 8, F)
lathe([(0.0001, 0.026), (0.012, 0.024), (0.022, 0.012), (0.0235, 0.0), (0.022, -0.002), (0.0001, -0.002)], (H.x-0.005, 0.075, H.z+0.018), brass, seg=32, part=F)  # the bell
t(P(ST), P(SEAT), 0.0118, chrome); cyl(0.0185, 0.022, P(ST), chrome, rot=(0, -0.29, 0), part=F)
def sad(u, v):  # the saddle
    s = (v-0.5)*2; w = 0.017+0.062*max(0, (u-0.32)/0.68)**1.25*(1-0.12*max(0, u-0.93)/0.07); a = s*1.9; return (SEAT[0]+0.155-0.275*u, w*math.sin(a)/max(math.sin(1.57), 1)*1.0, SEAT[1]+0.050+0.012*(2*u-1)**2-0.028*(1-math.cos(a))*1.35)
sheet(sad, 30, 21, leather, part=F, thick=0.005, smooth=180)
for s in (-1, 1): tube(curve([(SEAT[0]+0.135, s*0.008, SEAT[1]+0.03), (SEAT[0]+0.06, s*0.022, SEAT[1]+0.006), (SEAT[0]-0.04, s*0.022, SEAT[1]+0.004), (SEAT[0]-0.105, s*0.05, SEAT[1]+0.03)], 8), 0.0035, chrome, 8, F); [lathe([(0.012+0.0014*(k % 2), -0.018+k*0.004) for k in range(10)], (SEAT[0]-0.085, s*0.045, SEAT[1]+0.018), chrome, seg=16, part=F, cap=False) for _ in (0,)]
box((0.045, 0.035, 0.018), (SEAT[0]+0.005, 0, SEAT[1]+0.006), chrome, bevel=0.004, part=F)
def guard(c, a0, a1, y=0.021):  # mudguards
    sheet(lambda u, v: (c[0]+(RW+0.018-0.012*(2*v-1)**2)*math.cos(math.radians(a0+(a1-a0)*u)), (v-0.5)*2*y, c[1]+(RW+0.018-0.012*(2*v-1)**2)*math.sin(math.radians(a0+(a1-a0)*u))), 40, 9, cream, part=F, thick=0.0015, smooth=180)
guard(RA, 28, 205); guard(FA, 8, 128)
for s in (-1, 1): t(P(RA, s*0.06), (RA[0]-0.31, s*0.015, RA[1]-0.10), 0.0022, chrome, seg=8); t(P(FA, s*0.05), (FA[0]+0.325, s*0.015, FA[1]+0.045), 0.0022, chrome, seg=8)
lathe([(0.0001, -0.03), (0.020, -0.028), (0.033, -0.005), (0.036, 0.012), (0.034, 0.016), (0.0001, 0.014)], (0.478, 0, 0.700), chrome, seg=36, rot=(0, math.pi/2, 0), part=F); lathe([(0.0001, 0.020), (0.026, 0.017), (0.0325, 0.013), (0.0001, 0.0125)], (0.478, 0, 0.700), mat('lens', (0.9, 0.85, 0.7), rough=0.05), seg=36, rot=(0, math.pi/2, 0), part='lens')
box((0.012, 0.03, 0.036), (RA[0]-0.342, 0, RA[1]+0.115), red, bevel=0.005, part='tail'); t((RA[0]-0.335, 0, RA[1]+0.09), (RA[0]-0.31, 0, RA[1]+0.09), 0.004, chrome)
cx, cz = 0.118, 0.500; dn = (Vector(P(HB))-Vector(P(BB))).normalized(); an = math.atan2(dn.x, dn.z); lathe([(0.0001, -0.085), (0.032, -0.083), (0.0365, -0.078), (0.0365, 0.055), (0.030, 0.075), (0.022, 0.088), (0.022, 0.105), (0.015, 0.108), (0.012, 0.128), (0.0001, 0.129)], tuple(Vector(P(BB))+dn*0.265+Vector((-math.cos(an)*0.055, 0, math.sin(an)*0.055))), chrome, seg=40, rot=(0, an, 0), part=F)  # a steel bottle
box((0.018, 0.012, 0.012), (0.02, 0, 0.205), black, bevel=0.003, part=F); cyl(0.016, 0.006, (-0.392, -0.058, 0.215), black, rot=(math.pi/2, 0, 0), part=F); box((0.012, 0.008, 0.10), (-0.402, -0.058, 0.262), steel, (0, -0.15, 0), 0.004, part=F)

def gear(teeth, r, y, part, m, thick=0.0024, holes=5, hub=0.022, at=(0, 0)):  # flat, with real teeth
    n = teeth*6; v, f = [], []; prof = [0.0, 0.0045, 0.006, 0.0045, 0.0, -0.0012]
    for yy in (-thick/2, thick/2):
        for k in range(n): a = 2*math.pi*k/n; q = r+prof[k % 6]; v.append((at[0]+q*math.cos(a), y+yy, at[1]+q*math.sin(a)))
        inn = r*0.86 if r > 0.05 else hub
        for k in range(n): a = 2*math.pi*k/n; v.append((at[0]+inn*math.cos(a), y+yy, at[1]+inn*math.sin(a)))
    for k in range(n): j = (k+1) % n; f += [[k, j, n+j, n+k], [2*n+k, 3*n+k, 3*n+j, 2*n+j], [k, 2*n+k, 2*n+j, j], [n+k, n+j, 3*n+j, 3*n+k]]
    put(new('gear', v, f), m, part, smooth=20)
TOOTH = 0.0127/(2*math.pi); CH = -0.046  # the chain runs on the rider's right
C = 'crank'
gear(48, 48*TOOTH-0.001, CH, C, alu, at=BB)
for k in range(5): a = k*2*math.pi/5+0.3; tube([(BB[0]+0.018*math.cos(a), CH, BB[1]+0.018*math.sin(a)), (BB[0]+48*TOOTH*0.88*math.cos(a), CH, BB[1]+48*TOOTH*0.88*math.sin(a))], [0.0075, 0.0055], alu, 12, C); cyl(0.0045, 0.008, (BB[0]+48*TOOTH*0.83*math.cos(a), CH-0.002, BB[1]+48*TOOTH*0.83*math.sin(a)), steel, seg=12, rot=(math.pi/2, 0, 0), part=C)
cyl(0.0085, 0.15, P(BB), steel, rot=(math.pi/2, 0, 0), part=C)
for s, a in ((-1, 0.0), (1, math.pi)):
    e = (BB[0]+0.170*math.cos(a), BB[1]+0.170*math.sin(a)); y = s*0.068; tube([(BB[0], y, BB[1]), (e[0]*0.5+BB[0]*0.5, y*1.03, e[1]*0.5+BB[1]*0.5), (e[0], y*1.06, e[1])], [0.0145, 0.0105, 0.0115], alu, 16, C); cyl(0.016, 0.020, (BB[0], y, BB[1]), alu, rot=(math.pi/2, 0, 0), part=C)
    # pedals hang level, so they are parts of their own
    q = 'pedal%d' % (0 if s < 0 else 1); cyl(0.0065, 0.10, (0, s*0.050, 0), steel, rot=(math.pi/2, 0, 0), part=q)
    for sx in (-1, 1): box((0.012, 0.088, 0.017), (sx*0.032, s*0.056, 0), black, bevel=0.003, part=q)
    for sy in (0.014, 0.098): box((0.074, 0.006, 0.014), (0, s*sy, 0), alu, bevel=0.002, part=q)
G = 'gears'
for k, n in enumerate((24, 16, 12)): gear(n, n*TOOTH, CH-0.0055*(k-1), G, steel, hub=0.017, at=RA)
cyl(0.0175, 0.022, P(RA, CH), black, rot=(math.pi/2, 0, 0), part=G)
def wheel(c, part, hubw):
    w = part; lathe([(RW-0.0275, -0.0105), (RW-0.021, -0.0125), (RW-0.0175, -0.0128), (RW-0.0175, -0.0105), (RW-0.0225, -0.0090), (RW-0.0225, 0.0090), (RW-0.0175, 0.0105), (RW-0.0175, 0.0128), (RW-0.021, 0.0125), (RW-0.0275, 0.0105), (RW-0.0295, 0.006), (RW-0.0295, -0.006), (RW-0.0275, -0.0105)], P(c), chrome, seg=120, rot=(math.pi/2, 0, 0), part=w, cap=False)
    tube([(c[0]+(RW-0.0135)*math.cos(a), 0, c[1]+(RW-0.0135)*math.sin(a)) for a in [2*math.pi*k/110 for k in range(110)]], 0.0135, gum, 16, w, closed=True)
    n = 110; v, f = [], []
    for k in range(n):
        for j in range(7): b = math.radians(-62+124*j/6); q = RW-0.0135+0.0140*math.cos(b); a = 2*math.pi*k/n; v.append((c[0]+q*math.cos(a), 0.0142*math.sin(b), c[1]+q*math.sin(a)))
    f = [[k*7+j, k*7+j+1, ((k+1) % n)*7+j+1, ((k+1) % n)*7+j] for k in range(n) for j in range(6)]; o = new('tread', v, f); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); put(o, rubber, w, smooth=60)
    lathe([(0.006, -hubw), (0.010, -hubw+0.004), (0.022, -0.030), (0.022, -0.027), (0.011, -0.022), (0.011, 0.022), (0.022, 0.027), (0.022, 0.030), (0.010, hubw-0.004), (0.006, hubw)], P(c), chrome, seg=36, rot=(math.pi/2, 0, 0), part=w)
    for k in range(32):
        s = 1 if k % 2 else -1; a = 2*math.pi*k/32; b = a+(1 if (k//2) % 2 else -1)*0.62; tube([(c[0]+0.0195*math.cos(b), s*0.0285, c[1]+0.0195*math.sin(b)), (c[0]+(RW-0.0275)*math.cos(a), s*0.002, c[1]+(RW-0.0275)*math.sin(a))], 0.00095, chrome, 5, w, caps=False)
    a = 1.0; tube([(c[0]+(RW-0.028)*math.cos(a), 0, c[1]+(RW-0.028)*math.sin(a)), (c[0]+(RW-0.065)*math.cos(a), 0, c[1]+(RW-0.065)*math.sin(a))], 0.0028, brass, 8, w)
    box((0.052, 0.004, 0.018), (c[0]-(RW-0.10)*0.7, 0.006, c[1]+(RW-0.10)*0.7), mat('reflector', (0.9, 0.42, 0.02), rough=0.2), (0, -math.pi/4, 0), 0.003, part=w)
wheel(RA, 'rear', 0.055); wheel(FA, 'front', 0.045)
# one link of the chain, lying along x
for s in (-1, 1): box((0.0165, 0.0010, 0.0072), (0, s*0.0030, 0), steel, bevel=0.0004, seg=1, part='link')
for sx in (-1, 1): cyl(0.0032, 0.0052, (sx*0.00635, 0, 0), chrome, seg=10, rot=(math.pi/2, 0, 0), part='link', bevel=0.0003)
if HOW == 'look':
    box((8, 8, 0.02), (0, 0, -0.01), mat('road', (0.05, 0.05, 0.055), rough=0.3), bevel=0); lamp('AREA', (1.5, -3, 2.5), 90, 2, to=(0, 0, 0.4)); lamp('AREA', (-2.5, 1.5, 1.5), 60, 1, to=(0, 0, 0.5)); lamp('AREA', (0, -2.5, 0.3), 14, 1.5, to=(0, 0, 0.5))
    for q, a in (('pedal0', 0), ('pedal1', math.pi)):
        for o in MOVE[q]: o.location = (BB[0]+0.17*math.cos(a), (-1 if q[-1] == '0' else 1)*0.072, BB[1]+0.17*math.sin(a))
    look(f'{OUT}/bike-0.jpg', (0.55, -2.3, 0.85), (0.08, 0, 0.44), samples=24, w=860, h=484); look(f'{OUT}/bike-1.jpg', (-0.05, -0.75, 0.42), (-0.16, 0, 0.30), samples=24, w=860, h=484)
else:
    parts = {}
    for k, v in MOVE.items():
        c = {'crank': BB, 'gears': RA, 'rear': RA, 'front': FA}.get(k); o = join(v, k)
        if c: o.data.transform(Matrix.Translation((-c[0], 0, -c[1])))
        parts[k] = arrays(o, flat=True)
        for q in ('uv',): parts[k].pop(q)
    pack.write(f'{OUT}/bike.bin', parts, {'bb': BB, 'ra': RA, 'fa': FA, 'crank': 0.17, 'chain': CH, 'tooth': TOOTH, 'r': RW})
