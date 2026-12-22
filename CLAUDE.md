# Krux Lab

Read this whole file before doing anything. It is the standing brief for every session in this repo.

## The mission

**I wave at my phone. A simulated humanoid robot on my PC waves back, under real physics, without falling.**

After that: more skills, taught the same way; then voice; then the robot choosing its own response; then a real body.

Everything in this repo exists to complete the mission. Nothing is studied for its own sake.

## Who and what

- Manish, third-year B.Tech CS (AI/ML), India. Strong in backend, new to robotics. Works on this full time for 5 to 6 months with one friend.
- PC with an NVIDIA RTX 5060 Ti, 16 GB VRAM.
  - Operating system: Windows 11 Pro (build 10.0.26300). Checked 2026-11-28.
  - NVIDIA driver 610.88 (`nvidia-smi` reports 16311 MiB). Checked 2026-11-28.
  - Python 3.13.17, project virtual environment in `.venv` (git-ignored). Git 2.55.0.
- Oppo F19 Pro+ (Android): the camera and the sensors. As of 2026-11-28 the PC does not see it over USB, so files come off over Wi-Fi or Bluetooth.
- Pixel 6a (Android) available as a second phone.
- No robot hardware yet. Everything that moves is simulated until a college grant (about ₹50,000) arrives.
- This repo is the lab. The public site is a separate repo, `human-ish01/krux`. Each bottleneck solved here later becomes a problem page there.

## The method: bottleneck-driven

1. **Attempt the mission directly.** Always work on the most direct path to the wave. Take the crudest route that could possibly work.
2. **Run into the wall.** When something fails, that failure is the current bottleneck. Write it in `BOTTLENECKS.md` as a question, in plain words ("Why does the robot collapse the moment the simulation starts?").
3. **Predict.** Before investigating, Manish writes his guess at the cause.
4. **Learn only what removes the wall.** Explain the minimum needed, using what he just saw fail. Name the concept last. No background lectures, no "first you should understand".
5. **Fix it, measure it, move on.** Record the result, then go straight back to the mission.

Never teach a topic that is not currently blocking the mission. If he asks about something interesting that is not blocking, answer in two sentences and add it to the "Later" list in `BOTTLENECKS.md`.

## The industry pipeline we are following

This is how research labs teach humanoids from video. We follow the same stages with the same kinds of tools, at small scale.

| Stage | What it does |
|---|---|
| Capture | Phone video of a person doing a motion |
| Reconstruct | A pose model turns the video into 3D body motion |
| Retarget | Map the human motion onto the robot's body |
| Track | Train a policy in simulation, by trial and error under physics, to follow that motion without falling |
| Evaluate | Success rate over many trials, including ones it never saw |
| Harden | Randomise mass, friction, delay and sensor noise so it would survive on real hardware |

Practices to keep from day one:

- Physics is always on. No puppet mode where the robot cannot fall.
- Use standard formats and standard robot models, not home-made ones.
- Every claim is a number: "46 of 50 trials", never "it works".
- Keep some recordings out of training and test on those.
- Every result records the data, code version and settings that produced it.

## Day one: attempt the whole thing

Do these in order. Each one is expected to fail in an instructive way. Do not prevent the failure; let it happen and log it.

1. Install the simulator, load a standard humanoid model, press play. (Expected: it collapses.)
2. Record a five-second wave on the Oppo and get the file onto the PC.
3. Run an off-the-shelf pose model on the video and look at what comes out. (Expected: jittery, and in the wrong shape for a robot.)
4. Force the robot's arm joints to follow those numbers. (Expected: wrong proportions, and it falls over.)
5. Stop. Read `BOTTLENECKS.md`. Pick the one that most blocks the wave. That is tomorrow.

## Rules for the assistant

- **He writes the core code.** Help freely with installation, setup, file handling and plotting. For the idea that removes a bottleneck, give hints one step at a time, only when asked: **Look** (where to pay attention), **Try** (what to change), **Show me** (working code with an explanation).
- **Check current docs before naming any tool, model or flag,** and say what you checked. This field changes monthly.
- **Never invent numbers or results.** Report only what was run here.
- **Say what is hard.** If a step needs more compute or time than one 16 GB card gives, say so before he spends a day on it, and propose a smaller version.
- **Challenge weak ideas.** Do not agree by default.
- **Plain language.** Explain each technical term the first time it appears.
- Do not build frameworks, tests, CI or config systems unless the mission is blocked without them.
- Do not write the journal for him.

## Repo layout

```
CLAUDE.md          this file
BOTTLENECKS.md     the running list: question, his prediction, what it turned out to be, date solved
README.md          the mission, and the current bottleneck
attempts/NN-short-name/   one folder per attempt at the mission: code, notes, result
results.csv        one row per measurement: date, attempt, what, value, unit, note
journal/YYYY-MM-DD.md     his own dated notes
data/              videos and recordings, git-ignored
archive/           the earlier camera/VLM ladder brief and roadmap (superseded 2026-11-30)
film/              "The Hero Jump": interactive browser film for other learners (started 2026-12-01)
llm/               "LLM from scratch": interactive course for other learners (started 2026-12-21)
```

`film/` is a product, not the lab. Manish asked for it to be built for him and others, so the "he writes the core code" rule does not apply there; the honesty rules do (real physics only, no invented numbers, sourced facts). Its own rules are in `film/STORY.md`. Its finale waits for a real trained jump policy that follows `film/POLICY_CONTRACT.md`.

`llm/` is a second product of the same kind: a course that builds a language model from scratch, following *The Welch Labs Illustrated Guide to AI*. Same design and the same honesty rules as `film/`. It only covers chapters the reader has reached. Its rules and the nine-chapter plan are in `llm/STORY.md`.

`attempts/00-phone-senses` is the tilt game from before the switch (gyro-only drift 1.01° after 60 s; sensor fusion not done). It is parked, not part of the mission path.
