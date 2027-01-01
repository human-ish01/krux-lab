"""A pretend camera + machine, so you can run SentOwl with no hardware.

python run.py --demo

It draws a little press that pushes a cap into a tray every 6 seconds,
and obeys the same R / S / F / N commands as the real Arduino.
"""
import time

import cv2
import numpy as np


class FakeStation:
    W, H = 960, 540

    def __init__(self, cycle_s=6.0):
        self.normal = cycle_s
        self.cycle_s = cycle_s
        self.running = True
        self.true_cycles = 0
        self.state = "RUN"
        self.on_cycle = None
        self._next = time.time() + cycle_s
        self._push_t = None
        self.rng = np.random.default_rng(0)

    # same interface as ArduinoLink
    def send(self, cmd):
        c = cmd.upper()[:1]
        if c == "R":
            self.running, self.state = True, "RUN"
            self._next = time.time() + self.cycle_s
        elif c == "S":
            self.running, self.state = False, "STOP"
        elif c == "F":
            self.cycle_s = self.normal * 2
        elif c == "N":
            self.cycle_s = self.normal

    # same interface as cv2.VideoCapture
    def isOpened(self):
        return True

    def release(self):
        pass

    def read(self):
        time.sleep(1 / 20)  # about 20 frames a second
        now = time.time()
        if self.running and now >= self._next:
            self._push_t = now
            self._next = now + self.cycle_s
            self.true_cycles += 1
            if self.on_cycle:
                self.on_cycle()

        W, H = self.W, self.H
        img = np.full((H, W, 3), (58, 62, 66), np.uint8)
        # bench, ledge, tray
        cv2.rectangle(img, (0, int(H * .86)), (W, H), (40, 44, 48), -1)
        cv2.rectangle(img, (int(W * .22), int(H * .48)), (int(W * .46), int(H * .52)), (120, 120, 120), -1)
        cv2.rectangle(img, (int(W * .52), int(H * .74)), (int(W * .74), int(H * .84)), (90, 130, 160), -1)
        # stack light
        light = (60, 200, 60) if self.running and self.state == "RUN" else (60, 60, 220)
        if not self.running and int(now * 2.5) % 2:
            light = (40, 40, 40)
        cv2.circle(img, (int(W * .08), int(H * .15)), 18, light, -1)
        # material waiting on the ledge (gone when stopped, like "material ran out")
        if self.running:
            for i in range(3):
                cv2.circle(img, (int(W * (.27 + i * .045)), int(H * .455)), 12, (30, 170, 230), -1)

        # arm + falling cap during a push (0.9 s)
        k = None if self._push_t is None else (now - self._push_t) / 0.9
        arm_x = int(W * .22)
        if k is not None and 0 <= k <= 1:
            swing = np.sin(np.pi * min(1, k * 1.6))
            arm_x = int(W * (.22 + .2 * swing))
            fall = max(0.0, (k - 0.3) / 0.7)
            cx = int(W * (.45 + .17 * fall))
            cy = int(H * (.45 + .33 * fall * fall))
            cv2.circle(img, (cx, cy), 12, (30, 170, 230), -1)
        cv2.rectangle(img, (arm_x - 60, int(H * .40)), (arm_x, int(H * .47)), (200, 200, 200), -1)

        noise = self.rng.integers(-6, 7, img.shape, dtype=np.int16)
        img = np.clip(img.astype(np.int16) + noise, 0, 255).astype(np.uint8)
        cv2.putText(img, "DEMO MODE (no camera)", (20, H - 20),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.6, (200, 200, 200), 1)
        return True, img
