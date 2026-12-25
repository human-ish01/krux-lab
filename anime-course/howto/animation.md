# How a still picture becomes a scene

There is no video model. One painting is moved in code by `studio/player/`:

| File | What it does |
|---|---|
| `sharp.js` | The film: camera, small movements, light, sound, bubbles, the order of steps |
| `dots.js` | The speech bubbles made of pixel dots |
| `play.js` | The hands-on moments |
| `sharp.html` | The page |

`studio.py build` packs them with the pictures and sounds into one HTML file. No library, no server.

## An episode is data

`studio/edit/s01e02.py` writes `episodes/s01e02/episode.json`. Change the script, run it, then build. With part names it makes a short test episode: `python studio/edit/s01e02.py p05 p06`, then `python studio/studio.py build zz-p05-p06` (the script prints the name). Episode 1 has only its `episode.json`.

**A shot** is a picture and a camera move:

```json
"father": {"picture": "father", "seconds": 12, "cam": [0.5, 0.5, 1.01, 0.42, 0.45, 1.14], "tall": 0.4, "hand": 0.0006, "mute": true}
```

`cam` is x, y, zoom at the start, then at the end (0 to 1 across the picture; zoom 1 to 2.6). `tall` is where to look on a phone held upright, one number or start and end. `hand` is how much the camera shakes. `mute: false` lets a red ring glow with the voice.

**Motion** is where a picture lives. All numbers are in a 1024 x 576 copy of the picture.

| Key | Shape | What it does |
|---|---|---|
| `sway` | `[x, y, width, height]` | hair, cloth, grass in a light wind |
| `move` | `[x, y, width, height, right, down, turn, seconds, delay]` | a body breathing, a head turning a little. `seconds` can be `"hand"`: it follows the viewer |
| `eyes` | `[x, y, width, height]`, at most two | blinking |
| `glow` | an oval or a list of points | lamp and fire light that flickers |
| `twinkle` | oval | stars, mica. Keep it off faces, it makes blotches |
| `bounce` | oval | flames |
| `layers` | a cut-out PNG with a pivot | one bigger move, such as a hand |

At most six `move` areas in a picture.

**A part** is a list of steps, played one after the other:

```json
{"shot": "father", "mix": 1.4, "wait": 2.6}
{"say": "q01d", "text": "Bring her home.", "at": {"xy": [745, 250], "size": 38, "tip": [452, 286], "tipTall": [400, 60]}, "hold": 1.6}
{"sound": "wind", "loop": true, "gain": 0.8, "fade": 2}
{"stop": ["wind"], "slow": 1.5}
{"bright": 0, "speed": 3, "wait": 1.4}
{"play": "rub", "goal": 60, "hint": "Rub. Drag left and right, fast.", "about": 9}
{"play": null}
```

- `mix` fades from the last shot in dots. No `mix` is a hard cut.
- `xy` is the middle of the bubble, `tip` is the mouth it points to. **A bubble never covers a face.** `|` breaks the line.
- `over: true` doesn't wait: the next step starts at once.
- `via`: `room` for someone outside the picture.
- `feel`: every part must name three different feelings.

## Rules for movement

- Everything moves a little, all the time. Nothing moves a lot, except once.
- Never bend a face. If you see it move, it is too much.
- Hold a face for a second after the line. That is where people feel it.
- Cut to black before the worst moment, not after.

## Hands-on moments

The viewer does the thing the boy must learn, before anyone explains it. In `play.js`, `SCENES` has one object for each:

| Name | What the viewer does | What they learn |
|---|---|---|
| `rub` | drags fast; the wood warms, and cools when they stop | work becomes heat |
| `pieces` | shakes the dots | heat is tiny pieces moving |
| `breathe` | holds and lets go, gently | fire needs air, not a storm |
| `feed` | taps to add grass, not too fast | fire needs fuel |
| `chain` | taps back from the fire to the sun | energy only moves |

A scene has `start(s)`, `step(s, dt)` which returns `true` when it is done, and `end(s)`. To add one, write it in `SCENES` and use its name in a step.

Every hands-on moment must:
- work by touch, by mouse and by keyboard (arrows, space, Enter);
- get easier with time, so nobody is ever stuck;
- need no reading beyond one short hint;
- look like the rest: the same square dots, drawn on the painting.

For tests, `window.__auto = true` finishes them by itself and `window.__fast` shortens the waiting.
