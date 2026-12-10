# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT
# deps: lvgl
"""Browse Google Photos and run a slideshow on a display.

Pick photos on your phone, and the display lists them with thumbnails, shows them full
screen or runs a slideshow. The device creates a Picker API session and shows its link as
a QR code. Scan it with your phone, choose photos in Google Photos and tap Done, and the
device lists what you picked. Google only hands out photos the user explicitly picked,
because since March 2025 third-party apps can no longer browse a whole library.

The launcher runs three parts: ``gphotos_engine``, the Picker API client with token
refresh, preferences and a thumbnail cache; ``gphotos_sim``, an offline stand-in with
sample photos; and ``gphotos_lvgl``, the LVGL front end with the list, the viewer, the
slideshow and the QR pairing.

To use your own library, sign in once on a computer: create a Google Cloud OAuth Desktop
app client with the Picker API enabled, run ``tools/gphotos_auth.py``, and copy the
resulting ``gphotos_tokens.json`` to the board. The README beside this file has the
steps. Without that file, or without a network, the launcher runs the simulator. Join
Wi-Fi first on a microcontroller. To change the desktop window size, edit ``_WIDTH``,
``_HEIGHT`` and ``_SCALE`` below.

Needs: a display. On a computer that is an SDL window from omnipython-desktop; on a
board it is the display in the board's ``board_config``. Without a sign-in it shows
made-up photos; the README says how to connect your own library.

Run it:

    cd lib
    micropython -m examples.google_photos

Tested on: desktop MicroPython v1.30.0-preview and CPython 3.12 on Linux with SDL2.
"""

import sys

_PKG = __file__.replace("\\", "/").rsplit("/", 1)[0]
if _PKG not in sys.path:
    sys.path.insert(0, _PKG)

from boarddev import env_set

# Local desktop test panel -- change these and re-run. Must stay above board_config.
_WIDTH = None
_HEIGHT = None
_SCALE = None  # e.g. 1 or 2; None = AutoDisplay default + autoscale
_MCU_PLATFORMS = (
    "esp32",
    "esp8266",
    "rp2",
    "samd",
    "nrf",
    "mimxrt",
    "renesas-ra",
    "stm32",
    "zephyr",
)
if getattr(sys, "platform", "") not in _MCU_PLATFORMS:
    # None leaves the environment alone, so OMNIPYTHON_WIDTH / _HEIGHT set by
    # the caller (or tools/screenshot.py --resolution) still apply.
    for _name, _value in (
        ("OMNIPYTHON_WIDTH", _WIDTH),
        ("OMNIPYTHON_HEIGHT", _HEIGHT),
        ("OMNIPYTHON_SCALE", _SCALE),
    ):
        if _value is not None:
            env_set(_name, _value)

import gphotos_engine  # noqa: E402
from gphotos_sim import make_engine  # noqa: E402


def main():
    # Suppress front-end auto-start on import; we call ``run()`` below.
    gphotos_engine._LAUNCHER_OWNS_RUN = True

    engine = make_engine()
    has_items = engine.restore()
    start_page = "list" if has_items else "connect"
    notice = getattr(engine, "sim_notice", "") or ""
    print(
        "google_photos: engine=%s start_page=%s items=%d%s"
        % (
            "sim" if engine.sim else "picker",
            start_page,
            len(engine.items),
            (" (" + notice + ")") if notice else "",
        )
    )

    import gphotos_lvgl

    gphotos_lvgl.run(engine=engine, start_page=start_page)
    _block_if_batch()


def _block_if_batch():
    """Keep ``python -m examples.google_photos`` alive.

    The shared app host-loop decides its strategy once, when ``appdev.lvgl``
    builds the ``App`` -- here that happens while the package ``__init__`` is
    still being imported by ``runpy``, before ``__main__.__file__`` exists, so
    a ``-m`` launch looks like a REPL ("ambient") or a tool run ("none") and
    the process would return to the prompt with the UI half-built. Decide from
    the command line instead: under ``-m`` / ``-c`` without ``-i`` on a
    desktop host, block here until the app quits. Every other host (script
    path, MCU REPL, PyScript, the example kit) keeps the app alive by itself.
    """
    try:
        from multimer import _hostloop
        from appdev import lvgl
        app = lvgl.start()

        if not _launched_with_m(_hostloop) or _hostloop.ambient():
            return
        if getattr(getattr(sys, "flags", None), "interactive", 0):
            return
    except Exception:
        return
    if app.strategy != _hostloop.AMBIENT:
        app.run()  # "none": blocking service loop
        return
    # "ambient" was chosen at import time; the timer already drives the app,
    # so just hold the main thread until the window closes, delivering on
    # the way (multimer.sleep_ms serves the timers on every host).
    import multimer

    while not app.quit_requested:
        multimer.sleep_ms(50)


def _launched_with_m(_hostloop):
    """``-m`` / ``-c`` launch, even where the OS command line is unreadable.

    ``_hostloop.batch()`` reads the real command line. On micropython.exe that
    read fails (omnipython <= 0.5.0 decodes it with a UTF-16 codec MicroPython
    doesn't have), so a ``-m`` launch looked like a script run and the process
    returned after about 2 s. MicroPython's own tell is ``sys.argv``: ``-m
    pkg`` leaves ``["pkg"]``, a script leaves its ``.py`` path, a REPL ``[]``
    or ``[""]``.
    """
    if _hostloop.batch():
        return True
    if getattr(sys.implementation, "name", "") != "micropython":
        return False
    argv = getattr(sys, "argv", None) or [""]
    first = argv[0] or ""
    return bool(first) and not first.endswith(".py") and not first.endswith(".mpy")


main()
