"""Teach 64 small windows to see, from nothing, on this film's own photographs.

    python windows.py PHOTO_FOLDER OUT.npz [steps]

Nobody tells it what is in a photo. It only has to say which way up a small piece of one is:
0, 90, 180 or 270 degrees. That answer costs nothing, because we turned the piece ourselves
(the idea is from Gidaris et al., 2018, "RotNet"). To get it right it has to learn to look, and
the first thing it learns is what the first row of AlexNet learned: edges and patches of colour.

Real gradient descent, in JAX. The windows are saved along the way, so the film can play back
what really happened and nothing else. Needs numpy, pillow and jax.
"""
import sys, time
from pathlib import Path
import numpy as np, jax, jax.numpy as jnp
from PIL import Image

folder, out = sys.argv[1:3]
STEPS = int(sys.argv[3]) if len(sys.argv) > 3 else 6000
SKIP = {'mnist', 'flux', 'cauchy536', 'cauchy537', 'die'}   # writing, drawings, and one AI picture
N, K, SIDE, BATCH = 64, 11, 64, 64
rng = np.random.default_rng(7)

pics = []
for p in sorted(Path(folder).rglob('*.jpg')):
    if p.stem in SKIP: continue
    im = Image.open(p).convert('RGB')
    for side in (120, 200, 320):
        s = side / min(im.size)
        pics.append(np.asarray(im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)))
print(len(pics) // 3, 'photos')


def batch():
    x = np.empty((BATCH, SIDE, SIDE, 3), 'f4'); y = rng.integers(0, 4, BATCH)
    for i in range(BATCH):
        im = pics[rng.integers(len(pics))]
        a, b = rng.integers(im.shape[0] - SIDE + 1), rng.integers(im.shape[1] - SIDE + 1)
        c = im[a:a + SIDE, b:b + SIDE].astype('f4') / 255
        if rng.random() < .5: c = c[:, ::-1]
        x[i] = np.rot90(c, y[i])
    x -= x.mean((1, 2, 3), keepdims=True); x /= x.std((1, 2, 3), keepdims=True) + .1
    return x, y


def conv(x, w, step, pad='VALID'):
    return jax.lax.conv_general_dilated(x, w, (step, step), pad, dimension_numbers=('NHWC', 'HWIO', 'NHWC'))


def even(x, g, b):   # batch normalisation: keeps every row's numbers in a sensible range
    m, v = x.mean((0, 1, 2)), x.var((0, 1, 2))
    return (x - m) / jnp.sqrt(v + 1e-3) * g + b


def pool(x):
    return jax.lax.reduce_window(x, -jnp.inf, jax.lax.max, (1, 2, 2, 1), (1, 2, 2, 1), 'VALID')


def net(p, x):
    x = jax.nn.relu(even(conv(x, p['w0'], 2), p['g0'], p['b0']))
    x = jax.nn.relu(even(conv(pool(x), p['w1'], 1, 'SAME'), p['g1'], p['b1']))
    x = jax.nn.relu(even(conv(pool(x), p['w2'], 1, 'SAME'), p['g2'], p['b2']))
    return x.mean((1, 2)) @ p['w3'] + p['b3']


def loss(p, x, y):
    s = net(p, x)
    return -jnp.mean(jax.nn.log_softmax(s)[jnp.arange(len(y)), y]), jnp.mean(s.argmax(1) == y)


sizes = [(K, K, 3, N), (5, 5, N, 64), (3, 3, 64, 96)]
p = {}
for i, s in enumerate(sizes):
    p[f'w{i}'] = jnp.array(rng.normal(0, (2 / np.prod(s[:3])) ** .5, s), 'f4')
    p[f'g{i}'], p[f'b{i}'] = jnp.ones(s[3]), jnp.zeros(s[3])
p['w3'], p['b3'] = jnp.array(rng.normal(0, .05, (96, 4)), 'f4'), jnp.zeros(4)
v = jax.tree.map(jnp.zeros_like, p)


@jax.jit
def step(p, v, x, y, lr):
    (l, a), g = jax.value_and_grad(loss, has_aux=True)(p, x, y)
    g = {k: g[k] + (1e-3 * p[k] if k[0] == 'w' else 0) for k in g}
    v = {k: .9 * v[k] - lr * g[k] for k in g}
    return {k: p[k] + v[k] for k in p}, v, l, a


keep = sorted({0, *[int(round(s)) for s in np.geomspace(5, STEPS, 23)]})
saved, right, t, run = [], [], time.time(), []
for n in range(STEPS + 1):
    if n in keep:
        saved.append(np.asarray(p['w0'], 'f2')); right.append(np.mean(run[-100:]) if run else .25)
        np.savez_compressed(out, step=keep[:len(saved)], windows=np.array(saved), right=right)
        print(n, f'{right[-1]:.3f}', f'{time.time() - t:.0f}s', flush=True)
    x, y = batch()
    p, v, l, a = step(p, v, x, y, .05 * .5 * (1 + np.cos(np.pi * n / STEPS)) + 1e-4)
    run.append(float(a))
