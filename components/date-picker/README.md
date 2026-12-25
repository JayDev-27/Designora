# Date picker

A month calendar with full keyboard control, localized names and an optional earliest date.

Open [`index.html`](index.html) to try it. No dependencies and no build step.

## Usage

Copy the markup, the `<style>` block marked `── snippet ──`, and the function above `// demo`.

```js
datePicker(root, { min: new Date(), weekStart: 1, locale: 'fr', onChange: (date) => {} });
```

| Option or method | What it does |
|:--|:--|
| `value` | Selected `Date`, or `null`. |
| `min` | Earliest date a visitor can choose. |
| `weekStart` | `0` for Sunday, `1` for Monday. |
| `onChange` | Called with a `Date` in the visitor’s time zone. |

## Accessibility

- Arrow keys move by day and week. Page Up and Page Down change the month, and with Shift, the year.
- Only one day is in the tab order, and each day has its full date as a label.
- Motion is removed when the visitor asks for reduced motion.

## License

Original code, [MIT](../../animations/snippets/LICENSE).
