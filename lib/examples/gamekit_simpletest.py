# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT
# Original: https://github.com/PyDevices/games/blob/e41ae1691d5b61a08c8f8437ed6c0ea1e56d4d4c/examples/gamekit_simpletest.py
# gallery: no-pyodide, workbench
"""Bounce a ball around the screen with gamekit.

gamekit follows Pygame Zero's shape: write draw() and update(), and the
names a game uses (screen, Rect, keyboard) are there without an import.
Dismiss the controls card to see an orange ball bounce under a white "gamekit"
label, with the frame rate in the top right corner. The example runs for
about five seconds after you dismiss the card.

Needs: a board with a framebuffer screen, or a desktop.

Run it:
    micropython gamekit_simpletest.py

Tested on: Unix MicroPython v1.30.0-preview.395 and Unix CircuitPython
11.0.0 on Linux with dummy SDL.
"""

import gamekit

# Change these to match your setup.
WIDTH = 320
HEIGHT = 240
TITLE = "Bouncing ball"
CONTROLS = [("Escape", "Quit")]

# Start the ball in the middle and the readout at the loop's target rate.
ball = [160, 120]
speed = [90, 70]
fps = [60.0]


# Redraw the background, the ball, the title label and the frame rate each frame.
def draw():
    screen.fill("navy")  # noqa: F821
    screen.draw.filled_circle(ball, 12, "orange")  # noqa: F821
    screen.draw.text("gamekit", midtop=(160, 8), fontsize=18, color="white")  # noqa: F821
    screen.draw.text("%d fps" % fps[0], topright=(WIDTH - 6, 6), fontsize=10, color="white")  # noqa: F821, UP031


# Smooth the frame-rate readout and bounce the ball off the edges.
def update(dt):
    if dt:
        fps[0] += (1 / dt - fps[0]) / 20
    for i, limit in enumerate((WIDTH, HEIGHT)):
        ball[i] += speed[i] * dt
        if not 12 < ball[i] < limit - 12:
            speed[i] = -speed[i]


# Let the player quit the demo early.
def on_key_down(key):
    if key == gamekit.keys.ESCAPE:
        gamekit.exit()


# Play for 300 frames (about five seconds at 60 FPS) and then exit.
gamekit.run(globals(), frames=300)
