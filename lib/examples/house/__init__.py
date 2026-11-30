# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

# gallery: skip
"""Put the house appliance's modules on the import path.

The appliance's modules import each other by name (``house_panel``) and use the
sensor hub as a package, so importing this package adds its own folder and the
examples folder to ``sys.path``. Casting needs the ``castdisplay`` package and
ESP32-P4 firmware with ``castif``.
"""

import sys

_wd = __file__.replace("\\", "/")
_wd = _wd.rsplit("/", 1)[0] if "/" in _wd else "."
_parent = _wd.rsplit("/", 1)[0] if "/" in _wd else ".."
for _p in (_wd, _parent):
    if _p not in sys.path:
        sys.path.append(_p)
