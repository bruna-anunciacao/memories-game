import { useEffect, useRef } from 'react'

export default function EventCard({ sign, character, stars, totalStars, onContinue }) {
  const btnRef = useRef(null)
  useEffect(() => { btnRef.current?.focus() }, [sign])

  const final = !!sign.final
  const title = final ? `Feliz Natal, ${character.displayName}!` : sign.title
  const text = final ? `${sign.text} ★ ${stars} de ${totalStars} estrelas.` : sign.text
  const memory = final ? character.message : sign.memory

  return (
    <div className="ov">
      <div className="card pxb" role="dialog" aria-live="polite">
        <p className="date">{sign.date}</p>
        <h2>{title}</h2>
        <p>{text}</p>
        {memory && <p className="memory">{memory}</p>}
        {sign.media && <Media {...sign.media} />}
        <button ref={btnRef} className="btn pxb" onClick={onContinue}>
          {final ? 'Jogar de novo ↺' : 'Continuar ▶'}
        </button>
      </div>
    </div>
  )
}

function Media({ type, src, caption }) {
  const Tag = type === 'audio' ? 'audio' : 'video'
  return (
    <figure className="media">
      <Tag src={src} controls preload="metadata" playsInline />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
