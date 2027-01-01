"""Counting by motion. No part is ever recognised or labelled.

Two ways to count:

crossing  Something moves in the WORK zone, and soon after something
          moves in the EXIT zone. That is one part done. Good for a
          manual station (hand goes from work area to finished tray) or a
          part dropping out of a machine.

cycle     One zone (the WORK zone) goes busy, then quiet again. That is
          one machine cycle, worth `parts_per_cycle` parts. Good for a
          moulding machine where the mould opening is visible but the
          part falls somewhere hidden.
"""
import statistics
from dataclasses import dataclass, field

import cv2
import numpy as np


def zone_px(zone, w, h):
    """Zones are stored as fractions [x, y, width, height] of the frame."""
    x, y, zw, zh = zone
    return int(x * w), int(y * h), max(1, int(zw * w)), max(1, int(zh * h))


class MotionMeter:
    """How much of each zone changed since the last frame (0.0 to 1.0)."""

    def __init__(self):
        self.prev = None

    def measure(self, frame, zones):
        gray = cv2.GaussianBlur(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY), (9, 9), 0)
        if self.prev is None or self.prev.shape != gray.shape:
            self.prev = gray
            return {name: 0.0 for name in zones}
        moved = cv2.absdiff(gray, self.prev) > 25
        self.prev = gray
        h, w = gray.shape
        out = {}
        for name, zone in zones.items():
            x, y, zw, zh = zone_px(zone, w, h)
            out[name] = float(moved[y:y + zh, x:x + zw].mean())
        return out


@dataclass
class Counter:
    mode: str = "crossing"
    parts_per_cycle: int = 1
    threshold: float = 0.02
    window_s: float = 3.0
    min_gap_s: float = 1.0

    count: int = 0
    last_count_t: float = None
    _last_work_t: float = -1e9
    _exit_was_on: bool = False
    _work_was_on: bool = False
    _busy_since: float = None

    def update(self, t, motion):
        """Feed one frame's motion. Returns the number of parts added (0 if none)."""
        work_on = motion.get("work", 0.0) > self.threshold
        exit_on = motion.get("exit", 0.0) > self.threshold
        added = 0
        gap_ok = self.last_count_t is None or t - self.last_count_t >= self.min_gap_s

        if self.mode == "crossing":
            if work_on:
                self._last_work_t = t
            rising_exit = exit_on and not self._exit_was_on
            if rising_exit and t - self._last_work_t <= self.window_s and gap_ok:
                added = 1
        else:  # cycle
            if work_on and not self._work_was_on:
                self._busy_since = t
            falling = self._work_was_on and not work_on
            if falling and self._busy_since is not None \
                    and t - self._busy_since >= 0.15 and gap_ok:
                added = self.parts_per_cycle

        self._exit_was_on, self._work_was_on = exit_on, work_on
        if added:
            self.count += added
            self.last_count_t = t
        return added


@dataclass
class StatusTracker:
    """Turns count timing into green / yellow / red.

    The normal cycle time is learned from the first few cycles, the same
    way the box would learn a new line in one shift, unless you set it.
    """
    ideal_cycle_s: float = None
    learn_cycles: int = 5
    yellow_after: float = 1.5
    red_after: float = 3.0
    cycle_times: list = field(default_factory=list)
    _last_t: float = None
    started_t: float = None

    def on_count(self, t):
        gap = None if self._last_t is None else t - self._last_t
        # A gap longer than the red limit was a stop, not a slow cycle.
        was_stop = self.ideal_cycle_s and gap and gap > self.red_after * self.ideal_cycle_s
        if gap is not None and not was_stop:
            self.cycle_times.append(gap)
            self.cycle_times = self.cycle_times[-200:]
        self._last_t = t
        if self.ideal_cycle_s is None and len(self.cycle_times) >= self.learn_cycles:
            self.ideal_cycle_s = statistics.median(self.cycle_times[:self.learn_cycles])

    def recent_cycle_s(self):
        if not self.cycle_times:
            return None
        return statistics.median(self.cycle_times[-3:])

    def status(self, now):
        if self.started_t is None:
            self.started_t = now
        if self.ideal_cycle_s is None:
            # Still learning. If nothing at all happens for a long time, say so.
            if now - (self._last_t or self.started_t) > 60:
                return "red"
            return "learning"
        since = now - (self._last_t or self.started_t)
        if since > self.red_after * self.ideal_cycle_s:
            return "red"
        last = self.cycle_times[-1] if self.cycle_times else None
        if since > self.yellow_after * self.ideal_cycle_s or \
                (last and last > 1.3 * self.ideal_cycle_s):
            return "yellow"
        return "green"
