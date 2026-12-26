"""Makes a small preview into a sharp 2560x1440 frame. python sharpen.py in.jpg out.png
Needs: python 3.11, realesrgan-ncnn-py, opencv, libomp5. About a minute on a CPU."""
import os, sys, cv2, numpy as np
from PIL import Image
from realesrgan_ncnn_py import Realesrgan
src = Image.open(sys.argv[1]).convert('RGB')
up = lambda m: np.array(Realesrgan(gpuid=int(os.environ.get("GPU", -1)), tilesize=200, model=m).process_pil(src))[..., ::-1].copy()
a, v = up(3), up(2)   # 3 = sharp drawing model, 2 = softer one that keeps the darkest areas even
dark = cv2.GaussianBlur((cv2.GaussianBlur(v, (0, 0), 3).max(2) < 34).astype(np.uint8) * 255, (0, 0), 4)[..., None] / 255.
a = (np.maximum(a, v) * dark + a * (1 - dark)).astype(np.uint8)
x = np.clip(cv2.bilateralFilter(a, 7, 9, 5).astype(np.float32) / 255 - .012, 0, 1) ** .86 * 1.05
y = x.mean(2, keepdims=True); x = np.clip(y + (x - y) * 1.12, 0, 1)
o = cv2.resize((x * 255).astype(np.uint8), (2560, 1440), interpolation=cv2.INTER_AREA)
cv2.imwrite(sys.argv[2], cv2.addWeighted(o, 1.35, cv2.GaussianBlur(o, (0, 0), 1.1), -.35, 0))
