import { useRef, useState } from "react"
import { Rnd } from "react-rnd"

export default function Sticker({ sticker, isSelected, onSelect, onDelete }) {
  const [rotation, setRotation] = useState(0)
  const dragStartX = useRef(0)

  const handleRotateStart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    onSelect(sticker.id)
    dragStartX.current = e.clientX
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handleRotateMove = (e) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const delta = e.clientX - dragStartX.current
    dragStartX.current = e.clientX
    setRotation(r => r + delta * 0.6)
  }

  const handleRotateEnd = (e) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  return (
    <Rnd
      bounds="parent"
      style={{ pointerEvents: "auto" }}
      default={{ x: 100, y: 100, width: 84, height: 84 }}
      enableResizing
      onMouseDown={(e) => {
        e.stopPropagation()
        onSelect(sticker.id)
      }}
      onTouchStart={(e) => {
        e.stopPropagation()
        onSelect(sticker.id)
      }}
    >
      <div
        data-sticker-box
        className={`sticker-box${isSelected ? " selected" : ""}`}
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <img src={sticker.src} draggable={false} alt="" />

        {isSelected && (
          <>
            <button
              type="button"
              aria-label="Rotate sticker"
              className="export-hide sticker-handle sticker-rotate"
              onPointerDown={handleRotateStart}
              onPointerMove={handleRotateMove}
              onPointerUp={handleRotateEnd}
              onPointerCancel={handleRotateEnd}
            >
              ↻
            </button>
            <button
              type="button"
              aria-label="Delete sticker"
              className="export-hide sticker-handle sticker-delete"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation()
                onDelete(sticker.id)
              }}
            >
              ×
            </button>
          </>
        )}
      </div>
    </Rnd>
  )
}
