<a id="top"></a>

<div align="center">

<a href="https://designora-library.vercel.app"><img src=".github/assets/designora-logo.svg" width="88" alt="Designora logo: a blue letter D with a dot in its center"></a>

<h1>Designora</h1>

<h3>Start from work you admire.</h3>

<p>An open library of <b><!-- total:start -->31,264<!-- total:end --></b> design references for people and their coding agents.<br>Find one, save it with a reason, and turn it into a brief you can build from.</p>

<p>
  <a href="https://designora-library.vercel.app"><img src="https://img.shields.io/badge/Open_the_website-1769ff?style=for-the-badge" alt="Open the website"></a>
  <a href="https://github.com/JayDev-27/Designora/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/JayDev-27/Designora/ci.yml?branch=main&style=for-the-badge&label=CI&labelColor=17181c" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-17181c?style=for-the-badge" alt="MIT license"></a>
  <a href="https://github.com/JayDev-27/Designora"><img src="https://img.shields.io/github/stars/JayDev-27/Designora?style=for-the-badge&label=Stars&color=17181c&labelColor=17181c" alt="GitHub stars"></a>
</p>

<p>
  <a href="#what-you-can-do">What you can do</a> ·
  <a href="#collections">Collections</a> ·
  <a href="#showcases">Showcases</a> ·
  <a href="#components">Components</a> ·
  <a href="#use-it-with-an-agent">Agents</a> ·
  <a href="#run-it-locally">Run locally</a> ·
  <a href="#contributing">Contributing</a>
</p>

<a href="https://designora-library.vercel.app"><img src=".github/assets/readme/home.jpg" width="100%" alt="The Designora homepage"></a>

</div>

## What you can do

<table>
  <tr>
    <td width="50%"><a href="https://designora-library.vercel.app/library/"><img src=".github/assets/readme/library.jpg" width="100%" alt="The library filtered to design systems, each drawn in its own brand colors"></a></td>
    <td width="50%"><a href="https://designora-library.vercel.app/components/"><img src=".github/assets/readme/components.jpg" width="100%" alt="The component gallery with live demos of a prompt input, file dropzone, date picker and tag combobox"></a></td>
  </tr>
</table>

| | |
|:--|:--|
| **[Library](https://designora-library.vercel.app/library/)** | Search every collection at once, filter by type, and open the original source. |
| **[Board](https://designora-library.vercel.app/board/)** | Save references with a reason, pin notes to the exact spot, compare up to three side by side, and export a brief as Markdown or JSON. |
| **[Components](https://designora-library.vercel.app/components/)** | Try 33 live demos and copy the code. |
| **[Agents](https://designora-library.vercel.app/agents/)** | Connect Claude Code, Codex, Cursor or VS Code to the same references. |

No account is needed. Boards stay in your browser.

## Collections

Each entry links to its original and to the page where it was found.

<!-- collections:start -->
| Collection | Entries | Source |
|:--|--:|:--|
| **Sites and showcases** | | |
| [Captured pages: screenshots, recordings and layout facts](docs/reference-library/) | 94 | [Lusion](https://lusion.co/) and brands found through [Refero](https://styles.refero.design/) |
| [Websites, sections, tools and templates](inspiration/godly/) | 796 | [Godly](https://godly.design/) |
| [Mobile app screenshots](data/godly-apps.json) | 834 | [Godly](https://godly.design/apps) |
| [Logos, wordmarks and symbols](data/godly-logos.json) | 1,186 | [Godly](https://godly.design/logos) |
| [3D case studies and labs](inspiration/lusion/) | 36 | [Lusion](https://lusion.co/projects) |
| [Showcases with build prompts](inspiration/showcases/) | 4 | Creators' repositories |
| **Design systems and UI** | | |
| [Brand palettes and typefaces](styles/refero-design-systems/) | 1,342 | [Refero Styles](https://styles.refero.design/) |
| [DESIGN.md analyses](styles/design-md/) | 84 | [VoltAgent](https://github.com/VoltAgent/awesome-design-md) (MIT) |
| [UI patterns and component guides](data/ui-patterns.json) | 429 | [W3C APG and design systems](docs/implementation-references.md) |
| [Fluent UI Storybook examples](data/fluent-ui.json) | 766 | [Fluent UI React](https://storybooks.fluentui.dev/react/) |
| [Framework examples](data/framework-examples.json) | 219 | [Next.js and Astro](docs/implementation-references.md) |
| **Motion and 3D** | | |
| [Motion examples](animations/motion-dev/) | 616 | [Motion](https://motion.dev/examples) |
| [UI transitions](animations/transitions-dev/) | 44 | [transitions.dev](https://transitions.dev/) |
| [Three.js examples](animations/threejs-examples/) | 623 | [three.js](https://threejs.org/examples/) |
| [WebGL and creative demos](inspiration/codrops/) | 315 | [Codrops](https://tympanus.net/codrops/) |
| [Visual demos with previews](data/visual-demos.json) | 522 | [React Three Fiber, PlayCanvas, MapLibre and ECharts](docs/implementation-references.md#visual-demos) |
| **Type, icons and media** | | |
| [Open-source font families](fonts/google-fonts/) | 1,961 | [Google Fonts](https://fonts.google.com/) |
| [Award and celebration fonts (paid)](fonts/envato-award-fonts/) | 1,225 | [Envato Elements](https://elements.envato.com/fonts/awards) |
| [Open icons](icons/open-icons/) | 7,285 | [Lucide](https://lucide.dev/) and [Tabler](https://tabler.io/icons) |
| [Video, photo, audio and design resources](images/video-resources/) | 297 | [Brad Traversy's list](https://github.com/bradtraversy/design-resources-for-developers) |
| **Web platform** | | |
| [Browser compatibility](data/mdn-compat.json) | 10,633 | [MDN](https://github.com/mdn/browser-compat-data) |
| [Baseline features](data/webdx-baseline.json) | 1,239 | [W3C WebDX](https://github.com/web-platform-dx/web-features) |
| [Web platform and graphics demos](data/web-demos.json) | 714 | [MDN, OGL and WebGPU Samples](docs/implementation-references.md) |
<!-- collections:end -->

Collections can overlap, so the total counts entries, not unique websites. [SOURCES.md](SOURCES.md) and [data/sources.csv](data/sources.csv) record where every entry came from.

### Captured pages

For some pages, Designora also stores evidence an agent can inspect: scroll screenshots, browser recordings, layout facts and resource links.

<!-- capture-stats:start -->
**94 evidence packages across 93 source routes · 93 browser recordings · 558 visual checkpoints · 5,148 unique observed resource URLs.**

85 completed captures · 8 need review · 1 failed. Packages include desktop/mobile variants and diagnostic captures; [see coverage and limitations](docs/reference-library/README.md).
<!-- capture-stats:end -->

A capture shows how a page looked and moved on one date. It is not a copy of the site or its source code.

## Showcases

Complete interactive pieces, each with a breakdown and a build prompt for an original piece of similar scope.

| Showcase | What it is | Study |
|:--|:--|:--|
| [**Crimson Loong**](https://chetaslua.github.io/crimson-loong/) by ChetasLua | A 90-second dragon film rendered live from one HTML file | [Breakdown](inspiration/showcases/crimson-loong/README.md) · [Prompt](inspiration/showcases/crimson-loong/BUILD-PROMPT.md) |
| [**Three.js Library**](https://github.com/JayDev-27/threejs-library) by JayDev-27 | Eleven scroll-driven 3D worlds and an interactive doorway experience | [Breakdown](inspiration/showcases/threejs-library/README.md) · [Prompt](inspiration/showcases/threejs-library/BUILD-PROMPT.md) |
| [**Abyssal Garden**](https://noniv.github.io/abyssal-garden/) by Noniv | An underwater world you swim through, in raw WebGPU | [Breakdown](inspiration/showcases/abyssal-garden/README.md) · [Prompt](inspiration/showcases/abyssal-garden/BUILD-PROMPT.md) |
| [**WebGPU Storm Clouds**](https://anriku-ventures.github.io/webgpu-storm-clouds/) by Anriku Ventures | A volumetric sky with live lightning and a painted fallback | [Breakdown](inspiration/showcases/webgpu-storm-clouds/README.md) · [Prompt](inspiration/showcases/webgpu-storm-clouds/BUILD-PROMPT.md) |

## Components

Original code with no dependencies: [14 components](components/README.md) and [19 animation snippets](animations/snippets/README.md). Each is a single HTML file and respects reduced-motion settings.

<table>
  <tr>
    <td align="center" width="50%"><a href="components/command-palette/"><img src=".github/assets/gifs/command-palette.gif" width="100%" alt="A command palette opening with a search field and a filtered list of commands"></a><br><sub><b>Command palette</b></sub></td>
    <td align="center" width="50%"><a href="components/toast-stack/"><img src=".github/assets/gifs/toast-stack.gif" width="100%" alt="Notifications sliding in, stacking behind each other, fanning out and dismissing"></a><br><sub><b>Toast stack</b></sub></td>
  </tr>
</table>
<table>
  <tr>
    <td align="center" width="33%"><a href="animations/snippets/glass-lens/"><img src=".github/assets/glass/glass-lens.webp" width="100%" alt="A glass lens magnifying and bending the word Liquid"></a><br><sub><b>Liquid lens</b></sub></td>
    <td align="center" width="33%"><a href="animations/snippets/sliding-tabs/"><img src=".github/assets/gifs/sliding-tabs.gif" width="100%" alt="Gradient pill sliding between tabs"></a><br><sub><b>Sliding tabs</b></sub></td>
    <td align="center" width="33%"><a href="animations/snippets/success-check/"><img src=".github/assets/gifs/success-check.gif" width="100%" alt="Checkmark drawing itself"></a><br><sub><b>Success check</b></sub></td>
  </tr>
</table>

The liquid glass effects bend what is behind them in Chrome, Edge and Arc. Safari and Firefox show frosted glass instead.

## Use it with an agent

Designora includes a read-only MCP server and a portable skill. Both read your local copy, make no network requests and need only Python 3.

```bash
git clone https://github.com/JayDev-27/Designora.git
cd Designora
claude mcp add --scope user frontend-library -- python3 "$PWD/scripts/library-mcp.py"
```

Then ask for something like:

> Study Lusion's homepage in the library. Write a section and motion brief first, then build that direction in this project's stack.

You can also search from the terminal:

```bash
python3 scripts/query-library.py "command palette" --limit 5
```

[Set up Codex, Cursor, VS Code and the skill](docs/agents.md)

## Run it locally

There is no build step. From the repository folder:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [127.0.0.1:8000](http://127.0.0.1:8000).

<details>
<summary><b>Repository layout</b></summary>

| Path | Contents |
|:--|:--|
| [data/](data/) | The catalogs, as JSON |
| [captures/](captures/) | Page screenshots, recordings and facts |
| [components/](components/), [animations/](animations/) | Original code and motion catalogs |
| [styles/](styles/), [fonts/](fonts/), [icons/](icons/), [images/](images/), [inspiration/](inspiration/), [templates/](templates/) | Readable catalog pages |
| [site/](site/), [library/](library/), [board/](board/), [agents/](agents/) | The website |
| [scripts/](scripts/) | Search, builders and validators |
| [docs/](docs/) | Guides and methodology |

</details>

## Contributing

New references, components and fixes are welcome. Start with the [contributing guide](CONTRIBUTING.md), or [suggest a reference](https://github.com/JayDev-27/Designora/issues/new/choose) without writing code.

| | |
|:--|:--|
| [Code of conduct](CODE_OF_CONDUCT.md) | How we treat each other |
| [Security policy](SECURITY.md) | Report a vulnerability privately |
| [Support](SUPPORT.md) | Where to ask for help |
| [Content and removal policy](docs/content-policy.md) | How third-party work is used, and how to have yours removed |
| [Privacy](docs/privacy.md) | What the website stores and loads |
| [Changelog](CHANGELOG.md) | What changed |

### Contributors

<!-- CONTRIBUTORS:START -->
<a href="https://github.com/JayDev-27/Designora/graphs/contributors">
  <img src="https://designora-library.vercel.app/api/contributors/" alt="Designora contributors (updates automatically)">
</a>
<!-- CONTRIBUTORS:END -->

### Collaborators

<!-- COLLABORATORS:START -->
<a href="https://github.com/JayDev-27/Designora">
  <img src="https://designora-library.vercel.app/api/collaborators/" alt="Designora collaborators and invited members (updates automatically)">
</a>
<!-- COLLABORATORS:END -->

## License

Designora's own code, components and snippets use the [MIT License](LICENSE).

That license does not cover the work Designora links to or shows. Designs, fonts, icons, media and trademarks belong to their owners, so check the original source before you reuse anything. Imported DESIGN.md analyses keep their [upstream MIT license](styles/design-md/UPSTREAM-LICENSE).

<div align="center"><sub>Formerly Frontend Library · <a href="#top">Back to top</a></sub></div>
