# Tag combobox

Search a list and collect several choices as removable tags.

Open [`index.html`](index.html) to try it. No dependencies and no build step.

## Usage

Copy the markup, the `<style>` block marked `── snippet ──`, and the function above `// demo`.

```js
tagCombobox(root, { options: ['Color', 'Layout'], value: [], onChange: (tags) => {} });
```

| Option or method | What it does |
|:--|:--|
| `options` | Every choice, as text. |
| `value` | Tags to start with. |
| `open()` | Opens the list from code. |

## Accessibility

- Follows the ARIA combobox pattern with `aria-activedescendant`.
- Arrow keys move, Enter adds, Escape closes, and Backspace in an empty field removes the last tag.
- Motion is removed when the visitor asks for reduced motion.

## License

Original code, [MIT](../../animations/snippets/LICENSE).
