"""Start the SentOwl edge box on this PC.

    python run.py            real camera (DroidCam) + Arduino from config.json
    python run.py --demo     pretend camera + pretend machine, no hardware needed

Then open http://localhost:8000 for the floor TV screen.
"""
import argparse
import json
import threading
from pathlib import Path

import uvicorn

from sentowl.api import build_app
from sentowl.engine import Station
from sentowl.machine import ArduinoLink, NoMachine
from sentowl.store import Store

ROOT = Path(__file__).resolve().parent


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default=str(ROOT / "config.json"))
    ap.add_argument("--demo", action="store_true", help="no camera or Arduino needed")
    args = ap.parse_args()

    cfg = json.loads(Path(args.config).read_text())
    (ROOT / "data" / "clips").mkdir(parents=True, exist_ok=True)
    store = Store(ROOT / "data" / "sentowl.db")

    source = None
    if args.demo:
        from sentowl.fake import FakeStation
        source = FakeStation()
        machine = source
        cfg["zones"] = {"work": [0.20, 0.38, 0.27, 0.16], "exit": [0.50, 0.66, 0.26, 0.20]}
        cfg["count_mode"] = "crossing"
    elif cfg.get("serial_port"):
        machine = ArduinoLink(cfg["serial_port"])
        print(f"[machine] Arduino on {cfg['serial_port']}")
    else:
        machine = NoMachine()
        print("[machine] no serial_port in config.json, so no true count and no buttons")

    station = Station(cfg, ROOT, store, machine, source)
    threading.Thread(target=station.run_forever, daemon=True).start()
    store.add(station.name, "boot", {"demo": args.demo})

    print(f"\n  SentOwl is running. Open http://localhost:{cfg['api_port']}\n")
    uvicorn.run(build_app([station], store, ROOT), host="0.0.0.0",
                port=cfg["api_port"], log_level="warning")


if __name__ == "__main__":
    main()
