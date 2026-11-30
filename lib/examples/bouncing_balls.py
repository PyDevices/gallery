# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

# deps: pygraphics
"""Bounce coloured balls around the display.

Draws a handful of balls that move and bounce off the edges, using only
``pygraphics``, so the same file runs on a computer, a board and a web page. It
is adapted from Pimoroni's ``balls_demo.py``.

Needs: a display. On a computer that is an SDL window from omnipython-desktop; on a
board it is the display in the board's ``board_config``.

Run it:

    cd lib
    micropython examples/bouncing_balls.py

Tested on: desktop MicroPython v1.30.0-preview and CPython 3.12 on Linux with SDL2.
"""

from random import getrandbits

from board_config import display_drv
import board_config
import appdev

app = appdev.App(board_config)
import pygraphics

WIDTH = display_drv.width
HEIGHT = display_drv.height
BG = 0x2828  # dark gray (RGB565)
NUM_BALLS = min(30, max(8, (WIDTH * HEIGHT) // 8000))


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


def color565(r, g, b):
    return ((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)


class Ball:
    __slots__ = ("x", "y", "r", "dx", "dy", "color")

    def __init__(self, x, y, r, dx, dy, color):
        self.x = x
        self.y = y
        self.r = r
        self.dx = dx
        self.dy = dy
        self.color = color


def make_balls():
    balls = []
    for _ in range(NUM_BALLS):
        r = randint(3, 13)
        balls.append(
            Ball(
                randint(r, WIDTH - r),
                randint(r, HEIGHT - r),
                r,
                (14 - r) / 2,
                (14 - r) / 2,
                color565(getrandbits(8), getrandbits(8), getrandbits(8)),
            )
        )
    return balls


def step(ball):
    ball.x += ball.dx
    ball.y += ball.dy
    xmin, xmax = ball.r, WIDTH - ball.r
    ymin, ymax = ball.r, HEIGHT - ball.r
    if ball.x < xmin or ball.x > xmax:
        ball.dx *= -1
        ball.x = max(xmin, min(xmax, ball.x))
    if ball.y < ymin or ball.y > ymax:
        ball.dy *= -1
        ball.y = max(ymin, min(ymax, ball.y))


balls = make_balls()


def _tick(_=None):
    pygraphics.fill(display_drv, BG)
    for ball in balls:
        step(ball)
        pygraphics.circle(display_drv, int(ball.x), int(ball.y), ball.r, ball.color, True)


app.every(_tick, period=10)
