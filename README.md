# Steady AI

Hides rolling AI responses until they're fully generated, reducing eye strain.

Streaming chat responses reflow constantly as tokens arrive — text jumps, wraps, and
scrolls while you're trying to read it. Steady AI replaces that live churn with a calm
`Generating response…` placeholder and reveals the finished answer once generation
settles. If you'd rather watch it stream, a **> Show live output** toggle reveals it
immediately.

## Where it runs

As shipped, the manifest injects only on **ChatGPT** (`chatgpt.com`, `chat.openai.com`).
It watches for the streaming indicator (the stop button) and reveals the message the
moment streaming ends (with a 60s safety timeout).

> Note: `content.js` also contains a `claude.ai` "quiet mode" configuration (reveal
> after the DOM stops mutating for ~1.5s), but `claude.ai` is **not** in the manifest's
> `matches`, so that path is currently dormant. Add `https://claude.ai/*` to
> `content_scripts.matches` in `manifest.json` to enable it.

## Install (unpacked)

1. Clone or download this repo.
2. Open `chrome://extensions` and enable **Developer mode** (top-right).
3. Click **Load unpacked** and select this folder.
4. Open ChatGPT — new responses stay hidden until they finish generating.

## Files

| File | Role |
|------|------|
| `manifest.json` | Manifest V3 declaration and content-script matches |
| `content.js` | Detects new assistant messages, hides them while streaming, reveals when done |
| `styles.css` | The placeholder overlay and hidden-state styles (light + dark) |

Requires no permissions and makes no network requests — it only reads and restyles the
page you're already on.
