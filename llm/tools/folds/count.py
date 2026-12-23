# Looks at the networks in src/sets/theatre/nets.js and prints what the film says about them: how often
# they are right, how many flat pieces the map has after each row, how many folds are dead, and how
# often they are right with the folds taken out.
#   python count.py [grid]        the numbers in facts.js used a grid of 3000
import sys, json, base64, numpy as np
from PIL import Image
N = int(sys.argv[1]) if len(sys.argv) > 1 else 1000; src = __file__.rsplit('/tools/', 1)[0]+'/src/sets/'
nets = json.loads(open(src+'theatre/nets.js').read().split('export default ', 1)[1].rstrip(';\n'))
town = Image.open(src+'town/mask.png').convert('L'); truth = np.array(town.resize((N, N), 0)) > 127
g = (np.arange(N, dtype=np.float32)+0.5)/N*2-1

def knobs(net):
    tops, b64 = net['at'][-1]['knobs']; q = np.frombuffer(base64.b64decode(b64), '<i2').astype(np.float32)/32767; at = 0
    for top, a, b in zip(tops, net['shape'], net['shape'][1:]): yield q[at:at+a*b].reshape(b, a)*top, q[at+a*b:at+a*b+b]*top; at += a*b+b

def look(net, folds):  # a strip of the map at a time
    P = list(knobs(net)); rows = len(P)-1; tags = [np.random.default_rng(k).integers(1, 2**62, len(P[k][1]), np.uint64) for k in range(rows)]
    seen = [set() for _ in range(rows)]; alive = [np.zeros(len(P[k][1]), bool) for k in range(rows)]; right = 0
    for y in range(0, N, 100):
        a = np.stack(np.meshgrid(g, -g[y:y+100])).reshape(2, -1); key = np.zeros(a.shape[1], np.uint64)
        for k, (w, b) in enumerate(P):
            a = w@a+b[:, None]
            if k < rows and folds:
                on = a > 0; alive[k] |= on.any(1); a *= on
                for i in range(len(b)): key ^= on[i]*tags[k][i]
                seen[k].update(np.unique(key).tolist())
        right += int(((a[0] > 0) == truth[y:y+100].ravel()).sum())
    return right/N/N, [len(s) for s in seen], [int((~q).sum()) for q in alive]

for name in ('deep', 'wide'):
    right, pieces, dead = look(nets[name], True)
    print(name, nets[name]['shape'], f'right {right:.4f}', 'pieces', pieces, 'dead', dead, f'without folds {look(nets[name], False)[0]:.4f}')
