# Prompt input

A chat composer that grows with the text, takes attachments, and swaps Send for Stop while a reply is running.

Open [`index.html`](index.html) to try it. No dependencies and no build step.

## Usage

Copy the markup, the `<style>` block marked `── snippet ──`, and the function above `// demo`.

```js
promptInput(form, { onSend: async ({ message, files, signal }) => { /* call your API */ } });
```

| Option or method | What it does |
|:--|:--|
| `onSend` | Receives the message, files and an `AbortSignal`. The Stop button shows until its promise settles. |

## Accessibility

- Enter sends and Shift+Enter adds a line. Enter that confirms an input-method word is ignored.
- The send button’s label changes to “Stop” while busy.
- Motion is removed when the visitor asks for reduced motion.

## License

Original code, [MIT](../../animations/snippets/LICENSE).
