"""Let the real AlexNet look at photos, with nothing but numpy.

    python see.py WEIGHTS.pth LABELS.txt PHOTO_FOLDER OUT_FOLDER

WEIGHTS is torchvision's AlexNet (BSD-3), the one the book uses:
    https://download.pytorch.org/models/alexnet-owt-7be5be79.pth
LABELS is the list of its 1,000 answers, one a line:
    https://raw.githubusercontent.com/pytorch/hub/master/imagenet_classes.txt

It writes
    conv.npz   the five rows of windows (the knobs the film needs), half precision
    seen.npz   for every photo: its 4,096 numbers, and its 1,000 answers
    seen.json  the same photos in words: the five best answers, in per cent
"""
import io, json, pickle, sys, zipfile
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps

MEAN, STD = np.float32([.485, .456, .406]), np.float32([.229, .224, .225])


def knobs(path):
    """The .pth file is a zip: one pickle that names the arrays, and one raw file for each."""
    z = zipfile.ZipFile(path)
    root = next(n for n in z.namelist() if n.endswith('data.pkl'))[:-len('data.pkl')]

    class Load(pickle.Unpickler):
        def persistent_load(self, pid):
            return np.frombuffer(z.read(f'{root}data/{pid[2]}'), '<f4')

        def find_class(self, module, name):
            if name == '_rebuild_tensor_v2':
                return lambda store, at, size, step, *_: store[at:at + int(np.prod(size))].reshape(size)
            if name == 'OrderedDict':
                return dict
            if name == '_rebuild_parameter':
                return lambda data, *_: data
            if name == 'FloatStorage':
                return 'f4'
            raise pickle.UnpicklingError(f'{module}.{name} is not something this file should need')

    return Load(io.BytesIO(z.read(root + 'data.pkl'))).load()


def photo(path):
    """The usual way in: the short side to 256, then the middle 224 by 224."""
    im = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    s = 256 / min(im.size)
    im = im.resize((max(256, round(im.width * s)), max(256, round(im.height * s))), Image.BILINEAR)
    x, y = (im.width - 224) // 2, (im.height - 224) // 2
    return np.asarray(im.crop((x, y, x + 224, y + 224)))


def slide(x, w, b, step=1, pad=0):
    """Slide every window in w over x: multiply what matches, and add."""
    n, d, k, _ = w.shape
    x = np.pad(x, ((0, 0), (pad, pad), (pad, pad)))
    v = np.lib.stride_tricks.sliding_window_view(x, (k, k), (1, 2))[:, ::step, ::step]
    _, h, wd = v.shape[:3]
    out = v.transpose(1, 2, 0, 3, 4).reshape(h * wd, -1) @ w.reshape(n, -1).T + b
    return out.T.reshape(n, h, wd)


def pool(x):
    v = np.lib.stride_tricks.sliding_window_view(x, (3, 3), (1, 2))[:, ::2, ::2]
    return v.max((3, 4))


ROWS = [(0, 4, 2, True), (3, 1, 2, True), (6, 1, 1, False), (8, 1, 1, False), (10, 1, 1, True)]


def look(k, rgb):
    """One photo in. Out: what each of the five rows saw, the two rows of 4,096, the 1,000 answers."""
    x = ((rgb / np.float32(255) - MEAN) / STD).transpose(2, 0, 1).astype('f4')
    rows = []
    for name, step, pad, shrink in ROWS:
        x = np.maximum(0, slide(x, k[f'features.{name}.weight'], k[f'features.{name}.bias'], step, pad))
        rows.append(x)
        if shrink:
            x = pool(x)
    if 'classifier.1.weight' not in k:
        return rows, None, None, None
    six = np.maximum(0, k['classifier.1.weight'] @ x.reshape(-1) + k['classifier.1.bias'])
    seven = np.maximum(0, k['classifier.4.weight'] @ six + k['classifier.4.bias'])
    return rows, six, seven, k['classifier.6.weight'] @ seven + k['classifier.6.bias']


if __name__ == '__main__':
    weights, labels, folder, out = sys.argv[1:5]
    k = knobs(weights)
    names = [s.strip() for s in open(labels, encoding='utf-8') if s.strip()]
    assert len(names) == 1000, len(names)
    out = Path(out); out.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(out / 'conv.npz', **{n: v.astype('f2') for n, v in k.items() if n.startswith('features')})
    files = sorted(p for p in Path(folder).rglob('*') if p.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp'))
    ids, sixes, sevens, says, words = [], [], [], [], {}
    for p in files:
        _, six, seven, score = look(k, photo(p))
        e = np.exp(score - score.max()); e /= e.sum()
        best = np.argsort(-e)[:5]
        ids.append(p.stem); sixes.append(six.astype('f2')); sevens.append(seven.astype('f2')); says.append(score.astype('f2'))
        words[p.stem] = [[names[i], round(float(e[i]) * 100, 2)] for i in best]
        print(p.stem, words[p.stem][:2], flush=True)
    np.savez_compressed(out / 'seen.npz', ids=np.array(ids), six=np.array(sixes), seven=np.array(sevens), score=np.array(says))
    json.dump(words, open(out / 'seen.json', 'w'), indent=1)
    print(len(files), 'photos seen')
