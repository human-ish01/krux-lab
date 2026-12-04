# Krux Lab missions

No syllabus. Each mission is a thing to build that works by the end. You start building on day one, hit walls, and learn whatever the wall demands. Concepts get a name only after you have bumped into them.

Each mission has:
- **Build:** the thing.
- **Done when:** how you know it works.
- **Walls you will probably hit:** listed only so we can check afterwards which ones you found. Do not read them first if you want the surprise.
- **Number:** one thing to measure, so progress is real and not a feeling.

Status: ✅ done · 🟡 in progress · ⬜ not started

---

## Mission 0: tilt game 🟡
**Build:** tilt your phone and a ball rolls around a window on your PC, like a marble in a tray. Then make it work when you also turn the phone.
**Done when:** a friend can play it for a minute without the ball drifting off by itself.
**Number:** how far the "level" angle wanders after 60 s, still. Current: 1.01° (gyroscope only).
**Already found:** gravity shows up as a push, x and y not zero on a flat table, gyroscope drift.
<details><summary>Walls you will probably hit</summary>
Ball jitters (noise). Ball jumps when you shake the phone (accelerometer cannot tell shake from tilt). Turning the phone flat does nothing (accelerometer is blind to that). Using the gyroscope instead, the ball slowly slides away (drift). Fixing both at once (sensor fusion). Lag over Wi-Fi.
</details>

## Mission 1: ask your camera ⬜
**Build:** point the phone at your desk, type "what is on my desk?" on the PC, get an answer from an AI model running on your own GPU.
**Done when:** it answers about anything you point it at.
**Number:** seconds per answer.
<details><summary>Walls you will probably hit</summary>
GPU libraries fighting your new graphics card. Model too big for 16 GB. First answer much slower than the rest. Longer answers take longer (tokens).
</details>

## Mission 2: make it feel instant ⬜
**Build:** get that answer fast enough that it feels like talking, not waiting.
**Done when:** the first words appear before you get bored.
**Number:** share of time spent in each part, then seconds per answer again.
<details><summary>Walls you will probably hit</summary>
The slow part is not where you guessed (profiling). Reading the picture vs writing the answer. The first word vs the rest.
</details>

## Mission 3: build your own tiny chatbot from zero ⬜
**Build:** a very small text model you write and train yourself, no libraries doing the thinking for you. Make it babble in the style of something you like.
**Done when:** it writes sentences that are clearly "its own", then writes them fast.
**Number:** words per second.
<details><summary>Walls you will probably hit</summary>
Gibberish at first (training). Each new word slower than the last (attention). The trick that fixes it (KV cache) and what it costs (memory).
</details>

## Mission 4: shrink it ⬜
**Build:** run the Mission 1 model in half the memory, then a quarter, without it getting dumb.
**Done when:** you can say exactly how much smarter the big one is, with proof.
**Number:** accuracy kept per GB saved, on 50 clips you labelled yourself.
<details><summary>Walls you will probably hit</summary>
Proving "it got dumber" needs a test set. Fewer bits per number (quantization). Smaller is not always faster.
</details>

## Mission 5: a lazy security camera ⬜
**Build:** a camera watcher that only wakes the big model when something actually happens.
**Done when:** it catches the events you care about and ignores leaves and shadows.
**Number:** GPU seconds per hour of video.
<details><summary>Walls you will probably hit</summary>
Lights trigger it. It misses things. You cannot cut both misses and false alarms (precision and recall).
</details>

## Mission 6: Google for your footage ⬜
**Build:** type "when did the cat jump on the table?" and get the clip.
**Done when:** the right clip is in the top 3 for most questions.
**Number:** correct clip in top 3.
<details><summary>Walls you will probably hit</summary>
Turning pictures and words into comparable numbers (embeddings). Wrong clips coming back. Slow search with many clips.
</details>

## Mission 7: leave it running ⬜
**Build:** several cameras, phone alerts, running a whole day while you are out.
**Done when:** you come back and it is still running, with correct alerts.
**Number:** cameras per GPU, hours without a crash.
<details><summary>Walls you will probably hit</summary>
Streams lagging behind. Crashes overnight. Duplicate alerts. Not noticing a failure until too late. Cost per camera.
</details>

## Mission 8: robot arm you steer with your phone ⬜
**Build:** a simulated robot arm that follows your phone's tilt (Mission 0 again), then a model that learns to do the task by copying you.
**Done when:** the model does the task on its own, smoothly.
**Number:** control updates per second.
<details><summary>Walls you will probably hit</summary>
Jittery, laggy control. The model drifting off course. The model too slow for the arm. Simulation vs real arm, when the grant arrives.
</details>

---

## The rules that stay
- Guess the number before measuring it. Being wrong is the fun part.
- You write the code. Ask for hints when stuck: Look, then Try, then Show me.
- Every number goes in `bench/results.csv`.
