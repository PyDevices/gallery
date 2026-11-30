# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

"""Boot a board into the sensor hub.

It joins Wi-Fi from the board's ``secrets.py`` (omnipython's ``wifi.py``, as in
board bring-up), then serves the hub on port 80, UDP 5005 and Bluetooth.
Name the hub after the board. Bluetooth shows ``ble_name``, 8 characters at most.

Needs: a board with MicroPython, Wi-Fi, a ``secrets.py`` and ``wifi.py``, and the
``sensor_hub`` files in ``/lib``. The README lists the copy commands.

Run it:

    mcuctl put lib/examples/sensor_hub/board_main.py /main.py
    mcuctl hard-reset

Tested on: LilyGO T-Embed S3, OmniPython firmware v1.30.0-preview.322.
"""

import wifi

wifi.connect_from_secrets()

import sensor_hub.hub  # noqa: E402

sensor_hub.hub.run(name="T-Embed hub", ble_name="T-Embed")
