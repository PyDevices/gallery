# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT
# deps: pygraphics
"""Show a menu a TV remote can drive.

A ten-foot menu with large rows and a D-pad only, for browsers on smart TVs such as
webOS, Tizen and Android TV. Arrow keys move the focus, Enter selects, and Escape or
the remote's Back key quits. On a desktop, the keyboard stands in for the remote.

Needs: a display. On a computer that is an SDL window from omnipython-desktop; on a
board it is the display in the board's ``board_config``.

Run it:

    cd lib
    micropython examples/tv_remote_menu.py

Tested on: desktop MicroPython v1.30.0-preview and CPython 3.12 on Linux with SDL2.
"""

from board_config import display_drv
import board_config
import appdev

app = appdev.App(board_config)

from displaydev import color565
import keys
from pygraphics import RGB565, Font, FrameBuffer

# Why tall rows: 10-foot UI — readable labels and large focus highlight.
ROW_H = 48
PAD = 16
TITLE_H = 40
STATUS_H = 28

BLACK = 0
INK = color565(0xF7, 0xF7, 0xF4)
CHROME = color565(0x3B, 0x3A, 0x33)
FOCUS = color565(0xF5, 0x4E, 0x00)
MUTED = color565(0xA0, 0x9C, 0x92)
SURFACE = color565(0x2A, 0x29, 0x26)

# Why these labels: stand-ins for TV app sections; keep short for large fonts.
ITEMS = (
    "Watch demos",
    "Settings",
    "About gallery",
    "Quit",
)

FONT = Font(height=16)
BPP = display_drv.color_depth // 8
_MAX_CHARS = max(len(s) for s in ITEMS) + 8
_TEXT_BUF = bytearray(_MAX_CHARS * FONT.width * FONT.height * BPP)

state = {"index": 0, "status": "Use arrows + Enter"}


def blit_text(s, x, y, fg, bg):
    w = len(s) * FONT.width
    h = FONT.height
    buf = memoryview(_TEXT_BUF)[: w * h * BPP]
    fb = FrameBuffer(buf, w, h, RGB565)
    fb.fill(bg)
    FONT.text(fb, s, 0, 0, fg)
    display_drv.blit_rect(buf, x, y, w, h)


def redraw():
    w = display_drv.width
    h = display_drv.height
    display_drv.fill(BLACK)
    display_drv.fill_rect(0, 0, w, TITLE_H, SURFACE)
    blit_text("TV remote menu", PAD, 12, INK, SURFACE)

    # Rows keep their full height when the panel has room and shrink to share
    # the space between the title and the status bar when it doesn't.
    y = TITLE_H + PAD
    row_h = min(ROW_H, (h - y - STATUS_H) // len(ITEMS))
    for i, label in enumerate(ITEMS):
        bg = FOCUS if i == state["index"] else CHROME
        fg = BLACK if i == state["index"] else INK
        display_drv.fill_rect(PAD, y, w - 2 * PAD, row_h - 4, bg)
        blit_text(label, PAD + 12, y + (row_h - 4 - FONT.height) // 2, fg, bg)
        y += row_h

    display_drv.fill_rect(0, h - STATUS_H, w, STATUS_H, SURFACE)
    blit_text(state["status"][:40], PAD, h - 22, MUTED, SURFACE)


def on_key(e):
    # Why map AC_BACK like Escape: TV remotes / webOS Back should leave the app
    # the same way Android SDL Back becomes QUIT in HostEventsDevice.
    if e.key in (keys.K_ESCAPE, keys.K_AC_BACK):
        display_drv.quit()
        return
    if e.key == keys.K_UP:
        state["index"] = (state["index"] - 1) % len(ITEMS)
        state["status"] = ITEMS[state["index"]]
    elif e.key == keys.K_DOWN:
        state["index"] = (state["index"] + 1) % len(ITEMS)
        state["status"] = ITEMS[state["index"]]
    elif e.key in (keys.K_RETURN, keys.K_SPACE):
        choice = ITEMS[state["index"]]
        if choice == "Quit":
            display_drv.quit()
            return
        state["status"] = f"Selected: {choice}"
    else:
        return
    redraw()


redraw()
app.on(app.events.KEYDOWN, on_key)