"""Score the counter on an Isaac run: detector + tracker + count line + anomaly score over the
whole video as fast as the GPU allows, then compare with the simulator's ground truth.

    .venv\\Scripts\\python tools\\eval_count.py data\\isaac_belt\\val_dents

Count: compared with truth.json. Dent flags: each counted carton is matched to the true carton
nearest its box on the crossing frame (frames.jsonl), then its verdict is checked against
that carton's dented flag.
"""
import argparse
import json
import sys
from pathlib import Path

import cv2

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from counter.anomaly import AnomalyScorer, Embedder, MemoryBank  # noqa: E402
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
    frames_truth = [json.loads(l) for l in open(run / "frames.jsonl")]

    p = Perceiver(str(ROOT / cfg["yolo_weights"]), 0, cfg["yolo_conf"])
    bank = MemoryBank(ROOT / "data" / "memory_bank.npy", "cuda")
    scorer = AnomalyScorer(Embedder("cuda"), bank, cfg["anomaly_threshold"])
    cap = cv2.VideoCapture(str(run / "belt.mp4"))
    line, last, frames, ids = None, {}, 0, set()
    parts = []  # (verdict, score, true_dented or None)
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
                x0, y0, x1, y1 = t["box"]
                s = scorer.score(frame[max(y0, 0):y1, max(x0, 0):x1])
                boxes = frames_truth[frames]["boxes"] if frames < len(frames_truth) else []
                near = min(boxes, key=lambda b: abs((b["xyxy"][0] + b["xyxy"][2]) / 2 - xy[0]), default=None)
                parts.append((scorer.verdict(s), s, near["dented"] if near else None))
            last[tid] = xy
        frames += 1

    want = truth["cartons_crossing_middle"]
    print(f"run {run.name}: {frames} frames, {len(ids)} track IDs, bank {len(bank)} patches, "
          f"threshold {cfg['anomaly_threshold']}")
    print(f"COUNT   counted {len(parts)} | truth {want} | error {len(parts) - want:+d}")
    dent_flagged = sum(1 for v, _, d in parts if d and v == "suspect")
    dent_total = sum(1 for _, _, d in parts if d)
    false_alarm = sum(1 for v, _, d in parts if d is False and v == "suspect")
    good_total = sum(1 for _, _, d in parts if d is False)
    print(f"DENTS   flagged {dent_flagged} of {dent_total} dented "
          f"(truth.json says {truth['dented_crossing_middle']}) | false alarms {false_alarm} of {good_total} good")
    g = sorted(round(s, 2) for _, s, d in parts if d is False)
    b = sorted(round(s, 2) for _, s, d in parts if d)
    print(f"scores  good: min {g[0] if g else '-'} max {g[-1] if g else '-'} | dented: min {b[0] if b else '-'} max {b[-1] if b else '-'}")


if __name__ == "__main__":
    main()
