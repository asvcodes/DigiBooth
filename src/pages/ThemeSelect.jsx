import { useNavigate } from "react-router-dom"
import { themes } from "../data/themes"
import "./ThemeSelect.css"

export default function ThemeSelect() {
  const navigate = useNavigate()

  return (
    <div className="theme-page">
      {/* TITLE */}
      <h1 className="theme-title">
        Choose Your Booth Theme
      </h1>

      {/* THEMES GRID */}
      <div className="theme-grid">
        {themes.map(theme => (
          <div
            key={theme.id}
            onClick={() => navigate(`/booth/${theme.id}/stickers`)}
            className="theme-card"
            style={{
              backgroundImage: `url(${theme.background})`,
            }}
          >
            {/* SOFT OVERLAY — NO backdrop-filter */}
            <div className="theme-overlay" />

            {/* TEXT */}
            <div className="theme-card-text">
              {theme.name}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

