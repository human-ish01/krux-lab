# Episode 1 — live code edition

A parallel visual experiment for the approved **Hello, World** episode. This is
not a replacement or a rewrite. The image-based episode remains unchanged in
`episodes/s01e01-sharp`.

## Build and watch

From the `anime-course/` directory, run:

```sh
python studio/studio.py check
python studio/studio.py build s01e02
python studio/build_code_episode.py check
python studio/build_code_episode.py
```

Open `episodes/s01e01-code/build/compare.html` in a browser and choose
**Play both**. Left is the approved image film; right is the code edition.
Both start once their assets are decoded; only the right-hand player is audible
in the comparison. On a phone, turn it sideways to compare; portrait stacks
the two panels. To watch the complete code version alone, open
`episodes/s01e01-code/build/index.html` and choose **Begin**.

The code-only HTML is self-contained, with all 40 original spoken clips and
18 original sound clips. It uses the approved 175-beat edit and 30 shot keys,
covering all 28 distinct visual setups. No bitmap visuals or frame files are
shipped in that HTML. The comparison's painted player is a separately generated
copy of the baseline, never used to render the code edition.

## How it works

- `studio/player/code-scenes.js` draws the spaces, props, lighting, and
  characters with Canvas paths, gradients, articulated limbs, and procedural
  motion. The moving lamp, sky, fog, ring, running and fabric are all drawn
  from code each frame.
- `studio/player/code-boy.js` uses the existing authored vector experiment
  in `studio/draw/draw.py`. The build compiles path commands for head and
  torso poses with different lighting, eyebrows, eyelids, and mouths. The
  live player draws those shapes rather than embedding a rendered SVG.
- `studio/player/code-camera.js` replaces the bitmap layer with the live
  drawing surface and keeps the established camera tracks and bubble layout.
- `studio/build_code_episode.py` reuses the approved edit, audio player, dot
  bubbles, camera timing, recorded voices and sound effects. It does not modify
  or duplicate the original story data or generate new audio.

This is an experimental code-rendered visual interpretation, not a newly
approved art style. Close-ups of the boy use the project's existing vector
character; the other cast and backgrounds are re-drawn to match the locked
design cues. Faces, hands and body acting remain the areas to judge hardest.

## Tests

With Node, Playwright, and Chromium installed:

```sh
node studio/tests/code-episode.js
```

As with the studio's other tests, set `CHROME` and `PLAYWRIGHT` if your
environment needs explicit paths. Optional `OUT` is an existing folder where
screenshots will be saved. The checks cover every shot at 1000 × 563 and
360 × 740; each must render nonblank, change as time advances, and request no
bitmap image resources. The script also accelerates the timing to test the
complete playback with the original voice buffers, and tests the start barrier
on the side-by-side page.
