"""Score the counter on an Isaac run: run detector + tracker + count line over the whole
video as fast as the GPU allows, then compare with the simulator's truth.json.

    .venv\\Scripts\\python tools\\eval_count.py data\\isaac_belt\\val_s2
"""
import argparse
import json
import sys
from pathlib import Path

import cv2

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from counter.countline import CountLine  # noqa: E402
from counter.perceive import Perceiver  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("run_dir")
    ap.add_argument("--config", default=ROOT / "config.json")
    a = ap.parse_args()
    cfg = json.loads(Path(a.config).read_text())
    run = Path(a.run_dir)
    if not run.is_absolute():
        run = ROOT / run
    truth = json.loads((run / "truth.json").read_text())

    p = Perceiver(str(ROOT / cfg["yolo_weights"]), 0, cfg["yolo_conf"])
    cap = cv2.VideoCapture(str(run / "belt.mp4"))
    line, last, count, frames, ids = None, {}, 0, 0, set()
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        if line is None:
            line = CountLine(cfg["count_line_x"], frame.shape[1])
        tracks, _ = p.track(frame)
        for t in tracks:
            tid, xy = t["track_id"], (t["cx"], t["cy"])
            ids.add(tid)
            if tid in last and line.crossed(tid, last[tid], xy):
                count += 1
            last[tid] = xy
        frames += 1

    want = truth["cartons_crossing_middle"]
    print(f"run {run.name}: {frames} frames, {len(ids)} track IDs")
    print(f"counted {count} | truth {want} | error {count - want:+d}")


if __name__ == "__main__":
    main()
