# File dropzone

Drag, drop or browse for files, with checks, upload progress and errors that say what to do.

Open [`index.html`](index.html) to try it. No dependencies and no build step.

## Usage

Copy the markup, the `<style>` block marked `── snippet ──`, and the function above `// demo`.

```js
fileDropzone(root, {
  maxBytes: 5e6,
  upload: async (file, { signal, onProgress }) => { /* send it, call onProgress(0 to 1) */ },
});
```

| Option or method | What it does |
|:--|:--|
| `upload` | Your uploader. Reject its promise to show the error state. |
| `maxBytes` | Largest file allowed. |
| `add(file)` | Adds a file from code. |

## Accessibility

- A real file input sits behind the drop area, so the keyboard and screen readers can use it.
- New files and errors are announced through a live region.
- Motion is removed when the visitor asks for reduced motion.

## License

Original code, [MIT](../../animations/snippets/LICENSE).
