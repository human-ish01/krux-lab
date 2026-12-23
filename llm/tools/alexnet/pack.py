"""Pack AlexNet's five rows of windows for the page.    python pack.py conv.npz OUT_DIR

first.bin   row one, 64 windows of 11 x 11 x 3, as plain 32-bit numbers (the film shows these)
rest.bin    rows two to five: one size and one lift for every window, then its knobs in 8 bits
"""
import sys
import numpy as np
z = np.load(sys.argv[1]); out = sys.argv[2]
g = lambda n, p: z[f'features.{n}.{p}'].astype('<f4')
open(f'{out}/first.bin', 'wb').write(g(0, 'weight').tobytes() + g(0, 'bias').tobytes())
b = b''
for n in (3, 6, 8, 10):
    w = g(n, 'weight'); s = np.abs(w).reshape(len(w), -1).max(1) / 127
    q = np.round(w / s[:, None, None, None]).astype('i1')
    b += s.astype('<f4').tobytes() + g(n, 'bias').tobytes() + q.tobytes()
open(f'{out}/rest.bin', 'wb').write(b)
print(len(b) // 1024, 'KB')
