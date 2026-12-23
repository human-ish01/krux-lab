# Pack the four boughs into one sheet: colour with a cut-out, and the way each bit faces.
#   python atlas.py DIR OUTDIR
import sys, numpy as np, OpenEXR
from PIL import Image
D, OUT = sys.argv[1:3]
W, H = 2048, 1024
col, nor = np.zeros((H, W, 4), np.float32), np.zeros((H, W, 3), np.float32); nor[..., 2] = 1
def half(a): h, w = a.shape[0]//2*2, a.shape[1]//2*2; a = a[:h, :w]; return (a[::2, ::2]+a[1::2, ::2]+a[::2, 1::2]+a[1::2, 1::2])/4
for name, x, y in (('top0', 0, 0), ('top1', 1024, 0), ('side0', 0, 590), ('side1', 1024, 590)):
    f = {k: np.asarray(v.pixels, np.float32) for p in OpenEXR.File(f'{D}/{name}.exr').parts for k, v in p.channels.items()}
    c, n = f['ViewLayer.Combined'], np.stack([f['ViewLayer.Normal.'+k] for k in 'XYZ'], -1)
    if name[0] == 's': n = np.stack([n[..., 0], n[..., 2], -n[..., 1]], -1)
    while c.shape[1] > 1024: c, n = half(c), half(n)
    h, w = min(c.shape[0], H-y), c.shape[1]
    col[y:y+h, x:x+w], nor[y:y+h, x:x+w] = c[:h], n[:h]
a = col[..., 3:4]; rgb = np.where(a > 1e-3, col[..., :3]/np.maximum(a, 1e-3), 0)
nor = np.where(a > 1e-3, nor/np.maximum(np.linalg.norm(nor, axis=-1, keepdims=True), 1e-4), 0)
# Bleed the colours outwards so the edges never pick up black.
w = (a > 0.3).astype(np.float32); C, B = rgb*w, nor*w
for k in range(6):
    r = 1 << k
    acc = [np.zeros_like(C), np.zeros_like(B), np.zeros_like(w)]
    for dy in (-r, 0, r):
        for dx in (-r, 0, r):
            for i, m in enumerate((C, B, w)): acc[i] += np.roll(m, (dy, dx), (0, 1))
    e = w == 0; t = np.maximum(acc[2], 1e-6)
    C, B = np.where(e, acc[0]/t, C), np.where(e, acc[1]/t, B); w = np.where(e, (acc[2] > 0).astype(np.float32), w)
rgb, nor = np.where(a > 0.3, rgb, C), np.where(a > 0.3, nor, B); nor[w[..., 0] == 0] = (0, 0, 1)
nor /= np.maximum(np.linalg.norm(nor, axis=-1, keepdims=True), 1e-4)
s = np.clip(rgb, 0, 1)**(1/2.2)
al = np.clip(a*1.25, 0, 1)
Image.fromarray((np.concatenate([s, al], -1)*255+0.5).astype(np.uint8)).save(f'{OUT}/spruce.webp', quality=84, alpha_quality=90, method=6, exact=True)
Image.fromarray(((nor*0.5+0.5)*255+0.5).astype(np.uint8)).save(f'{OUT}/spruce-n.webp', quality=80, method=6)
