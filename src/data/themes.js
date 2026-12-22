const stickerModules = import.meta.glob("../assets/stickers/*/*.png", {
  eager: true,
  import: "default",
})

function loadPack(folder) {
  const prefix = `../assets/stickers/${folder}/`
  return Object.entries(stickerModules)
    .filter(([path]) => path.startsWith(prefix))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, src]) => src)
}

const BASE = import.meta.env.BASE_URL
const starStickers = loadPack("stars")

export const themes = [
  { id: "sea", name: "Sea", background: `${BASE}backgrounds/sea.jpg`, stickers: loadPack("sea") },
  { id: "garden", name: "Garden", background: `${BASE}backgrounds/garden.jpg`, stickers: loadPack("garden") },
  { id: "safari", name: "Safari", background: `${BASE}backgrounds/safari.jpg`, stickers: loadPack("safari") },
  { id: "stars", name: "Starry Sky", background: `${BASE}backgrounds/starry-sky.jpg`, stickers: starStickers },
  { id: "white", name: "White", background: `${BASE}backgrounds/white.jpg`, stickers: starStickers },
  { id: "snow", name: "Snow", background: `${BASE}backgrounds/snow.jpg`, stickers: loadPack("snow") },
]
