"""Steps 1 to 9 of the architecture, in one background thread: pixels in, part rows out."""
import json
import threading
import time
from pathlib import Path

import cv2

from .countline import CountLine
from .ingest import FrameSource, preprocess


class Pipeline:
    def __init__(self, cfg, perceiver, scorer, store, crops_dir, bank_lock):
        self.cfg = cfg
        self.perceiver = perceiver
        self.scorer = scorer
        self.store = store
        self.crops_dir = Path(crops_dir)
        self.crops_dir.mkdir(parents=True, exist_ok=True)
        self.bank_lock = bank_lock
        self.latest_jpeg = None
        self.status = {"fps": 0.0, "frames": 0, "tracks": 0, "countline": "ok", "error": None}
        self.cycle_id = None
        self._last_xy = {}

    def start(self):
        threading.Thread(target=self._run, daemon=True, name="pipeline").start()

    def _run(self):
        try:
            src = FrameSource(self.cfg["source"], loop=self.cfg.get("loop", True))
        except Exception as e:  # noqa: BLE001 - shown on the dashboard
            self.status["error"] = str(e)
            return
        self.cycle_id = self.store.start_cycle(str(self.cfg["source"]), json.dumps(self.cfg))
        line = None
        t0, n0 = time.monotonic(), 0
        for frame, ts in src.frames(realtime=self.cfg.get("realtime", True)):
            frame = preprocess(frame, self.cfg.get("roi"), self.cfg.get("frame_width"))
            if line is None:
                line = CountLine(self.cfg["count_line_x"], frame.shape[1])
            tracks, annotated = self.perceiver.track(frame)
            for t in tracks:
                self._on_track(t, frame, line)
            x = int(line.x)
            cv2.line(annotated, (x, 0), (x, annotated.shape[0]), (0, 255, 255), 2)
            self.latest_jpeg = cv2.imencode(".jpg", annotated, [cv2.IMWRITE_JPEG_QUALITY, 75])[1].tobytes()
            self.status["frames"] += 1
            self.status["tracks"] = len(tracks)
            if ts - t0 >= 1.0:
                self.status["fps"] = round((self.status["frames"] - n0) / (ts - t0), 1)
                t0, n0 = ts, self.status["frames"]
        self.store.end_cycle(self.cycle_id)

    def _on_track(self, t, frame, line):
        tid, xy = t["track_id"], (t["cx"], t["cy"])
        prev = self._last_xy.get(tid)
        self._last_xy[tid] = xy
        if prev is None:
            return
        try:
            hit = line.crossed(tid, prev, xy)
        except NotImplementedError as e:
            self.status["countline"] = str(e)
            return
        if not hit:
            return
        x0, y0, x1, y1 = t["box"]
        crop = frame[max(y0, 0):y1, max(x0, 0):x1]
        if crop.size == 0:
            return
        with self.bank_lock:
            score = float(self.scorer.score(crop))
        verdict = self.scorer.verdict(score)
        crop_name = None
        if verdict == "suspect":
            crop_name = f"c{self.cycle_id}_t{tid}_{int(time.time() * 1000)}.jpg"
            cv2.imwrite(str(self.crops_dir / crop_name), crop)
        self.store.add_part(self.cycle_id, tid, round(score, 4), verdict, crop_name)
