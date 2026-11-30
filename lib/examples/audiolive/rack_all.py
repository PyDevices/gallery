# SPDX-FileCopyrightText: 2026 Brad Barnett
#
# SPDX-License-Identifier: MIT

# deps: audioeffects, lvgl
# gallery: skip
"""Run a screen, USB MIDI and live audio on one board at once.

The microphone goes through a pedalboard and out of the speaker, the touchscreen
redraws an animated meter, and the board shows up on your computer as a MIDI device
that you play. Three busy things run on one chip.

The audio survives all three without a byte of silence, because the pump runs on its
own core. What an app has to budget is its own interpreter time, because LVGL spends it:
the display tick is a soft callback that runs between your bytecodes. Read the comment
on ``METER_MS``. A meter drawn the greedy way made a Python loop run forty thousand
times slower than the same meter drawn small.

You should hear the room come out of the speaker with overdrive and a tape echo on it,
under a tenth of a second late, while a bar sweeps across the screen. Play your MIDI
controller and a polyphonic synth joins in through the same pedals, up to four notes at
once. Tap a patch name and
the whole sound changes. The four numbers along the bottom are ``LOAD``, the share of
each block the effects use (under 100 is fine); ``WORST``, the slowest single block,
which should stay under the block length printed beside it; ``MIDI``, the messages
received; and ``STARVED``, the milliseconds of silence the speaker had to invent, which
should stay at ``0 ms``. Tap SOURCE to swap the microphone for the looped riff, the
fair comparison with no acoustic feedback. Wear headphones, or the microphone will find
the speaker and howl.

Import the module without a soft reset, so the REPL stays alive beside the audio, and
Ctrl-] leaves the terminal with the audio still playing.

Needs: a Waveshare ESP32-P4-WIFI6-Touch-LCD-4B with MicroPython firmware built with
LVGL, ``audiopump`` and an ``audioinstruments`` that has ``filter_oversample``, the ``usb-device-midi`` and ``midiports`` packages (as in
``rack_midi.py``), and ``audiolive/__init__.py`` copied beside it.

Run it:

    mcuctl mkdir /lib/audiolive
    mcuctl put lib/examples/audiolive/__init__.py /lib/audiolive/__init__.py
    mcuctl put lib/examples/audiolive/rack_all.py /lib/audiolive/rack_all.py
    mpremote exec "import audiolive.rack_all" repl

Tested on: Waveshare ESP32-P4-WIFI6-Touch-LCD-4B, an OmniPython firmware
v1.30.0-preview.322 build whose audioinstruments has ``filter_oversample``, played over
USB MIDI from a Windows computer.
"""

import time

from board_config import display_drv  # noqa: F401  (brings the panel up)
from display_driver import app  # noqa: F401  (LVGL flush, input, event loop)
import lvgl as lv

import audiolive
from audiolive import SYNTH_PATCHES as PATCHES

try:
    import adafruit_midi
    from adafruit_midi.control_change import ControlChange
    from adafruit_midi.note_off import NoteOff
    from adafruit_midi.note_on import NoteOn
    from adafruit_midi.program_change import ProgramChange
except ImportError:
    adafruit_midi = None

MIDI_POLL_MS = 5          # the MIDI pump rides the display loop
STATUS_MS = 500

# The synth's voices are what a held chord costs, and they come on top of
# the microphone, the pedals and the lit panel; rack_midi.py says more.
VOICES = 4
FILTER_OVERSAMPLE = 1

# Controller number -> (which pedal in the chain, which of its macros).
# The same map rack_midi.py uses, so one controller drives either example.
CC_MAP = {
    1: (0, 0),          # mod wheel   -> first pedal, first knob (usually Drive)
    74: (1, 0),         # brightness  -> second pedal, first knob
    71: (0, 1),         # harmonics   -> first pedal, second knob
    91: (1, 2),         # reverb send -> second pedal, third knob (usually Mix)
}

# THE METER: A SMALL STRIP, EIGHT TIMES A SECOND. Both of those numbers are
# the point of this example, so here is what they cost.
#
# `display_driver` runs `lv.task_handler()` from a `machine.Timer` at 10 ms,
# and MicroPython delivers a `machine.Timer` callback through
# `micropython.schedule` -- a soft callback the VM drains BETWEEN BYTECODES.
# So LVGL is not competing with your code from somewhere else. It IS your
# thread, running LVGL instead of your loop. Whatever one repaint costs, you
# pay it out of your own interpreter time.
#
# What one repaint costs is the INVALIDATED AREA. An `lv.bar` invalidates the
# whole widget when its value changes, LVGL re-renders every pixel of it into
# the panel's framebuffer in PSRAM, and the driver then cache-syncs those
# rows. Measured on the P4 Touch-LCD-4B with this example playing:
#
#     bar size      pixels    one repaint
#     696 x 240     167 040     67.8 ms
#     696 x 120      83 520     32.0 ms
#     696 x  60      41 760     19.5 ms
#     348 x  40      13 920     10.7 ms
#     174 x  24       4 176      8.3 ms
#
# Read that as about 8 ms of fixed cost plus 0.4 us a pixel. Now the cliff.
# A 300-iteration Python loop, in this example, while all of that runs:
#
#     696 x 240 every 30 ms     20 340 ms      <-- the app looks hung
#     696 x 240 every 125 ms         0.50 ms
#     696 x 120 every 30 ms          0.50 ms
#     174 x  24 every 30 ms          0.49 ms
#
# One configuration is forty thousand times slower than the others, and it
# is the one where a repaint (67.8 ms) takes longer than the tick that asks
# for it (10 ms): the next tick is already queued when the repaint returns,
# so repaints run back to back and Python never gets the gap. That is the
# whole of the "rack_all hangs when you tap SOURCE" bug. The audio was never
# the casualty -- `starved` read 0 ms throughout -- the interpreter was.
#
# THE RULE, and it is a cheap one to keep: an animation should cost less
# than one LVGL refresh period (about 33 ms) per repaint, and should not ask
# for repaints faster than it costs. A strip 696 x 40 at 8 Hz is about 14 ms
# eight times a second -- eleven per cent of the thread - and it is still a
# bar sweeping across the screen from the other side of the room.
METER_MS = 125
METER_H = 40

BG = lv.color_hex(0x101014)
PANEL = lv.color_hex(0x1E1E26)
FG = lv.color_hex(0xE8E8F0)
ACCENT = lv.color_hex(0xFF8C32)
GOOD = lv.color_hex(0x3FD07F)
BAD = lv.color_hex(0xFF4040)
DIM = lv.color_hex(0x3A3A48)


def _guarded(fn):
    """Never let an exception escape into an LVGL callback."""

    def wrapper(*args):
        try:
            fn(*args)
        except Exception as exc:  # noqa: BLE001
            print("rack_all:", exc)

    return wrapper


class AllAtOnce:
    def __init__(self):
        # A deeper ring than the module default, for the same reason
        # rack_gui uses one: a lit 720x720 panel is a megabyte read out of
        # PSRAM per frame and the graph is in PSRAM too, so every block costs
        # more and the worst block costs a lot more. See audiolive's DMA
        # comment for the measurements.
        audiolive.DMA_DESC = audiolive.DMA_DESC_GUI
        self.live = audiolive.LiveAudio(volume=audiolive.VOLUME)
        self.patch = 0
        self.live.on_change = lambda live: print(
            "patch:", PATCHES[self.patch][0],
            [type(f).NAME for f in live.effects])
        self.midi_count = 0
        self._ccs = {}
        self.synth = None
        self.midi = None
        self.phase = 0
        self.mic = True

        # The riff, built here rather than when SOURCE is tapped. Tapping it
        # used to appear to hang the app: the phrase is a long pure-Python
        # loop, and under a lit panel the display timer's soft IRQ leaves
        # the interpreter so little that it does not finish. See
        # LiveAudio.prepare.
        self.live.prepare("riff")

        # mic -> effect -> speaker. Capture and playback are the two halves
        # of ONE I2S channel pair on this board, so they share a clock tree
        # and cannot drift apart.
        self.live.play(PATCHES[0][1], source="input")
        # Every pedalboard on offer is built in the background and kept, so
        # after the first few seconds a patch change is a swap, not a build.
        self.live.prefetch([chain for _name, chain in PATCHES])
        self._build_screen()
        self._start_midi()

        # Keep the handles. A timer you cannot pause or delete is a timer you
        # cannot take out of the picture, and taking one out is how you find
        # out what it costs.
        self.timers = {
            "meter": lv.timer_create(_guarded(self._on_meter), METER_MS, None),
            "status": lv.timer_create(_guarded(self._on_status), STATUS_MS,
                                      None),
        }
        if self.midi is not None:
            self.timers["midi"] = lv.timer_create(_guarded(self._on_midi),
                                                  MIDI_POLL_MS, None)

    # --- USB ---------------------------------------------------------------

    def _start_midi(self):
        """The board's USB MIDI function, beside its serial port."""
        if adafruit_midi is None:
            print("adafruit_midi or midiports is not installed; running without MIDI")
            return
        try:
            from midiports import usb_device
        except ImportError:
            print("usb-device-midi is not installed; running without MIDI")
            return
        # The serial port re-enumerates once as MIDI joins it.
        self.midi_in, _midi_out = usb_device.ports()
        self.midi = adafruit_midi.MIDI(midi_in=self.midi_in)
        self.synth = None

    def _ensure_synth(self):
        """Add the instrument the first time somebody actually plays.

        Not at startup: an instrument nobody presses is a graph nobody
        hears, and it costs a block of CPU anyway. Adding it re-makes the
        source as a two-voice mixer - microphone on one voice, instrument
        on the other - so the room and the string come through the same
        pedals together.
        """
        if self.synth is None:
            self._set_source(True)
            self.synth = self.live.synth
            self.synth.voices = VOICES
            self.synth.filter_oversample = FILTER_OVERSAMPLE
        return self.synth

    def _on_midi(self, _t):
        # receive() allocates even when nothing came, so ask the port first:
        # a quiet controller then makes no garbage beside the audio.
        if not self.midi_in.any():
            return
        # A knob turned fast sends a CC every few milliseconds, and moving a
        # pedal's knob costs 10 to 25 ms here with the synth playing, much
        # of it waiting for the pump to finish a block. Acted on one by one,
        # a sweep that piled up behind a slow pass held this thread, the
        # screen and the USB port for over a second. So only the last value
        # each controller sent in this pass is applied; notes and program
        # changes go in order.
        try:
            while True:
                msg = self.midi.receive()
                if msg is None:
                    break
                if isinstance(msg, ControlChange):
                    self.midi_count += 1
                    self._ccs[msg.control] = msg.value
                    continue
                if isinstance(msg, ProgramChange):
                    # The knobs moved before the patch changed belong to
                    # the old patch.
                    self._apply_ccs()
                self.handle(msg)
        finally:
            self._apply_ccs()

    def _apply_ccs(self):
        ccs, self._ccs = self._ccs, {}
        for controller, value in ccs.items():
            self._control_change(controller, value)

    def handle(self, msg):
        """Act on one ``adafruit_midi`` message. The same shape rack_midi.py has.

        Split out from the timer above so a harness can hand messages in with
        no host attached: everything above the USB endpoint is this method.
        """
        self.midi_count += 1
        if isinstance(msg, NoteOn) and msg.velocity:
            self._ensure_synth().note_on(msg.note, msg.velocity)
        elif isinstance(msg, (NoteOn, NoteOff)):
            if self.synth is not None:
                self.synth.note_off(msg.note)
        elif isinstance(msg, ControlChange):
            self._control_change(msg.control, msg.value)
        elif isinstance(msg, ProgramChange):
            self._select(msg.patch % len(PATCHES))

    def _control_change(self, controller, value):
        """A knob on your controller moves a knob on the pedalboard.

        The same map as rack_midi.py, and nothing about it is magic: it is
        a dict, and your own controller wants your own numbers in it.
        """
        where = CC_MAP.get(controller)
        if where is None:
            return
        slot, macro = where
        try:
            self.live.knob(slot, macro, value)
        except (IndexError, KeyError):
            pass        # this pedal has no such knob; a CC is a wire message

    # --- the screen --------------------------------------------------------

    def _build_screen(self):
        scr = lv.screen_active()
        scr.set_style_bg_color(BG, 0)
        hres = display_drv.width
        vres = display_drv.height
        pad = max(6, hres // 60)
        unit = max(44, hres // 9)

        row = lv.obj(scr)
        row.set_size(hres - 2 * pad, unit)
        row.align(lv.ALIGN.TOP_MID, 0, pad)
        self._flat(row)
        row.set_flex_flow(lv.FLEX_FLOW.ROW)
        row.set_flex_align(lv.FLEX_ALIGN.SPACE_EVENLY, lv.FLEX_ALIGN.CENTER,
                           lv.FLEX_ALIGN.CENTER)
        self.buttons = []
        for i, (name, _chain) in enumerate(PATCHES):
            btn = lv.button(row)
            btn.set_size(lv.pct(100 // (len(PATCHES) + 2)), lv.pct(100))
            btn.set_style_bg_color(ACCENT if i == 0 else PANEL, 0)
            lab = lv.label(btn)
            lab.set_text(name)
            lab.center()
            btn.add_event_cb(_guarded(self._make_patch_cb(i)),
                             lv.EVENT.CLICKED, None)
            self.buttons.append(btn)

        self.source_btn = lv.button(row)
        self.source_btn.set_size(lv.pct(16), lv.pct(100))
        self.source_btn.set_style_bg_color(PANEL, 0)
        self.source_label = lv.label(self.source_btn)
        self.source_label.set_text("MIC")
        self.source_label.center()
        self.source_btn.add_event_cb(_guarded(self._on_source),
                                     lv.EVENT.CLICKED, None)

        # A bar that sweeps across the panel. It has no meaning yet: there is
        # no tap on the pump, so nothing can read what is going out without
        # standing in its path. It is here to make the display do real work
        # while the audio plays - but a STRIP, not a third of the screen,
        # and eight times a second rather than thirty. See METER_MS above for
        # what the greedy version cost and why it looked like a hang.
        self.meter = lv.bar(scr)
        self.meter.set_size(hres - 2 * pad, METER_H)
        self.meter.align(lv.ALIGN.CENTER, 0, -unit // 2)
        self.meter.set_range(0, 100)
        self.meter.set_style_bg_color(PANEL, lv.PART.MAIN)
        self.meter.set_style_bg_color(ACCENT, lv.PART.INDICATOR)

        self.big = lv.label(scr)
        self.big.set_style_text_color(FG, 0)
        self.big.align(lv.ALIGN.CENTER, 0, vres // 4)
        self.big.set_text("starting ...")

        self.starved = lv.label(scr)
        self.starved.set_style_text_color(GOOD, 0)
        self.starved.align(lv.ALIGN.BOTTOM_MID, 0, -pad)
        self.starved.set_text("STARVED 0 ms")

    def _flat(self, obj):
        obj.set_style_bg_opa(0, 0)
        obj.set_style_border_width(0, 0)
        obj.set_style_pad_all(0, 0)
        obj.remove_flag(lv.obj.FLAG.SCROLLABLE)

    def _make_patch_cb(self, index):
        def cb(_e):
            self._select(index)

        return cb

    def _select(self, index):
        self.patch = index
        for i, btn in enumerate(self.buttons):
            btn.set_style_bg_color(ACCENT if i == index else PANEL, 0)
        # Returns at once; the new chain is built off this thread and
        # announced by on_change when it is playing.
        self.live.play(PATCHES[index][1])

    def _set_source(self, with_synth):
        """Re-make the source: microphone or riff, plus the instrument."""
        first = "input" if self.mic else "riff"
        names = (first, "poly106") if with_synth else (first,)
        self.live.source(names if len(names) > 1 else first)
        self.source_label.set_text("MIC" if self.mic else "RIFF")

    def _on_source(self, _e):
        was = self.mic
        self.mic = not self.mic
        try:
            self._set_source(self.synth is not None)
        except RuntimeError as exc:
            # A board whose capture is on a different I2S port from playback
            # cannot do this; say so rather than failing silently.
            print("source:", exc)
            self.mic = was
            self._set_source(self.synth is not None)

    # --- the numbers -------------------------------------------------------

    def _on_meter(self, _t):
        # Bigger steps than the 30 ms version took, so eight frames a second
        # still sweeps the bar across in about two and a half seconds.
        self.phase = (self.phase + 10) % 200
        self.meter.set_value(self.phase if self.phase <= 100
                             else 200 - self.phase, 0)

    def _on_status(self, _t):
        s = self.live.status()
        self.big.set_text("LOAD %d%%   WORST %d us of %d   MIDI %d"
                          % (s["load_pct"], s["worst_us"], s["block_us"],
                             self.midi_count))
        if s["why"]:
            # The pump stopped on its own. It runs on the other core and has
            # no interpreter to raise at you, so this is how it says so - and
            # tapping any patch calls play(), which starts a fresh one.
            self.starved.set_text("AUDIO STOPPED: %s - tap a patch" % s["why"])
            self.starved.set_style_text_color(BAD, 0)
            return
        ms = s["starved_ms"]
        self.starved.set_text("STARVED %d ms" % ms)
        self.starved.set_style_text_color(GOOD if ms == 0 else BAD, 0)


rack = AllAtOnce()
print("running. starved should stay at 0 ms.")
print("this is mic -> pedals -> speaker: wear headphones.")
time.sleep_ms(1)
