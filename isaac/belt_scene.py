"""Isaac Sim belt scene: the conveyor counter's test bench.

Cartons ride a real physics belt (friction carries them, nothing is animated). About 1 in 10
has a dark dent on top. A camera looks down at the middle of the belt. Every captured frame
is saved as a picture, a YOLO label file (one box per visible carton, made by Replicator),
and a line of ground truth (which carton is which, which ones are dented). All frames are
also stitched into a video that Step 1 can read as its source.

    isaac\\.venv\\Scripts\\python isaac\\belt_scene.py --seconds 60

Output: conveyor\\data\\isaac_belt\\<run>\\
    images\\000000.jpg ...   labels\\000000.txt ...   (YOLO format, class 0 = carton)
    belt.mp4                (the same frames as a video, for run.py --source)
    truth.json              (cartons spawned / crossing the middle / dented, settings)
    frames.jsonl            (per frame: every box with carton id and dented flag)
"""
import argparse
import json
import random
import sys
import time
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

ap = argparse.ArgumentParser()
ap.add_argument("--seconds", type=float, default=60, help="simulated seconds")
ap.add_argument("--fps", type=int, default=15, help="captured frames per simulated second")
ap.add_argument("--every", type=float, default=1.6, help="seconds between cartons")
ap.add_argument("--speed", type=float, default=0.35, help="belt speed, m/s")
ap.add_argument("--defect-rate", type=float, default=0.1)
ap.add_argument("--width", type=int, default=960)
ap.add_argument("--height", type=int, default=540)
ap.add_argument("--seed", type=int, default=0)
ap.add_argument("--out", default=None)
ap.add_argument("--gui", action="store_true", help="open the Isaac Sim window so you can watch the belt in 3D")
args = ap.parse_args()

from isaacsim import SimulationApp  # noqa: E402

app = SimulationApp({"headless": not args.gui})

import cv2  # noqa: E402
import numpy as np  # noqa: E402
import omni.replicator.core as rep  # noqa: E402
import omni.timeline  # noqa: E402
import omni.usd  # noqa: E402
from omni.physx import get_physx_interface  # noqa: E402
from pxr import Gf, PhysxSchema, Sdf, UsdGeom, UsdLux, UsdPhysics, UsdSemantics, Vt  # noqa: E402

rng = random.Random(args.seed)
run_name = args.out or datetime.now().strftime("%Y%m%d-%H%M%S")
out = ROOT / "conveyor" / "data" / "isaac_belt" / run_name
(out / "images").mkdir(parents=True, exist_ok=True)
(out / "labels").mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------- scene
stage = omni.usd.get_context().get_stage()
UsdGeom.SetStageUpAxis(stage, UsdGeom.Tokens.z)
UsdGeom.SetStageMetersPerUnit(stage, 1.0)
UsdGeom.Xform.Define(stage, "/World")
scene = UsdPhysics.Scene.Define(stage, "/World/physicsScene")
scene.CreateGravityDirectionAttr(Gf.Vec3f(0, 0, -1))
scene.CreateGravityMagnitudeAttr(9.81)

dome = UsdLux.DomeLight.Define(stage, "/World/dome")
dome.CreateIntensityAttr(250)
sun = UsdLux.DistantLight.Define(stage, "/World/sun")
sun.CreateIntensityAttr(700)
UsdGeom.XformCommonAPI(sun).SetRotate(Gf.Vec3f(-35, 20, 0))


def box(path, size_xyz, pos, color):
    cube = UsdGeom.Cube.Define(stage, path)
    cube.CreateSizeAttr(1.0)
    api = UsdGeom.XformCommonAPI(cube)
    api.SetTranslate(Gf.Vec3d(*pos))
    api.SetScale(Gf.Vec3f(*size_xyz))
    cube.CreateDisplayColorAttr(Vt.Vec3fArray([Gf.Vec3f(*color)]))
    return cube


BELT_LEN, BELT_W, BELT_T = 5.0, 0.7, 0.06
floor = box("/World/floor", (12, 12, 0.02), (0, 0, -0.6), (0.18, 0.18, 0.19))
UsdPhysics.CollisionAPI.Apply(floor.GetPrim())

belt = box("/World/belt", (BELT_LEN, BELT_W, BELT_T), (0, 0, -BELT_T / 2), (0.10, 0.10, 0.11))
bp = belt.GetPrim()
UsdPhysics.CollisionAPI.Apply(bp)
UsdPhysics.RigidBodyAPI.Apply(bp).CreateKinematicEnabledAttr(True)
# A conveyor in PhysX: the belt body stays still but its surface moves, so friction carries parts.
sv = PhysxSchema.PhysxSurfaceVelocityAPI.Apply(bp)
sv.CreateSurfaceVelocityEnabledAttr(True)
# surface velocity is in the belt's local frame, which is scaled by BELT_LEN along x
sv.CreateSurfaceVelocityAttr(Gf.Vec3f(args.speed / BELT_LEN, 0, 0))
for side in (-1, 1):  # side rails so cartons stay on the belt
    rail = box(f"/World/rail{'L' if side < 0 else 'R'}", (BELT_LEN, 0.03, 0.08),
               (0, side * (BELT_W / 2 + 0.015), 0.04), (0.55, 0.55, 0.58))
    UsdPhysics.CollisionAPI.Apply(rail.GetPrim())

cam = rep.functional.create.camera(position=(0, -0.35, 2.3), look_at=(0, 0, 0), parent="/World", name="cam")
rp = rep.create.render_product(cam, (args.width, args.height))
rgb_annot = rep.annotators.get("rgb")
bbox_annot = rep.annotators.get("bounding_box_2d_tight")
rgb_annot.attach(rp)
bbox_annot.attach(rp)
rep.orchestrator.set_capture_on_play(False)

# ---------------------------------------------------------------- cartons
cartons = {}  # path -> {id, dented, spawned_t, crossed}
next_id = 0
SPAWN_X, DESPAWN_X = -BELT_LEN / 2 + 0.25, BELT_LEN / 2 - 0.1


def spawn(t):
    global next_id
    cid = next_id
    next_id += 1
    path = f"/World/cartons/c{cid:04d}"
    sx, sy, sz = rng.uniform(0.18, 0.30), rng.uniform(0.16, 0.28), rng.uniform(0.10, 0.20)
    brown = (rng.uniform(0.55, 0.70), rng.uniform(0.36, 0.46), rng.uniform(0.20, 0.28))
    body = box(path, (sx, sy, sz), (SPAWN_X, rng.uniform(-0.12, 0.12), sz / 2 + 0.005), brown)
    UsdGeom.XformCommonAPI(body).SetRotate(Gf.Vec3f(0, 0, rng.uniform(-12, 12)))
    prim = body.GetPrim()
    UsdPhysics.CollisionAPI.Apply(prim)
    UsdPhysics.RigidBodyAPI.Apply(prim)
    UsdPhysics.MassAPI.Apply(prim).CreateMassAttr(1.0)
    UsdSemantics.LabelsAPI.Apply(prim, "class").CreateLabelsAttr(["carton"])
    # tape strip across the top (visual only, a child of the carton so it moves with it)
    tape = UsdGeom.Cube.Define(stage, path + "/tape")
    tape.CreateSizeAttr(1.0)
    UsdGeom.XformCommonAPI(tape).SetTranslate(Gf.Vec3d(0, 0, 0.5))
    UsdGeom.XformCommonAPI(tape).SetScale(Gf.Vec3f(0.12, 1.0, 0.02))
    tape.CreateDisplayColorAttr(Vt.Vec3fArray([Gf.Vec3f(0.85, 0.75, 0.55)]))
    dented = rng.random() < args.defect_rate
    if dented:  # a dark crushed patch on the top face
        dent = UsdGeom.Cylinder.Define(stage, path + "/dent")
        dent.CreateRadiusAttr(0.5)
        dent.CreateHeightAttr(1.0)
        UsdGeom.XformCommonAPI(dent).SetTranslate(Gf.Vec3d(rng.uniform(-0.3, -0.15), rng.uniform(-0.2, 0.2), 0.5))
        UsdGeom.XformCommonAPI(dent).SetScale(Gf.Vec3f(0.30, 0.22, 0.02))
        dent.CreateDisplayColorAttr(Vt.Vec3fArray([Gf.Vec3f(0.12, 0.08, 0.05)]))
    cartons[path] = {"id": cid, "dented": dented, "spawned_t": round(t, 3), "crossed": False, "prev_x": SPAWN_X}


def carton_x(path):
    return float(get_physx_interface().get_rigidbody_transformation(path)["position"][0])


# ---------------------------------------------------------------- run
UsdGeom.Xform.Define(stage, "/World/cartons")
timeline = omni.timeline.get_timeline_interface()
physics_dt = 1.0 / 60.0
steps_per_capture = max(1, round(1 / (args.fps * physics_dt)))
total_steps = int(args.seconds / physics_dt)
video = cv2.VideoWriter(str(out / "belt.mp4"), cv2.VideoWriter_fourcc(*"mp4v"), args.fps, (args.width, args.height))
if not video.isOpened():  # Isaac's bundled OpenCV has no video writer; the conveyor venv makes the mp4 after
    video = None
frames_log = open(out / "frames.jsonl", "w")
spawned, crossed, crossed_dented, frame_idx, removed = 0, 0, 0, 0, 0
next_spawn = 0.0

rep.orchestrator.step(delta_time=0.0)  # first step initialises Replicator before physics starts
timeline.play()
t_wall = time.perf_counter()
for step in range(total_steps):
    t = step * physics_dt
    if t >= next_spawn:
        spawn(t)
        spawned += 1
        next_spawn += args.every
    app.update()

    for path, c in list(cartons.items()):
        x = carton_x(path)
        if not c["crossed"] and c["prev_x"] < 0.0 <= x:  # ground truth only; the counter never sees this
            c["crossed"] = True
            crossed += 1
            crossed_dented += c["dented"]
        c["prev_x"] = x
        if x > DESPAWN_X or x != x:
            stage.RemovePrim(path)
            del cartons[path]
            removed += 1

    if step % steps_per_capture:
        continue
    rep.orchestrator.step(delta_time=0.0)  # render + annotate without advancing time
    timeline.play()
    rgb = rgb_annot.get_data()
    bb = bbox_annot.get_data()
    img = cv2.cvtColor(np.asarray(rgb)[:, :, :3], cv2.COLOR_RGB2BGR)
    name = f"{frame_idx:06d}"
    cv2.imwrite(str(out / "images" / f"{name}.jpg"), img, [cv2.IMWRITE_JPEG_QUALITY, 92])
    if video is not None:
        video.write(img)
    lines, boxes = [], []
    for row in bb["data"]:
        x0, y0, x1, y1 = (float(row[k]) for k in ("x_min", "y_min", "x_max", "y_max"))
        if x1 - x0 < 4 or y1 - y0 < 4:
            continue
        cx, cy = (x0 + x1) / 2 / args.width, (y0 + y1) / 2 / args.height
        w, h = (x1 - x0) / args.width, (y1 - y0) / args.height
        lines.append(f"0 {cx:.6f} {cy:.6f} {w:.6f} {h:.6f}")
        # The annotator gives no prim path here, so link a box to its carton by position along
        # the belt: image x ~= 480 + 489 px/m * world x (measured from this camera, 960 px wide).
        px = (x0 + x1) / 2
        c = min(cartons.values(), key=lambda k: abs(480 + 489 * k["prev_x"] * args.width / 960 - px), default={})
        if c and abs(480 + 489 * c["prev_x"] * args.width / 960 - px) > 90:
            c = {}
        boxes.append({"carton_id": c.get("id"), "dented": c.get("dented"), "xyxy": [x0, y0, x1, y1],
                      "occlusion": float(row["occlusionRatio"]) if "occlusionRatio" in row.dtype.names else None})
    (out / "labels" / f"{name}.txt").write_text("\n".join(lines))
    xs = {c["id"]: round(c["prev_x"], 3) for c in cartons.values()}
    frames_log.write(json.dumps({"frame": frame_idx, "t": round(t, 3), "carton_x": xs, "boxes": boxes}) + "\n")
    frame_idx += 1
    if frame_idx % 50 == 0:
        print(f"[belt] sim {t:5.1f} s | frames {frame_idx} | spawned {spawned} | crossed middle {crossed}", flush=True)

rep.orchestrator.wait_until_complete()
if args.gui:
    print("[belt] done recording. The window stays open: orbit with Alt + left drag, zoom with the wheel. Close it to finish.", flush=True)
    while app.is_running():
        app.update()
timeline.stop()
if video is not None:
    video.release()
else:
    import subprocess
    conv_py = ROOT / "conveyor" / ".venv" / "Scripts" / "python.exe"
    subprocess.run([str(conv_py), str(ROOT / "conveyor" / "tools" / "frames_to_video.py"), str(out)], check=False)
frames_log.close()
truth = {
    "run": run_name, "sim_seconds": args.seconds, "frames": frame_idx, "fps": args.fps,
    "wall_seconds": round(time.perf_counter() - t_wall, 1),
    "cartons_spawned": spawned, "cartons_crossing_middle": crossed,
    "dented_crossing_middle": crossed_dented,
    "settings": vars(args), "isaacsim": "6.2.0.0",
}
(out / "truth.json").write_text(json.dumps(truth, indent=2))
print("=" * 60)
print(json.dumps(truth))
print("output:", out)
print("=" * 60)
app.close()
sys.exit(0)
