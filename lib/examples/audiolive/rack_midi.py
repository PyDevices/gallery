# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

# deps: audioeffects, audioinstruments
# gallery: skip
"""Play a board as a USB MIDI instrument from a DAW.

Plug the board into a computer with a data cable and it appears as a MIDI device. Play
it and a polyphonic synth comes out of the board's speaker, through the same pedalboard
the touchscreen example uses. Turn a knob on your controller and the pedals move; send
a program change and the whole pedalboard changes. Nothing is needed on the computer
except something that sends MIDI: a DAW track, a MIDI monitor, or a USB keyboard routed
through either.

The board's USB MIDI function is ``midiports.usb_device``, over micropython-lib's
``usb-device-midi``, beside the board's serial port. Starting it makes the serial port
re-enumerate once. The MIDI messages are read with ``adafruit_midi``. ``MidiRack`` is
the reusable half: it turns those messages into sound and knows nothing about how they
arrived.

You should hear a note in tune with what you played, with overdrive and a tape echo
on it, and a chord of up to four notes when you hold one. The mod wheel raises the drive
on the note you are already holding. CC 74, the controller most keyboards label filter or
brightness, moves the second pedal's first knob. Program change 0 to 4 selects CRUNCH,
DIRT, FUZZ, CLEAN or LO-FI, and a note you hold carries on through the new pedals. Every ten seconds a line prints
what has arrived and what the audio cost, ending in ``starved``, the milliseconds of
silence the speaker had to invent while USB was busy. It should stay at zero.

This one owns the terminal, because its MIDI loop is the foreground, so it is run
rather than imported and left. The pump is torn down when the run ends.

Needs: a Waveshare ESP32-P4-WIFI6-Touch-LCD-4B with MicroPython firmware built with
``audiopump`` and an ``audioinstruments`` that has ``filter_oversample``, the ``usb-device-midi`` and ``midiports`` packages, and
``audiolive/__init__.py`` copied beside it. The board is the USB device, so connect it
to a computer's USB port.

Run it:

    mpremote mip install github:PyDevices/omnipython/packages/midiports
    mpremote mip install usb-device-midi
    mcuctl mkdir /lib/audiolive
    mcuctl put lib/examples/audiolive/__init__.py /lib/audiolive/__init__.py
    mcuctl run lib/examples/audiolive/rack_midi.py --follow --timeout 300

Tested on: Waveshare ESP32-P4-WIFI6-Touch-LCD-4B, an OmniPython firmware
v1.30.0-preview.322 build whose audioinstruments has ``filter_oversample``, played over
USB MIDI from a Windows computer.
"""

import time

import adafruit_midi
from adafruit_midi.control_change import ControlChange
from adafruit_midi.note_off import NoteOff
from adafruit_midi.note_on import NoteOn
from adafruit_midi.program_change import ProgramChange
from midiports import usb_device

import audiolive
from audiolive import SYNTH_PATCHES as PATCHES

INSTRUMENT = "poly106"
# Every note held is one more voice of the synth to render, on top of the
# pedals. Four voices with their filters at 1x fit beside any pedalboard in
# audiolive.SYNTH_PATCHES at 48 kHz on an ESP32-P4. Raise VOICES only if
# `starved` stays at 0 with the chords you play.
VOICES = 4
FILTER_OVERSAMPLE = 1   # 2 is the synth's own filter, about a third more per voice
MOUNT_TIMEOUT_MS = 10000
REPORT_MS = 10000

# Controller number -> (which pedal in the chain, which of its macros).
# These are the CCs a general-purpose controller already sends: 1 is the
# mod wheel, 74 and 71 are the two knobs the MIDI spec calls brightness and
# harmonic content, 91 is the reverb send. Nothing here is magic - it is a
# dict, and a user's own controller wants their own numbers in it.
CC_MAP = {
    1: (0, 0),          # mod wheel   -> first pedal, first knob (usually Drive)
    74: (1, 0),         # brightness  -> second pedal, first knob
    71: (0, 1),         # harmonics   -> first pedal, second knob
    91: (1, 2),         # reverb send -> second pedal, third knob (usually Mix)
}


def wait_for_mount(midi_in, timeout_ms=MOUNT_TIMEOUT_MS):
    """Wait for the computer to configure us, so we do not read into the void."""
    deadline = time.ticks_add(time.ticks_ms(), timeout_ms)
    while time.ticks_diff(deadline, time.ticks_ms()) > 0:
        if midi_in._itf.is_open():
            return True
        time.sleep_ms(50)
    print("the computer never configured us.")
    print("  check the cable is a data cable and is in the native USB jack,")
    print("  not only the UART bridge.")
    return False


class MidiRack:
    def __init__(self, patch=0):
        self.live = audiolive.LiveAudio(volume=audiolive.VOLUME)
        self.patch = patch
        # An instrument rather than the looped riff: this one is played.
        self.live.on_change = lambda live: print(
            "patch:", PATCHES[self.patch][0],
            [type(f).NAME for f in live.effects])
        self.live.play(PATCHES[patch][1], source=INSTRUMENT)
        # Every pedalboard on offer is built in the background and kept, so
        # after the first few seconds a patch change is a swap, not a build.
        self.live.prefetch([chain for _name, chain in PATCHES])
        self.synth = self.live.synth
        # A fifth note takes the voice of the oldest one, so a big chord
        # never asks the board for more than it can render.
        self.synth.voices = VOICES
        self.synth.filter_oversample = FILTER_OVERSAMPLE
        self.counts = {}
        self.held = set()

    def program_change(self, index):
        index %= len(PATCHES)
        if index == self.patch:
            return
        self.patch = index
        # The new pedals are built on a thread of their own while the old
        # ones are still playing, and swapped in with a short fade when they
        # are ready; on_change prints them then. The instrument underneath is
        # untouched, so a held note carries through.
        self.live.play(PATCHES[index][1])

    def control_change(self, controller, value):
        where = CC_MAP.get(controller)
        if where is None:
            return
        slot, macro = where
        try:
            self.live.knob(slot, macro, value)
        except (IndexError, KeyError):
            pass        # this pedal has no such knob; a CC is a wire message

    def note_on(self, pitch, velocity):
        # press() "now". There is no timestamped event queue in the pump
        # yet, so a note lands at the next block boundary rather than at a
        # frame you chose - fine for playing, not enough for a sequencer.
        self.synth.note_on(pitch, velocity)
        self.held.add(pitch)

    def note_off(self, pitch):
        self.synth.note_off(pitch)
        self.held.discard(pitch)

    def handle(self, msg):
        """One MIDI message from ``adafruit_midi``, turned into sound."""
        name = type(msg).__name__
        self.counts[name] = self.counts.get(name, 0) + 1
        if isinstance(msg, NoteOn):
            if msg.velocity:
                self.note_on(msg.note, msg.velocity)
            else:
                self.note_off(msg.note)
        elif isinstance(msg, NoteOff):
            self.note_off(msg.note)
        elif isinstance(msg, ControlChange):
            self.control_change(msg.control, msg.value)
        elif isinstance(msg, ProgramChange):
            self.program_change(msg.patch)

    def report(self):
        s = self.live.status()
        seen = ", ".join("%s %d" % (k, v) for k, v in sorted(self.counts.items()))
        print("%s | held %d | load %d%% worst %d/%d us starved %d ms"
              % (seen or "nothing yet", len(self.held), s["load_pct"],
                 s["worst_us"], s["block_us"], s["starved_ms"]))

    def stop(self):
        for pitch in tuple(self.held):
            self.note_off(pitch)
        self.live.stop()


def main():
    # The serial port re-enumerates once as MIDI joins it.
    midi_in, _midi_out = usb_device.ports()

    rack = MidiRack()
    print("pedalboard:", PATCHES[0][0],
          [type(f).NAME for f in rack.live.effects])
    print("play into it. program change 0-4 picks the pedalboard.")
    if not wait_for_mount(midi_in):
        rack.stop()
        return False

    midi = adafruit_midi.MIDI(midi_in=midi_in)
    next_report = time.ticks_add(time.ticks_ms(), REPORT_MS)
    try:
        while True:
            # receive() allocates even when nothing came, so ask the port
            # first: an idle loop then makes no garbage for the collector to
            # stop the audio over.
            if midi_in.any():
                while True:
                    msg = midi.receive()
                    if msg is None:
                        break
                    rack.handle(msg)
            else:
                # The audio is pulled by a C task on the other core, so
                # sleeping here costs it nothing at all.
                time.sleep_ms(2)
            if time.ticks_diff(next_report, time.ticks_ms()) <= 0:
                rack.report()
                next_report = time.ticks_add(time.ticks_ms(), REPORT_MS)
    except KeyboardInterrupt:
        print("stopping")
    finally:
        rack.report()
        rack.stop()
        midi_in.close()
    return True


# `mcuctl run` and `mpremote exec` both execute a file as `__main__`, so the
# documented way in still starts the loop. Importing the module does not, so
# `MidiRack` is reusable - rack_all.py does the same job from an LVGL timer.
if __name__ == "__main__":
    main()
