"""Sharpens every soft picture that still waits in frames/soft/<episode>/ and puts it into the episode.
  python studio/pictures/sharpen_all.py [episode ...]      then: python studio/studio.py build <episode>
A finished picture is removed from frames/soft, so it can be stopped and started again at any time.
Needs what studio/frames/sharpen.py needs. Set GPU=0 to use the graphics card (GPU=-1 is the processor)."""
import subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw
root = Path(__file__).resolve().parents[2]
for folder in sorted((root / 'frames/soft').iterdir()):
    if not folder.is_dir() or (sys.argv[1:] and folder.name not in sys.argv[1:]): continue
    out = root / 'episodes' / folder.name / 'pictures'
    for soft in sorted(folder.glob('*.jpg')):
        big = Path(tempfile.gettempdir()) / f'{folder.name}-{soft.stem}.png'
        subprocess.run([sys.executable, root / 'studio/frames/sharpen.py', soft, big], check=True)
        picture = Image.open(big).convert('RGB').resize((1920, 1080), Image.LANCZOS)
        picture.save(out / soft.name, quality=88)
        if (folder.name, soft.stem) == ('s02e17', 'gap'):   # the closing gate: the same picture with a thinner gap
            for name, half in (('gap2', 88), ('gap3', 34)):
                im = picture.copy(); d = ImageDraw.Draw(im); w, h = im.size; g = half * w // 1024; wall = im.getpixel((w // 6, 300))
                d.rectangle([0, 0, w // 2 - g, h], fill=wall); d.rectangle([w // 2 + g, 0, w, h], fill=wall); im.save(out / f'{name}.jpg', quality=90)
        big.unlink(); soft.unlink(); print(folder.name, soft.stem, flush=True)
