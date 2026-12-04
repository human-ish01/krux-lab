r"""Spin arrow: spin the phone flat on the table, an arrow on the PC turns with it.

The phone runs phyphox "Gyroscope (Rotation Rate)" with remote access on.
The gyroscope reports turning speed (rad/s). Adding speed x time over and over
gives the angle turned. This program fetches every new reading since the last
request, so no readings are skipped.

Run:  .\.venv\Scripts\python.exe rungs\00-phone-senses\spin_arrow.py
Keys: Space = set the arrow back to 0   Esc or Q = quit
Options: --phone http://IP:PORT
         --seconds N   quit after N s and print the angle every 30 s (drift test)
"""

import argparse
import math
import threading
import time

import pygame
import requests

W, H = 700, 700


class Gyro:
    """Fetches all new gyroscope readings in the background and adds them up."""

    def __init__(self, base):
        self.base = base.rstrip("/")
        self.angle = 0.0          # radians turned around z since start or last reset
        self.rate = 0.0           # latest turning speed, rad/s
        self.last_t = None        # phone time of the last reading used
        self.samples = 0
        self.error = "connecting..."
        self.lock = threading.Lock()
        self.running = True
        threading.Thread(target=self._loop, daemon=True).start()

    def reset(self):
        with self.lock:
            self.angle = 0.0

    def _loop(self):
        s = requests.Session()
        prev_rate = None
        while self.running:
            try:
                if self.last_t is None:
                    url = self.base + "/get?gyrZ&gyr_time"
                else:
                    # Ask only for readings newer than the last one we used.
                    t = self.last_t
                    url = f"{self.base}/get?gyr_time={t}&gyrZ={t}|gyr_time"
                d = s.get(url, timeout=1.0).json()
                buf = d.get("buffer", {})
                if "gyrZ" not in buf:
                    self.error = 'open "Gyroscope (Rotation Rate)" in phyphox'
                    time.sleep(0.5)
                    continue
                if not d.get("status", {}).get("measuring", False):
                    self.error = "not measuring: starting phyphox..."
                    s.get(self.base + "/control?cmd=start", timeout=1.0)
                    time.sleep(0.3)
                    continue
                zs, ts = buf["gyrZ"]["buffer"], buf["gyr_time"]["buffer"]
                with self.lock:
                    for z, t in zip(zs, ts):
                        if z is None or t is None:
                            continue
                        if self.last_t is not None and t > self.last_t and prev_rate is not None:
                            # Trapezoid: average of the two speeds x the time between them.
                            self.angle += 0.5 * (z + prev_rate) * (t - self.last_t)
                        if self.last_t is None or t > self.last_t:
                            self.last_t, prev_rate = t, z
                            self.rate = z
                            self.samples += 1
                self.error = ""
                time.sleep(0.02)
            except Exception as e:
                self.error = "cannot reach phone: " + type(e).__name__
                time.sleep(0.5)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--phone", default="http://192.168.0.108:8080")
    ap.add_argument("--seconds", type=float, default=0)
    args = ap.parse_args()

    gyro = Gyro(args.phone)
    pygame.init()
    screen = pygame.display.set_mode((W, H))
    pygame.display.set_caption("Spin arrow")
    font = pygame.font.SysFont("consolas", 18)
    clock = pygame.time.Clock()
    t0 = time.time()
    next_print = 30

    while True:
        clock.tick(60)
        for ev in pygame.event.get():
            if ev.type == pygame.QUIT or (ev.type == pygame.KEYDOWN and ev.key in (pygame.K_ESCAPE, pygame.K_q)):
                gyro.running = False
                pygame.quit()
                print(f"final angle {math.degrees(gyro.angle):+.3f} deg, readings used {gyro.samples}")
                return
            if ev.type == pygame.KEYDOWN and ev.key == pygame.K_SPACE:
                gyro.reset()

        with gyro.lock:
            ang = gyro.angle
        deg = math.degrees(ang)

        screen.fill((24, 24, 28))
        cx, cy, r = W / 2, H / 2 + 30, 250
        pygame.draw.circle(screen, (60, 60, 70), (cx, cy), r, 2)
        pygame.draw.line(screen, (90, 90, 100), (cx, cy - r), (cx, cy - r + 20), 3)
        # Phone turning anticlockwise (seen from above) gives a positive z speed.
        tip = (cx - r * 0.9 * math.sin(ang), cy - r * 0.9 * math.cos(ang))
        pygame.draw.line(screen, (240, 170, 60), (cx, cy), tip, 8)
        pygame.draw.circle(screen, (240, 170, 60), (int(tip[0]), int(tip[1])), 12)

        lines = [
            f"angle {deg:+9.3f} deg     speed {math.degrees(gyro.rate):+8.3f} deg/s",
            f"readings used {gyro.samples}     running {time.time() - t0:6.0f} s   (Space = zero)",
        ]
        if gyro.error:
            lines.append("! " + gyro.error)
        for i, s in enumerate(lines):
            col = (255, 120, 120) if s.startswith("!") else (200, 200, 210)
            screen.blit(font.render(s, True, col), (12, 10 + i * 22))
        pygame.display.flip()

        el = time.time() - t0
        if args.seconds:
            if el >= next_print:
                print(f"{next_print:4.0f} s  angle {deg:+.3f} deg  readings {gyro.samples}", flush=True)
                next_print += 30
            if el >= args.seconds:
                gyro.running = False
                pygame.quit()
                print(f"final angle {deg:+.3f} deg, readings used {gyro.samples}")
                return


if __name__ == "__main__":
    main()
