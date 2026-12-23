"""Pack our own small network's windows, saved while it learned.    python pack_own.py windows.npz OUT_DIR"""
import json, sys
import numpy as np
z = np.load(sys.argv[1]); out = sys.argv[2]; W, step, right = z['windows'].astype('f4'), z['step'], z['right']
# 14 moments: the start, the end, and the ones between where the windows changed most.
move = np.concatenate([[0], np.cumsum(np.sqrt(((W[1:] - W[:-1]) ** 2).mean((1, 2, 3, 4))))]); pick = sorted({int(np.abs(move - q).argmin()) for q in np.linspace(0, move[-1], 14)})
w = W[pick].transpose(0, 4, 3, 1, 2)  # moment, window, colour, height, width
size = [float(np.abs(m).max() / 127) for m in w]
open(f'{out}/own.bin', 'wb').write(b''.join(np.round(m / s).astype('i1').tobytes() for m, s in zip(w, size)))
json.dump({'steps': [int(step[i]) for i in pick], 'right': [round(float(right[i]), 3) for i in pick], 'size': size}, open(f'{out}/own.json', 'w'))
print(len(pick), 'moments', [int(step[i]) for i in pick])
