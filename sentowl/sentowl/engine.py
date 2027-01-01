"""The edge box loop: camera -> motion -> count -> status -> alerts.

This is what would run on the Jetson. Here your PC plays the Jetson.
"""
import collections
import threading
import time
from pathlib import Path

import cv2
import numpy as np

from .counter import Counter, MotionMeter, StatusTracker, zone_px
from .privacy import FaceBlur
from .why import ask_why

COLORS = {"work": (0, 200, 255), "exit": (255, 160, 0)}


def open_camera(src):
    if isinstance(src, str) and src.isdigit():
        src = int(src)
    return cv2.VideoCapture(src)


class Station:
    def __init__(self, cfg, root: Path, store, machine, source=None):
        self.cfg = cfg
        self.root = root
        self.store = store
        self.machine = machine
        self.name = cfg["station_name"]
        self.source = source  # FakeStation in demo mode, else None -> real camera
        self.blur = FaceBlur(root / "models", cfg.get("face_blur", True))
        self.meter = MotionMeter()
        self.counter = Counter(cfg["count_mode"], cfg["parts_per_cycle"], cfg["motion_threshold"],
                               cfg["crossing_window_s"], cfg["min_gap_s"])
        self.tracker = StatusTracker(cfg.get("ideal_cycle_s"), cfg["learn_cycles"],
                                     cfg["yellow_after"], cfg["red_after"])
        self.lock = threading.Lock()
        self.status = "starting"
        self.motion = {}
        self.latest_jpeg = None
        self.buffer = collections.deque()  # (t, blurred jpeg) for the last clip_seconds
        self.stop_started = None
        self.stop_event_id = None
        self.last_reason = None
        self.fps = 0.0
        self.camera_ok = False
        (root / "data" / "clips").mkdir(parents=True, exist_ok=True)

    # ---------------------------------------------------------------- public
    def snapshot(self):
        with self.lock:
            ideal = self.tracker.ideal_cycle_s
            recent = self.tracker.recent_cycle_s()
            truth = self.machine.true_cycles
            camera_parts = self.counter.count
            truth_parts = None if truth is None else truth * self.cfg["parts_per_cycle"]
            return {
                "station": self.name,
                "status": self.status,
                "count": camera_parts,
                "true_count": truth_parts,
                "ideal_cycle_s": round(ideal, 2) if ideal else None,
                "recent_cycle_s": round(recent, 2) if recent else None,
                "seconds_since_last_part": None if self.counter.last_count_t is None
                else round(time.time() - self.counter.last_count_t, 1),
                "stopped_for_s": None if self.stop_started is None
                else round(time.time() - self.stop_started, 1),
                "last_reason": self.last_reason,
                "machine_state": self.machine.state,
                "camera_ok": self.camera_ok,
                "fps": round(self.fps, 1),
                "count_mode": self.cfg["count_mode"],
                "face_blur": self.blur.mode,
                "motion": {k: round(v, 3) for k, v in self.motion.items()},
            }

    def run_forever(self):
        while True:
            cap = self.source or open_camera(self.cfg["camera"])
            if not cap.isOpened():
                self.camera_ok = False
                print(f"[camera] cannot open {self.cfg['camera']}, retrying in 3 s")
                time.sleep(3)
                continue
            self._loop(cap)
            cap.release()
            time.sleep(1)

    # --------------------------------------------------------------- internals
    def _loop(self, cap):
        last_tick, frames = time.time(), 0
        last_buffer_t = 0
        while True:
            ok, frame = cap.read()
            if not ok or frame is None:
                self.camera_ok = False
                print("[camera] lost the video, reconnecting")
                return
            self.camera_ok = True
            t = time.time()
            fw = self.cfg.get("frame_width", 960)
            if frame.shape[1] != fw:
                frame = cv2.resize(frame, (fw, int(frame.shape[0] * fw / frame.shape[1])))

            # 1) count from the RAW frame (it never leaves memory)
            motion = self.meter.measure(frame, self.cfg["zones"])
            with self.lock:
                self.motion = motion
                added = self.counter.update(t, motion)
                if added:
                    self.tracker.on_count(t)
                status = self.tracker.status(t)
            if added:
                self.store.add(self.name, "part", {"added": added, "total": self.counter.count,
                                                   "cycle_s": self.tracker.cycle_times[-1]
                                                   if self.tracker.cycle_times else None}, ts=t)
            self._on_status(status, t)

            # 2) everything we show or keep is face-blurred first
            shown = self.blur.apply(frame)
            self._draw(shown, status)
            jpeg = cv2.imencode(".jpg", shown, [cv2.IMWRITE_JPEG_QUALITY, 75])[1].tobytes()
            with self.lock:
                self.latest_jpeg = jpeg
                if t - last_buffer_t >= 0.2:  # keep 5 frames a second for clips
                    self.buffer.append((t, jpeg))
                    last_buffer_t = t
                while self.buffer and t - self.buffer[0][0] > self.cfg["clip_seconds"]:
                    self.buffer.popleft()

            frames += 1
            if t - last_tick >= 1:
                self.fps, frames, last_tick = frames / (t - last_tick), 0, t

    def _on_status(self, status, t):
        prev = self.status
        if status == prev:
            return
        with self.lock:
            self.status = status
        self.store.add(self.name, "status", {"from": prev, "to": status}, ts=t)
        print(f"[status] {self.name}: {prev} -> {status}")

        if status == "red" and self.stop_started is None:
            self.stop_started = t
            with self.lock:
                frames = list(self.buffer)
            self.stop_event_id = self.store.add(self.name, "stopped", {"reason": "checking..."}, ts=t)
            with self.lock:
                self.last_reason = {"reason": "checking...", "detail": ""}
            threading.Thread(target=self._explain, args=(self.stop_event_id, frames, t),
                             daemon=True).start()
        elif status in ("green", "yellow") and self.stop_started is not None:
            down = t - self.stop_started
            self.store.add(self.name, "resumed", {"downtime_s": round(down, 1)}, ts=t)
            self.stop_started = None

    def _explain(self, event_id, frames, t):
        """Save the clip, pick 3 frames, ask the AI why. Runs in the background."""
        stamp = time.strftime("%Y%m%d-%H%M%S", time.localtime(t))
        clip_path = self.root / "data" / "clips" / f"{stamp}.mp4"
        picked = []
        if frames:
            imgs = [cv2.imdecode(np.frombuffer(j, np.uint8), cv2.IMREAD_COLOR)
                    for _, j in frames]
            h, w = imgs[0].shape[:2]
            vw = cv2.VideoWriter(str(clip_path), cv2.VideoWriter_fourcc(*"mp4v"), 5, (w, h))
            for im in imgs:
                vw.write(im)
            vw.release()
            n = len(frames)
            picked = [frames[i][1] for i in sorted({0, n // 2, n - 1})]
            for i, j in enumerate(picked):
                (clip_path.parent / f"{stamp}-{i}.jpg").write_bytes(j)
        answer = ask_why(self.cfg["why"], picked)
        answer["clip"] = f"/clips/{clip_path.name}" if frames else None
        answer["frames"] = [f"/clips/{stamp}-{i}.jpg" for i in range(len(picked))]
        self.store.update_data(event_id, answer)
        with self.lock:
            self.last_reason = answer
        print(f"[why] {self.name}: {answer['reason']} - {answer.get('detail', '')}")

    def _draw(self, img, status):
        h, w = img.shape[:2]
        for name, zone in self.cfg["zones"].items():
            x, y, zw, zh = zone_px(zone, w, h)
            on = self.motion.get(name, 0) > self.cfg["motion_threshold"]
            cv2.rectangle(img, (x, y), (x + zw, y + zh), COLORS.get(name, (255, 255, 255)),
                          4 if on else 2)
            cv2.putText(img, name.upper(), (x + 6, y + 22), cv2.FONT_HERSHEY_SIMPLEX, 0.6,
                        COLORS.get(name, (255, 255, 255)), 2)
