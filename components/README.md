<div align="center">

# 🧩 Components

Copy-paste UI components with live demos. No dependencies, no build step — every one is a single `index.html` you can open in a browser.

<sub>Each component ships with a README covering usage, accessibility and licence · <a href="../README.md">← Back to library</a></sub>

</div>

<table>
  <tr>
    <td align="center" width="50%"><a href="command-palette/"><img src="../.github/assets/gifs/command-palette.gif" width="100%" alt="A command palette opening with a search field and a filtered list of commands"></a><br><b>Command palette</b> · CSS + JS, ⌘K</td>
    <td align="center" width="50%"><a href="toast-stack/"><img src="../.github/assets/gifs/toast-stack.gif" width="100%" alt="Notifications sliding in, stacking behind each other, fanning out and dismissing"></a><br><b>Toast stack</b> · CSS + JS, hover to expand</td>
  </tr>
</table>

## All components

| Component | What it does | Built with |
|:--|:--|:--|
| [Command palette](command-palette/) | Search and run commands from the keyboard. | CSS + JS |
| [Toast stack](toast-stack/) | Notifications that tuck behind each other and fan out on hover. | CSS + JS |
| [Toast notification](toast-notification/) | A single message that slides in and dismisses itself. | CSS + JS |
| [Segmented control](segmented-control/) | Switch between a few related views. | CSS + JS |
| [Prompt input](prompt-input/) | A chat composer that grows with the text, takes attachments, and swaps Send for Stop while a reply is running. | CSS + JS |
| [Pricing toggle](pricing-toggle/) | Plans that switch between monthly and yearly billing, with prices that count to their new value. | CSS + JS |
| [File dropzone](file-dropzone/) | Drag, drop or browse for files, with checks, upload progress and errors that say what to do. | CSS + JS |
| [Data table](data-table/) | A sortable table with row selection, a select-all box and an action that appears when rows are picked. | CSS + JS |
| [Date picker](date-picker/) | A month calendar with full keyboard control, localized names and an optional earliest date. | CSS + JS |
| [Tag combobox](tag-combobox/) | Search a list and collect several choices as removable tags. | CSS + JS |
| [Code input](otp-input/) | A one-time code field that handles typing, pasting and phone autofill, then checks the code itself. | CSS + JS |
| [Stat cards](stat-cards/) | Key numbers with a trend line and a change that knows when lower is better. | CSS + SVG + JS |
| [Morphing menu](mega-menu/) | One dropdown panel that glides and resizes between menu items instead of closing and reopening. | CSS + JS |
| [Bottom sheet](bottom-sheet/) | A sheet that slides up from the edge and can be dragged or flicked away. | Native dialog + CSS + JS |

Try them all in the [live gallery](https://designora-library.vercel.app/components/).

## How to use one

Every component keeps the reusable code between `── snippet ──` comments. Everything after the `// demo` comment only exists to animate the preview, so leave it out of your project.

```html
<!-- 1. copy the <style> block marked “snippet” -->
<!-- 2. copy the markup -->
<!-- 3. copy the <script> block marked “snippet” (if there is one) -->
```

The demos share [`_shared/demo.css`](_shared/demo.css) for the light and dark stage and the color tokens (`--accent`, `--panel`, …). Each component falls back to its own values, so the stage file is optional.

## Contributing a component

Put it in its own kebab-case folder, add a `README.md` with usage notes, accessibility details and licence info, add an entry to [`SOURCES.json`](SOURCES.json), run `python3 scripts/build-components.py` so it appears in the website gallery, and attach a screenshot or short preview in your pull request. See [CONTRIBUTING.md](../CONTRIBUTING.md).
