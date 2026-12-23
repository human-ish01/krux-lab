# The forest's models

`src/sets/forest.js` is a real snowy valley at night. The hill is the chapter's own formula, computed in the page. The things standing on it are made here, in Blender run as Python, and packed into `src/sets/wild/assets/`. Nothing is downloaded from a model shop. The sizes and sample counts below are examples: more is slower and cleaner.

```
pip install bpy numpy pillow OpenEXR           # Blender as a Python package
python spruce.py OUT 2048 64                   # four boughs, needle by needle
python atlas.py OUT ../../src/sets/wild/assets # packed into spruce.webp and spruce-n.webp
python mountains.py OUT.exr 4096 64            # a ring of mountains under a moon
python mountains_finish.py OUT.exr ../../src/sets/wild/assets/mountains.webp
python village.py ../../src/sets/wild/assets/village.bin ../../src/sets/wild/assets/glow.webp
python hiker.py MAKEHUMAN_DATA ../../src/sets/wild/assets/hiker.bin
```

- `hiker.py` needs the `makehuman/data` folder of [MakeHuman](https://github.com/makehumancommunity/makehuman). Its body and skeleton are CC0. The clothes, the pack, the boots, the lantern and the walk are ours.
- `village.py` repeats the hill formula from `src/sets/forest.js`, so the cabins stand on the same ground. Change one, change both.
- `pack.py` is the small file format: positions, facings, colours and bones. `src/sets/wild/pack.js` reads it.
