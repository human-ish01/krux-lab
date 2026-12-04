# Krux Lab: context and roadmap

Read this whole file before doing anything. It is the standing brief for every session in this repo.

## What this repo is

The experiment repo for Krux. Krux is a public learning journal ("Every idea starts at the crux. Physical AI, learned from the problem up."). The website lives in a separate repo, `human-ish01/krux`. This repo holds the real work: code, measurements and notes. Finished experiments later become problem pages on the site.

## Who you are working with

- Manish, third-year B.Tech CS (AI/ML) student in India. Strong in backend, new to robotics and inference.
- Working full time on this from December 2026 for 5 to 6 months, with one friend.
- Goal: understand physical AI from first principles, including how models are made fast enough to run on real devices. Learning comes first. Income from a project is a welcome bonus and never the deciding factor.
- It should feel like a hobby, not a course.

## Hardware

- PC with an NVIDIA RTX 5060 Ti, 16 GB VRAM.
  - Operating system: Windows 11 Pro (build 10.0.26300). Checked 2026-11-28.
  - NVIDIA driver: installed, version 610.88 (`nvidia-smi` reports 16311 MiB). Checked 2026-11-28.
  - Python: 3.13.17, installed 2026-11-28. Project virtual environment in `.venv` (git-ignored) with pygame-ce, requests, pandas, matplotlib, openpyxl.
  - Git: 2.55.0.
- Oppo F19 Pro+ (Android). It is the sensor package and the camera. Paired to the PC over Bluetooth. As of 2026-11-28 the PC does not see it over USB (cause not yet found), so data comes off over Wi-Fi or Bluetooth.
- Pixel 6a (Android) is also available as a second phone.
- No robot hardware yet. A college grant of about ₹50,000 arrives later; until then, anything that must move runs in simulation.

## How we work (these rules matter more than the roadmap)

1. **Break first.** Every experiment starts with something that does not work or is too slow. No theory before the failure has been seen.
2. **Predict before measuring.** Before any run that produces a number or a plot, ask Manish for his prediction and write it down. Then run. Then compare.
3. **He writes the code.** Do not hand over finished solutions. Help with setup, boilerplate, plotting helpers and debugging. For the core idea of each rung, use the hint ladder, one step at a time, only when asked:
   - **Look:** where to pay attention
   - **Try:** what to change
   - **Show me:** the working code, with an explanation
4. **Explain after the struggle, and keep it short.** One idea, using what he just saw. Name the concept last.
5. **One number per rung.** Each rung has a single number to beat. Record every measurement.
6. **Verify, never guess.** Report only numbers that were actually measured in this repo. If something was not run, say so.
7. **Check current docs for tools and models.** This field changes monthly. Before recommending a model, library or flag, look it up and say what you checked.
8. **Challenge weak ideas.** Do not agree by default. Say what is missing.
9. **Plain language.** Explain every technical term the first time it appears.

## The ladder

One running build: a camera that understands what it sees and can be asked questions, pushed until it is fast, cheap and reliable, then connected to robot actions. Each rung is a bottleneck. Do them in order; do not skip ahead because a later rung looks more exciting.

| # | Build | What should break | Concepts it forces | Number to beat |
|---|---|---|---|---|
| 0 | Record the phone's accelerometer and gyroscope lying still, tilted, and turned 90°. Plot on the PC. | Still phone reports motion; gyro angle drifts | Noise, bias, units, sampling rate, gravity, integration, drift, fusing two sensors | Angle error after 60 s |
| 1 | Phone as a camera into the PC. One frame into an open vision-language model. Ask a question about it. | Each answer takes seconds | Latency, VRAM, tokens | Seconds per answer |
| 2 | Time each part of the model separately | The slow part is not where expected | Profiling, image encoding vs text generation | Share of time per part |
| 3 | A tiny transformer written by hand that generates text, first without and then with a cache | Each new token is slower than the last | Attention, KV cache | Tokens per second |
| 4 | The rung 1 model at half, 8-bit and 4-bit precision, scored on 50 clips labelled by hand | Quality drops somewhere | Quantization, evaluation sets, GPU memory, batching | Accuracy kept per GB saved |
| 5 | A cheap check (motion or a small detector) that decides when the big model runs | Missed events and false alarms | Cascades, precision and recall | GPU seconds per hour of video |
| 6 | Search past footage in plain language | Wrong clips come back | Embeddings, vector search | Correct clip in top 3 |
| 7 | Alerts to a phone, running on several streams for a full day | Streams lag, the process crashes, cost per camera is too high | Throughput vs latency, inference engines, deployment, monitoring | Cameras per GPU, hours without a crash |
| 8 | Tilt the phone to steer a simulated arm, record demonstrations, train a small action model to copy them | The model is too slow for the control loop | Teleoperation, imitation learning, action-model inference | Control rate in Hz |

Rough pacing, to be corrected as we go: rungs 0 to 3 in December, 4 to 6 by February, 7 in March, 8 when hardware arrives.

Rung 7 on a real shop's cameras is optional. If it happens: get the owner's permission, detect events and not identities, no face recognition, keep footage on the local machine, and do not commit any footage of people to this repo.

## Repo layout

```
CLAUDE.md            this file
README.md            one paragraph, plus the current rung and its number
rungs/
  00-phone-senses/
    README.md        the break, the prediction, what happened, what it means
    *.py             his code
    results.md       measurements and plots for this rung
bench/results.csv    one row per measurement, all rungs
journal/YYYY-MM-DD.md  short dated notes in his own words
lib/                 helpers, only after something has been needed twice
data/                recordings and clips, git-ignored
```

`bench/results.csv` columns: `date, rung, what, value, unit, setup, note`.

Each rung's `README.md` uses these headings: The break, My prediction, What happened, Why, What I would try next.

## What not to do

- Do not build a framework before the second experiment needs it.
- Do not add tests, CI, Docker or config systems unless a rung breaks without them.
- Do not write the journal for him. Offer a draft only if asked.
- Do not invent numbers, results or benchmarks.
- Do not move to the next rung until the current number has been measured and written down.

## First session

1. Ask which operating system the PC runs and whether Python and the NVIDIA drivers are installed. Record the answers in the Hardware section.
2. Create the layout above, a `.gitignore` that excludes `data/`, and an empty `bench/results.csv` with the header row.
3. Start rung 0. Help him get sensor data off the Oppo and onto the PC (look up current options for Android sensor logging and say what you checked). The first recording is 60 seconds with the phone lying flat and still.
4. Before plotting, ask for his prediction of what the three accelerometer lines will look like. Write it in the rung README. Then plot.
5. Stop there and discuss what he sees before suggesting anything else.
