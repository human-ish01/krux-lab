# Teaches networks of different shapes one thing: which country is this spot of Baarle in?
#   python train.py OUT 32,32,32,32 [steps] [learning rate] [seed]     four rows of 32
#   python train.py OUT 1000                                          one row of 1,000
# Every shape gets the same map, the same number of steps and the same kind of training (Adam, the
# step shrinking to zero). Saves how often it is right over the whole map, its picture of the border,
# and for the small ones its knobs at a few moments along the way.
import sys, json, time, numpy as np, jax, jax.numpy as jnp
from PIL import Image
out, shape = sys.argv[1], [int(q) for q in sys.argv[2].split(',')]; arg = lambda k, d: type(d)(sys.argv[k]) if len(sys.argv) > k else d
steps, lr, seed = arg(3, 20000), arg(4, 0.004), arg(5, 1); B = 4096; name = f"{'x'.join(map(str, shape))}-{seed}-{lr}"
mask = jnp.array(np.array(Image.open(__file__.rsplit('/tools/', 1)[0] + '/src/sets/town/mask.png').convert('L')) > 127); N = mask.shape[0]
truth = lambda p: mask[jnp.clip(((1-p[:, 1])/2*N).astype(int), 0, N-1), jnp.clip(((p[:, 0]+1)/2*N).astype(int), 0, N-1)]
rs = np.random.default_rng(seed); L = [2, *shape, 1]
# The first row starts with creases spread over the map. The rest start the usual way.
P = [(jnp.array(rs.normal(size=(b, a))*np.sqrt(2/a), jnp.float32), jnp.array(rs.uniform(-1, 1, b)*(1 if k == 0 else 0.1), jnp.float32)) for k, (a, b) in enumerate(zip(L, L[1:]))]
if len(shape) == 1: P[1] = (P[1][0]/np.sqrt(2), P[1][1])
def net(P, x):
    for w, b in P[:-1]: x = jnp.maximum(0, x@w.T+b)
    return (x@P[-1][0].T+P[-1][1])[:, 0]
def loss(P, x, y): z = net(P, x); return jnp.mean(jnp.maximum(z, 0)-z*y+jnp.log1p(jnp.exp(-jnp.abs(z))))
@jax.jit
def step(P, M, V, t, key):
    x = jax.random.uniform(key, (B, 2), minval=-1, maxval=1); g = jax.grad(loss)(P, x, truth(x).astype(jnp.float32)); s = lr*(0.02+0.98*0.5*(1+jnp.cos(jnp.pi*t/steps)))
    M = jax.tree.map(lambda m, q: 0.9*m+0.1*q, M, g); V = jax.tree.map(lambda v, q: 0.999*v+0.001*q*q, V, g); a, b = 1-0.9**(t+1), 1-0.999**(t+1)
    return jax.tree.map(lambda p, m, v: p-s*m/a/(jnp.sqrt(v/b)+1e-8), P, M, V), M, V
g = (np.arange(N)+0.5)/N*2-1; X, Y = np.meshgrid(g, -g); grid = jnp.array(np.stack([X.ravel(), Y.ravel()], 1), jnp.float32); one = jax.jit(net)
def see(P): k = max(256, min(N*N, 40_000_000//sum(shape))); return np.concatenate([np.array(one(P, grid[i:i+k])) for i in range(0, N*N, k)]).reshape(N, N)
right = lambda f: float(((f > 0) == np.array(mask)).mean())
M = jax.tree.map(jnp.zeros_like, P); V = M; key = jax.random.PRNGKey(seed); t0 = time.time(); keep = {0, 10, 30, 100, 200, 400, 800, 1500, 3000, 6000, 10000, 14000, steps}; saved = []
for t in range(steps+1):
    if t in keep and (sum(shape) <= 512 or t == steps):
        f = see(P); r = right(f); print(name, t, f'{r:.4f}', f'{time.time()-t0:.0f}s', flush=True)
        if sum(shape) <= 512: saved.append({'step': t, 'right': r, 'P': [[np.array(w).round(5).tolist(), np.array(b).round(5).tolist()] for w, b in P]})
    if t < steps: P, M, V = step(P, M, V, t, jax.random.fold_in(key, t))
Image.fromarray(((f > 0)*255).astype(np.uint8)).save(f'{out}/{name}.png'); json.dump({'shape': shape, 'steps': steps, 'lr': lr, 'seed': seed, 'right': r, 'saved': saved}, open(f'{out}/{name}.json', 'w'))
