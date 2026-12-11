import { useEffect, useRef, useState } from 'react'
import { drawPhoto, exportPhoto } from '../lib/photo'
import { fontsReady } from '../lib/fonts'

const CAPTION = 'a gente em 2026'

export default function FinalCard({ sign, character, group, stars, totalStars, onRestart }) {
  const photoRef = useRef(null)
  const btnRef = useRef(null)
  const shown = useCountUp(stars)
  const [saving, setSaving] = useState(false)
  const all = totalStars > 0 && stars === totalStars

  const blobRef = useRef(null)

  useEffect(() => {
    let alive = true
    fontsReady.then(() => {
      if (!alive) return
      drawPhoto(photoRef.current, group, character.id)
      exportPhoto(group, character.id, CAPTION).then((b) => { if (alive) blobRef.current = b })
    })
    return () => { alive = false }
  }, [group, character.id])
  useEffect(() => { btnRef.current?.focus() }, [])

  const save = async () => {
    setSaving(true)
    try {
      const blob = blobRef.current || await exportPhoto(group, character.id, CAPTION)
      const file = new File([blob], 'natal-2026.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Nosso 2026' })
      } else {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = file.name
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
    } catch {
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="ov ov-full">
      <div className="card final pxb" role="dialog" aria-live="polite">
        <p className="date">{sign.date}</p>
        <h2>Feliz Natal, {character.displayName}!</h2>

        <figure className="polaroid">
          <canvas ref={photoRef} aria-label="Foto de todos os personagens juntos no Natal" />
          <figcaption>{CAPTION}</figcaption>
        </figure>

        <div className="stars-total" aria-label={`${stars} de ${totalStars} estrelas`}>
          <span className="big">★ {shown}</span>
          <span>de {totalStars} estrelas</span>
          {all && <em>pegou todas!</em>}
        </div>

        <p>{sign.text}</p>
        {character.message && <p className="memory">{character.message}</p>}

        <div className="final-actions">
          <button className="btn pxb alt" onClick={save} disabled={saving}>
            {saving ? 'Salvando…' : 'Salvar foto'}
          </button>
          <button ref={btnRef} className="btn pxb" onClick={onRestart}>Jogar de novo ↺</button>
        </div>
      </div>
    </div>
  )
}

function useCountUp(target) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || target === 0) { setValue(target); return }
    let raf, start
    const tick = (now) => {
      start ??= now
      const f = Math.min(1, (now - start) / 1200)
      setValue(Math.round(target * (1 - (1 - f) ** 3)))
      if (f < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target])
  return value
}
