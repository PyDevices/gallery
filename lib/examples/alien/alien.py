# deps: palettes
# utils: tft_config, tft_bitmap
"""Bounce an alien bitmap around the display.

Draws a 30x30 bitmap, converted with ``image_converter.py``, and moves it across the
screen, bouncing off the edges. The alien comes from Erik Flowers' Weather Icons
(https://github.com/erikflowers/weather-icons), licensed SIL OFL 1.1.

Needs: a display. On a computer that is an SDL window from omnipython-desktop; on a
board it is the display in the board's ``board_config``. The ``tft_config`` and
``tft_bitmap`` helpers from ``lib/utils``, and ``alien_bitmap.py`` beside it.

Run it:

    cd lib
    MICROPYPATH=.frozen:utils micropython examples/alien/alien.py
    PYTHONPATH=utils python examples/alien/alien.py

Tested on: desktop MicroPython v1.30.0-preview and CPython 3.12 on Linux with SDL2.
"""

import board_config
import appdev

app = appdev.App(board_config)

import tft_config
import tft_bitmap

palette = tft_config.palette
import sys

sys.path.insert(0, __file__.replace("\\", "/").rsplit("/", 1)[0])
import alien_bitmap as alien

SPEED_X = 3
SPEED_Y = 2
TICKS = 100


def main():
    """
    Runs the main loop for the bounce animation.
    """

    tft = tft_config.config(tft_config.WIDE)
    width, height = tft.width, tft.height
    st = {
        "col": width // 2 - alien.WIDTH // 2,
        "row": height // 2 - alien.HEIGHT // 2,
        "xd": SPEED_X,
        "yd": SPEED_Y,
    }
    st["last_col"], st["old_row"] = st["col"], st["row"]

    def _tick(_=None):
        # Do not call app.poll() from on_tick: sync backends (librt/sdl2)
        # re-enter the timer path and hang. Auto-service handles QUIT.
        if app.quit_requested if app else False:
            return
        tft.draw.fill_rect(st["last_col"], st["old_row"], alien.WIDTH, alien.HEIGHT, 0)
        # Move and clamp *before* blit — PSDisplay blit_rect rejects OOB (and
        # reversing after the step can leave col/row negative for one frame).
        col = st["col"] + st["xd"]
        row = st["row"] + st["yd"]
        max_col = width - alien.WIDTH
        max_row = height - alien.HEIGHT
        if col <= 0:
            col = 0
            st["xd"] = abs(st["xd"])
        elif col >= max_col:
            col = max_col
            st["xd"] = -abs(st["xd"])
        if row <= 0:
            row = 0
            st["yd"] = abs(st["yd"])
        elif row >= max_row:
            row = max_row
            st["yd"] = -abs(st["yd"])
        st["col"], st["row"] = col, row
        tft_bitmap.bitmap(tft, alien, col, row)
        st["last_col"], st["old_row"] = col, row

    app.every(_tick, period=10)
main()