# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

"""Boot a board into the house appliance.

Copy it to the board as ``/main.py``. The board then shows the house panel on its
display, serves the dashboard at ``http://<board ip>/`` and offers a SHOW-TV button that
casts to the TV. Ctrl-C at the REPL stops it.

Needs: the same as ``house_app.py``.

Run it:

    mcuctl put lib/examples/house/main.py /main.py
    mcuctl hard-reset

Tested on: Waveshare ESP32-P4-WIFI6-Touch-LCD-4B, OmniPython firmware
v1.30.0-preview.322.
"""

import house  # noqa: F401  puts the example's modules on the path
import house_app

try:
    house_app.run(port=80)
except KeyboardInterrupt:
    print("house app stopped")
