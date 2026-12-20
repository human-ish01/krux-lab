"""Box: Model updater. Steps 15 to 17: a "not a defect" answer widens what counts as normal.

Runs in its own thread so the API answers the phone at once (204) and the GPU work
happens after.
"""
import queue
import threading

import cv2


class Updater:
    def __init__(self, embedder, bank, lock):
        self.embedder = embedder
        self.bank = bank
        self.lock = lock            # shared with the pipeline so the bank never changes mid-score
        self.q = queue.Queue()
        threading.Thread(target=self._loop, daemon=True, name="updater").start()

    def enqueue(self, crop_path):
        self.q.put(crop_path)

    def _loop(self):
        while True:
            path = self.q.get()
            img = cv2.imread(str(path))
            if img is None:
                continue
            vec = self.embedder(img)
            with self.lock:
                self.bank.append(vec)
                self.bank.save()
