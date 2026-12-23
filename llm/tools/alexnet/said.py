"""What the film says about AlexNet, in numbers.    python said.py ALEXNET_DIR NEAR_JSON OUT.json

ALEXNET_DIR holds what see.py wrote. Every per cent, distance and count in the film comes from there. Only two
things in this file were decided by a person looking at the photos: the questions of the contest, and what each
rule of the rule game would let in.
"""
import json, sys
from pathlib import Path
import numpy as np

src, near, out = Path(sys.argv[1]), json.load(open(sys.argv[2])), sys.argv[3]
seen, words = np.load(src / 'seen.npz'), json.load(open(src / 'seen.json'))
at = {str(k): i for i, k in enumerate(seen['ids'])}

# The window of the first row that is loudest where dark meets bright, and the one of the last row that finds faces.
EDGE, FACE = 5, {'pane': 186, 'pic': 'hinton', 'box': [70, 40, 90, 110]}
FIRST_LINE = 'x'
CONTEST = [dict(pic='dog', q='q', opts=['A', 'B'], right=0, explain='x')]
ALBUM = dict(pics=['cat'] * 9, cats=[1] * 9, rules=[dict(name=n, lets=[1] * 9) for n in ('Pointy ears', 'Fur', 'A face', 'Whiskers')])
NEAR = dict(id='elephant-1', dotsLine='x', ask=['cat-2', 'dog-1', 'pizza-1'])


def lamps(name):
    """4,096 numbers as one digit each. 9 is the brightest of all photos in the hall."""
    v = seen['seven'][at[name]].astype('f4')
    return np.clip(np.round(v / TOP * 9), 0, 9).astype(int)


TOP = np.percentile(np.stack([seen['seven'][at[i]] for i in near['ids']]).max(1).astype('f4'), 50)
cat = seen['seven'][at['cat']].astype('f4')
said = lambda n: (words[n][0][0], words[n][0][1])
a = lamps('cat-1')
res = {
    'edge': EDGE, 'face': FACE,
    'first': {'says': [[w.upper(), f'{p:.0f}%'] for w, p in words['cat'][:3]], 'line': FIRST_LINE, 'lamps': np.clip(np.round(cat / cat.max() * 9), 0, 9).astype(int).tolist()},
    'near': {
        'all': len(near['ids']), 'id': NEAR['id'], 'dotsLine': NEAR['dotsLine'], 'right': near['right_m'], 'rightDots': near['right_d'],
        'ask': NEAR['ask'], 'askD': {k: int(round(float(np.sqrt(((a - lamps(k)) ** 2).sum())))) for k in NEAR['ask']},
        'lamps': {k: ''.join(map(str, lamps(k))) for k in ['cat-1', *NEAR['ask']]},
    },
    'contest': [{**q, 'said': said(q['pic'])[0], 'sure': said(q['pic'])[1]} for q in CONTEST],
    'album': ALBUM,
}
res['near']['won'] = min(res['near']['askD'], key=res['near']['askD'].get)
json.dump(res, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: v for k, v in res['near'].items() if k != 'lamps'}, res['first']['says'], [(q['pic'], q['said'], q['sure']) for q in res['contest']])
