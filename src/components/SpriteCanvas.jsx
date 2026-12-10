import { useEffect, useRef } from 'react'
import { buildSprite, SPRITE_W, SPRITE_H } from '../lib/sprite'

export default function SpriteCanvas({ look }) {
  const ref = useRef(null)
  useEffect(() => {
    const x = ref.current.getContext('2d')
    x.clearRect(0, 0, SPRITE_W, SPRITE_H)
    x.drawImage(buildSprite(look, 0), 0, 0)
  }, [look])
  return <canvas ref={ref} width={SPRITE_W} height={SPRITE_H} />
}
