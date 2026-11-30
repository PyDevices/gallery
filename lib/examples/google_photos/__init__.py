# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

"""Start the Google Photos example when its package is imported.

Importing the package puts its folder on the import path and then imports
``google_photos``, which runs the example. A board that installed the example with
mip, and the gallery's web page, start it this way.
"""

import sys

_wd = __file__.replace("\\", "/")
_wd = _wd.rsplit("/", 1)[0] if "/" in _wd else "."
if _wd not in sys.path:
    sys.path.insert(0, _wd)
from . import google_photos  # noqa: F401 — gallery/kit entry: import google_photos
