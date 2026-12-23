# The rooms of chapter 3

A bedside table, an interrogation room, a bicycle and a computer lab. Each is modelled in Blender run as Python, and Cycles works out the light once, properly, with soft shadows and bounces. The page gets one picture of the colours and one or two pictures of the light, with a channel for each lamp. So `src/sets/stage.js` can dim a lamp, colour it or switch it off, and the shadows stay true.

```
pip install bpy numpy pillow
python room.py OUT look            # a few quick pictures, to check the model
python room.py OUT bake 1          # the real thing. 1 is full quality, 0.2 is a fast try
```

Copy what `bake` writes into `src/sets/<name>/`. The same goes for `phone.py`, `bike.py`, `lab.py` and `board.py`. Nothing is downloaded: every shape and surface is made in these files. `stage.py` holds what they share, and the file format is `../forest/pack.py`.

The maps are made from public data that is not in this repo:

- `../earth/maps.py` needs NASA's Black Marble 2016, the coasts from the npm package `world-atlas` and the towns from `all-the-cities`.
- `../town/town.py` needs the buildings, streets, fields and border of Baarle from OpenStreetMap, saved as `baarle-town.json` and `baarle-border.geojson`.
