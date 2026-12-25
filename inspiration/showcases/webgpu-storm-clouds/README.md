<div align="center">

# WebGPU Storm Clouds

**A volumetric sky for a homepage hero, with sunlit clouds on one side and forked lightning on the other. Raw WebGPU, no engine.**

<a href="https://anriku-ventures.github.io/webgpu-storm-clouds/"><img src="../../../captures/previews/showcases/webgpu-storm-clouds.jpg" width="100%" alt="Bright white clouds on the left facing a dark storm cloud on the right, under the title WebGPU storm clouds"></a>

<sub><a href="https://anriku-ventures.github.io/webgpu-storm-clouds/">Open the demo</a> (needs WebGPU) · <a href="https://github.com/anriku-ventures/webgpu-storm-clouds">Repository</a> (MIT) · <a href="BUILD-PROMPT.md"><b>Build prompt for AI agents →</b></a></sub>

</div>

## At a glance

| | |
|:--|:--|
| **What it is** | The cloud renderer from the [anriku.com](https://anriku.com) homepage, published as a demo, a single JavaScript file and an npm package. |
| **Author** | [Anriku Ventures](https://github.com/anriku-ventures) |
| **Stack** | WebGPU and WGSL with no 3D engine; TypeScript; built with Bun. |
| **Size** | Release v1.0.3: `clouds.js` is 227 KB and the offline `clouds.html` demo is 580 KB. |
| **Performance budget** | 15 ms per frame on average, capped at 60 fps and 2 million rendered pixels. |
| **Licence** | **MIT.** The demo's wordmark font is SIL OFL 1.1. |

## What to study

1. **Spend the budget where things move.** Clouds barely change between frames, so the view is split into [six vertical strips](https://github.com/anriku-ventures/webgpu-storm-clouds/blob/v1.0.3/src/storm/cloud-history.ts). One strip is marched per frame and blended into what was there before.
2. **Draw the fast thing separately.** A lightning bolt can come and go before the first strip is refreshed, so it is [drawn live on every frame](https://github.com/anriku-ventures/webgpu-storm-clouds/blob/v1.0.3/src/storm/shaders/cloud/bolt-entry.wgsl) and never enters that history.
3. **Measure the visitor's GPU.** The renderer [times its real frames](https://github.com/anriku-ventures/webgpu-storm-clouds/blob/v1.0.3/src/storm/policy.ts) in quiet weather and again 2.413 seconds in, during a lightning strike. The slower result decides whether the live version is shown.
4. **Design the fallback first.** Reduced motion, missing WebGPU, a lost device or a missed budget all lead to a painting of the same sky.
5. **Build the volume once.** Two 3D density textures, one calm and one stormy, are generated on the GPU at start. Each pixel then marches a ray through them.
6. **Show the source.** [View WGSL](https://anriku-ventures.github.io/webgpu-storm-clouds/?shader=storm-cloud) opens the assembled shaders with a jump-to-source menu, copy and download. It works without WebGPU.

## What we checked

Observed on 2026-12-25 in a Chromium browser on a Mac:

- In a smaller window, the speed check passed and the demo reported 60 fps.
- At 1440 × 900 it measured 11.5 ms in quiet weather and 18.5 ms with lightning, missed its 15 ms limit, and showed the still image as designed.
- With the speed check off at that size, it ran live at 52 to 58 fps.

Not tested: phones, Windows, Firefox, Safari, the npm package and the offline file.

## Source and rights

Suggested by the author in [issue #6](https://github.com/JayDev-27/Designora/issues/6). Technical details come from the README and source at [v1.0.3](https://github.com/anriku-ventures/webgpu-storm-clouds/tree/v1.0.3) (commit `d9993c4`). MIT, © 2026 Anriku Ventures OÜ. No source code is copied here; the preview is our own capture of the public demo.
