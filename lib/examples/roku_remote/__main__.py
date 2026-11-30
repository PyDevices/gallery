# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

"""Start the Roku remote with python -m.

MicroPython needs this file to run a package with ``-m``. The launcher itself is in
``roku_remote``, which ``__init__`` also imports for a plain ``import roku_remote``.
Importing it again here does nothing if ``__init__`` has already run the app to the end.

Needs: the same as ``roku_remote.py``.

Run it:

    cd lib
    micropython -m examples.roku_remote

Tested on: desktop MicroPython v1.30.0-preview and CPython 3.12 on Linux with SDL2.
"""

from . import roku_remote  # noqa: F401
