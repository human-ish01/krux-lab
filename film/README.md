# The Hero Jump

An interactive film, about 90 minutes long, about how a humanoid robot learns to
jump. It runs entirely in the browser. **The story is fiction. The physics is
real**: the robot is the Unitree G1 model from MuJoCo Menagerie, simulated live
by MuJoCo 4.0.1 compiled to WebAssembly, drawn with three.js.

Story, characters and the rules every act follows: [STORY.md](STORY.md).
What a trained jump brain must look like for the finale: [POLICY_CONTRACT.md](POLICY_CONTRACT.md).

## Run it

Requires Node 22 or newer.

```powershell
npm install --prefix film
```

```powershell
npm run dev --prefix film
```

Open http://localhost:5199. Development shortcut: `http://localhost:5199/index.html#act=4` opens Act IV directly.

The **Hand Lab** (open the robot with your webcam and hands) is a separate page on the same server: http://localhost:5199/lab.html. Plan and gestures: [HANDLAB.md](HANDLAB.md).

## Build and host

```powershell
npm run build --prefix film
```

`film/dist/` is a static site (45 MB as of 2026-12-01: 19 MB of robot meshes, the 11 MB MuJoCo engine and the 15 MB network runtime, which loads only in the finale and only when a trained brain exists). Any static host works; no special headers are needed (single-threaded WebAssembly).

## How it is put together

```
src/sim/sim.js           physics: loads the G1 into MuJoCo, motors, harness, pushes, twins, measurements
src/render/stage.js      three.js stage: lights, floor, post-processing, camera shots, quality steps
src/render/robot.js      draws a robot from MuJoCo's own mesh data; overlays (centre of mass, support, forces)
src/story/director.js    runs acts; gives each act a `ctx` toolkit; chapter menu, settings, saved progress
src/ui/ui.js             story cards, subtitles, predictions, panels, live plots, code views, notebook
src/ui/interaction.js    toolbar, picking, pushing, the part inspector
src/ui/book.js           the "field manual" book cover used on the home screen and chapter shelf
src/audio/score.js       generated music and sound effects (WebAudio, no files)
src/audio/physics-sound.js  motor hum, footsteps and falls, driven by the live simulation
src/lessons/             the physics blackboard: lessons.js (16 pages) and blackboard.js (shutter, paper, pencil diagrams)
src/policy/              observation vector, ONNX policy runtime, brain visualisations
src/content/             sourced real-world facts, notes on every body part
src/acts/                one file per act; acts/index.js sets the order
tools/headless.mjs       run the same physics in Node for tuning, without a browser
tools/check-lessons.mjs  prints every number the physics pages compute, for checking
tools/browser-driver.js  dev only: plays a chapter automatically in the browser to catch errors
```

### Controls

Next: the Next button, space, enter or →. Back: the Back button, ← or backspace (re-reads earlier
lines of the chapter; Next returns to where you were). Chapters: the stepper at the top, or M for the
shelf. Esc closes a physics page, menu or the part inspector. Physics words with a dotted underline open
their page on the blackboard; the simulation pauses while a page is open.

### Design

Light and 95% monochrome: canvas `#F9FAFB`, white cards with a `#E5E7EB` border, charcoal ink
`#18181B`, muted `#71717A`. Teal `#0D9488` only for physical artifacts (book covers, physics marks such
as the centre of mass) and active states; red only for "over the limit". Type: Geist for text, Geist Pixel
for accents, Geist Mono for labels, Architects Daughter for the pencil on the blackboard. Tokens live at
the top of `src/style.css`.

### Writing an act

An act is `{ id, numeral, title, logline, minutes, async run(ctx) }`. Inside `run`, use the `ctx` toolkit
(see `src/story/director.js`): `story`, `title`, `say`, `narrate`, `guess`/`predict`, `button(s)`, `shot`,
`mood`, `music`, `panel`, `twin`, `controller`, `until`, `simFor`, `note`, `concept`, `fact`. Every wait
is cancellable, so a viewer can jump chapters at any moment.

Before writing narration about what the robot does, measure it headlessly: write a small script in
`tools/` that imports `makeSim` and `run` from `tools/headless.mjs` (usage at the top of that file),
run it with `node` from the `film/` folder, and make the narration branch on what actually happens in
the viewer's run.

## The finale

Act VIII plays the hero jump only when `public/policies/hero_jump.onnx` and `hero_jump.json` exist and follow
the contract. Until then it says plainly that the brain has not been trained yet. It never substitutes an
animation.
