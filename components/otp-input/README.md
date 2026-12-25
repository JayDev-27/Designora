# Code input

A one-time code field that handles typing, pasting and phone autofill, then checks the code itself.

Open [`index.html`](index.html) to try it. No dependencies and no build step.

## Usage

Copy the markup, the `<style>` block marked `── snippet ──`, and the function above `// demo`.

```js
otpInput(root, { length: 6, verify: async (code) => true });
```

| Option or method | What it does |
|:--|:--|
| `length` | Number of digits. |
| `verify` | Runs when every digit is filled. Resolve to `true` or `false`. |

## Accessibility

- Each box says which digit it is, and the result is announced.
- The first box uses `one-time-code`, so phones can offer the code from a message.
- Motion is removed when the visitor asks for reduced motion.

## License

Original code, [MIT](../../animations/snippets/LICENSE).
