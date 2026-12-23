"""A small eye that reads handwritten numbers, made the way LeCun's was in 1989, only smaller.
    python digits.py digits.csv.gz OUT_JSON

The digits are real: the UCI "Optical Recognition of Handwritten Digits" set (E. Alpaydin, C. Kaynak, CC BY 4.0),
1,797 of them, 8 by 8 dots, as they come inside scikit-learn. The first 1,297 are for learning. The last
500 are kept away from it, and are only used to count how many it gets right.

    8 slides of 3 by 3 dots  ->  fold  ->  the loudest of every 2 by 2  ->  one straight cut into ten answers
"""
import gzip, json, sys, time
import numpy as np, jax, jax.numpy as jnp
raw = np.loadtxt(gzip.open(sys.argv[1]), delimiter=','); X, y = raw[:, :64].reshape(-1, 8, 8) / 16, raw[:, 64].astype(int)
CUT, WIN, key = 1297, 8, jax.random.PRNGKey(4)
k = jax.random.split(key, 4)
P = [jax.random.normal(k[0], (WIN, 3, 3)) * .4, jnp.zeros(WIN), jax.random.normal(k[1], (WIN * 9, 10)) * .1, jnp.zeros(10)]


def think(P, x):
    h = jax.lax.conv_general_dilated(x[:, None], P[0][:, None], (1, 1), 'VALID') + P[1][None, :, None, None]
    h = jnp.maximum(0, h); h = h.reshape(len(x), WIN, 3, 2, 3, 2).max((3, 5))
    return h.reshape(len(x), -1) @ P[2] + P[3]


def wobble(key, x):
    """The same digit, a little turned, moved, bigger or smaller. People never write it the same way twice."""
    n = len(x); a, b, c, d = jax.random.split(key, 4); t = jax.random.uniform(a, (n,), minval=-.22, maxval=.22); s = jax.random.uniform(b, (n, 2), minval=.86, maxval=1.18); m = jax.random.uniform(c, (n, 2), minval=-.7, maxval=.7); lean = jax.random.uniform(d, (n,), minval=-.2, maxval=.2)
    g = jnp.stack(jnp.meshgrid(jnp.arange(8.), jnp.arange(8.), indexing='ij')) - 3.5
    def one(im, t, s, m, l):
        yy = (g[0] * jnp.cos(t) - g[1] * jnp.sin(t)) * s[0] + m[0]; xx = (g[0] * (jnp.sin(t) + l) + g[1] * jnp.cos(t)) * s[1] + m[1]
        return jax.scipy.ndimage.map_coordinates(im, [yy + 3.5, xx + 3.5], order=1)
    return jax.vmap(one)(x, t, s, m, lean)


loss = lambda P, x, t: -jnp.take_along_axis(jax.nn.log_softmax(think(P, x)), t[:, None], 1).mean() + 2e-4 * sum((p ** 2).sum() for p in P)


@jax.jit
def step(P, M, V, i, key):
    a, b = jax.random.split(key); pick = jax.random.randint(a, (128,), 0, CUT); g = jax.grad(loss)(P, wobble(b, jnp.asarray(X[:CUT])[pick]), jnp.asarray(y[:CUT])[pick])
    r = 6e-3 * jnp.minimum(1, 2 * (1 - i / STEPS)); M = [.9 * m + .1 * q for m, q in zip(M, g)]; V = [.999 * v + .001 * q * q for v, q in zip(V, g)]
    return [p - r * (m / (1 - .9 ** (i + 1))) / (jnp.sqrt(v / (1 - .999 ** (i + 1))) + 1e-8) for p, m, v in zip(P, M, V)], M, V


STEPS = 9000; M = [p * 0 for p in P]; V = [p * 0 for p in P]; t0 = time.time()
for i in range(STEPS):
    key, a = jax.random.split(key); P, M, V = step(P, M, V, i, a)
    if i % 1500 == 0: print(i, round(time.time() - t0), 's', flush=True)
P = [np.round(np.asarray(p), 2) for p in P]; got = np.asarray(think([jnp.asarray(p) for p in P], jnp.asarray(X))).argmax(1)
print('learned', (got[:CUT] == y[:CUT]).mean(), ' never seen', int((got[CUT:] == y[CUT:]).sum()), 'of', len(X) - CUT, ' knobs', sum(p.size for p in P))
# Forty of the ones it never saw, four of each number, for the Python step: the first four of each, not picked.
few = [int(i) for d in range(10) for i in (np.where(y[CUT:] == d)[0] + CUT)[:4]]
json.dump({'W': P[0].reshape(WIN, 9).tolist(), 'B': P[1].tolist(), 'C': P[2].T.reshape(10, WIN * 9).tolist(), 'D': P[3].tolist(), 'right': int((got[CUT:] == y[CUT:]).sum()), 'of': len(X) - CUT,
           'few': [[''.join('0123456789abcdefg'[int(v * 16)] for v in X[i].ravel()), int(y[i])] for i in few], 'fewRight': int((got[few] == y[few]).sum())}, open(sys.argv[2], 'w'), separators=(',', ':'))
