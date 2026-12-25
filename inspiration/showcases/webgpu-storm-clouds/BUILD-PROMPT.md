# Build prompt: a volumetric sky hero in WebGPU

Background: [README.md](README.md). This prompt asks for an original piece of similar scope. It was written for
Designora from the public README and source, and contains no upstream code.

```text
Build a real-time volumetric sky as a homepage hero. Text sits on top of it, so it must stay calm, readable and fast.

CONSTRAINTS
- WebGPU and WGSL only. No three.js or other engine.
- One <canvas> behind normal HTML. Expose init(canvas, options) and destroy().
- The page must be complete and good-looking before the canvas appears, and if it never does.

SCENE
- Left: bright cumulus lit by a warm sun. Right: a dark storm bank with cold light.
- A clear band of sky between them, where the headline can sit with enough contrast.
- Slow drift. Every few seconds the storm lights up from inside and one forked bolt drops below it.
- A random seed changes the cloud shapes on each visit. The composition stays the same.

RENDERING
- Generate cloud density once, on the GPU, into 3D textures: one calm, one stormy.
- For each pixel, find where the view ray enters and leaves the cloud box, then march front to back with
  Beer-Lambert absorption. Add a short march toward the sun for self-shadowing. Stop when the ray is nearly opaque.
- Offset ray starts with noise and vary the offset over time, so banding averages away.
- Split the view into vertical strips. March one strip per frame and blend it into an accumulated image.
  March the whole view several times before the first visible frame.
- Draw the bolt separately on every frame, over the accumulated clouds, and let dense cloud hide it.
- Render the soft sky at reduced resolution. Work in linear HDR and tone-map once at the end.

PERFORMANCE
- Budget: 15 ms average GPU time per frame. Cap at 60 fps and about 2 million rendered pixels.
- Before showing the canvas, time real frames twice: in quiet weather and during a strike. Use the slower result.
- Pause when the hero is off screen or the tab is hidden. Allocate nothing per frame.

FALLBACK
- Show a still image of the same sky when WebGPU is missing, the budget is missed, the device is lost, or the visitor
  prefers reduced motion. Do not start the renderer at all for reduced motion.
- Keep flashes soft and rare. Never flash more than three times in any second.

VERIFY
- Compare screenshots at 1440 x 900 and 1920 x 1080: quiet, mid-strike, and fallback.
- Check headline contrast over the brightest cloud. Check that moving clouds leave no ghost trails.
- Report quiet and strike frame times, the device used, and anything you could not test.

DELIVER
- The hero component, a small demo page with pause and new-sky controls, the still image, and a short README.
```

If you reuse code from the original instead of writing your own, keep its MIT licence and copyright notice.
