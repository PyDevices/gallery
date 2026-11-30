# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT
# deps: lvgl, pygraphics, pdwidgets
"""Control a Roku TV from a touch screen.

A remote for a Roku TV. The launcher loads its preferences (the front end, the most
recent host and serial number, and saved TVs), resumes the last TV when its serial number
still matches, and starts the chosen front end: ``roku_lvgl`` (the default),
``roku_widgets`` or ``roku_graphics``, all over ``roku_engine``, the ECP client.
``roku_sim`` stands in when there is no network.

Switching front ends from MORE saves the preferences and restarts the app. A
microcontroller resets; a computer exits with status 42 after a clean teardown, so a
shell loop can start it again. A browser page can only reload itself.

Turn on Control by mobile apps in the Roku's settings first, and join Wi-Fi first on a
microcontroller. To pin one TV, set ``ROKU_HOST`` in ``roku_engine``. To change the desktop
window size, edit ``_WIDTH``, ``_HEIGHT`` and ``_SCALE`` below; leave ``_SCALE`` as
``None`` to keep the automatic fit.

Needs: a display. On a computer that is an SDL window from omnipython-desktop; on a
board it is the display in the board's ``board_config``. A Roku on your network, or
none: with no network it draws a simulated one.

Run it:

    cd lib
    micropython -m examples.roku_remote

    # Start it again each time a front-end switch exits with status 42.
    while true; do micropython -m examples.roku_remote; [ $? -eq 42 ] || break; done

Tested on: desktop MicroPython v1.30.0-preview and CPython 3.12 on Linux with SDL2.
"""

import sys

_PKG = __file__.replace("\\", "/").rsplit("/", 1)[0]
if _PKG not in sys.path:
    sys.path.insert(0, _PKG)

from boarddev import env_set

# Local desktop test panel — change these and re-run. Must stay above board_config.
# Match LilyGO T-HMI (ST7789 I80): 240x320. Never apply on MCU boards (panel
# size comes from that board's board_config / display_drv).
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
    env_set("OMNIPYTHON_WIDTH", _WIDTH)
    env_set("OMNIPYTHON_HEIGHT", _HEIGHT)
    if _SCALE is not None:
        env_set("OMNIPYTHON_SCALE", _SCALE)

import roku_engine  # noqa: E402
from roku_engine import (  # noqa: E402
    DEFAULT_FRONTEND,
    get_frontend,
    start_page_for_engine,
)
from roku_sim import make_engine  # noqa: E402


# Front ends that allocate a full-panel Python ``bytearray`` (RGB565).
_PYTHON_FB_FRONTENDS = ("widgets", "pygraphics")


def _import_frontend(name):
    """Import one front-end module by prefs id."""
    if name == "widgets":
        import roku_widgets as mod

        return mod
    if name == "graphics":
        import roku_graphics as mod

        return mod
    import roku_lvgl as mod

    return mod


def _frontend_candidates(preferred):
    """Preferred first, then defaults — session fallbacks never rewrite prefs."""
    ordered = []
    for name in (preferred, DEFAULT_FRONTEND, "lvgl", "pygraphics", "widgets"):
        if name and name not in ordered:
            ordered.append(name)
    return ordered


def _panel_fb_bytes():
    """Bytes for one RGB565 panel buffer at the launcher size."""
    w, h = _WIDTH, _HEIGHT
    if w is None or h is None:
        from board_config import display_drv

        if w is None:
            w = display_drv.width
        if h is None:
            h = display_drv.height
    return int(w) * int(h) * 2


def _can_alloc_panel_fb():
    """True when a contiguous panel-sized ``bytearray`` can be allocated.

    CircuitPython unix often reports megabytes free but refuses ~512KiB+
    contiguous allocs — enough to OOM widgets/graphics at 480x800, while LVGL
    (native buffers) still runs. Probe once before trying those front ends.
    """
    n = _panel_fb_bytes()
    try:
        import gc

        gc.collect()
        buf = bytearray(n)
        del buf
        gc.collect()
        return True
    except MemoryError:
        return False


def main():
    # Suppress front-end auto-start on import; we call ``run()`` below.
    roku_engine._LAUNCHER_OWNS_RUN = True

    engine = make_engine()
    # Probe prefs MRU (last_host / last_serial): online → REMOTE, else SELECT.
    start_page = start_page_for_engine(engine)
    print(
        "roku_remote: start_page=%s host=%s err=%s"
        % (
            start_page,
            getattr(engine, "host", "") or "",
            getattr(engine, "last_error", "") or "",
        )
    )

    preferred = get_frontend()
    fb_ok = None
    last_err = None
    for name in _frontend_candidates(preferred):
        if name in _PYTHON_FB_FRONTENDS:
            if fb_ok is None:
                fb_ok = _can_alloc_panel_fb()
            if not fb_ok:
                print(
                    "roku_remote: %s front end skipped (need %d-byte panel buffer)"
                    % (name, _panel_fb_bytes())
                )
                last_err = MemoryError("panel buffer %d bytes" % _panel_fb_bytes())
                continue
        try:
            mod = _import_frontend(name)
            if name != preferred:
                print(
                    "roku_remote: falling back to %s (prefs=%s)"
                    % (name, preferred)
                )
            mod.run(engine=engine, start_page=start_page)
            return
        except (SystemExit, KeyboardInterrupt):
            raise
        except Exception as err:
            # Import/create failure — stay on prefs; try the next candidate.
            print("roku_remote: %s front end unavailable (%s)" % (name, err))
            last_err = err
            # Only a real OOM says anything about the panel buffer. Any other
            # failure (a bad import, a missing binding) is specific to this
            # front end, and must not disable the remaining framebuffer one --
            # doing so skipped the last working fallback and reported the
            # unrelated error as "need N-byte panel buffer".
            if name in _PYTHON_FB_FRONTENDS and isinstance(err, MemoryError):
                fb_ok = False
            try:
                import gc

                gc.collect()
            except Exception:
                pass
    if last_err is not None:
        raise last_err


main()
