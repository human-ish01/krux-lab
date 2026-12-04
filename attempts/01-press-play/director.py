"""Attempt 01: press play, as a guided story.

Opens the Unitree G1 in the MuJoCo viewer, plays a short intro with a moving
camera, then walks through three rounds. Each round asks for a prediction
before physics starts, measures what happens, and suggests the next move.

Run from the repo root:
    .venv\\Scripts\\python attempts\\01-press-play\\director.py

Keys: ENTER = next. Everything else is the normal MuJoCo viewer.
"""

import csv
import datetime
import math
import pathlib
import time

import mujoco
import mujoco.viewer

ROOT = pathlib.Path(__file__).resolve().parents[2]
MODEL = ROOT / "data/models/mujoco_menagerie/unitree_g1/scene.xml"
RESULTS = ROOT / "results.csv"
NOTES = "attempts/01-press-play/notes.md"
MENAGERIE_COMMIT = "79a68d4"

ROUND_SECONDS = 10.0   # each round runs at most this long
FALLEN_FRACTION = 0.5  # "fallen" = pelvis below half its starting height
KEY_ENTER = 257        # GLFW key code
TYPE_SPEED = 45        # characters per second for the typewriter effect

BIG = mujoco.mjtFontScale.mjFONTSCALE_200
MID = mujoco.mjtFontScale.mjFONTSCALE_150
TOP = mujoco.mjtGridPos.mjGRID_TOPLEFT
BOTTOM = mujoco.mjtGridPos.mjGRID_BOTTOMLEFT
RIGHT = mujoco.mjtGridPos.mjGRID_TOPRIGHT

m = mujoco.MjModel.from_xml_path(str(MODEL))
d = mujoco.MjData(m)
PELVIS = m.body("pelvis").id
mujoco.mj_forward(m, d)
HEIGHT = max(d.geom_xpos[i][2] for i in range(m.ngeom))
MASS = sum(m.body_mass)

# --- the script -------------------------------------------------------------
# Intro shots: (title, body text, seconds, camera (distance, azimuth, elevation))
INTRO = [
    ("KRUX LAB", "Attempt 01: press play", 4,
     (7.0, 60, -5)),
    ("THE MISSION", "I wave at my phone.\nA humanoid on my PC waves back.\n"
     "Under real physics. Without falling.", 7, (5.0, 110, -12)),
    ("THE BODY", f"Unitree G1. A real robot, sold today.\nThis file is its digital twin:\n"
     f"about {HEIGHT:.1f} m tall, {MASS:.1f} kg, {m.nu} motors.", 7, (3.2, 160, -15)),
    ("THE WORLD", f"Gravity: {-m.opt.gravity[2]:.2f} m/s^2, pulling down.\n"
     f"Time moves in steps of {m.opt.timestep * 1000:.0f} ms.\n"
     "Right now, time is frozen.", 7, (2.6, 210, -25)),
]

ROUNDS = [
    dict(
        name="Round 1: the default start",
        what="Every joint at zero. Nothing touched.",
        key=None,
        measure="seconds until pelvis below half height (default start)",
    ),
    dict(
        name="Round 2: the 'stand' pose",
        what="The pose saved inside the model file by its authors.",
        key="stand",
        measure="seconds until pelvis below half height (stand keyframe)",
    ),
]

FREE_PLAY = (
    "Round 3: your hands on the controls",
    "Shift+Tab: open the right panel. Find 'Control'.\n"
    "Drag right_shoulder_roll, then right_elbow. Wave.\n"
    "Double-click the torso, then Ctrl+right-drag to shove it.\n"
    "Backspace resets.\n\n"
    "When something breaks: write it in BOTTLENECKS.md\n"
    "as a question, with your guess at the cause.\n"
    "Then: step 2, record a 5-second wave on the Oppo.",
)


# --- helpers ----------------------------------------------------------------
def ease(x):
    x = min(max(x, 0.0), 1.0)
    return 0.5 - 0.5 * math.cos(math.pi * x)


def typed(text, since):
    n = int((time.monotonic() - since) * TYPE_SPEED)
    return text[:n]


def pelvis_z():
    return float(d.xpos[PELVIS][2])


def reset(keyname):
    if keyname is None:
        mujoco.mj_resetData(m, d)
    else:
        mujoco.mj_resetDataKeyframe(m, d, m.key(keyname).id)
    mujoco.mj_forward(m, d)


def log_result(rnd, value, note):
    row = [datetime.date.today().isoformat(), "01-press-play", rnd["measure"],
           value, "s", note]
    with RESULTS.open("a", newline="") as f:
        csv.writer(f).writerow(row)
    print("logged to results.csv:", ",".join(map(str, row)))


# --- main loop --------------------------------------------------------------
enter_pressed = False


def on_key(keycode):
    global enter_pressed
    if keycode == KEY_ENTER:
        enter_pressed = True


def take_enter():
    global enter_pressed
    hit, enter_pressed = enter_pressed, False
    return hit


def main():
    with mujoco.viewer.launch_passive(
        m, d, key_callback=on_key, show_left_ui=False, show_right_ui=False
    ) as v:
        cam = v.cam
        cam.type = mujoco.mjtCamera.mjCAMERA_FREE

        def set_cam(a, b, t):
            with v.lock():
                cam.lookat[:] = d.xpos[PELVIS]
                cam.distance = a[0] + (b[0] - a[0]) * t
                cam.azimuth = a[1] + (b[1] - a[1]) * t
                cam.elevation = a[2] + (b[2] - a[2]) * t

        # Intro: camera glides between shots, text types itself out.
        prev = (9.0, 30, 0)
        for title, body, secs, shot in INTRO:
            start = time.monotonic()
            take_enter()
            while v.is_running():
                k = (time.monotonic() - start) / secs
                set_cam(prev, shot, ease(k * 1.6))
                v.set_texts([
                    (BIG, TOP, typed(title, start), ""),
                    (MID, BOTTOM, typed(body, start + 0.6), ""),
                ])
                v.sync()
                if k >= 1 or take_enter():
                    break
                time.sleep(1 / 60)
            prev = shot

        # Rounds: predict, run, measure, suggest.
        for rnd in ROUNDS:
            reset(rnd["key"])
            start = time.monotonic()
            while v.is_running() and not take_enter():
                v.set_texts([
                    (BIG, TOP, typed(rnd["name"], start), ""),
                    (MID, BOTTOM, typed(
                        f"{rnd['what']}\n\nPREDICT FIRST. In {NOTES}, write:\n"
                        "  what will the robot do?  how many seconds?\n\n"
                        "Then press ENTER to start physics.", start + 0.6), ""),
                ])
                v.sync()
                time.sleep(1 / 60)

            z0 = pelvis_z()
            fell_at = None
            wall0 = time.monotonic()
            while v.is_running() and d.time < ROUND_SECONDS:
                # Step physics until simulated time catches up with the clock.
                target = time.monotonic() - wall0
                with v.lock():
                    while d.time < target and d.time < ROUND_SECONDS:
                        mujoco.mj_step(m, d)
                        if fell_at is None and pelvis_z() < FALLEN_FRACTION * z0:
                            fell_at = d.time
                    cam.lookat[:] = d.xpos[PELVIS]
                v.set_texts([
                    (MID, TOP, rnd["name"], ""),
                    (MID, RIGHT, "t\npelvis height",
                     f"{d.time:5.2f} s\n{pelvis_z():.2f} m  (start {z0:.2f})"),
                ])
                v.sync()
                time.sleep(1 / 120)

            if fell_at is not None:
                verdict = f"Pelvis dropped below half height at t = {fell_at:.2f} s."
                log_result(rnd, f"{fell_at:.2f}",
                           f"G1 menagerie {MENAGERIE_COMMIT}; mujoco {mujoco.__version__}; "
                           f"timestep {m.opt.timestep}; fallen = pelvis < {FALLEN_FRACTION} x start")
            else:
                verdict = (f"Still above half height after {ROUND_SECONDS:.0f} s "
                           f"(pelvis {pelvis_z():.2f} m).")
                log_result(rnd, f">{ROUND_SECONDS:.0f}",
                           f"did not fall; G1 menagerie {MENAGERIE_COMMIT}; mujoco {mujoco.__version__}")

            start = time.monotonic()
            while v.is_running() and not take_enter():
                v.set_texts([
                    (BIG, TOP, "RESULT", ""),
                    (MID, BOTTOM, typed(
                        f"{verdict}\n\nCompare with your prediction in {NOTES}.\n"
                        "Orbit the camera and look closely at how it ended up.\n"
                        "ENTER: next round.", start), ""),
                ])
                v.sync()
                time.sleep(1 / 60)

        # Free play: physics keeps running, the player drives.
        reset("stand")
        start = time.monotonic()
        wall0 = time.monotonic()
        while v.is_running():
            target = time.monotonic() - wall0
            with v.lock():
                if d.time < target - 0.5:  # Backspace reset moved time back
                    wall0 = time.monotonic() - d.time
                while d.time < target:
                    mujoco.mj_step(m, d)
            v.set_texts([
                (MID, TOP, typed(FREE_PLAY[0], start), ""),
                (MID, BOTTOM, typed(FREE_PLAY[1], start + 0.6), ""),
                (MID, RIGHT, "t\npelvis height",
                 f"{d.time:5.2f} s\n{pelvis_z():.2f} m"),
            ])
            v.sync()
            time.sleep(1 / 120)


if __name__ == "__main__":
    main()
