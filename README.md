# herBooth

**[Open the photo booth](https://asvcodes.github.io/herBooth/)** · [Run locally](#run-locally) · [Explore the code](#inside-the-app)

Make a three-photo strip in your browser. Pick a backdrop, take photos at your own pace or use a timer, then save the strip as a PNG.

[![Theme picker showing Sea, Garden, Safari, Starry Sky, White and Snow](themes.png)](https://asvcodes.github.io/herBooth/)

## Make your first strip

1. **Pick a theme.** Choose **Add Stickers** before taking photos if you want decorations. Opening the editor starts a fresh strip.
2. **Fill all three frames.** Allow camera access and choose **Capture**, or use **Upload** for an existing image. For a hands-free sequence, set the delay and select **Start Auto**.
3. **Fine-tune the strip.** Use **Retake** to replace a shot. In the editor, drag stickers into position and resize them to fit.
4. **Save your photos.** Select **Download Photo Strip** to save the finished design as `photobooth-strip.png`. Download before refreshing or leaving the page.

If the camera preview stays blank, check site permissions and use HTTPS or localhost. If the download asks for more photos, check that every frame is filled.

## Run locally

Use Node.js 22.12+ and npm.

~~~sh
git clone --branch dev https://github.com/asvcodes/herBooth.git
cd herBooth
npm ci
npm run dev
~~~

Open [localhost:5173/herBooth/](http://localhost:5173/herBooth/) or use the port Vite prints. Keep the trailing slash. Vite and React Router both use the /herBooth/ base path.

Run **npm run lint** for ESLint, **npm run build** to create the production bundle and **npm run preview** to test that bundle locally.

## Inside the app

| Component | Responsibility |
| --- | --- |
| [Theme catalog](src/data/themes.js) | Pairs each backdrop with its sticker collection. |
| [CameraStrip](src/components/CameraStrip.jsx) | Handles the camera stream, uploads, capture timing and PNG export with html2canvas. |
| [StickerEditor](src/pages/StickerEditor.jsx) | Manages sticker selection and placement on the strip. |
| [App](src/App.jsx) | Connects the theme picker, booth and editor with React Router. |

[MIT license](LICENSE)
