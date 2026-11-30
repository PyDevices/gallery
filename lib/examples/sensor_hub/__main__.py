# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

"""Run the sensor hub on your computer or a board.

Starts the hub on the web port ``--port`` (default 80, so pick another such as 8080 if your
computer won't let you use it) and the UDP port ``--udp-port`` (default 5005). ``--no-ble``
skips Bluetooth and ``--name`` names the hub. On a board, ``main.py`` joins Wi-Fi first (see
the README) and then calls ``sensor_hub.hub.run()``. ``--plant drop_feed`` starts a hub whose
feed is dead on purpose, to prove that ``check_hub.py`` can fail.

Needs: MicroPython or CPython; on a board, Wi-Fi and the board's ``main.py`` (see
``board_main.py``).

Run it:

    cd lib
    micropython -m examples.sensor_hub --port 8080 --no-ble

Tested on: desktop MicroPython v1.30.0-preview and CPython 3.12 on Linux with SDL2.
"""

import sys

from . import hub

args = sys.argv[1:]
opts = {}
while args:
    a = args.pop(0)
    if a == "--port":
        opts["port"] = int(args.pop(0))
    elif a == "--udp-port":
        opts["udp_port"] = int(args.pop(0))
    elif a == "--no-ble":
        opts["ble"] = False
    elif a == "--name":
        opts["name"] = args.pop(0)
    elif a == "--plant":
        opts["plant"] = args.pop(0)
hub.run(**opts)
