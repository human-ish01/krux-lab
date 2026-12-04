# The Hero Jump — story bible

An interactive film about how a humanoid robot learns to jump. It runs in the
browser. **The story is fiction. The physics is real**: every robot on screen is
the Unitree G1 model from MuJoCo Menagerie, simulated live by MuJoCo 4.0.1
(WebAssembly), and every number on screen is read from that model or measured
from the running simulation.

## Rules for anyone writing or editing an act

1. **Never fake physics.** No scripted animation of the robot. If a beat needs
   the robot to do something, it is done by forces and motors in the simulator,
   and the narration adapts to what actually happened (see `ctx.outcome`).
2. **Never invent numbers.** Show numbers computed from the model or the run.
   Real-world facts live in `src/content/facts.js` with a source URL, and are
   shown with that source.
3. **Break first.** Each act shows a failure before it explains anything.
4. **Predict before reveal.** Before any experiment, the viewer commits to a guess.
5. **Name the concept last.** One idea per act, in plain words, then its name.
6. **The viewer can always touch it.** Every act ends in a sandbox moment where
   the viewer changes something and sees the consequence.

## Voice: how every line must sound

The narrator is one person telling this story to a curious 13-year-old sitting
next to them. Warm, plain, specific. If a line would sound odd read aloud at a
kitchen table, rewrite it.

- Short sentences. One idea per line. Most subtitle lines under 25 words.
- Concrete over abstract: "her knees buckle" beats "the system fails".
- Say what happened, then what it means. Never the other way round.
- Do not explain the same thing twice. Trust the viewer.
- Dialogue sounds like people: short, sometimes unfinished. Mishti is seven and
  uses seven-year-old words. Baba says little. Indian English rhythm is fine
  ("Arjun, eat first."). No speeches.
- Banned words and habits: unlock, journey, dive, delve, harness, unleash,
  seamless, cutting-edge, revolutionary, game-changer, magic, incredible,
  powerful, explore, "imagine a world", "in today's world", "it's important to
  note", "essentially", "simply put", "the key insight", "Here's the thing",
  "not X, but Y" flourishes, lists of three for rhythm, rhetorical questions
  the narrator answers itself, exclamation marks outside dialogue, em-dash chains.
- Never describe colours the screen no longer uses. The design is monochrome:
  physics marks (centre of mass, support area, the best twin) are **teal**;
  anything over a limit or outside the support is **red**. Twins are grey and
  are called by their number label ("twin 3"), never by colour.

## Teaching physics: the blackboard

Physics terms open a page on the blackboard (`src/lessons/lessons.js`):
weight, force, torque, radians, stiffness, damping, pd, com, support, motion,
energy, impulse, friction, timestep, neuron, reward.

- In any line, `[[torque]]` or `[[torque|turning force]]` makes a link that opens
  that page. Link a term the first time it matters in an act.
- After the viewer has *seen* the thing happen (break first), an act may open
  the page itself with `await ctx.lesson('torque')`. At most two per act.
- `ctx.concept(name, body, lessonId)` shows a "New idea" card with a button to
  the page. Name the idea last, in one plain sentence.

## Characters

- **Arjun Rao**, 17, Nashik. Builds robots from scrap since he was 11: line
  followers, a servo arm made from his father's offcuts. Quiet, stubborn,
  writes everything in a notebook. Never had anything this expensive in his hands.
- **Mishti**, 7, his sister. Thinks superheroes land on one knee with a fist on
  the floor. Has named the robot "Tara" before it is out of the box.
- **Baba**, their father. Runs a two-man fabrication workshop. Put most of the
  family's savings into the robot because Arjun asked once and never again.
- **Aai**, their mother. Says little; keeps the notebook safe.

## The promise

Mishti's birthday is in 28 days. She asked for one thing: that Tara jumps
"like a hero". Arjun said yes before he knew what a jump costs.

## Structure (about 90 minutes with interaction)

| # | Title | Story beat | The break | Concept named last | Viewer touches |
|---|---|---|---|---|---|
| 0 | Prologue: The Year of the Body | 2026: humanoids leave the lab (real, sourced facts). A box arrives in Nashik. | — | Physical AI | Orbit the robot in the dark |
| 1 | The Box | Unboxing. Tara on the test stand. Mishti names her. | Arjun counts the motors wrong | Links, joints, actuators, degrees of freedom | Click every part; inspector; move joints |
| 2 | First Breath | Arjun powers the motors. | Motors off: collapse. Too soft: sags. Too stiff and undamped: shivers. | PD control (stiffness and damping), torque limits | Stiffness, damping and torque-limit sliders; live code of the motor law |
| 3 | Standing Is Slow Falling | Mishti pushes Tara "to test her". | A shove that looks small knocks her over | Centre of mass, support polygon | Push the robot; shove tests; watch the CoM leave the feet |
| 4 | The Crash | Day 6. Arjun scripts a jump by hand on the real robot. It fails. The ankle motor is damaged. Three weeks for the part. Baba's face. | The open-loop jump: crouch, extend, hope | Open-loop control; impulse and take-off speed | Tune crouch depth and timing of the scripted jump; see it fail or barely land |
| 5 | The Twin | Night. Arjun can't risk the real robot again. He opens the simulator. | A step size too large makes the world explode | Simulation, time step, contact, the sim-to-real gap | Gravity (Earth/Moon/Mars), friction, time step, mass |
| 6 | A Brain | What would a robot that *reacts* need? | A random brain flails | Sensors, observations, a policy network, the control loop | See the observation vector and network live; give six twins six random brains |
| 7 | Learning by Falling | Arjun writes a score for "good jump". | The score gets hacked | Reinforcement learning, reward, parallel worlds, domain randomisation | Build a reward from terms; rank rollouts; randomise mass and friction |
| 8 | The Hero Jump | Day 28. The birthday. The trained brain runs. | — | — | Trigger the jump; slow-motion replay; push it mid-air |
| 9 | Epilogue: Your Turn | Where the field is going; what to build next | — | — | Free workshop |

## The climax depends on a real trained policy

Act 8 runs `public/policies/hero_jump.onnx` with `hero_jump.json`, following
`POLICY_CONTRACT.md`. Until that file exists, Act 8 says so plainly and shows
what is missing. It never substitutes an animation.
