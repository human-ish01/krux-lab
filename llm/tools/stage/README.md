# The rooms of chapters 3, 4 and 5

A bedside table, an interrogation room, a bicycle, a computer lab, a detective's wall, an old theatre, an old lift, a studio with a wall of lamps, a 1958 lab, a bedroom and a hotel room. Each is modelled in Blender run as Python, and Cycles works out the light once, properly, with soft shadows and bounces. The page gets one picture of the colours and one or two pictures of the light, with a channel for each lamp. So `src/sets/stage.js` can dim a lamp, colour it or switch it off, and the shadows stay true.

```
pip install bpy numpy pillow
python room.py OUT look            # a few quick pictures, to check the model
python room.py OUT bake 1          # the real thing. 1 is full quality, 0.2 is a fast try
```

Copy what `bake` writes into `src/sets/<name>/`. The same goes for `phone.py`, `bike.py`, `lab.py`, `board.py`, `theatre.py` and `lift.py` (which also wants `cabin` or `landing` at the end: the landing is one floor, and the page repeats it 126 times). Chapter 5 adds `studio.py`, `slides.py`, `bedroom.py` and `hotel.py`. Nothing is downloaded: every shape and surface is made in these files. `stage.py` holds what they share, and the file format is `../forest/pack.py`.

The maps are made from public data that is not in this repo:

- `../earth/maps.py` needs NASA's Black Marble 2016, the coasts from the npm package `world-atlas` and the towns from `all-the-cities`.
- `../town/town.py` needs the buildings, streets, fields and border of Baarle from OpenStreetMap, saved as `baarle-town.json` and `baarle-border.geojson`.
- `src/sets/moon/` holds NASA's Moon: the LROC colour map and the LOLA heights from the CGI Moon Kit, made smaller and saved as WebP.
