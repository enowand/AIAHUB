# AIA Hub video guide

The site is connected to the two videos in `assets/videos`:

- `Virtual Tour.mp4` is the only background media on the cover page (`index.html`). It starts muted, fills the screen, and loops. A dark tint keeps the words readable. While it loads, the page uses a plain theme-coloured background; it does not show the old running photo.
- `Class Project video.mp4` is the player on the home page (`home.html`). Visitors press play, and can pause or seek with the video controls. It does not autoplay and waits to load until someone plays it.

## Replacing either video

1. Put the replacement MP4 in `assets/videos`.
2. Either keep the current filename, or update the matching `<source src="…">` in `index.html` or `home.html`.
3. Keep `%20` in the source path wherever the filename contains a space. For example: `assets/videos/Virtual%20Tour.mp4`.
4. For the home video, change its `poster` image in `home.html` if you want a different still image before playback.

## Useful video settings

- Use MP4 with H.264 video and AAC audio for broad browser support.
- Keep the virtual tour wide (16:9 is a good fit) and avoid important text near the edges because the page crops it to fill the background.
- The virtual tour is muted because browsers block autoplay with sound. The home player has sound and standard controls.
- `Class Project video.mp4` is about 647 MB, which is very large for a web video. It is set to load only when someone presses play, but making a smaller web copy will make playback quicker. If you compress it, replace that file with the smaller copy and keep the same filename.
