"""Start the conveyor counter: pipeline thread + FastAPI on the LAN.

    python run.py                      uses config.json
    python run.py --source data\\my.mp4
"""
import argparse
import json
import threading
from pathlib import Path

import torch
import uvicorn

from counter.anomaly import AnomalyScorer, Embedder, MemoryBank
from counter.api import build_app
from counter.perceive import Perceiver
from counter.pipeline import Pipeline
from counter.store import Store
from counter.updater import Updater

ROOT = Path(__file__).parent


def resolve_source(src):
    """Accept a path relative to where you are, to krux-lab, or to this folder."""
    if str(src).isdigit() or "://" in str(src):
        return src  # camera index or stream URL
    for p in (Path(src), ROOT.parent / src, ROOT / src):
        if p.is_dir() and (p / "images").is_dir():  # an Isaac run folder: read its frames directly
            return str((p / "images" / "%06d.jpg").resolve())
        if p.exists():
            return str(p.resolve())
    raise SystemExit(f"video not found: {src}  (looked in {Path.cwd()}, {ROOT.parent} and {ROOT})")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default=ROOT / "config.json")
    ap.add_argument("--source")
    ap.add_argument("--port", type=int)
    ap.add_argument("--data", help="folder for the database, crops and bank (default: conveyor\\data)")
    args = ap.parse_args()
    cfg = json.loads(Path(args.config).read_text())
    if args.source:
        cfg["source"] = args.source
    cfg["source"] = resolve_source(cfg["source"])
    if args.port:
        cfg["api_port"] = args.port

    if not torch.cuda.is_available():
        raise SystemExit("CUDA not available: run tools\\smoke_gpu.py to see why")
    data = Path(args.data) if args.data else ROOT / "data"
    crops = data / "crops"
    crops.mkdir(parents=True, exist_ok=True)

    store = Store(data / "counter.db")
    embedder = Embedder("cuda")
    bank = MemoryBank(data / "memory_bank.npy", "cuda")
    if len(bank) == 0 and cfg.get("seed_good_dir"):
        print("seeded bank with", bank.seed_from_folder(ROOT / cfg["seed_good_dir"], embedder), "images")
        bank.save()
    bank_lock = threading.Lock()
    scorer = AnomalyScorer(embedder, bank, cfg["anomaly_threshold"])
    weights = ROOT / cfg["yolo_weights"]  # keep weights in this folder, wherever you run from
    perceiver = Perceiver(str(weights) if weights.exists() else cfg["yolo_weights"], 0, cfg["yolo_conf"], cfg.get("yolo_classes"))
    pipeline = Pipeline(cfg, perceiver, scorer, store, crops, bank_lock)
    updater = Updater(embedder, bank, bank_lock)
    pipeline.start()

    app = build_app(pipeline, store, updater, ROOT, crops)
    print(f"dashboard: http://localhost:{cfg['api_port']}   phone: http://<this PC's IP>:{cfg['api_port']}/review")
    uvicorn.run(app, host="0.0.0.0", port=cfg["api_port"], log_level="warning")


if __name__ == "__main__":
    main()
