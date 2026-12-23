"""Cut photos to the square an AI sees, a little wider so the film can nudge them.

    python crops.py OUT_DIR PHOTO.jpg [PHOTO.jpg@x,y,side ...]

With @ it takes that square of the photo. Without, it does what every AI does: short side to 256, then the middle 256 by 256. The network looks at the middle 224 of that.
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
for f in sys.argv[2:]:
    f, _, box = f.partition('@')
    im = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
    if box: x, y, q = map(int, box.split(',')); im = im.crop((x, y, x + q, y + q))
    s = 256 / min(im.size)
    im = im.resize((max(256, round(im.width * s)), max(256, round(im.height * s))), Image.BILINEAR)
    x, y = (im.width - 256) // 2, (im.height - 256) // 2
    im.crop((x, y, x + 256, y + 256)).save(out / (Path(f).stem + '.webp'), quality=92, method=6)
