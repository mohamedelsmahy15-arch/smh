# مطعم تجريبي — demo v1 (source)

Open `index.html` directly in a browser. No build step, no server, no network calls.

| File | What it is |
| --- | --- |
| `index.html` | The page shell: `<div id="root">` plus the two stylesheets and `app.js`. |
| `app.js` | The whole app as one plain script (React bundled in, so it runs from `file://`). Source lives in `App.tsx`, `data.ts` and `main.tsx`. |
| `styles.css` | The page's own styles: hero, menu rows, cart, checkout form, RTL spacing. |
| `platform.css` | The design system it was built on: colour tokens (`--ds-*`), the `.file-card` frame, and base resets. |
| `photos/*.webp` | The ten dish photos, referenced from `app.js` by relative path. |

Demo content: names, prices and photos are illustrative, and the WhatsApp number in the order flow is a test number.
