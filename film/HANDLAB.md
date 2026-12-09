# Hand Lab

Open the robot with your hands. A webcam watches your hand, and your hand becomes the controller for the
same live Unitree G1 simulation the film uses. You turn it, zoom into it, pull it apart, pick any part to
see what it is and how it works, and later make it move.

It lives next to the film, not inside it: `film/lab.html`, opened at http://localhost:5199/lab.html.
It reuses the film's physics (`src/sim/sim.js`), the robot meshes (`src/render/robot.js`) and the part notes
(`src/content/parts.js`). The film itself is not touched.

## Status (2026-12-09)

All four phases are built. The look is the film's own (light canvas, white cards, teal, Geist fonts), and the
3D stage is the film's `Stage` class. Modes: Explore, Inside, Drive, Scan (keys 1 to 4, or pinch the buttons).
Checked in the simulation: an arm raised by hand lifts the robot's hand to 1.41 m without a fall, the wave keeps the
hand at 1.23 m (shoulder 1.08 m), a crouch lowers the pelvis to 0.71 m, a 60 N push for 0.1 s is survived and a
120 N push knocks it over, and the card's spring-and-slowing rule gives the same torque the simulator measures.
Not yet tried with a real webcam or microphone: pinch feel, the open-hand swipe push, finger-snap detection and
"Mirror my room".

**Camera look (default with a camera):** the 3D canvas is see-through and the live webcam fills the screen behind it,
so the robot stands in your real room. Panels turn to frosted glass, the floor is hidden (only the robot's shadow stays),
the camera picture lights the robot and shows in its metal, and the hand cursor and a 21-point hand skeleton sit on
your real hand. "My room" switches back to the plain studio. A camera picker lists every video device Chrome can see,
including a phone running a phone-as-webcam app, and remembers the choice in this browser.
It also offers "Phone over Wi-Fi…": type the address the phone camera app shows (for DroidCam, IP and port 4747)
and the lab reads its picture directly, with no PC client needed. The dev server passes the stream through
(`/phonecam` in vite.config.js, private network addresses only), because a browser will not let a page read
pixels from another address.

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
| Open palm held still | After a fall: put the robot back on its feet (a reset by the simulator, not a skill). |
| Finger snap heard by the microphone | Pull apart / put back; in Drive, wave. |
| In Drive: hand height and spread | That side's shoulder (mirror: your right hand moves its left arm); pinch or fist bends the elbow. |
| In Drive: fast open-hand swipe | Push the torso, 40 to 150 N for 0.1 s. |
| Pinch over any on-screen button | Press it. |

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
src/lab/main.js          boot, loop, modes, motor plan (arms, wave, crouch), gestures, actions
src/lab/hands.js         webcam + MediaPipe hand tracking + One Euro smoothing + pinch/fist/palm signals
src/lab/fx.js            drawing-only layers: pull apart, selection glow, inside view, scan, floor ripple
src/lab/hud.js           cursors, part card (with "under the shell"), telemetry, camera preview
src/lab/sound.js         lab sounds (WebAudio, no files), motor strain buzz
src/lab/snap.js          finger-snap detection from the microphone
src/lab/lab.css          styles (the film's design tokens)
tools/lab-*.mjs          headless checks behind the numbers above
```
