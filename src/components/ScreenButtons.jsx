import { useEffect, useState } from 'react'
import { initAudio, isMuted, onMuteChange, setMuted } from '../lib/sound'

const root = document.documentElement
const canFullscreen = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled)
const fullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement

function toggleFullscreen() {
  const result = fullscreenElement()
    ? (document.exitFullscreen || document.webkitExitFullscreen).call(document)
    : (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: 'hide' })
  result?.catch?.(() => {})
}

export default function ScreenButtons() {
  const [muted, setMutedState] = useState(isMuted)
  const [full, setFull] = useState(false)

  useEffect(() => onMuteChange(setMutedState), [])
  useEffect(() => {
    const update = () => setFull(!!fullscreenElement())
    document.addEventListener('fullscreenchange', update)
    document.addEventListener('webkitfullscreenchange', update)
    return () => {
      document.removeEventListener('fullscreenchange', update)
      document.removeEventListener('webkitfullscreenchange', update)
    }
  }, [])

  return (
    <div className="screen-buttons">
      <button className="sbtn" onClick={() => { initAudio(); setMuted(!muted) }}
        aria-label={muted ? 'Ligar som' : 'Desligar som'} aria-pressed={!muted}>
        <svg viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M1 4h2V3h1V2h1v6H4V7H3V6H1z" fill="currentColor" />
          {muted
            ? <path d="M6 3h1v1H6zM8 3h1v1H8zM7 4h1v2H7zM6 6h1v1H6zM8 6h1v1H8z" fill="currentColor" />
            : <path d="M6 4h1v2H6zM7 2h1v1H7zM8 3h1v4H8zM7 7h1v1H7z" fill="currentColor" />}
        </svg>
      </button>
      {canFullscreen && (
        <button className="sbtn" onClick={toggleFullscreen} aria-label={full ? 'Sair da tela cheia' : 'Tela cheia'} aria-pressed={full}>
          <svg viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
            {full
              ? <path d="M3 1h1v3H1V3h2zM6 1h1v2h2v1H6zM1 6h3v3H3V7H1zM6 6h3v1H7v2H6z" fill="currentColor" />
              : <path d="M1 1h3v1H2v2H1zM6 1h3v3H8V2H6zM1 6h1v2h2v1H1zM8 6h1v3H6V8h2z" fill="currentColor" />}
          </svg>
        </button>
      )}
    </div>
  )
}
