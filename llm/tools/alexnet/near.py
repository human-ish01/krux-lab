"""Hang the photos where AlexNet puts them.    python near.py seen.npz PHOTO_FOLDER OUT_DIR

For every photo in PHOTO_FOLDER: its 4,096 numbers (from see.py) and its own dots (the same 224 by 224
square, made small). Then, twice, once for each list:
    which five photos are closest, by plain distance on the whole list (d = square root of the sum of squares)
    a place in a hall with three directions, so that close stays close (t-SNE, from scratch, numpy only)
It writes atlas.webp and near.json, and prints how often the closest photo shows the same kind of thing.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent)); from see import photo

seen, folder, out = np.load(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
where = {str(k): i for i, k in enumerate(seen['ids'])}
files = sorted(folder.glob('*.jpg')); ids = [f.stem for f in files]; kind = [i.rsplit('-', 1)[0] for i in ids]; n = len(ids)
crops = [Image.fromarray(photo(f)) for f in files]
mean = np.stack([seen['seven'][where[i]].astype('f4') for i in ids])
dots = np.stack([np.asarray(c.resize((56, 56), Image.BOX), 'f4').ravel() / 255 for c in crops])


def apart(x):
    s = (x * x).sum(1); return np.sqrt(np.maximum(0, s[:, None] + s[None] - 2 * x @ x.T))


def hang(d, side, seed=1, turns=1500, few=8.0):
    """t-SNE: give every photo a few friends, then let friends pull and everybody else push."""
    p = np.zeros((n, n))
    for i in range(n):
        lo, hi = 1e-9, 1e9; q = np.delete(d[i] ** 2, i); q = q - q.min(); b = 1 / max(q.mean(), 1e-9)
        for _ in range(60):
            w = np.exp(-q * b); w /= w.sum(); h = -(w * np.log(w + 1e-12)).sum()
            if h > np.log(few): lo = b; b = b * 2 if hi > 1e8 else (b + hi) / 2
            else: hi = b; b = (b + lo) / 2
        p[i, np.arange(n) != i] = w
    p = (p + p.T) / (2 * n); rng = np.random.default_rng(seed); y = rng.normal(0, 1e-2, (n, 3)); v = np.zeros_like(y); g = np.ones_like(y)
    for t in range(turns):
        s = apart(y) ** 2; w = 1 / (1 + s); np.fill_diagonal(w, 0); q = w / w.sum(); a = ((4 if t < 250 else 1) * p - q) * w
        r = 4 * (np.diag(a.sum(1)) - a) @ y; g = np.where(np.sign(r) == np.sign(v), g * .8, g + .2).clip(.01); v = (.5 if t < 250 else .8) * v - 12 * g * r; y += v; y -= y.mean(0)
    y = y / np.abs(y).max(0)
    # Prints must not sit inside each other: push apart whoever is too close.
    y = y * side
    for _ in range(300):
        e = y[:, None] - y[None]; s = np.sqrt((e ** 2).sum(-1)) + np.eye(n) * 99; push = np.maximum(0, 6.4 - s)[..., None] * e / s[..., None]; y += .3 * push.sum(1)
    return y


side = np.array([36, 17, 22.])
res = {'ids': ids, 'kind': kind}
for name, x in (('m', mean), ('d', dots)):
    d = apart(x); np.fill_diagonal(d, 1e9); near = np.argsort(d, 1)[:, :5]
    same = np.mean([kind[near[i, 0]] == kind[i] for i in range(n)]); five = np.mean([[kind[j] == kind[i] for j in near[i]] for i in range(n)])
    print({'m': '4,096 numbers', 'd': 'dots'}[name], f'closest photo is the same kind: {same * n:.0f} of {n}.  of the five closest: {five:.3f}')
    np.fill_diagonal(d, 0)
    res['n' + name] = near.tolist(); res['d' + name] = [[round(float(d[i, j]), 1) for j in near[i]] for i in range(n)]; res['right_' + name] = int(round(same * n))
    res['mean' if name == 'm' else 'dots'] = np.round(hang(d, side), 2).tolist()
cols = 12; rows = -(-n // cols); T = 144; A = Image.new('RGB', (cols * T, rows * T))
for i, c in enumerate(crops): A.paste(c.resize((T, T), Image.LANCZOS), (i % cols * T, i // cols * T))
A.save(out / 'atlas.webp', quality=80, method=6); res.update(cols=cols, rows=rows)
json.dump(res, open(out / 'near.json', 'w'), separators=(',', ':'))
