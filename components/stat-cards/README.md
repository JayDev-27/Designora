# Stat cards

Key numbers with a trend line and a change that knows when lower is better.

Open [`index.html`](index.html) to try it. No dependencies and no build step.

## Usage

Copy the markup, the `<style>` block marked `── snippet ──`, and the function above `// demo`.

```js
statCards(root, [{ label: 'Revenue', value: 48210, series: [39, 41, 48.2] }], { against: 'last week' });
```

| Option or method | What it does |
|:--|:--|
| `value, format` | The number, and options for `Intl.NumberFormat`. |
| `series` | Points for the line. The change compares the last point with the first. |
| `lowerIsBetter` | Shows a drop as good news. |

## Accessibility

- The change is written with a plus or minus sign, not shown by color alone.
- The line is decorative and hidden from screen readers. The text carries the meaning.
- Motion is removed when the visitor asks for reduced motion.

## License

Original code, [MIT](../../animations/snippets/LICENSE).
