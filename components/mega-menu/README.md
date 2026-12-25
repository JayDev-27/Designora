# Morphing menu

One dropdown panel that glides and resizes between menu items instead of closing and reopening.

Open [`index.html`](index.html) to try it. No dependencies and no build step.

## Usage

Copy the markup, the `<style>` block marked `── snippet ──`, and the function above `// demo`.

```js
const menu = megaMenu(nav);
```

| Option or method | What it does |
|:--|:--|
| `aria-controls` | Links each button to its group by `id`. |
| `is-wide` | Add to a group for two columns. |
| `show(button)` | Opens a group from code. Call it with nothing to close. |

## Accessibility

- Buttons use `aria-expanded`. Hover is an extra, never the only way in.
- Escape closes the panel and returns focus. Down Arrow moves into it.
- Motion is removed when the visitor asks for reduced motion.

## License

Original code, [MIT](../../animations/snippets/LICENSE).
