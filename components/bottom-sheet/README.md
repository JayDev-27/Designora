# Bottom sheet

A sheet that slides up from the edge and can be dragged or flicked away.

Open [`index.html`](index.html) to try it. No dependencies and no build step.

## Usage

Copy the markup, the `<style>` block marked `── snippet ──`, and the function above `// demo`.

```js
const sheet = bottomSheet(dialog);
sheet.open();
```

| Option or method | What it does |
|:--|:--|
| `open() / close()` | Shows and hides the sheet. |
| `data-close` | Put it on any button inside the sheet to close it. |

## Accessibility

- Built on `<dialog>`, so focus stays inside and returns to the button that opened it.
- Escape and a visible button both close it. Dragging is optional.
- Motion is removed when the visitor asks for reduced motion.

## License

Original code, [MIT](../../animations/snippets/LICENSE).
