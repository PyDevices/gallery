# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

"""Start the tower climb example when its package is imported.

Importing the package puts its folder on the import path and then imports
``tower_climb``, which runs the example. A board that installed the example with
mip, and the gallery's web page, start it this way.
"""

import sys

_wd = __file__.replace("\\", "/")
_wd = _wd.rsplit("/", 1)[0] if "/" in _wd else "."
if _wd not in sys.path:
    sys.path.insert(0, _wd)
from . import tower_climb
