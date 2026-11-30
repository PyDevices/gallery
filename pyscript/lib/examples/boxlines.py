# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

# deps: palettes
# utils: tft_config
"""Draw random lines and rectangles on the display.

Draws lines and rectangles in random colours at random places, as a quick test
that the display driver handles both.

Needs: a display. On a computer that is an SDL window from omnipython-desktop; on a
board it is the display in the board's ``board_config``. The ``tft_config`` helper from
``lib/utils``.

Run it:

    cd lib
    MICROPYPATH=.frozen:utils micropython examples/boxlines.py
    PYTHONPATH=utils python examples/boxlines.py

Tested on: desktop MicroPython v1.30.0-preview and CPython 3.12 on Linux with SDL2.
"""

import board_config
import appdev

app = appdev.App(board_config)

from random import getrandbits

import tft_config

palette = tft_config.palette


def randint(a, b):
    span = b - a + 1
    if span <= 1:
        return a
    bits = 0
    n = span - 1
    while n:
        bits += 1
        n >>= 1
    return a + getrandbits(bits) % span


def _setup():
    tft = tft_config.config(tft_config.WIDE)

    def poll():
        color = palette.color565(getrandbits(8), getrandbits(8), getrandbits(8))

        # randint is inclusive at both ends: width - 1 and height - 1 are the
        # last pixels. randint(0, tft.height) drew one row past the buffer
        # roughly one line in a hundred and raised in fill_rect.
        tft.draw.line(
            randint(0, tft.width - 1),
            randint(0, tft.height - 1),
            randint(0, tft.width - 1),
            randint(0, tft.height - 1),
            color,
        )

        width = randint(0, tft.width // 2)
        height = randint(0, tft.height // 2)
        col = randint(0, tft.width - width)
        row = randint(0, tft.height - height)
        tft.draw.fill_rect(
            col,
            row,
            width,
            height,
            palette.color565(getrandbits(8), getrandbits(8), getrandbits(8)),
        )
        return False

    return poll


poll = _setup()


def _tick(_=None):
    poll()


app.every(_tick, period=1)
