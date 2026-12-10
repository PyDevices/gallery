# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

"""Start the car cluster example when its package is imported.

Importing the package puts its folder on the import path and then imports
``car_cluster``, which runs the example. A board that installed the example with
mip, and the gallery's web page, start it this way.
"""

import sys

_wd = __file__.replace("\\", "/")
_wd = _wd.rsplit("/", 1)[0] if "/" in _wd else "."
if _wd not in sys.path:
    sys.path.insert(0, _wd)
from . import car_cluster  # noqa: F401 — gallery/kit entry: import car_cluster
from appdev import lvgl
app = lvgl.start()

# Package import is the PyScript/gallery entry (not ``__main__``); keep LVGL alive.
