"""Blur faces before any frame is shown, saved or sent to the AI.

Counting uses the raw frame in memory only. Everything that leaves the
counting loop goes through FaceBlur.apply() first.
"""
from pathlib import Path
import urllib.request

import cv2
import numpy as np

YUNET_FILE = "face_detection_yunet_2023mar.onnx"
YUNET_URL = ("https://github.com/opencv/opencv_zoo/raw/main/models/"
             "face_detection_yunet/" + YUNET_FILE)


def _try_download(path: Path) -> bool:
    try:
        print(f"[privacy] downloading face model to {path} ...")
        path.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(YUNET_URL, path)
        return path.stat().st_size > 100_000  # a real model, not an error page
    except Exception as e:  # no internet is fine, we fall back below
        print(f"[privacy] could not download face model: {e}")
        return False


class FaceBlur:
    """Finds faces with OpenCV's YuNet model and blurs them.

    If no face model can be loaded, it pixelates the WHOLE frame, so a
    face can never slip through by accident. The log says how to fix it.
    """

    def __init__(self, models_dir: Path, enabled: bool = True):
        self.enabled = enabled
        self.mode = "off"
        self.detector = None
        self.cascade = None
        self._boxes = []
        self._frame_no = 0
        if not enabled:
            return

        model = models_dir / YUNET_FILE
        if (model.exists() and model.stat().st_size > 100_000) or _try_download(model):
            try:
                self.detector = cv2.FaceDetectorYN.create(str(model), "", (320, 320), 0.7)
                self.mode = "yunet"
            except Exception as e:
                print(f"[privacy] YuNet failed to load: {e}")

        if self.detector is None:
            haar_dir = getattr(getattr(cv2, "data", None), "haarcascades", "")
            haar = Path(haar_dir) / "haarcascade_frontalface_default.xml"
            if haar_dir and haar.exists():
                self.cascade = cv2.CascadeClassifier(str(haar))
                self.mode = "haar"

        if self.mode == "off":
            self.mode = "pixelate_all"
            print("[privacy] WARNING: no face model found, so every saved or shown frame "
                  "is pixelated. Put " + YUNET_FILE + " in the models folder to fix this.")
        else:
            print(f"[privacy] face blur ready ({self.mode})")

    def _find_faces(self, frame):
        h, w = frame.shape[:2]
        if self.detector is not None:
            self.detector.setInputSize((w, h))
            _, faces = self.detector.detect(frame)
            if faces is None:
                return []
            return [tuple(int(v) for v in f[:4]) for f in faces]
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        return [tuple(b) for b in self.cascade.detectMultiScale(gray, 1.1, 5, minSize=(30, 30))]

    def apply(self, frame):
        """Return a copy of frame with faces blurred."""
        if not self.enabled:
            return frame
        out = frame.copy()
        if self.mode == "pixelate_all":
            h, w = out.shape[:2]
            small = cv2.resize(out, (max(1, w // 24), max(1, h // 24)))
            return cv2.resize(small, (w, h), interpolation=cv2.INTER_NEAREST)

        # Face search is the slow part, so do it every 3rd frame and reuse boxes.
        if self._frame_no % 3 == 0:
            self._boxes = self._find_faces(frame)
        self._frame_no += 1

        H, W = out.shape[:2]
        for (x, y, w, h) in self._boxes:
            pad = int(0.25 * max(w, h))  # a bit bigger than the face
            x0, y0 = max(0, x - pad), max(0, y - pad)
            x1, y1 = min(W, x + w + pad), min(H, y + h + pad)
            if x1 > x0 and y1 > y0:
                roi = out[y0:y1, x0:x1]
                k = max(31, (min(roi.shape[:2]) // 2) | 1)
                out[y0:y1, x0:x1] = cv2.GaussianBlur(roi, (k, k), 0)
        return out
