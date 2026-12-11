import { useEffect, useRef } from 'react'

export default function EventCard({ sign, onContinue }) {
  const btnRef = useRef(null)
  useEffect(() => { btnRef.current?.focus() }, [sign])

  const media = sign.media ? [].concat(sign.media) : []

  return (
    <div className={`ov ${media.length ? 'ov-full' : ''}`}>
      <div className="card pxb" role="dialog" aria-live="polite">
        <p className="date">{sign.date}</p>
        <h2>{sign.title}</h2>
        <p>{sign.text}</p>
        {sign.memory && <p className="memory">{sign.memory}</p>}
        {media.length > 0 && (
          <div className={`media-list ${media.length > 1 ? 'many' : ''}`}>
            {media.map((m, i) => <Media key={m.src + i} {...m} />)}
          </div>
        )}
        <button ref={btnRef} className="btn pxb" onClick={onContinue}>Continuar ▶</button>
      </div>
    </div>
  )
}

function Media({ type, src, caption }) {
  let el
  if (type === 'image') el = <img src={src} alt={caption || ''} loading="lazy" />
  else if (type === 'audio') el = <audio src={src} controls preload="metadata" />
  else el = <video src={src} controls preload="metadata" playsInline />
  return (
    <figure className={`media media-${type || 'video'}`}>
      {el}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
