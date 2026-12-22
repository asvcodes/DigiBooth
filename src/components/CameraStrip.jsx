import { useEffect, useRef, useState } from "react"
import html2canvas from "html2canvas"
import Sticker from "./Sticker"

const FRAME_W = 800
const FRAME_H = 500
const EXPORT_W = 1000
const EXPORT_H = 2000

export default function CameraStrip({
  background,
  stickers = [],
  selectedStickerId = null,
  onSelectSticker,
  onDeleteSticker,
}) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const stripRef = useRef(null)
  const previewRefs = useRef([])
  const fileInputsRef = useRef([])
  const autoCancelledRef = useRef(false)

  const [stream, setStream] = useState(null)
  const [cameraError, setCameraError] = useState("")
  const [shots, setShots] = useState([null, null, null])
  const [active, setActive] = useState(null)
  const [countdown, setCountdown] = useState(null)
  const [autoMode, setAutoMode] = useState(false)
  const [delayMode, setDelayMode] = useState("5")
  const [customDelay, setCustomDelay] = useState("")

  useEffect(() => {
    let activeStream = null
    let cancelled = false

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Camera unavailable here. You can still upload photos.")
        return
      }
      try {
        activeStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        if (cancelled) {
          activeStream.getTracks().forEach(track => track.stop())
          return
        }
        setStream(activeStream)
        if (videoRef.current) {
          videoRef.current.srcObject = activeStream
          videoRef.current.play().catch(() => {})
        }
      } catch {
        if (!cancelled) {
          setCameraError("Camera permission denied. Use Upload or allow camera access.")
        }
      }
    }

    startCamera()
    return () => {
      cancelled = true
      autoCancelledRef.current = true
      activeStream?.getTracks().forEach(track => track.stop())
    }
  }, [])

  useEffect(() => {
    if (!stream) return
    previewRefs.current.forEach(el => {
      if (el && el.srcObject !== stream) {
        el.srcObject = stream
      }
    })
  }, [stream])

  const filledCount = shots.filter(Boolean).length

  const capture = (index) => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video?.videoWidth || !canvas) return

    const ctx = canvas.getContext("2d")
    canvas.width = FRAME_W
    canvas.height = FRAME_H

    const videoRatio = video.videoWidth / video.videoHeight
    const frameRatio = FRAME_W / FRAME_H
    let sx = 0
    let sy = 0
    let sw = video.videoWidth
    let sh = video.videoHeight

    if (videoRatio > frameRatio) {
      sw = sh * frameRatio
      sx = (video.videoWidth - sw) / 2
    } else {
      sh = sw / frameRatio
      sy = (video.videoHeight - sh) / 2
    }

    ctx.save()
    ctx.translate(FRAME_W, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, FRAME_W, FRAME_H)
    ctx.restore()

    const dataUrl = canvas.toDataURL("image/png")
    setShots(prev => prev.map((item, i) => (i === index ? dataUrl : item)))
    setActive(null)
  }

  const retake = (index) => {
    setShots(prev => prev.map((item, i) => (i === index ? null : item)))
    setActive(index)
  }

  const upload = (index, file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setShots(prev => prev.map((item, i) => (i === index ? reader.result : item)))
      setActive(null)
    }
    reader.readAsDataURL(file)
  }

  const waitSeconds = (seconds) =>
    new Promise(resolve => {
      let remaining = seconds
      setCountdown(remaining)
      const timer = setInterval(() => {
        if (autoCancelledRef.current) {
          clearInterval(timer)
          setCountdown(null)
          resolve(false)
          return
        }
        remaining -= 1
        if (remaining <= 0) {
          clearInterval(timer)
          setCountdown(null)
          resolve(true)
        } else {
          setCountdown(remaining)
        }
      }, 1000)
    })

  const startAutoCapture = async () => {
    if (autoMode || !stream) return
    autoCancelledRef.current = false
    setAutoMode(true)

    const delay = Math.max(1, delayMode === "custom" ? Number(customDelay) || 3 : Number(delayMode))

    for (let i = 0; i < 3; i += 1) {
      if (autoCancelledRef.current) break
      setActive(i)
      const completed = await waitSeconds(delay)
      if (!completed || autoCancelledRef.current) break
      capture(i)
    }

    setActive(null)
    setCountdown(null)
    setAutoMode(false)
  }

  const cancelAutoCapture = () => {
    autoCancelledRef.current = true
  }

  const downloadStrip = async () => {
    if (filledCount < 3 || !stripRef.current) return

    onSelectSticker?.(null)
    const el = stripRef.current
    const rendered = await html2canvas(el, {
      useCORS: true,
      backgroundColor: null,
      scale: 3,
      scrollX: 0,
      scrollY: 0,
      width: el.offsetWidth,
      height: el.offsetHeight,
      ignoreElements: node => node.classList?.contains("export-hide"),
    })

    const output = document.createElement("canvas")
    output.width = EXPORT_W
    output.height = EXPORT_H
    const ctx = output.getContext("2d")
    if (ctx) {
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = "high"
      ctx.drawImage(rendered, 0, 0, EXPORT_W, EXPORT_H)
    }

    ;(ctx ? output : rendered).toBlob(blob => {
      if (!blob) return
      const link = document.createElement("a")
      link.href = URL.createObjectURL(blob)
      link.download = "digibooth-strip.png"
      link.click()
      URL.revokeObjectURL(link.href)
    })
  }

  return (
    <div className="strip-shell">
      <video ref={videoRef} autoPlay playsInline muted hidden />

      <div data-html2canvas-ignore className="strip-toolbar">
        <button
          type="button"
          className="btn-primary"
          disabled={filledCount < 3}
          onClick={downloadStrip}
        >
          {filledCount < 3 ? `Download Strip (${filledCount}/3)` : "Download Photo Strip"}
        </button>

        <div className="auto-bar">
          <span>Auto Capture</span>
          <select value={delayMode} onChange={e => setDelayMode(e.target.value)} disabled={autoMode}>
            <option value="3">3 sec</option>
            <option value="5">5 sec</option>
            <option value="custom">Custom</option>
          </select>

          {delayMode === "custom" && (
            <input
              type="number"
              min="1"
              max="30"
              value={customDelay}
              onChange={e => setCustomDelay(e.target.value)}
              placeholder="sec"
              disabled={autoMode}
            />
          )}

          {autoMode ? (
            <button type="button" className="btn-cancel" onClick={cancelAutoCapture}>
              Cancel
            </button>
          ) : (
            <button type="button" className="btn-auto" disabled={!stream} onClick={startAutoCapture}>
              Start Auto
            </button>
          )}
        </div>

        {cameraError && <p className="camera-notice">{cameraError}</p>}
      </div>

      <div
        ref={stripRef}
        id="sticker-canvas"
        className="strip-card"
        onMouseDown={() => onSelectSticker?.(null)}
      >
        <div className="strip-bg" style={{ backgroundImage: `url(${background})` }} />

        {shots.map((shot, i) => (
          <div key={i} className="photo-frame">
            <video
              autoPlay
              playsInline
              muted
              ref={el => {
                previewRefs.current[i] = el
              }}
              className="frame-media frame-video"
              style={{ opacity: active === i ? 1 : 0 }}
            />

            {shot && (
              <img
                src={shot}
                alt={`Captured frame ${i + 1}`}
                className="frame-media"
                style={{ opacity: active === i ? 0 : 1 }}
              />
            )}

            {!shot && active !== i && <div className="frame-empty">Frame {i + 1}</div>}

            {active === i && countdown && <div className="frame-countdown">{countdown}</div>}

            <div data-html2canvas-ignore className="frame-actions">
              {!shot && active !== i && (
                <>
                  {stream && (
                    <button type="button" className="btn-sm btn-capture" onClick={() => setActive(i)}>
                      Start
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-sm btn-upload"
                    onClick={() => fileInputsRef.current[i]?.click()}
                  >
                    Upload
                  </button>
                </>
              )}

              {active === i && (
                <>
                  <button
                    type="button"
                    className="btn-sm btn-capture"
                    disabled={!stream}
                    onClick={() => capture(i)}
                  >
                    Capture
                  </button>
                  <button
                    type="button"
                    className="btn-sm btn-upload"
                    onClick={() => fileInputsRef.current[i]?.click()}
                  >
                    Upload
                  </button>
                </>
              )}

              {shot && active !== i && (
                <button type="button" className="btn-sm btn-retake" onClick={() => retake(i)}>
                  Retake
                </button>
              )}

              <input
                ref={el => {
                  fileInputsRef.current[i] = el
                }}
                type="file"
                accept="image/*"
                hidden
                onChange={e => {
                  upload(i, e.target.files?.[0])
                  e.target.value = ""
                }}
              />
            </div>
          </div>
        ))}

        <canvas ref={canvasRef} hidden />

        <div className="sticker-layer">
          {stickers.map(sticker => (
            <Sticker
              key={sticker.id}
              sticker={sticker}
              isSelected={sticker.id === selectedStickerId}
              onSelect={onSelectSticker}
              onDelete={onDeleteSticker}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
