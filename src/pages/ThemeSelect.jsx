import { useNavigate } from "react-router-dom"
import { themes } from "../data/themes"
import "./ThemeSelect.css"

export default function ThemeSelect() {
  const navigate = useNavigate()

  return (
    <main className="theme-page">
      <h1 className="theme-title">DigiBooth</h1>

      <div className="theme-grid">
        {themes.map(theme => (
          <button
            key={theme.id}
            type="button"
            onClick={() => navigate(`/booth/${theme.id}`)}
            className="theme-card"
            style={{ backgroundImage: `url(${theme.background})` }}
          >
            <div className="theme-overlay" />
            <span className="theme-card-text">{theme.name}</span>
          </button>
        ))}
      </div>
    </main>
  )
}
