"""Fill the 'normal' bank from good cartons in an Isaac training run, and pick the threshold.

Only the training run is used here. Cartons are split by ID:
  - even IDs, good ones  -> their patches go into the bank
  - odd IDs, good ones   -> scored against the bank to see how far "normal" can drift;
                            the threshold sits just above the worst of them
  - dented ones          -> scored for information only (never used to set anything)

    .venv\\Scripts\\python tools\\build_bank.py data\\isaac_belt\\train_s1
Writes data\\memory_bank.npy and prints the threshold to put in config.json.
"""
import argparse
import json
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from counter.anomaly import AnomalyScorer, Embedder, MemoryBank  # noqa: E402


def crossing_crops(run, max_per_carton=3, band=60):
    """Ground-truth crops of each carton while it is near the middle (where the counter crops it)."""
    out = {}
    for line in open(run / "frames.jsonl"):
        f = json.loads(line)
        for b in f["boxes"]:
            cid = b["carton_id"]
            if cid is None:
                continue
            x0, y0, x1, y1 = (int(v) for v in b["xyxy"])
            if abs((x0 + x1) / 2 - 480) > band or len(out.get(cid, {}).get("frames", [])) >= max_per_carton:
                continue
            e = out.setdefault(cid, {"dented": b["dented"], "frames": []})
            e["frames"].append((f["frame"], (x0, y0, x1, y1)))
    return out


def load_crop(run, frame, box):
    img = cv2.imread(str(run / "images" / f"{frame:06d}.jpg"))
    x0, y0, x1, y1 = box
    return img[max(y0, 0):y1, max(x0, 0):x1]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("run_dir")
    ap.add_argument("--margin", type=float, default=1.10, help="threshold = margin x worst good score")
    a = ap.parse_args()
    run = Path(a.run_dir)
    if not run.is_absolute():
        run = ROOT / run

    cartons = crossing_crops(run)
    emb = Embedder("cuda")
    bank_path = ROOT / "data" / "memory_bank.npy"
    bank = MemoryBank(bank_path.with_suffix(".building.npy"), "cuda")
    n_bank = 0
    for cid, c in cartons.items():
        if cid % 2 == 0 and not c["dented"]:
            for frame, box in c["frames"]:
                bank.append(emb(load_crop(run, frame, box)))
                n_bank += 1
    scorer = AnomalyScorer(emb, bank, threshold=0)

    good, dented = [], []
    for cid, c in cartons.items():
        if cid % 2 == 1 or c["dented"]:
            s = max(scorer.score(load_crop(run, f, b)) for f, b in c["frames"])
            (dented if c["dented"] else good).append(s)

    thr = max(good) * a.margin
    bank.path = bank_path
    bank.save()
    print(f"bank: {n_bank} crops from {sum(1 for k, c in cartons.items() if k % 2 == 0 and not c['dented'])} good cartons"
          f" -> {len(bank)} patches -> {bank_path}")
    print(f"held-back good cartons ({len(good)}): score min {min(good):.3f} median {np.median(good):.3f} max {max(good):.3f}")
    if dented:
        print(f"dented cartons ({len(dented)}), for information: min {min(dented):.3f} median {np.median(dented):.3f}"
              f" max {max(dented):.3f}")
    print(f"threshold = {a.margin} x worst good = {thr:.3f}   -> put in config.json as anomaly_threshold")


if __name__ == "__main__":
    main()
