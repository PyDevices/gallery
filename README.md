# Gallery

The gallery is a set of showcase apps for the OmniPython stack: a piano, a
spectrum analyzer, games, dashboards, a TV remote, a photo viewer and more.
Each one draws with the same code on a MicroPython-compatible board, a
CircuitPython-compatible board, a desktop window, a browser tab and an Android
phone.

## Try one in your browser

Open [gallery.omnipython.org](https://gallery.omnipython.org/),
choose an app and press run. Nothing to install.

## Run one on your computer

The apps live in `lib/examples`. From `lib/`, with the OmniPython stack
installed for your interpreter:

```bash
cd lib
micropython examples/piano.py
```

Apps with their own folder have a README with options and screenshots, for
example [spectrum](lib/examples/spectrum_analyzer/README.md).

## Install one on a board

Each app folder has a manifest in `packages/`. On a board with Wi-Fi:

```python
import omip

omip.install("github:PyDevices/gallery/packages/tiny_toasters.json")
```

Swap `tiny_toasters` for any other file name in [packages/](packages/). `omip`
resolves dependencies from `lib.omnipython.org` as well as `micropython-lib`.
Apps that use shared Gallery helpers install them through the `utils` manifest.
On MicroPython, stock `mip` can use `index="https://lib.omnipython.org"` for
manifests with plain package dependencies. Use `omip` for native packages
from the index and minimum-version requirements.

[Add an example](docs/guides/add-a-gallery-example.md) · [Roadmap](ROADMAP.md)

Made by [PyDevices](https://pydevices.com).
