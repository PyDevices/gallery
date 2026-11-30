# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

# deps: palettes
# utils: tft_config, tft_write
"""Write the names of three Noto fonts on the display.

Centres each font's name on the screen in that font. The fonts were converted from
TrueType files with ``write_font_converter.py`` from the utils folder.

Needs: a display. On a computer that is an SDL window from omnipython-desktop; on a
board it is the display in the board's ``board_config``. The ``tft_config`` and
``tft_write`` helpers from ``lib/utils``, and the three ``Noto*_32.py`` font modules
beside it.

Run it:

    cd lib
    MICROPYPATH=.frozen:utils micropython examples/noto_fonts/noto_fonts.py
    PYTHONPATH=utils python examples/noto_fonts/noto_fonts.py

Tested on: desktop MicroPython v1.30.0-preview and CPython 3.12 on Linux with SDL2.
"""

import sys

import tft_config
import board_config
import appdev

app = appdev.App(board_config)

palette = tft_config.palette
sys.path.insert(0, __file__.replace("\\", "/").rsplit("/", 1)[0])
import NotoSans_32 as noto_sans
import NotoSerif_32 as noto_serif
import NotoSansMono_32 as noto_mono
import tft_write


def main():
    """main"""

    def center(font, string, row, color=palette.WHITE):
        screen = tft.width
        width = tft_write.write_width(font, string)
        col = tft.width // 2 - width // 2 if width and width < screen else 0
        tft_write.write(tft, font, string, col, row, color)

    tft = tft_config.config(tft_config.WIDE)
    row = 16

    center(noto_sans, "NotoSans", row, palette.RED)
    row += noto_sans.HEIGHT

    center(noto_serif, "NotoSerif", row, palette.GREEN)
    row += noto_serif.HEIGHT

    center(noto_mono, "NotoSansMono", row, palette.BLUE)
    row += noto_mono.HEIGHT



main()
