"""Draw the two zones once, on a live frame from your camera.

    python setup_zones.py

A window opens. Drag a box over the WORK zone, press ENTER.
Then drag a box over the EXIT zone, press ENTER. Done: saved to config.json.
"""
import json
from pathlib import Path

import cv2

ROOT = Path(__file__).resolve().parent
CFG = ROOT / "config.json"


def main():
    cfg = json.loads(CFG.read_text())
    src = cfg["camera"]
    cap = cv2.VideoCapture(int(src) if str(src).isdigit() else src)
    frame = None
    for _ in range(30):  # skip the first dark frames
        ok, f = cap.read()
        if ok:
            frame = f
    cap.release()
    if frame is None:
        raise SystemExit(f"Could not read from camera: {src}. Is DroidCam open on the phone?")

    fw = cfg.get("frame_width", 960)
    frame = cv2.resize(frame, (fw, int(frame.shape[0] * fw / frame.shape[1])))
    h, w = frame.shape[:2]

    names = ["work", "exit"] if cfg["count_mode"] == "crossing" else ["work"]
    for name in names:
        title = f"Drag a box over the {name.upper()} zone, then press ENTER"
        x, y, zw, zh = cv2.selectROI(title, frame, showCrosshair=False)
        cv2.destroyWindow(title)
        if zw == 0 or zh == 0:
            raise SystemExit("No box drawn. Run again.")
        cfg["zones"][name] = [round(x / w, 3), round(y / h, 3), round(zw / w, 3), round(zh / h, 3)]
        cv2.rectangle(frame, (x, y), (x + zw, y + zh), (0, 200, 255), 2)

    CFG.write_text(json.dumps(cfg, indent=2))
    print("Saved zones to config.json:", cfg["zones"])


if __name__ == "__main__":
    main()
