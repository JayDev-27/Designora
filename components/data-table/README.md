# Data table

A sortable table with row selection, a select-all box and an action that appears when rows are picked.

Open [`index.html`](index.html) to try it. No dependencies and no build step.

## Usage

Copy the markup, the `<style>` block marked `── snippet ──`, and the function above `// demo`.

```js
dataTable(root, { id: 'client', columns, rows, onAction: (picked) => {} });
```

| Option or method | What it does |
|:--|:--|
| `columns` | `{ key, label, format }`. A column with `format` is treated as a number and aligned right. |
| `rows` | Plain objects. |
| `id` | The field that is unique to each row. |
| `onAction` | Receives the selected rows. |

## Accessibility

- Sorting uses real buttons and `aria-sort`.
- Every checkbox names its row, and the selection count is announced.
- The table scrolls inside its own frame on small screens.
- Motion is removed when the visitor asks for reduced motion.

## License

Original code, [MIT](../../animations/snippets/LICENSE).
