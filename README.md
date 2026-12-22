# DigiBooth

**[Open the photo booth](https://asvcodes.github.io/DigiBooth/)** · [Run locally](#run-locally) · [Architecture](#architecture)

Create a three-photo strip right in your browser. Pick a backdrop, capture shots manually or with an auto-timer, decorate with draggable/rotatable stickers, and export a 1000×2000 PNG strip.

[![Theme picker showing Sea, Garden, Safari, Starry Sky, White and Snow](themes.png)](https://asvcodes.github.io/DigiBooth/)

## How it works

1. **Pick a theme.** Choose from six backdrops, each paired with its own sticker pack.
2. **Fill all three frames.** Allow camera access and click **Start → Capture**, use **Upload** for existing photos, or run **Start Auto** with a 3s, 5s, or custom countdown.
3. **Decorate.** Tap any sticker to place it on the strip. Drag to move, resize from the corners, rotate with the top handle, or remove with `×` / `Delete`.
4. **Export.** Click **Download Photo Strip** once all three frames are filled to save `digibooth-strip.png`.

## Run locally

Requires Node.js 20+.

```sh
git clone https://github.com/asvcodes/DigiBooth.git
cd DigiBooth
npm ci
npm run dev
```

Open `http://localhost:5173/DigiBooth/`.

- `npm run lint` — run ESLint
- `npm run build` — build production bundle into `dist/`
- `npm run preview` — preview the production build locally

## Architecture

| File | Role |
| --- | --- |
| [src/data/themes.js](src/data/themes.js) | Loads backdrop themes and sticker packs via `import.meta.glob`. |
| [src/pages/ThemeSelect.jsx](src/pages/ThemeSelect.jsx) | Theme gallery landing page. |
| [src/pages/StickerEditor.jsx](src/pages/StickerEditor.jsx) | Responsive sticker tray, keyboard shortcuts, and booth layout. |
| [src/components/CameraStrip.jsx](src/components/CameraStrip.jsx) | Webcam lifecycle, uploads, auto-capture countdown, and PNG export. |
| [src/components/Sticker.jsx](src/components/Sticker.jsx) | Draggable, resizable, and rotatable sticker overlay. |

[MIT License](LICENSE)
