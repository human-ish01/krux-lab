# The night side of the Earth for chapter 3.
#   python maps.py NIGHT.jpg LAND.json CITIES.json OUT_DIR
# NIGHT is NASA's Black Marble 2016, cut to longitude -13..25 and latitude 34..60: the real picture, for the part you look at.
# Beyond it, towards the horizon, the page only needs a hint: Natural Earth's coast (npm world-atlas) and a
# glow for each town by its population (GeoNames, npm all-the-cities).
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
night, land, cities, out = sys.argv[1:5]
Image.MAX_IMAGE_PIXELS = None
im = Image.open(night).convert('RGB'); a = np.asarray(im.resize((512, 350), Image.LANCZOS)).reshape(-1, 3); print('median', np.median(a, 0), 'p10', np.percentile(a, 10, 0))
im.resize((3072, 2102), Image.LANCZOS).save(f'{out}/europe.webp', quality=80, method=6)
W, E, S, N = -80, 100, 5, 85; w, h = 2048, 910
P = lambda q: ((q[0]-W)/(E-W)*w, (N-q[1])/(N-S)*h)
t = json.load(open(land)); sx, sy = t['transform']['scale']; tx, ty = t['transform']['translate']; arcs = []
for arc in t['arcs']:
    x = y = 0; pts = []
    for dx, dy in arc: x += dx; y += dy; pts.append((x*sx+tx, y*sy+ty))
    arcs.append(pts)
def ring(r):
    o = []
    for i in r: p = arcs[i] if i >= 0 else arcs[~i][::-1]; o += p if not o else p[1:]
    return o
px = np.asarray(im); sea, ground = (4, 6, 21), (9, 13, 32); img = Image.new('RGB', (w, h), sea); d = ImageDraw.Draw(img)
for g in t['objects']['land']['geometries']:
    for poly in (g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]):
        for k, r in enumerate(poly): q = ring(r); any(abs(a[0]-b[0]) > 90 for a, b in zip(q, q[1:])) or d.polygon([P(q) for q in ring(r)], fill=sea if k else ground)
glow = np.zeros((h, w), np.float32)
for lon, lat, pop in json.load(open(cities)):
    if W < lon < E-0.2 and S < lat < N-0.2: x, y = P((lon, lat)); glow[int(y), int(x)] += (pop/1e5)**0.72
g8 = lambda s, k: np.asarray(Image.fromarray(np.clip(glow*k, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s)), np.float32)
L = np.clip(g8(0.6, 190)*1.0+g8(2.2, 255)*1.3, 0, 255)/255
o = np.asarray(img.filter(ImageFilter.GaussianBlur(0.7)), np.float32); o = o+L[..., None]*np.array([255, 205, 130], np.float32); Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).save(f'{out}/rest.webp', quality=78, method=6)
