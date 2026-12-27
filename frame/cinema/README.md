# Frame Check for theatrical subtitles

[Open the example](https://vanilla99.github.io/cut/frame/cinema/?lang=en) · [中文版](https://vanilla99.github.io/cut/frame/cinema/?lang=zh)

Use a still or a playback proxy with the same framing as the screening master. Enter the pixel widths of any black bars already baked into the image. Draw a box around the subtitle including its outline and shadow. Set the inset requested by the venue. “Proposed” shows the minimum horizontal and vertical moves that would put the box inside both guides. Wide or tall blocks may need a smaller font or different wrapping.

## Example

The original Blender still has a 1998 × 1080 raster with 121 black rows along both the top and bottom. The active picture ends at y = 959. At 5%, round 838 × 0.05 inward to 42 pixels. The bottom guide is now at y = 917. A subtitle at y = 980 with a height of 64 pixels ends at y = 1044 and needs to move up 127 pixels. The PNG export includes both boxes.

## Scope

Use the festival's own requirements. The default is informed by the [Berlinale's technical requirements](https://www.berlinale.de/en/film-entry/technical-specifications/festival-media.html). This implementation measures each inset from the active picture. Container labels use dimensions listed by [Film Festival Cologne](https://filmfestival.cologne/en/technical-requirements-for-dcp-delivery). An image can have a different active ratio from the container, as shown in the [ISDCF guidance](https://www.isdcf.com/registry/projectoraspectratios/).

A result is for one manually marked frame. Check the cues, image version, DCP and actual projection separately. No files are sent to a server. The downloaded report contains the chosen frame and omits the local filename.

The [geometry functions](src/matte.mjs) and [five test cases](test/matte.test.mjs) use Node's built-in runner. Run `node --test test/matte.test.mjs` from this directory. The offline page bundles the code and illustration. Vanilla99 made this independent example with AI assistance.
