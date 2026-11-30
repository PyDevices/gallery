# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

"""Boot an Adafruit FunHouse into a sensor node for the hub.

Publishes temperature, humidity, pressure, light, motion and signal strength to the
hub every two seconds and shows a status on the screen. The DotStars are switched
off. Ctrl-C at the REPL stops it. Set ``HUB`` to the hub's address.

Needs: an Adafruit FunHouse with MicroPython and Wi-Fi, the ``sensor_hub`` files in
``/lib``, and a hub on your network.

Run it:

    mcuctl put lib/examples/sensor_hub/funhouse_main.py /main.py
    mcuctl hard-reset
"""

HUB = ""  # the hub's address, e.g. "192.168.1.20"
NODE = "funhouse"

if not HUB:
    raise ValueError("funhouse_main.py: set HUB to your sensor hub's address, e.g. HUB = \"192.168.1.20\"")

from sensor_hub import funhouse_node

funhouse_node.run(HUB, node=NODE)
