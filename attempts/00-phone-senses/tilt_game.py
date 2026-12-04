r"""Tilt game: tilt the phone, a ball rolls around a window on the PC.

The phone runs phyphox "Acceleration with g" with remote access on and the
measurement playing. This program asks the phone for its latest x and y
acceleration many times a second and uses them as the slope of a tray.

Run:  .\.venv\Scripts\python.exe rungs\00-phone-senses\tilt_game.py
Keys: Space = call this position "level"   R = ball back to centre
      Esc or Q = quit
Options: --phone http://IP:PORT   --seconds N (quit after N s)   --demo (fake phone)
"""

import argparse
import math
import threading
import time

import pygame
import requests

W, H = 900, 600
BALL_R = 18
GAIN = 60.0       # how strongly tilt pushes the ball (pixels/s^2 per m/s^2)
FRICTION = 0.6    # fraction of speed lost per second
BOUNCE = 0.5      # fraction of speed kept after hitting a wall


class Phone:
    """Keeps asking the phone for the newest acceleration in a background thread."""

    def __init__(self, base, demo=False):
        self.base = base.rstrip("/")
        self.demo = demo
        self.x = self.y = self.z = 0.0
        self.ok = False
        self.measuring = False
        self.error = "connecting..."
        self.replies = 0
        self.last_wait_ms = 0.0
        self.running = True
        threading.Thread(target=self._loop, daemon=True).start()

    def _loop(self):
        session = requests.Session()
        t_start = time.time()
        while self.running:
            if self.demo:
                t = time.time() - t_start
                self.x, self.y, self.z = 3 * math.sin(t * 0.7), 3 * math.cos(t * 0.5), 9.3
                self.ok, self.measuring, self.error = True, True, ""
                self.replies += 1
                time.sleep(0.02)
                continue
            try:
                t0 = time.perf_counter()
                r = session.get(self.base + "/get?accX&accY&accZ", timeout=1.0)
                self.last_wait_ms = (time.perf_counter() - t0) * 1000
                data = r.json()
                buf = data.get("buffer", {})
                self.measuring = data.get("status", {}).get("measuring", False)
                if "accX" not in buf:
                    self.ok = False
                    self.error = 'open "Acceleration with g" in phyphox'
                elif not buf["accX"]["buffer"] or buf["accX"]["buffer"][-1] is None:
                    # Before play is pressed, phyphox sends [null] instead of a number.
                    self.ok = False
                    self.error = "not measuring: starting phyphox..."
                    session.get(self.base + "/control?cmd=start", timeout=1.0)
                    time.sleep(0.3)
                else:
                    self.x = buf["accX"]["buffer"][-1]
                    self.y = buf["accY"]["buffer"][-1]
                    self.z = buf["accZ"]["buffer"][-1]
                    self.ok = True
                    self.error = "" if self.measuring else "press play in phyphox"
                    self.replies += 1
            except Exception as e:
                self.ok = False
                self.error = "cannot reach phone: " + type(e).__name__
                time.sleep(0.5)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--phone", default="http://192.168.0.108:8080")
    ap.add_argument("--seconds", type=float, default=0)
    ap.add_argument("--demo", action="store_true")
    args = ap.parse_args()

    phone = Phone(args.phone, demo=args.demo)
    pygame.init()
    screen = pygame.display.set_mode((W, H))
    pygame.display.set_caption("Tilt game")
    font = pygame.font.SysFont("consolas", 18)
    clock = pygame.time.Clock()

    bx, by, vx, vy = W / 2, H / 2, 0.0, 0.0
    level_x = level_y = 0.0
    t_begin = time.time()
    rate_t, rate_n, rate = time.time(), 0, 0.0
    trail = []

    while True:
        dt = clock.tick(60) / 1000
        for ev in pygame.event.get():
            if ev.type == pygame.QUIT or (ev.type == pygame.KEYDOWN and ev.key in (pygame.K_ESCAPE, pygame.K_q)):
                phone.running = False
                pygame.quit()
                print(f"replies/s at end: {rate:.1f}, last wait: {phone.last_wait_ms:.0f} ms")
                return
            if ev.type == pygame.KEYDOWN and ev.key == pygame.K_SPACE:
                level_x, level_y = phone.x, phone.y
            if ev.type == pygame.KEYDOWN and ev.key == pygame.K_r:
                bx, by, vx, vy = W / 2, H / 2, 0.0, 0.0

        # Tilt -> push. Lowering the right edge makes x negative, so the ball goes right.
        # Lowering the top edge makes y negative, so the ball goes up the screen.
        if phone.ok:
            ax = -(phone.x - level_x) * GAIN
            ay = (phone.y - level_y) * GAIN
            vx += ax * dt
            vy += ay * dt
        vx *= 1 - FRICTION * dt
        vy *= 1 - FRICTION * dt
        bx += vx * dt
        by += vy * dt
        if bx < BALL_R or bx > W - BALL_R:
            vx = -vx * BOUNCE
            bx = min(max(bx, BALL_R), W - BALL_R)
        if by < BALL_R or by > H - BALL_R:
            vy = -vy * BOUNCE
            by = min(max(by, BALL_R), H - BALL_R)

        trail.append((bx, by))
        trail = trail[-60:]

        if time.time() - rate_t >= 1:
            rate = (phone.replies - rate_n) / (time.time() - rate_t)
            rate_t, rate_n = time.time(), phone.replies

        screen.fill((24, 24, 28))
        pygame.draw.line(screen, (60, 60, 70), (W / 2, 0), (W / 2, H))
        pygame.draw.line(screen, (60, 60, 70), (0, H / 2), (W, H / 2))
        for i, (tx, ty) in enumerate(trail):
            pygame.draw.circle(screen, (60, 90, 140), (int(tx), int(ty)), max(2, i // 10))
        pygame.draw.circle(screen, (240, 170, 60), (int(bx), int(by)), BALL_R)

        lines = [
            f"x {phone.x:+6.2f}   y {phone.y:+6.2f}   z {phone.z:+6.2f}  m/s^2",
            f"level offset  x {level_x:+5.2f}  y {level_y:+5.2f}   (Space sets it)",
            f"phone replies/s {rate:5.1f}   wait per reply {phone.last_wait_ms:4.0f} ms",
        ]
        if phone.error:
            lines.append("! " + phone.error)
        for i, s in enumerate(lines):
            col = (255, 120, 120) if s.startswith("!") else (200, 200, 210)
            screen.blit(font.render(s, True, col), (12, 10 + i * 22))
        pygame.display.flip()

        if args.seconds and time.time() - t_begin > args.seconds:
            phone.running = False
            pygame.quit()
            print(f"replies/s at end: {rate:.1f}, last wait: {phone.last_wait_ms:.0f} ms, "
                  f"ok={phone.ok}, error='{phone.error}', x={phone.x:+.2f} y={phone.y:+.2f} z={phone.z:+.2f}")
            return


if __name__ == "__main__":
    main()
