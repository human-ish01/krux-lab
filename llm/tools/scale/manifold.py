"""Where handwritten digits live, as a small network learns them. For chapter 6.
    python manifold.py digits.csv.gz OUT_JSON

The digits are real: the UCI "Optical Recognition of Handwritten Digits" set (E. Alpaydin, C. Kaynak, CC BY 4.0),
1,797 of them, 8 by 8 dots, as they come inside scikit-learn. The first 1,297 are for learning, the last 500 are
only looked at. The network squeezes 64 numbers into 32, then 16, then picks one of ten answers. We keep the 16
numbers of the 500 kept-back digits before and after learning, and squash them to two with t-SNE (written out
below, so nothing is hidden), which keeps close things close. Same seed, same t-SNE, both times.
"""
import gzip, json, sys
import numpy as np, jax, jax.numpy as jnp
raw = np.loadtxt(gzip.open(sys.argv[1]), delimiter=','); X, y = raw[:, :64] / 16, raw[:, 64].astype(int)
CUT = 1297; key = jax.random.split(jax.random.PRNGKey(6), 4)
sizes = [64, 32, 16, 10]
P = [(jax.random.normal(k, (a, b)) * np.sqrt(2 / a), jnp.zeros(b)) for k, a, b in zip(key, sizes, sizes[1:])]


def run(P, x, upto=3):
    for i, (w, b) in enumerate(P[:upto]):
        x = x @ w + b
        if i < 2: x = jnp.maximum(0, x)
    return x


def loss(P, x, t): z = run(P, x); return -jnp.mean(jax.nn.log_softmax(z)[jnp.arange(len(t)), t])


grad = jax.jit(jax.grad(loss))
test = X[CUT:]; before = np.array(run(P, test, 2))
for step in range(3000):
    g = grad(P, X[:CUT], y[:CUT]); P = [(w - 0.1 * gw, b - 0.1 * gb) for (w, b), (gw, gb) in zip(P, g)]
after = np.array(run(P, test, 2)); right = int((np.array(run(P, test)).argmax(1) == y[CUT:]).sum())
print('kept-back digits read right:', right, 'of', len(test), ' loss', float(loss(P, X[:CUT], y[:CUT])))


def tsne(Z, perp=30, steps=1000, seed=0):
    n = len(Z); D = ((Z[:, None] - Z[None]) ** 2).sum(-1); Pm = np.zeros((n, n))
    for i in range(n):   # find each point's width so it has about `perp` neighbours
        lo, hi, beta = 0, np.inf, 1.0; d = np.delete(D[i], i)
        for _ in range(60):
            p = np.exp(-(d - d.min()) * beta); s = p.sum(); H = np.log(s) + beta * (d - d.min()) @ p / s
            if abs(H - np.log(perp)) < 1e-5: break
            if H > np.log(perp): lo = beta; beta = beta * 2 if hi == np.inf else (beta + hi) / 2
            else: hi = beta; beta = (beta + lo) / 2
        Pm[i, np.arange(n) != i] = p / s
    Pm = (Pm + Pm.T) / (2 * n); Pm = np.maximum(Pm, 1e-12)
    rs = np.random.RandomState(seed); Y = rs.randn(n, 2) * 1e-4; v = np.zeros_like(Y)
    for t in range(steps):
        ex = 4 if t < 250 else 1; q = 1 / (1 + ((Y[:, None] - Y[None]) ** 2).sum(-1)); np.fill_diagonal(q, 0); Q = np.maximum(q / q.sum(), 1e-12)
        g = 4 * (((ex * Pm - Q) * q)[:, :, None] * (Y[:, None] - Y[None])).sum(1)
        v = (0.5 if t < 250 else 0.8) * v - 200 * g; Y += v; Y -= Y.mean(0)
    return Y / np.abs(Y).max()


A, B = tsne(before), tsne(after)
# random pictures: how far is the closest real digit from a random one, and from a real one?
rs = np.random.RandomState(1); R = rs.rand(1000, 64)
near = lambda Q, Rf: np.sqrt(((Q[:, None] - Rf[None]) ** 2).sum(-1))
dr = near(R, X[:CUT]).min(1); dt = near(test, X[:CUT]).min(1)
print('closest real digit, from random pictures: median', np.median(dr), ' from real kept-back digits: median', np.median(dt))
json.dump({'digits': raw[CUT:, :64].astype(int).tolist(), 'labels': y[CUT:].tolist(), 'before': np.round(A, 4).tolist(), 'after': np.round(B, 4).tolist(),
           'right': right, 'of': len(test), 'random': [round(float(np.median(dr)), 2), round(float(np.median(dt)), 2)]}, open(sys.argv[2], 'w'), separators=(',', ':'))
