# Roadmap

Planned work for the gallery. Bugs, and things you need that don't work yet,
go to [issues](https://github.com/PyDevices/gallery/issues).

## Examples

- The spectrum example draws with the spectrum view the apps install, instead
  of a copy of its own that has drifted.
- Examples set up their boards through board configs and draw with pygraphics.
  The older framebuf helpers in `lib/utils` retire as examples move off; the
  layers that run Peter Hinch's GUIs and the `tft_*` demos stay.

## Apps

- google_photos: playlists. Keep several saved picks (Wedding, Christmas,
  Grandkids) and choose which one the frame shows.
- An MJPEG video player that plays a file from SD through `jpegio` onto any
  display, with its frame rate measured on an S3 with an SPI panel and on the
  P4's hardware decoder, and the ffmpeg line that makes the file.
