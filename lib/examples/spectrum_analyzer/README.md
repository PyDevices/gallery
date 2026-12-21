# spectrum

A spectrum analyzer that is built to look good rather than to measure
anything. It draws log-spaced bars from 20 Hz to 20 kHz in a cool gradient,
with peak caps that hang and then fall, a faint reflection under the baseline,
and frequency labels along the bottom. On a board running usbhost's USB sound
card it shows the audio the PC is playing. The levels are computed in C, in
the sound card's pump. Everywhere else it plays fake music.

![800x480](../../../docs/screenshots/spectrum_800x480.gif)

| 800x480, segmented | 320x170 (T-Embed) |
|:--:|:--:|
| ![segmented](../../../docs/screenshots/spectrum_800x480_segmented.png) | ![320x170](../../../docs/screenshots/spectrum_320x170.png) |

## Run it

Install `omnipython-applibs` (`>= 0.2.1rc9` for `capture.py`) and
`omnipython-pygraphics` on desktop Python.
Installing `spectrum_analyzer` with `omip` pulls in `spectrum` automatically;
when running from a checkout on MicroPython, install `spectrum` from the mip index.

From `lib/`:

```bash
micropython examples/spectrum_analyzer/spectrum_analyzer.py
SPECTRUM_STYLE=segmented micropython examples/spectrum_analyzer/spectrum_analyzer.py
OMNIPYTHON_WIDTH=320 OMNIPYTHON_HEIGHT=170 OMNIPYTHON_SCALE=3 micropython examples/spectrum_analyzer/spectrum_analyzer.py
```

On desktop the window opens at 800x480. On a board, the example takes its size
from the panel. It prints the frame rate and the cost of each part of a frame
every five seconds.

## What's where

[`spectrum.spectrum_view`](https://github.com/PyDevices/apps/blob/main/lib/spectrum/spectrum_view.py) does the drawing and knows nothing about audio. Hand
`SpectrumView.update()` one level per band, from 0 to 1, and it handles the
ballistics itself: bars rise fast and fall at a steady rate, and the peak caps
hold for about half a second before dropping with gravity. The palette, band
count, timings and colours are constants at the top of the file.

[`spectrum.fake_music`](https://github.com/PyDevices/apps/blob/main/lib/spectrum/fake_music.py) is the stand-in source: a four-bar loop at 120 BPM with kick,
snare, hats, bass, a pad and a lead, plus a dead stop and a breakdown so you
can watch the fall-off. Its docstring has the arrangement. The loop is seeded,
so every run is the same.

[`capture.py`](capture.py) renders headless under MicroPython and reports timings, and
[`make_captures.py`](make_captures.py) (CPython with Pillow) turns those renders into the images
in [`docs/screenshots/`](../../../docs/screenshots/).

## How it stays cheap

One set of precomputed columns is shared across all bars. The background is
painted in strips, and each frame sends only the bar rows that changed to the
display.

On desktop MicroPython at 800x480 with 48 bands, headless rendering
(`capture.py 800 480 60 30`) takes 22.3 ms to set up and about 1.01 ms for
fake data plus 0.77 ms to draw per frame (1.82 ms worst). The timer targets a
16 ms period, resting for the duration of any frame that overruns it.

## On the ESP32-P4 panel

![The P4 panel's framebuffer, music playing](../../../docs/screenshots/spectrum_p4_music.png)

This needs a firmware with audiodsp's
[`audioanalysis`](https://github.com/PyDevices/audiodsp/blob/main/docs/reference/analysis-and-utilities.md#audioanalysis)
(`--modules all` has it). `spectrum.pump_levels.TapLevels` meters any stream audiodsp's
pump plays, through the pump's tap, read in C: a file, the drum machine, or a
USB sound card playing through the pump (usbhost's `examples/usb_soundcard.py`).
`spectrum.analyzer.levels_for(out)` builds one for an `AudioOut` that's playing.
