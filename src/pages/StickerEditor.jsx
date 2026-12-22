import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { themes } from "../data/themes"
import CameraStrip from "../components/CameraStrip"

export default function StickerEditor() {
  const navigate = useNavigate()
  const { theme } = useParams()
  const selectedTheme = themes.find(item => item.id === theme)

  const [activeStickers, setActiveStickers] = useState([])
  const [selectedStickerId, setSelectedStickerId] = useState(null)

  const addSticker = (src) => {
    const id = crypto.randomUUID()
    setActiveStickers(prev => [...prev, { id, src }])
    setSelectedStickerId(id)
  }

  const deleteSticker = (id) => {
    setActiveStickers(prev => prev.filter(item => item.id !== id))
    setSelectedStickerId(prev => (prev === id ? null : prev))
  }

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.key === "Delete" || e.key === "Backspace") && selectedStickerId) {
        setActiveStickers(prev => prev.filter(item => item.id !== selectedStickerId))
        setSelectedStickerId(null)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [selectedStickerId])

  if (!selectedTheme) {
    return (
      <main className="theme-page">
        <h1 className="theme-title">Theme not found</h1>
        <button type="button" className="btn-primary" onClick={() => navigate("/")}>
          Back to themes
        </button>
      </main>
    )
  }

  return (
    <div className="editor-page">
      <div className="editor-bg" style={{ backgroundImage: `url(${selectedTheme.background})` }} />
      <div className="editor-fog" />

      <div className="editor-content">
        <header className="editor-header">
          <button type="button" className="back-btn" onClick={() => navigate("/")}>
            ← Themes
          </button>
          <span className="editor-badge">{selectedTheme.name}</span>
        </header>

        <div className="sticker-tray" aria-label="Stickers">
          {selectedTheme.stickers.map((src, index) => (
            <button
              key={index}
              type="button"
              className="sticker-pick"
              onClick={() => addSticker(src)}
              title="Add sticker"
            >
              <img src={src} alt="" draggable={false} />
            </button>
          ))}
        </div>

        <CameraStrip
          background={selectedTheme.background}
          stickers={activeStickers}
          selectedStickerId={selectedStickerId}
          onSelectSticker={setSelectedStickerId}
          onDeleteSticker={deleteSticker}
        />
      </div>
    </div>
  )
}
