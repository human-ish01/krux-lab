"""Stitch an Isaac belt run's images into belt.mp4 (Isaac's own OpenCV can't write video).

    .venv\\Scripts\\python tools\\frames_to_video.py data\\isaac_belt\\val_s2
    .venv\\Scripts\\python tools\\frames_to_video.py --all
"""
import argparse
import json
from pathlib import Path

import cv2

ROOT = Path(__file__).resolve().parents[1]


def stitch(run_dir):
    run_dir = Path(run_dir)
    frames = sorted((run_dir / "images").glob("*.jpg"))
    if not frames:
        print(f"skip {run_dir}: no images")
        return
    truth = run_dir / "truth.json"
    fps = json.loads(truth.read_text()).get("fps", 15) if truth.exists() else 15
    first = cv2.imread(str(frames[0]))
    h, w = first.shape[:2]
    out = run_dir / "belt.mp4"
    vw = cv2.VideoWriter(str(out), cv2.VideoWriter_fourcc(*"mp4v"), fps, (w, h))
    if not vw.isOpened():
        raise SystemExit("this OpenCV cannot write mp4")
    for f in frames:
        vw.write(cv2.imread(str(f)))
    vw.release()
    print(f"{out}  ({len(frames)} frames, {fps} fps)")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("run_dir", nargs="?")
    ap.add_argument("--all", action="store_true")
    a = ap.parse_args()
    dirs = sorted(p for p in (ROOT / "data" / "isaac_belt").iterdir() if p.is_dir()) if a.all else [a.run_dir]
    for d in dirs:
        stitch(d)
