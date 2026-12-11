import { useEffect, useRef, useState } from 'react'
import { createGame } from '../game/engine'
import { buildFrames } from '../lib/sprite'
import { W, H } from '../game/world'
import { sfx } from '../lib/sound'
import ScreenButtons from './ScreenButtons'

const PORTRAIT_QUERY = '(max-width: 700px) and (orientation: portrait)'
const PORTRAIT_W = 240

export default function GameScreen({ gameRef, look, name, playing, onSign, children }) {
  const canvasRef = useRef(null)
  const onSignRef = useRef(onSign)
  const [hud, setHud] = useState({ month: 'JAN', pct: 0, stars: 0 })

  useEffect(() => { onSignRef.current = onSign }, [onSign])

  useEffect(() => {
    const game = createGame(canvasRef.current, {
      onSign: (...args) => onSignRef.current?.(...args),
      onHud: setHud,
      onSfx: sfx,
    })
    gameRef.current = game
    return () => { game.destroy(); gameRef.current = null }
  }, [gameRef])

  useEffect(() => {
    const mq = matchMedia(PORTRAIT_QUERY)
    const apply = () => gameRef.current?.setViewWidth(mq.matches ? PORTRAIT_W : W)
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [gameRef])

  useEffect(() => { gameRef.current?.setSprites(buildFrames(look)) }, [gameRef, look])
  useEffect(() => { gameRef.current?.setName(name) }, [gameRef, name])

  return (
    <div className="console">
      <div className="screen">
        <canvas ref={canvasRef} width={W} height={H} aria-label="Tela do jogo" />
        {playing ? (
          <div className="hud">
            <span>{hud.month}</span>
            <div className="bar"><i style={{ width: `${hud.pct}%` }} /></div>
            <span>★{hud.stars}</span>
          </div>
        ) : (
          <div className="start">monte seu personagem ↓</div>
        )}
        <ScreenButtons />
        {children}
      </div>
      <div className="brand">
        <span className="px" style={{ fontSize: 8 }}><span className="led" />POWER</span>
        <span className="px">RETRÔ 2026</span>
      </div>
    </div>
  )
}
