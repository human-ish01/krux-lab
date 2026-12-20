"""Box: Count line. One crossing per ID.

YOURS TO WRITE. This is the idea that turns "one part seen 30 times" into "+1".
Until it is written the pipeline still runs, draws tracked boxes, and the dashboard
says "count line not written yet".

Contract the pipeline relies on:
    crossed(track_id, prev_xy, xy) -> bool
        prev_xy / xy: the part's centre (x, y) in the last frame and this frame, in pixels.
        Return True exactly once for each track_id, on the frame it crosses the line.

The line's position comes from config.json "count_line_x" (a fraction of frame width).
Ask for a hint when stuck: Look, Try, or Show me.
"""


class CountLine:
    def __init__(self, x_fraction, frame_width):
        self.x = x_fraction * frame_width

    def crossed(self, track_id, prev_xy, xy):
        raise NotImplementedError("count line not written yet")
