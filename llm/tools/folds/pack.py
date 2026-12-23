# Packs what train.py found into src/sets/theatre/nets.js: the knobs of the four rows of 32 at a dozen
# moments, the knobs of the single row of 128, and where the big single rows think Belgium is.
#   python pack.py TRAINED_DIR deep.json wide.json [picture.png ...]
import sys, json, base64, io, numpy as np
from PIL import Image
D, deep, wide, *pics = sys.argv[1:]; load = lambda f: json.load(open(f'{D}/{f}'))
def pack(P):  # every row: its knobs then its lifts, as 16-bit steps of that row's biggest
    out, tops = [], []
    for w, b in P: a = np.concatenate([np.array(w).ravel(), np.array(b)]); t = float(np.abs(a).max()) or 1; tops.append(round(t, 5)); out.append(np.round(a/t*32767).astype('<i2'))
    return [tops, base64.b64encode(np.concatenate(out).tobytes()).decode()]
def net(j, every=True): s = j['saved'] if every else j['saved'][-1:]; return {'shape': [2, *j['shape'], 1], 'at': [{'step': q['step'], 'right': round(q['right'], 4), 'knobs': pack(q['P'])} for q in s]}
def picture(f): b = io.BytesIO(); Image.open(f'{D}/{f}').convert('1').save(b, 'PNG', optimize=False); j = load(f.replace('.png', '.json')); return {'n': j['shape'][0], 'right': round(j['right'], 4), 'src': 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()}
o = {'deep': net(load(deep)), 'wide': net(load(wide), False), 'big': [picture(f) for f in pics]}
open(__file__.rsplit('/tools/', 1)[0]+'/src/sets/theatre/nets.js', 'w').write('// Trained for real by tools/folds/train.py. Packed by tools/folds/pack.py.\nexport default '+json.dumps(o, separators=(',', ':'))+';\n')
print({'deep': o['deep']['at'][-1]['right'], 'wide': o['wide']['at'][-1]['right'], 'big': [(b['n'], b['right']) for b in o['big']]})
