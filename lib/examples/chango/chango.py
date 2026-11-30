# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

# deps: palettes
# utils: tft_config, tft_write
"""Write text in three sizes of the Chango font.

Writes the alphabet in the Chango bitmap fonts at 16, 32 and 64 pixels, converted with
``write_font_converter.py`` from the utils folder.

Needs: a display. On a computer that is an SDL window from omnipython-desktop; on a
board it is the display in the board's ``board_config``. The ``tft_config`` and
``tft_write`` helpers from ``lib/utils``, and ``chango_16.py``, ``chango_32.py`` and
``chango_64.py`` beside it.

Run it:

    cd lib
    MICROPYPATH=.frozen:utils micropython examples/chango/chango.py
    PYTHONPATH=utils python examples/chango/chango.py

Tested on: desktop MicroPython v1.30.0-preview and CPython 3.12 on Linux with SDL2.
"""

import gc
import sys

sys.path.insert(0, __file__.replace("\\", "/").rsplit("/", 1)[0])
import chango_16 as font_16
import chango_32 as font_32
import chango_64 as font_64
import board_config
import appdev

app = appdev.App(board_config)
import tft_config
import tft_write

palette = tft_config.palette

gc.collect()


def main():
    """main"""
    tft = tft_config.config(tft_config.WIDE)

    row = 0
    tft_write.write(tft, font_16, "abcdefghijklmnopqrst", 0, row, palette.RED)
    row += font_16.HEIGHT

    tft_write.write(tft, font_32, "abcdefghij", 0, row, palette.GREEN)
    row += font_32.HEIGHT

    tft_write.write(tft, font_64, "abcd", 0, row, palette.BLUE)
    row += font_64.HEIGHT



main()
