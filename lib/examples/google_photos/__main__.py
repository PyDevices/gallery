# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

"""Start Google Photos with python -m.

MicroPython needs this file to run a package with ``-m``. The launcher itself is in
``google_photos``, which ``__init__`` also imports for a plain ``import google_photos``.
Importing it again here does nothing if ``__init__`` has already run the app to the end.

Needs: the same as ``google_photos.py``.

Run it:

    cd lib
    micropython -m examples.google_photos

Tested on: desktop MicroPython v1.30.0-preview and CPython 3.12 on Linux with SDL2.
"""

from . import google_photos  # noqa: F401
