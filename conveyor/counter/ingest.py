"""Boxes: Frame ingest + Preprocess.

Step 1 reads a video file. Step 2 swaps only this file for an RTSP/USB source.
"""
import time

import cv2


class FrameSource:
    def __init__(self, source, loop=True):
        self.source = source
        self.loop = loop
        self.cap = cv2.VideoCapture(source)
        if not self.cap.isOpened():
            raise RuntimeError(f"cannot open video source: {source}")
        self.fps = self.cap.get(cv2.CAP_PROP_FPS) or 30.0

    def frames(self, realtime=True):
        """Yield (frame_bgr, monotonic_ts). Plays at source fps when realtime=True."""
        period = 1.0 / self.fps
        nxt = time.monotonic()
        while True:
            ok, frame = self.cap.read()
            if not ok:
                if not self.loop:
                    return
                self.cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                continue
            yield frame, time.monotonic()
            if realtime:
                nxt += period
                delay = nxt - time.monotonic()
                if delay > 0:
                    time.sleep(delay)
                else:
                    nxt = time.monotonic()


def preprocess(frame, roi=None, width=None):
    """Crop to the conveyor area (roi = [x, y, w, h] as 0..1 fractions), then resize."""
    if roi:
        h, w = frame.shape[:2]
        x0, y0 = int(roi[0] * w), int(roi[1] * h)
        x1, y1 = int((roi[0] + roi[2]) * w), int((roi[1] + roi[3]) * h)
        frame = frame[y0:y1, x0:x1]
    if width and frame.shape[1] != width:
        scale = width / frame.shape[1]
        frame = cv2.resize(frame, (width, int(frame.shape[0] * scale)))
    return frame
