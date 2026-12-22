import { useEffect } from "react"
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom"
import ThemeSelect from "./pages/ThemeSelect"
import StickerEditor from "./pages/StickerEditor"

const BASENAME = import.meta.env.BASE_URL.replace(/\/$/, "")

function DeepLinkRestore() {
  const navigate = useNavigate()

  useEffect(() => {
    const redirect = sessionStorage.getItem("redirect")
    if (!redirect) return
    sessionStorage.removeItem("redirect")
    const path = redirect.startsWith(BASENAME) ? redirect.slice(BASENAME.length) || "/" : redirect
    navigate(path, { replace: true })
  }, [navigate])

  return null
}

export default function App() {
  return (
    <BrowserRouter basename={BASENAME}>
      <DeepLinkRestore />
      <Routes>
        <Route path="/" element={<ThemeSelect />} />
        <Route path="/booth/:theme" element={<StickerEditor />} />
        <Route path="/booth/:theme/stickers" element={<StickerEditor />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
