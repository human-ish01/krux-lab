"""Make a synthetic conveyor clip, so Step 1 runs with no camera and no download.

Brown cartons ride a grey belt left to right. Every 5th carton has a dark dent
(the "defect"). The ground truth is printed and written next to the video, so a
count can be checked as a number, not by eye.

    python tools\\make_sample_video.py            -> data\\sample_conveyor.mp4 (30 s)
"""
import argparse
import json
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=ROOT / "data" / "sample_conveyor.mp4")
    ap.add_argument("--seconds", type=float, default=30)
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--every", type=float, default=1.5, help="seconds between cartons")
    args = ap.parse_args()

    W, H, fps = 960, 540, args.fps
    speed = 220  # pixels per second
    rng = np.random.default_rng(0)
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    vw = cv2.VideoWriter(str(out), cv2.VideoWriter_fourcc(*"mp4v"), fps, (W, H))

    n_frames = int(args.seconds * fps)
    cartons = []
    t = 0.0
    while t < args.seconds:
        i = len(cartons)
        w, h = int(rng.integers(110, 150)), int(rng.integers(90, 120))
        cartons.append({"t0": t, "w": w, "h": h, "defect": i % 5 == 4,
                        "dy": int(rng.integers(-15, 15))})
        t += args.every

    belt_top, belt_bot = 170, 390
    for f in range(n_frames):
        now = f / fps
        img = np.full((H, W, 3), 45, np.uint8)
        cv2.rectangle(img, (0, belt_top), (W, belt_bot), (70, 70, 72), -1)
        off = int(now * speed) % 40
        for x in range(-off, W, 40):  # belt ribs, so the belt visibly moves
            cv2.line(img, (x, belt_top), (x, belt_bot), (80, 80, 84), 2)
        for c in cartons:
            x = int((now - c["t0"]) * speed) - c["w"]
            if x + c["w"] < 0 or x > W:
                continue
            y = (belt_top + belt_bot) // 2 - c["h"] // 2 + c["dy"]
            cv2.rectangle(img, (x, y), (x + c["w"], y + c["h"]), (60, 110, 170), -1)
            cv2.rectangle(img, (x, y), (x + c["w"], y + c["h"]), (40, 80, 130), 2)
            cv2.line(img, (x + c["w"] // 2, y), (x + c["w"] // 2, y + c["h"]), (150, 190, 215), 6)  # tape
            if c["defect"]:
                cv2.ellipse(img, (x + c["w"] // 3, y + c["h"] // 2), (18, 12), 20, 0, 360, (25, 40, 60), -1)
        noise = rng.normal(0, 3, img.shape).astype(np.int16)
        vw.write(np.clip(img.astype(np.int16) + noise, 0, 255).astype(np.uint8))
    vw.release()

    # ground truth: cartons whose centre passes x = W/2 before the clip ends
    crossed = [c for c in cartons if c["t0"] + (W / 2 + c["w"] / 2) / speed <= args.seconds]
    truth = {"video": out.name, "seconds": args.seconds, "fps": fps,
             "cartons_crossing_middle": len(crossed),
             "defective_crossing_middle": sum(c["defect"] for c in crossed)}
    out.with_suffix(".truth.json").write_text(json.dumps(truth, indent=2))
    print(json.dumps(truth))


if __name__ == "__main__":
    main()
