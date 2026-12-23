# Turns the OpenStreetMap shapes of Baarle into what the page needs.   python town.py DATA_DIR OUT_DIR
#   DATA_DIR holds baarle-town.json and baarle-border.geojson (OpenStreetMap contributors, ODbL 1.0)
#   ground.webp  the town from straight above     light.webp  r: how much sky a spot sees, g: street lamps, b: light from windows
#   town.json    houses, trees, lamps, the border    mask.png  white where it is Belgium
# Footprints, streets, fields and the border are the real ones. Heights, roofs, trees and lamps are made up: the map has none.
import json, math, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D, OUT = sys.argv[1], sys.argv[2]
LON, LAT, R = 4.9298, 51.4425, 1250.0
KX, KY = 111320*math.cos(math.radians(LAT)), 111250
m = lambda p: ((p[0]-LON)*KX, (p[1]-LAT)*KY)
town, border = json.load(open(f'{D}/baarle-town.json')), json.load(open(f'{D}/baarle-border.geojson'))
rs = np.random.RandomState(4); S = 6144; N = 3072
q = lambda p, s=S: ((p[0]+R)/(2*R)*s, (R-p[1])/(2*R)*s)
rings = [([m(p) for p in b['ring'][:-1]], b) for b in town['buildings']]
rings = [(r, b) for r, b in rings if len(r) > 2 and all(abs(c) < R-6 for p in r for c in p)]

def noise(size, cells, seed):
    r = np.random.RandomState(seed).rand(cells, cells)*255
    return np.asarray(Image.fromarray(r.astype(np.uint8)).resize((size, size), Image.BICUBIC)).astype(np.float32)/255
def layer(draw): i = Image.new('L', (S, S), 0); draw(ImageDraw.Draw(i)); return np.asarray(i.resize((N, N), Image.BOX)).astype(np.float32)/255
def polys(kinds): return lambda d: [d.polygon([q(m(p)) for p in a['ring']], fill=255) for a in town['areas'] if a['kind'] in kinds and len(a['ring']) > 2]
W = {'primary': 7.5, 'secondary': 7, 'tertiary': 6.4, 'unclassified': 5.5, 'residential': 5.4, 'living_street': 5.4, 'service': 3.6, 'construction': 4, 'track': 2.6, 'cycleway': 2.4, 'path': 1.4, 'footway': 1.6, 'platform': 2, 'steps': 1.5}
def roads(kinds, grow=0):
    def f(d):
        for r in town['roads']:
            if r['highway'] in kinds:
                w = max(2, round((W[r['highway']]+grow)/(2*R)*S)); l = [q(m(p)) for p in r['line']]; d.line(l, fill=255, width=w, joint='curve'); [d.ellipse((x-w/2, y-w/2, x+w/2, y+w/2), fill=255) for x, y in l]
    return f
n1, n2, n3 = noise(N, 60, 1), noise(N, 320, 2), noise(N, 1400, 3); fine = n2*0.5+n3*0.5
im = np.zeros((N, N, 3), np.float32); C = lambda *c: np.array(c, np.float32)
def over(a, col): global im; im += (col-im)*a[..., None]
im[:] = C(0.20, 0.235, 0.125)[None, None]*(0.55+0.55*n1[..., None]+0.35*fine[..., None])
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); fields = [a for a in town['areas'] if a['kind'] == 'farmland']
for k, a in enumerate(fields):
    pts = [q(m(p), N) for p in a['ring']]; x0, y0 = [max(0, int(min(c))) for c in zip(*pts)]; x1, y1 = [min(N, int(max(c))+1) for c in zip(*pts)]
    if x1 <= x0 or y1 <= y0: continue
    i = Image.new('L', (x1-x0, y1-y0), 0); ImageDraw.Draw(i).polygon([(x-x0, y-y0) for x, y in pts], fill=255); al = np.asarray(i).astype(np.float32)/255
    (ax, ay), (bx, by) = max(zip(pts, pts[1:]), key=lambda s: math.dist(*s)); th = math.atan2(by-ay, bx-ax); s = slice(y0, y1), slice(x0, x1)
    l = np.sin((xx[s]*-math.sin(th)+yy[s]*math.cos(th))*(1.1+0.5*rs.rand()))*0.5+0.5; base = (C(0.235, 0.27, 0.12), C(0.29, 0.245, 0.16), C(0.33, 0.31, 0.17), C(0.17, 0.235, 0.10))[rs.randint(4)]
    col = base*(0.72+0.18*l[..., None]+0.30*n2[s][..., None]); im[s] += (col-im[s])*al[..., None]
over(layer(polys(['grass'])), C(0.17, 0.25, 0.105)*(0.75+0.5*fine[..., None])); over(layer(polys(['forest'])), C(0.075, 0.105, 0.05)*(0.7+0.6*fine[..., None])); over(layer(polys(['water'])), C(0.05, 0.085, 0.10))
houses = layer(lambda d: [d.polygon([q(p) for p in r], fill=255) for r, _ in rings]); near = np.asarray(Image.fromarray((houses*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9))).astype(np.float32)/255
over(np.clip((near-0.16)*2.4+(n2-0.5)*0.9, 0, 0.9), C(0.30, 0.265, 0.235)*(0.7+0.5*fine[..., None]))  # yards and paving round the houses
over(layer(roads(('primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street', 'service'), 3.4))*0.8, C(0.34, 0.32, 0.30)*(0.8+0.35*fine[..., None]))
over(layer(roads(('path', 'footway', 'track'))), C(0.33, 0.29, 0.22)*(0.8+0.4*fine[..., None])); over(layer(roads(('cycleway',))), C(0.33, 0.155, 0.12)*(0.8+0.4*fine[..., None]))
over(layer(roads(('service', 'residential', 'living_street', 'construction'))), C(0.265, 0.205, 0.185)*(0.8+0.35*fine[..., None])); over(layer(roads(('primary', 'secondary', 'tertiary', 'unclassified'))), C(0.150, 0.150, 0.158)*(0.85+0.3*fine[..., None]))
def dashes(d):
    for r in town['roads']:
        if r['highway'] in ('primary', 'secondary', 'tertiary'):
            l = [m(p) for p in r['line']]; s = 0
            for a, b in zip(l, l[1:]):
                L = math.dist(a, b); t = 0
                while t < L:
                    e = min(L, t+0.5)
                    if (s+t) % 9 < 3: d.line([q((a[0]+(b[0]-a[0])*z/L, a[1]+(b[1]-a[1])*z/L)) for z in (t, e)], fill=255, width=1)
                    t = e
                s += L
over(layer(dashes)*0.9, C(0.7, 0.7, 0.68))
Image.fromarray((np.clip(im, 0, 1)**(1/2.2)*255).astype(np.uint8)).save(f'{OUT}/ground.webp', quality=66, method=6)

# light
sky = 1-np.clip(near*1.05, 0, 0.8); wood = np.asarray(Image.fromarray((layer(polys(['forest']))*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(np.float32)/255; sky *= 1-0.5*wood
taken = np.maximum(houses, layer(roads(('primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street'))))
free = lambda x, y: taken[min(N-1, max(0, int((R-y)/(2*R)*N))), min(N-1, max(0, int((x+R)/(2*R)*N)))] < 0.3
lamps = []; seen = set()
for r in town['roads']:
    if r['highway'] not in ('primary', 'secondary', 'tertiary', 'residential', 'living_street', 'unclassified'): continue
    l = [m(p) for p in r['line']]; s = 12; side = 1
    for a, b in zip(l, l[1:]):
        L = math.dist(a, b)
        while s < L:
            w = W[r['highway']]/2+0.9; ux, uy = (b[0]-a[0])/L, (b[1]-a[1])/L; x, y = a[0]+ux*s-uy*w*side, a[1]+uy*s+ux*w*side; k = (int(x/13), int(y/13))
            if k not in seen and abs(x) < R-20 and abs(y) < R-20 and near[int((R-y)/(2*R)*N), int((x+R)/(2*R)*N)] > 0.015: seen.add(k); lamps.append((x, y))
            s += 31; side = -side
        s -= L
M = 1536; pool = np.zeros((M, M), np.float32); rad = int(17/(2*R)*M)+1; g = np.mgrid[-rad:rad+1, -rad:rad+1].astype(np.float32)
for x, y in lamps:
    cx, cy = (x+R)/(2*R)*M, (R-y)/(2*R)*M; ix, iy = int(cx), int(cy)
    d = np.hypot(g[1]-(cx-ix), g[0]-(cy-iy))*(2*R)/M; f = np.maximum(0, 1/(1+(d/4.2)**2)**1.6-0.012); y0, y1, x0, x1 = iy-rad, iy+rad+1, ix-rad, ix+rad+1
    if y0 >= 0 and x0 >= 0 and y1 <= M and x1 <= M: pool[y0:y1, x0:x1] += f
lit = Image.new('L', (N, N), 0); d = ImageDraw.Draw(lit); [d.polygon([q(p, N) for p in r], fill=int(255*rs.rand()**2)) for r, _ in rings]; spill = np.asarray(lit.filter(ImageFilter.GaussianBlur(4)).resize((M, M), Image.BOX)).astype(np.float32)/255
out = np.stack([np.asarray(Image.fromarray((sky*255).astype(np.uint8)).resize((M, M), Image.BOX)), (np.clip(pool*0.9, 0, 1)**0.5*255), np.clip(spill*2, 0, 1)*255], -1).astype(np.uint8); Image.fromarray(out).save(f'{OUT}/light.webp', quality=78, method=6)

# houses: most are a rectangle with a ridge. The rest keep their own outline.
def rect(r):
    P = np.array(r); best = None
    for a, b in zip(P, np.roll(P, -1, 0)):
        t = math.atan2(b[1]-a[1], b[0]-a[0]); c, s = math.cos(t), math.sin(t); Q = P@np.array([[c, -s], [s, c]]); lo, hi = Q.min(0), Q.max(0); A = np.prod(hi-lo)
        if best is None or A < best[0]: mid = (lo+hi)/2; best = (A, mid@np.array([[c, s], [-s, c]]), hi-lo, t)
    return best
area = lambda r: abs(sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(r, r[1:]+r[:1])))/2
i1 = lambda v: int(round(v*10)); gable, other = [], []
for r, b in rings:
    A = area(r)
    if A < 7: continue
    box, mid, wh, t = rect(r); w, h = wh
    if w < h: w, h, t = h, w, t+math.pi/2
    t = (t+math.pi/2) % math.pi-math.pi/2; big = b['type'] in ('industrial', 'commercial', 'retail', 'greenhouse', 'school'); church = b['type'] == 'church'
    if A/box > 0.78 and h < 15 and not big and not church:
        shed = A < 42 or b['type'] in ('garage', 'shed', 'garages'); eave = (2.3+0.5*rs.rand()) if shed else (3.0+0.8*rs.rand() if rs.rand() < 0.42 else 5.2+0.9*rs.rand())
        gable.append([i1(mid[0]), i1(mid[1]), i1(w), i1(h), int(round(t*1000)), i1(eave), i1(0 if shed and rs.rand() < 0.6 else h*(0.30+0.14*rs.rand())), rs.randint(256)])
    else:
        keep = [r[0]]
        for p in r[1:]:
            if math.dist(p, keep[-1]) > 0.8: keep.append(p)
        if len(keep) > 2: other.append([i1(9.5 if church else float(b.get('levels', 0) or 0)*3+0.4 if b.get('levels') else 5+3*rs.rand() if A > 160 else 3+2.6*rs.rand()), 2 if church else int(big or A > 420), rs.randint(256)]+[i1(c) for p in keep for c in p])
trees = []
for a in town['areas']:
    if a['kind'] != 'forest': continue
    p = [m(x) for x in a['ring']]; A = area(p); i = Image.new('L', (N//4, N//4), 0); ImageDraw.Draw(i).polygon([q(x, N//4) for x in p], fill=1); ys, xs = np.nonzero(np.asarray(i)); n = min(len(ys), int(A/62))
    for k in rs.permutation(len(ys))[:n]: x, y = (xs[k]+rs.rand())*8*R/N-R, R-(ys[k]+rs.rand())*8*R/N; free(x, y) and trees.append([i1(x), i1(y), int(70+60*rs.rand())])
wild = len(trees)
for r, b in rings:
    if rs.rand() < 0.62: t = rs.rand()*6.283; d = 9+13*rs.rand(); x, y = r[0][0]+math.cos(t)*d, r[0][1]+math.sin(t)*d; abs(x) < R-9 and abs(y) < R-9 and free(x, y) and near[int((R-y)/(2*R)*N), int((x+R)/(2*R)*N)] < 0.4 and trees.append([i1(x), i1(y), int(28+45*rs.rand())])
lines = []
for f in border['features']:
    p = [m(x) for x in f['geometry']['coordinates'][0]]; run = []
    for x in p+[(1e9, 1e9)]:
        if abs(x[0]) < R+300 and abs(x[1]) < R+300: run.append([i1(x[0]), i1(x[1])])
        else: len(run) > 1 and lines.append(run); run = []
mask = Image.new('L', (2048, 2048), 0); d = ImageDraw.Draw(mask)
for kinds, c in ((('belgian-border-piece', 'belgian-enclave'), 255), (('dutch-counter-enclave',), 0)): [d.polygon([q(m(p), 2048) for p in f['geometry']['coordinates'][0]], fill=c) for f in border['features'] if f['properties']['kind'] in kinds]
mask.resize((512, 512), Image.BOX).convert('L').save(f'{OUT}/mask.png', optimize=True)
json.dump({'size': R, 'gable': [v for g in gable for v in g], 'other': other, 'trees': [v for t in trees for v in t], 'lamps': [i1(c) for l in lamps for c in l], 'border': lines}, open(f'{OUT}/town.json', 'w'), separators=(',', ':'))
print(len(gable), 'plain houses', len(other), 'others', wild, 'forest trees', len(trees), 'trees', len(lamps), 'lamps')
