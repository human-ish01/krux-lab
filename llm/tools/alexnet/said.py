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
# `loudest` is what that window says to the loudest of the six photos, all its 169 lamps together.
EDGE = 5
FACE = {'pane': 124, 'pic': 'feifei', 'box': [76, 0, 112, 150], 'show': ['pizza', 'castle', 'turing', 'dog', 'jensen', 'feifei'], 'level': 15, 'loudest': 428}
CONTEST = [  # `photo` is its name in seen.json
    dict(pic='dog', q='Easy one. What kind of dog?', opts=['Irish terrier', 'Airedale', 'Otterhound'], right=1, explain='It knows more than a hundred kinds of dog.'),
    dict(pic='jaguar', q='Leopard, jaguar or cheetah?', opts=['Leopard', 'Jaguar', 'Cheetah'], right=1, explain='A jaguar has dots inside its rings. Did you know that?'),
    dict(pic='catback', q='And this?', opts=['A cat', 'A hat', 'A wombat'], right=0, explain='No face, no ears. So it guessed.'),
    dict(pic='sofacat', photo='cat-1', q='Last one. What is it?', opts=['A small black dog', 'A cat'], right=1, explain='A schipperke is a small black dog. Being sure is not being right.'),
]
ALBUM = dict(
    pics=['cat', 'pug', 'fold', 'catback', 'fox', 'sphynx', 'husky', 'kitten', 'corgi'],
    cats=[1, 0, 1, 1, 0, 1, 0, 1, 0],
    rules=[
        dict(name='Pointy ears', lets=[1, 0, 0, 0, 1, 1, 1, 1, 1]),
        dict(name='Fur', lets=[1, 1, 1, 1, 1, 0, 1, 1, 1]),
        dict(name='A face', lets=[1, 1, 1, 0, 1, 1, 1, 1, 1]),
        dict(name='Whiskers', lets=[1, 0, 1, 0, 1, 0, 0, 1, 0]),
    ],
)
# One photo to look at by its dots, one for Python, and three to measure against it.
NEAR = dict(id='elephant-3', me='elephant-4', ask={'elephant': 'elephant-6', 'bird': 'birdofprey-4', 'ship': 'aircraftcarrier-5'})


def lamps(name):
    """4,096 numbers as one digit each. 9 is the brightest of all photos in the hall."""
    v = seen['seven'][at[name]].astype('f4')
    return np.clip(np.round(v / TOP * 9), 0, 9).astype(int)


TOP = np.percentile(np.stack([seen['seven'][at[i]] for i in near['ids']]).max(1).astype('f4'), 50)
cat = seen['seven'][at['cat']].astype('f4')
a = lamps(NEAR['me'])
res = {
    'edge': EDGE, 'face': FACE,
    'first': {'says': [[w.upper(), f'{p:.0f}%'] for w, p in words['cat'][:3]], 'lamps': np.clip(np.round(cat / cat.max() * 9), 0, 9).astype(int).tolist()},
    'near': {
        'all': len(near['ids']), 'id': NEAR['id'], 'me': NEAR['me'], 'right': near['right_m'], 'rightDots': near['right_d'],
        'ask': list(NEAR['ask']), 'askD': {k: int(round(float(np.sqrt(((a - lamps(p)) ** 2).sum())))) for k, p in NEAR['ask'].items()},
        'lamps': {k: ''.join(map(str, lamps(p))) for k, p in {'me': NEAR['me'], **NEAR['ask']}.items()},
    },
    'contest': [{**{k: v for k, v in q.items() if k != 'photo'}, **dict(zip(('said', 'sure'), words[q.get('photo', q['pic'])][0]))} for q in CONTEST],
    'album': ALBUM,
}
res['near']['won'] = min(res['near']['askD'], key=res['near']['askD'].get)
json.dump(res, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: v for k, v in res['near'].items() if k != 'lamps'}, res['first']['says'], [(q['pic'], q['said'], q['sure']) for q in res['contest']])
