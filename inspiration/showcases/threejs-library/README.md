<div align="center">

# Three.js Library

**Eleven scroll-driven three.js worlds, plus Suzume Doorway, a complete 3D experience you walk into.**

<a href="https://threejs-scroll-showcases.vercel.app/"><img src="https://raw.githubusercontent.com/JayDev-27/threejs-library/abd8f49e9db5625a0769fd51c029eb9343961abb/assets/screenshots/gallery-overview.png" width="100%" alt="The Three.js Library gallery: a list of eleven worlds over an alpine lake at dawn"></a>

<sub><a href="https://threejs-scroll-showcases.vercel.app/">Open the gallery</a> · <a href="https://github.com/JayDev-27/threejs-library">Repository</a> · <a href="BUILD-PROMPT.md"><b>Build prompt for AI agents →</b></a></sub>

</div>

## At a glance

| | |
|:--|:--|
| **What it is** | Finished 3D worlds, each with an art-directed camera journey. Feed one scroll progress from 0 to 1 and the camera flies, the light changes and the story unfolds. |
| **Author** | [JayDev-27](https://github.com/JayDev-27). The scroll worlds are integrated and adapted from Threejs scroll showcases by the same author (MIT). |
| **Stack** | WebGL 2 and GLSL. The worlds are plain ES modules on a bundled three.js r180. The doorway app uses three.js r181, GSAP ScrollTrigger, Lenis and Vite. |
| **Assets** | The scroll worlds are procedural. Suzume Doorway also uses photographic image plates and local fonts. |
| **Rendering** | HDR pipeline with bloom, light shafts, ambient occlusion, ACES grading and planar water reflections. |
| **Licence** | The README says **MIT**, but the repository has no `LICENSE` file yet. The author also notes that the doorway cover artwork's licence is not established, so don't reuse those images. |

## The worlds

| # | World | The journey | Open |
|--:|:--|:--|:--|
| 01 | Nature, *Verdant* | Dawn to full day over an alpine valley: spruce and birch, grass, wildflowers, a mirror lake | [▶](https://threejs-scroll-showcases.vercel.app/showcase.html?s=nature) |
| 02 | Japanese, *Yoizakura* | Vermilion torii, stone lanterns, night sakura, a five-storey pagoda in a moonlit pond | [▶](https://threejs-scroll-showcases.vercel.app/showcase.html?s=japanese) |
| 03 | Cyberpunk, *Neon Rain* | A wet megacity street with reflections, neon signage, hover traffic, holographic koi | [▶](https://threejs-scroll-showcases.vercel.app/showcase.html?s=cyberpunk) |
| 04 | Gaming, *Level Up* | Voxel islands over a synthwave grid, a coin trail, pixel sprites, a portal | [▶](https://threejs-scroll-showcases.vercel.app/showcase.html?s=gaming) |
| 05 | Health, *Vital* | DNA, a living cell, the bloodstream, firing neurons, a beating heart with ECG | [▶](https://threejs-scroll-showcases.vercel.app/showcase.html?s=health) |
| 06 | Space, *Event Horizon* | A living planet, an asteroid belt, a ringed giant, a nebula, a black hole | [▶](https://threejs-scroll-showcases.vercel.app/showcase.html?s=space) |
| 07 | Underwater, *Abyss* | A reef under caustics, fish schools, kelp, a whale, bioluminescent jellyfish | [▶](https://threejs-scroll-showcases.vercel.app/showcase.html?s=underwater) |
| 08 | Mythology, *Olympus* | A marble temple above a sea of cloud, a thunderstorm, an eternal flame, constellations | [▶](https://threejs-scroll-showcases.vercel.app/showcase.html?s=mythology) |
| 09 | Fantasy, *Arcanum* | Floating isles under an aurora, an elder tree of light, a crystal spire, a rune circle | [▶](https://threejs-scroll-showcases.vercel.app/showcase.html?s=fantasy) |
| 10 | Jaipur, *Gulabi Nagar* | Hawa Mahal over a bazaar, decorated elephants, cusped arches, rangoli, a stepwell of diyas | [▶](https://threejs-scroll-showcases.vercel.app/showcase.html?s=jaipur) |
| 11 | Suzume Door, *Sunset Sanctuary* | A weathered timber door in a twilight meadow | [Source](https://github.com/JayDev-27/threejs-library/blob/abd8f49e9db5625a0769fd51c029eb9343961abb/public/showcases/scenes/suzume.js) |

The hosted gallery serves worlds 1 to 10. World 11 runs from the repository.

## Suzume Doorway

The repository's main app opens on a photographic closed door. As you scroll, the flat image hands over to real 3D geometry, the door opens, and the camera crosses into a meadow of 55,000 instanced grass blades with notes, gifts and a cake you can interact with. Run it locally:

```bash
git clone https://github.com/JayDev-27/threejs-library.git
cd threejs-library
npm ci
npm run dev
```

The doorway is at `http://localhost:5173` and the worlds are at `http://localhost:5173/showcases/`. You need Node.js 22.12 or newer.

## How it's built

Paths are inside `public/showcases/`.

| File | Role |
|:--|:--|
| `lib/engine.js` | Renderer, scroll-to-camera rail, HDR post chain, planar mirror, adaptive quality, ground clearance |
| `lib/kit.js` | Noise, geometry builder, sky dome (sun, moon, stars, clouds, nebula, aurora), particles, water, ground and rock materials, aerial haze, caustics, tiled instancing |
| `lib/flora.js` | Grown trees with branching limbs and leaf, needle or blossom sprays; shrubs, grass clumps, kelp, boulders |
| `scenes/*.js` | One world per file: `build(ctx)` returns a camera rail and `update(time, progress)` |
| `scenes/index.js` | Registry: names, fonts, colours, chapter copy |
| `showcase.html` | A complete scrolling page on `mount()`: chapter copy, per-theme type, progress bar, chapter dots |

```js
import { mount } from './lib/engine.js';
const world = await mount(canvas, 'underwater', {
  progress: () => scrollY / (document.documentElement.scrollHeight - innerHeight),
});
// world.setScene('space') · world.pause() · world.play() · world.dispose()
```

Options: `progress` (0–1 function; the camera eases toward it), `autoplay` (seconds per pass), `damping` (default 3.2), `pointer` (parallax), `quality` (0.5–1 start scale).

### Ideas worth learning

1. **A camera rail keyed by progress**, not time: `{ p, pos, look, fov }` stops eased toward the scroll target, so any scroll library just supplies a number.
2. **One world, one file, one contract:** `build(ctx)` returns `{ rail, floor, update }`; adding a world never touches the engine.
3. **A shared kit** (sky dome, water, haze, caustics, flora) gives ten very different worlds one film-like finish.
4. **Ground clearance** (`floor(x, z)`) keeps the camera out of the terrain on any rail.
5. **Performance as a feature:** instancing, cached shadows and adaptive resolution.
6. **A photo that becomes a place:** Suzume Doorway lines up its 3D camera with the cover photo, so the move from image to geometry has no visible cut.

## Use with an agent

The [build prompt](BUILD-PROMPT.md) covers adding a new world in the same style, or building the engine from scratch.

```bash
python3 scripts/query-library.py "scroll" --type showcases --json
```

## Source and rights

Facts come from the [README](https://github.com/JayDev-27/threejs-library/blob/abd8f49e9db5625a0769fd51c029eb9343961abb/README.md), `reference/ASSETS.md` and source files at commit `abd8f49`, read on 2026-12-25. We read the code but did not run it. Images on this page are linked from the repository, not copied. This entry replaces Threejs-scroll-showcases, whose repository is no longer available.
