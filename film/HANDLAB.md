# Hand Lab

Open the robot with your hands. A webcam watches your hand, and your hand becomes the controller for the
same live Unitree G1 simulation the film uses. You turn it, zoom into it, pull it apart, pick any part to
see what it is and how it works, and later make it move.

It lives next to the film, not inside it: `film/lab.html`, opened at http://localhost:5199/lab.html.
It reuses the film's physics (`src/sim/sim.js`), the robot meshes (`src/render/robot.js`) and the part notes
(`src/content/parts.js`). The film itself is not touched.

## Rules (same honesty rules as the film)

- Physics is always on. The robot on screen is the simulated one. Moving it means sending targets to its
  motors, never posing the meshes by hand.
- The exploded view moves only the drawing. The physics body stays whole, and the screen says so.
- "What is underneath" shows only what the model actually contains: the shell meshes, the joints and their
  axes, the motors and their torque limits, each part's mass and centre of mass, and the simple shapes the
  physics uses for contact. The G1 model has no gearbox or circuit-board meshes, so we never draw invented ones.
- Every number on screen is read from the model or the running simulation.
- Plain words (a class 6 to 8 reader). Show the problem first, name the idea last.

## Gestures

Built from the 21 points MediaPipe finds on each hand. Every gesture must be held or confirmed for a
moment so a passing hand does not trigger it.

| Gesture | What it does |
|---|---|
| Move your index finger | Moves the cursor ring. A part under the ring lights up. |
| Quick pinch (thumb tip touches index tip, then let go) | Picks the part under the ring and opens its card. Pinch on empty space closes it. |
| Pinch and drag | Turns the robot around (orbits the camera). |
| Pinch with both hands, pull apart or push together | Zoom in or out. |
| Make a fist and hold | Pull the robot apart (exploded view). Fist again puts it back together. |
| Open palm held still (later) | Back / cancel. |
| Finger snap heard by the microphone (later) | Trigger an action, for example "jump" or "wave". |

Mouse works too, so the page is usable without a camera: drag to turn, wheel to zoom, click to pick, E to explode.

## Phases

1. **See it and hold it (now).** Dark lab stage with glow, webcam hand tracking, cursor, pinch-to-pick, pinch-drag
   to turn, two-hand zoom, fist to explode, part card with live numbers, sound for every action, mouse fallback.
2. **Look inside.** Per-part layers: shell, then the joint and its axis, the motor with a live torque ring,
   the centre of mass, the contact shapes. Short plain-words "how it works" for each, problem first.
3. **Make it move.** Your arm drives the robot's arm through its motors (it can fall, it can strain a motor,
   the torque ring turns red). Gestures for simple commands: wave, crouch, push it and watch it recover or fall.
4. **Sound and wow.** Microphone snap, a motor sound per joint that follows the real torque, the webcam
   picture as the room the metal reflects, a glowing point-cloud "scan" mode, transitions.

## What is risky

- **Jitter.** Raw hand points shake. A small smoothing filter (One Euro filter) is needed before anything feels good.
- **False triggers.** A fist or pinch made by accident. Fix: thresholds scaled by hand size, hold timers, two
  thresholds (one to start, one to stop).
- **Frame rate.** Hand tracking, MuJoCo and glow effects share one browser tab. Hand tracking runs on the GPU and
  only on new camera frames; the glow can be turned down.
- **The camera needs permission** and a lit room. Mouse fallback covers the rest.
- **Phase 3 is the hard one.** Copying a human arm onto the robot arm under physics needs retargeting (mapping
  one body's angles onto another's), which is the same wall the main mission hits. Start with simple, direct
  mappings (hand height to shoulder angle), and say plainly what is crude.

## Files

```
lab.html                 the page
src/lab/main.js          boot, loop, wiring
src/lab/stage.js         dark stage: lights, floor, glow
src/lab/hands.js         webcam + MediaPipe hand tracking + smoothing + gestures
src/lab/explode.js       exploded view (drawing only)
src/lab/hud.js           cursor, camera preview, part card, status
src/lab/sound.js         lab sounds (WebAudio, no files)
src/lab/lab.css          styles
```
