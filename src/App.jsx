import { useEffect } from "react"
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom"
import ThemeSelect from "./pages/ThemeSelect"
import Booth from "./pages/Booth"
import StickerEditor from "./pages/StickerEditor"

const BASENAME = "/herBooth"

function DeepLinkRestore() {
  const navigate = useNavigate()
  useEffect(() => {
    const redirect = sessionStorage.getItem("redirect")
    if (redirect) {
      sessionStorage.removeItem("redirect")
      navigate(redirect, { replace: true })
    }
  }, [navigate])
  return null
}

export default function App() {
  return (
    <BrowserRouter basename={BASENAME}>
      <DeepLinkRestore />
      <Routes>
        {/* Theme selection page */}
        <Route path="/" element={<ThemeSelect />} />

        {/* Booth page with selected theme */}
        <Route path="/booth/:theme" element={<Booth />} />
        <Route path="/booth/:theme/stickers" element={<StickerEditor />} />
      </Routes>
    </BrowserRouter>
  )
}
