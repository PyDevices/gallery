# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

# deps: palettes
# utils: tft_config
"""Scroll mirrored rainbow curves down the display.

Smoothly scrolls random curves, mirrored and coloured through ``WheelPalette``, to
test hardware scrolling. It is adapted from Russ Hughes's original, which scrolled
sideways with RGB colours.

Needs: a display. On a computer that is an SDL window from omnipython-desktop; on a
board it is the display in the board's ``board_config``. The ``tft_config`` helper from
``lib/utils``.

Run it:

    cd lib
    MICROPYPATH=.frozen:utils micropython examples/feathers.py
    PYTHONPATH=utils python examples/feathers.py

Tested on: desktop MicroPython v1.30.0-preview and CPython 3.12 on Linux with SDL2.
"""

import board_config
import appdev

app = appdev.App(board_config)

import math
from random import getrandbits

import tft_config
from palettes.wheel import WheelPalette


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


def between(left, right, along):
    """returns a point along the curve from left to right"""
    dist = (1 - math.cos(along * math.pi)) / 2
    return left * (1 - dist) + right * dist


def _setup():
    tft = tft_config.config(tft_config.FEATHERS)

    if tft.requires_byteswap:
        needs_swap = tft.disable_auto_byteswap(True)
    else:
        needs_swap = False

    palette = WheelPalette(swapped=needs_swap, saturation=1.0)

    height = tft.height
    width = tft.width

    tfa = tft_config.TFA
    bfa = tft_config.BFA

    tft.vscrdef(tfa, height, bfa)
    tft.vscsad(0 + tfa)
    tft.draw.fill(palette.BLACK)

    half = (width >> 1) - 1
    y_offsets = [i * (height // 8) - 1 for i in range(2, 9)]

    st = {
        "scroll": 0,
        "wheel": 0,
        "interval": 0,
        "increment": 0,
        "counter": 1,
        "current_x": 0,
        "last_x": 0,
    }

    def poll():
        if st["counter"] > st["interval"]:
            st["last_x"] = st["current_x"]
            st["current_x"] = randint(0, half)
            st["counter"] = 0
            st["interval"] = randint(10, 100)
            st["increment"] = 1 / st["interval"]

        scroll = st["scroll"]
        tft.draw.hline(0, scroll, width, palette.BLACK)
        tft.vscsad(scroll + tfa)

        tween = int(between(st["last_x"], st["current_x"], st["counter"] * st["increment"]))

        for i, y_offset in enumerate(y_offsets):
            tft.draw.pixel(
                half + tween, (scroll + y_offset) % height, palette[st["wheel"] + (i << 2)]
            )
            tft.draw.pixel(
                half - tween, (scroll + y_offset) % height, palette[st["wheel"] + (i << 2)]
            )

        st["scroll"] = (scroll + 1) % height
        st["wheel"] = (st["wheel"] + 1) % 256
        st["counter"] += 1
        return False

    return poll


poll = _setup()


def _tick(_=None):
    poll()


app.every(_tick, period=1)
