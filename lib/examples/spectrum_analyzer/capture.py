# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

"""Render the spectrum analyzer headless for timing and screenshots.

Renders ``frames`` frames at a fixed ``fps`` of fake-music time, prints what each part of a
frame costs and, given an output path, appends every frame from ``start`` on to it as raw
RGB565, little-endian, width by height per frame. The arguments are WIDTH HEIGHT FRAMES FPS
and then, optionally, STYLE, OUT.raw and START. ``make_captures.py`` drives this and turns
the raw frames into PNGs and a GIF.

Needs: MicroPython or CPython with ``spectrum`` (``omnipython-applibs >= 0.2.1rc9``
on CPython, or ``mip: spectrum`` on MicroPython) and ``pygraphics``; no display is used.

Run it:

    cd lib/examples/spectrum_analyzer
    micropython capture.py 800 480 60 30

Tested on: desktop MicroPython v1.30.0-preview and CPython 3.12 on Linux with SDL2.
"""

import sys

try:
    from time import ticks_diff, ticks_us
except ImportError:
    from time import perf_counter

    def ticks_us():
        return int(perf_counter() * 1e6)

    def ticks_diff(a, b):
        return a - b


_here = __file__.replace("\\", "/").rsplit("/", 1)[0] if "/" in __file__ else "."
if _here not in sys.path:
    sys.path.insert(0, _here)

from spectrum.fake_music import FakeMusic  # noqa: E402
from spectrum.spectrum_view import SpectrumView  # noqa: E402
from pygraphics import FrameBuffer, RGB565  # noqa: E402

args = sys.argv[1:]
width, height, frames, fps = int(args[0]), int(args[1]), int(args[2]), int(args[3])
style = args[4] if len(args) > 4 else "smooth"
out = args[5] if len(args) > 5 else None
start = int(args[6]) if len(args) > 6 else 0

t0 = ticks_us()
view = SpectrumView(width, height, style=style)
setup_us = ticks_diff(ticks_us(), t0)
buffer = bytearray(width * height * 2)
frame = FrameBuffer(buffer, width, height, RGB565)
view.paint(frame.blit_rect)
music = FakeMusic(view.bands)
dt = 1 / fps
f = open(out, "wb") if out else None
src_us = draw_us = 0
worst = 0
for k in range(frames):
    t = k * dt
    a = ticks_us()
    levels = music.levels(t)
    b = ticks_us()
    view.update(levels, dt)
    view.render_columns(frame.blit_rect)
    c = ticks_us()
    src_us += ticks_diff(b, a)
    draw_us += ticks_diff(c, b)
    worst = max(worst, ticks_diff(c, b))
    if f and k >= start:
        f.write(buffer)
if f:
    f.close()
print(
    "{}x{} {} bands, style {}: setup {:.1f} ms; per frame: fake data {:.2f} ms, "
    "draw {:.2f} ms (worst {:.2f})".format(
        width,
        height,
        view.bands,
        style,
        setup_us / 1000,
        src_us / frames / 1000,
        draw_us / frames / 1000,
        worst / 1000,
    )
)
