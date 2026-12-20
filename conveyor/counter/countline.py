"""Box: Count line. One crossing per ID.

This is the idea that turns "one part seen 30 times" into "+1".

Contract the pipeline relies on:
    crossed(track_id, prev_xy, xy) -> bool
        prev_xy / xy: the part's centre (x, y) in the last frame and this frame, in pixels.
        Return True exactly once for each track_id, on the frame it crosses the line.

The line's position comes from config.json "count_line_x" (a fraction of frame width).
Parts move left to right.
"""


class CountLine:
    def __init__(self, x_fraction, frame_width):
        self.x = x_fraction * frame_width
        self.counted = set()  # track IDs already counted, so jitter over the line can't count twice

    def crossed(self, track_id, prev_xy, xy):
        if track_id in self.counted:
            return False
        # The crossing frame is the only one where the centre was left of the line
        # last frame and is on or past it now.
        if prev_xy[0] < self.x <= xy[0]:
            self.counted.add(track_id)
            return True
        return False
