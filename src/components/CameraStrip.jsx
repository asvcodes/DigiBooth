import { useEffect, useRef, useState } from "react"
import html2canvas from "html2canvas"
import Sticker from "./Sticker"

const FRAME_W = 800
const FRAME_H = 500

export default function CameraStrip({
  background,
  stickers = [],
  onSelectSticker,
}) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const fileInputRef = useRef(null)
  const previewRefs = useRef([])
  const [videoReady, setVideoReady] = useState(false)


  const [shots, setShots] = useState([null, null, null])
  const [active, setActive] = useState(null)
  
  const shotsRef = useRef(shots)
  // ✅ ADDED (ONLY NEW STATE)
  const [countdown, setCountdown] = useState(null)

  const [autoMode, setAutoMode] = useState(false)
  const [delayMode, setDelayMode] = useState("5")
  const [customDelay, setCustomDelay] = useState("")
  
  useEffect(() => {
    async function startCamera() {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      })
      const video = videoRef.current
      video.srcObject = stream
      video.onloadedmetadata = () => video.play()
    }
    startCamera()
  }, [])

  useEffect(() => {
  shotsRef.current = shots
}, [shots])

useEffect(() => {
  previewRefs.current.forEach(v => {
    if (v && videoRef.current?.srcObject) {
      v.srcObject = videoRef.current.srcObject
    }
  })
  
}, [videoRef.current?.srcObject])
  


  const stripRef = useRef(null)

  const capture = (index) => {
    const video = videoRef.current
    if (!video.videoWidth) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")

    canvas.width = FRAME_W
    canvas.height = FRAME_H

    const vr = video.videoWidth / video.videoHeight
    const fr = FRAME_W / FRAME_H

    let sx, sy, sw, sh
    if (vr > fr) {
      sh = video.videoHeight
      sw = sh * fr
      sx = (video.videoWidth - sw) / 2
      sy = 0
    } else {
      sw = video.videoWidth
      sh = sw / fr
      sx = 0
      sy = (video.videoHeight - sh) / 2
    }

    ctx.save()
    // mirror horizontally
    ctx.translate(FRAME_W, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, FRAME_W, FRAME_H)
    ctx.restore()

    setShots(p => {
      const c = [...p]
      c[index] = canvas.toDataURL("image/png")
      return c
    })

    setActive(null)
  }

  const retake = (i) => {
    setShots(p => {
      const c = [...p]
      c[i] = null
      return c
    })
    setActive(i)
  }

  const upload = (i, file) => {
    const r = new FileReader()
    r.onload = () => {
      setShots(p => {
        const c = [...p]
        c[i] = r.result
        return c
      })
      setActive(null)
    }
    r.readAsDataURL(file)
  }

  const startAutoCapture = async () => {
    if (autoMode) return

    setAutoMode(true)

    const delay =
      delayMode === "custom"
        ? Number(customDelay) || 3
        : Number(delayMode)

    for (let i = 0; i < 3; i++) {
      setActive(i)

      let t = delay
      setCountdown(t)

      await new Promise(resolve => {
        const interval = setInterval(() => {
          t--
          if (t === 0) {
            clearInterval(interval)
            setCountdown(null)
            resolve()
          } else {
            setCountdown(t)
          }
        }, 1000)
      })

      capture(i)
    }

    setActive(null)
    setAutoMode(false)
  }

  const downloadStrip = async () => {
    if (shots.some(s => !s)) {
      alert("Please capture all 3 photos first")
      return
    }

    const el = stripRef.current
    if (!el) return

    // remove selection borders temporarily
    const selectedBoxes = el.querySelectorAll("[data-sticker-box]")
    selectedBoxes.forEach(box => {
      box.dataset.prevBorder = box.style.border
      box.style.border = "none"
    })

    const canvas = await html2canvas(el, {
      useCORS: true,
      backgroundColor: null,
      scale: 3,
      scrollX: 0,
      scrollY: 0,
      x: 0,
      y: 0,
      width: el.offsetWidth,
      height: el.offsetHeight,
      ignoreElements: (el) =>
        el.classList?.contains("export-hide"),
    })

    selectedBoxes.forEach(box => {
      box.style.border = box.dataset.prevBorder || ""
      delete box.dataset.prevBorder
    })

    const outputCanvas = document.createElement("canvas")
    outputCanvas.width = 1000
    outputCanvas.height = 2000
    const ctx = outputCanvas.getContext("2d")
    if (ctx) {
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = "high"
      ctx.drawImage(canvas, 0, 0, 1000, 2000)
    }

    const exportCanvas = ctx ? outputCanvas : canvas

    exportCanvas.toBlob(blob => {
      if (!blob) return
      const a = document.createElement("a")
      a.href = URL.createObjectURL(blob)
      a.download = "photobooth-strip.png"
      a.click()
      URL.revokeObjectURL(a.href)
    })
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        padding: "20px 10px 40px",
        boxSizing: "border-box",
      }}
    >
      <video
        ref={videoRef}
        onLoadedMetadata={() => setVideoReady(true)}
        autoPlay
        playsInline
        muted
        style={{
          position: "absolute",
          width: 0,
          height: 0,
          overflow: "hidden",
        }}
      />

      {/* TOP CONTROLS TOOLBAR (OUTSIDE PHOTO STRIP CARD) */}
      <div
        data-html2canvas-ignore
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          marginBottom: 24,
          zIndex: 10,
        }}
      >
        {/* DOWNLOAD BUTTON */}
        <button
          onClick={downloadStrip}
          style={{
            padding: "14px 28px",
            fontSize: 18,
            fontWeight: "bold",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(37, 99, 235, 0.3)",
          }}
        >
          Download Photo Strip
        </button>

        {/* AUTO CONTROLS */}
        <div
          style={{
            padding: "10px 16px",
            background: "rgba(128, 223, 199, 0.95)",
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span style={{ fontWeight: 600, color: "#111" }}>Auto Capture</span>

          <select
            value={delayMode}
            onChange={e => setDelayMode(e.target.value)}
            disabled={autoMode}
            style={{ padding: "4px 8px", borderRadius: 4 }}
          >
            <option value="3">3 sec</option>
            <option value="5">5 sec</option>
            <option value="custom">Custom</option>
          </select>

          {delayMode === "custom" && (
            <input
              type="number"
              value={customDelay}
              onChange={e => setCustomDelay(e.target.value)}
              placeholder="sec"
              style={{ width: 60, padding: "4px 8px", borderRadius: 4 }}
            />
          )}

          <button
            onClick={startAutoCapture}
            disabled={autoMode}
            style={{
              background: "#059669",
              color: "#fff",
              border: "none",
              padding: "6px 14px",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            Start Auto
          </button>
        </div>
      </div>

      {/* PHOTO STRIP CARD (1:2 ASPECT RATIO TARGET FOR EXPORT) */}
      <div
        ref={stripRef}
        id="sticker-canvas"
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 450,
          height: 900,
          borderRadius: 16,
          boxShadow: "0 12px 36px rgba(0, 0, 0, 0.35)",
          overflow: "hidden",
          boxSizing: "border-box",
          paddingTop: 25,
          paddingBottom: 56.25,
          paddingLeft: 20,
          paddingRight: 20,
          display: "flex",
          flexDirection: "column",
          gap: 20,
          margin: "0 auto",
        }}
      >
        {/* THEME BACKGROUND IMAGE */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url(${background})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            zIndex: 0,
            pointerEvents: "none",
          }}
        />

        {/* 3 PHOTO FRAMES */}
        {shots.map((shot, i) => (
          <div
            key={i}
            style={{
              position: "relative",
              zIndex: 1,
              width: "100%",
              aspectRatio: `${FRAME_W} / ${FRAME_H}`,
              background: "#fff",
              borderRadius: 8,
              overflow: "hidden",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
            }}
          >
            {/* PREVIEW VIDEO */}
            <video
              autoPlay
              playsInline
              muted
              ref={el => (previewRefs.current[i] = el)}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: "scaleX(-1)",
                opacity: active === i ? 1 : 0,
                transition: "opacity 0.15s linear",
              }}
            />

            {/* CAPTURED IMAGE */}
            {shot && (
              <img
                src={shot}
                alt=""
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: active === i ? 0 : 1,
                  transition: "opacity 0.15s linear",
                }}
              />
            )}

            {/* EMPTY STATE */}
            {!shot && active !== i && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#9ca3af",
                  fontWeight: 600,
                  fontSize: 16,
                }}
              >
                Empty
              </div>
            )}

            {/* COUNTDOWN OVERLAY */}
            {active === i && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 72,
                  fontWeight: 800,
                  color: "#fff",
                  background: "rgba(0,0,0,0.5)",
                  pointerEvents: "none",
                  zIndex: 20,
                  opacity: countdown ? 1 : 0,
                  transition: "opacity 0.2s ease",
                }}
              >
                {countdown}
              </div>
            )}

            {/* ACTION BUTTONS OVERLAY (HIDDEN ON EXPORT) */}
            <div
              data-html2canvas-ignore
              style={{
                position: "absolute",
                bottom: 10,
                left: "50%",
                transform: "translateX(-50%)",
                display: "flex",
                gap: 8,
                zIndex: 25,
                pointerEvents: "auto",
                background: "rgba(0, 0, 0, 0.55)",
                backdropFilter: "blur(4px)",
                padding: "4px 8px",
                borderRadius: 8,
              }}
            >
              {!shot && active !== i && (
                <button
                  style={{
                    background: "#2563eb",
                    color: "#fff",
                    border: "none",
                    padding: "6px 12px",
                    borderRadius: 6,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                  onClick={() => setActive(i)}
                >
                  Start
                </button>
              )}

              {active === i && (
                <>
                  <button
                    style={{
                      background: "#2563eb",
                      color: "#fff",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: 6,
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                    disabled={!videoReady}
                    onClick={() => capture(i)}
                  >
                    Capture
                  </button>

                  <button
                    style={{
                      background: "#4b5563",
                      color: "#fff",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: 6,
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                    onClick={() => fileInputRef.current.click()}
                  >
                    Upload
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={e => upload(i, e.target.files[0])}
                  />
                </>
              )}

              {shot && active !== i && (
                <button
                  style={{
                    background: "#ea580c",
                    color: "#fff",
                    border: "none",
                    padding: "6px 12px",
                    borderRadius: 6,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                  onClick={() => retake(i)}
                >
                  Retake
                </button>
              )}
            </div>
          </div>
        ))}

        <canvas ref={canvasRef} hidden />

        {/* GLOBAL STICKERS (RELATIVE TO PHOTO STRIP CARD) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 30,
            pointerEvents: "none",
          }}
        >
          {stickers.map(sticker => (
            <Sticker
              key={sticker.id}
              sticker={sticker}
              onSelect={onSelectSticker}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
