"""Boxes: YOLO Detector + ByteTrack Tracker (both inside one Ultralytics call).

Ultralytics changed its default tracker in Dec 2026, so ByteTrack is named explicitly.
Checked: https://docs.ultralytics.com/modes/track (2026-12-20).
"""
from ultralytics import YOLO


class Perceiver:
    def __init__(self, weights="yolo26n.pt", device=0, conf=0.25, classes=None):
        self.model = YOLO(weights)
        self.device = device
        self.conf = conf
        self.classes = classes

    def track(self, frame):
        """Return (tracks, annotated_frame). tracks = [{track_id, box, cx, cy, conf, cls}]."""
        r = self.model.track(frame, persist=True, tracker="bytetrack.yaml",
                             device=self.device, conf=self.conf, classes=self.classes,
                             verbose=False)[0]
        tracks = []
        if r.boxes is not None and r.boxes.id is not None:
            for box, tid, conf, cls in zip(r.boxes.xyxy.tolist(), r.boxes.id.int().tolist(),
                                           r.boxes.conf.tolist(), r.boxes.cls.int().tolist()):
                x0, y0, x1, y1 = box
                tracks.append({"track_id": tid, "box": [int(v) for v in box],
                               "cx": (x0 + x1) / 2, "cy": (y0 + y1) / 2,
                               "conf": round(conf, 3), "cls": r.names[cls]})
        return tracks, r.plot()
