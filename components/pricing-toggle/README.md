# Pricing toggle

Plans that switch between monthly and yearly billing, with prices that count to their new value.

Open [`index.html`](index.html) to try it. No dependencies and no build step.

## Usage

Copy the markup, the `<style>` block marked `── snippet ──`, and the function above `// demo`.

```js
pricingToggle(section, { currency: 'EUR', locale: 'de-DE' });
```

| Option or method | What it does |
|:--|:--|
| `data-month / data-year` | The two prices, as plain numbers, on each price element. |
| `currency, locale` | Passed to `Intl.NumberFormat`. |

## Accessibility

- The switch is a native radio group, so arrow keys work and the choice is announced.
- Billing terms change next to the price, so the total is never ambiguous.
- Motion is removed when the visitor asks for reduced motion.

## License

Original code, [MIT](../../animations/snippets/LICENSE).
