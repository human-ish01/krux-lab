# Mist, sky and colour for the mountain strip.   python mountains_finish.py IN.exr OUT.webp
import sys, numpy as np, OpenEXR
from PIL import Image
LO, HI = -14.0, 28.0
f = {k: np.asarray(v.pixels, dtype=np.float32) for p in OpenEXR.File(sys.argv[1]).parts for k, v in p.channels.items()}
rgb = f['ViewLayer.Combined']
a, rgb = rgb[..., 3:4], rgb[..., :3]
pos = np.stack([f['ViewLayer.Position.'+c] for c in 'XYZ'], -1)
h, w = a.shape[:2]
alt = np.linspace(HI, LO, h)[:, None]
az = np.linspace(-180, 180, w)[None]  # 0 north, + east
# Distance swallows contrast, and the valleys hold more of it.
d = np.linalg.norm(pos, axis=-1); z = pos[..., 2]
fog = 1 - np.exp(-d*0.075) ; low = np.exp(-np.clip(z+0.1, 0, None)*3.2)*(1-np.exp(-d*0.5))
fog = np.clip(fog + (1-fog)*low*0.8, 0, 1)[..., None]
moon = np.exp(-((((az+116) + 180) % 360 - 180)/70)**2)[..., None]  # the side the moon is on is a little brighter
haze = np.array([0.050, 0.078, 0.128])*(1+0.55*moon)
sky = np.array([0.006, 0.011, 0.026]) + (haze*0.95-np.array([0.006, 0.011, 0.026]))*np.exp(-np.clip(alt, 0, None)/9.0)[..., None]*(1+0*az[..., None])
land = rgb*(1-fog) + haze*fog
out = land*a + sky*(1-a)
out = 1.0*out
s = np.where(out <= 0.0031308, out*12.92, 1.055*np.clip(out, 1e-6, None)**(1/2.4)-0.055)
s += (np.random.RandomState(1).rand(h, w, 1)-0.5)/255
im = Image.fromarray((np.clip(s, 0, 1)*255+0.5).astype(np.uint8))
im.save(sys.argv[2], quality=88)
print(im.size)
