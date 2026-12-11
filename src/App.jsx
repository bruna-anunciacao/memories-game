import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import GameScreen from './components/GameScreen'
import EventCard from './components/EventCard'
import FinalCard from './components/FinalCard'
import CharacterCreator from './components/CharacterCreator'
import TouchPad from './components/TouchPad'
import { loadCharacters, save } from './lib/storage'
import { useCardKeys } from './lib/useCardKeys'
import { initAudio, resumeAudio, startMusic, stopMusic, suspendAudio } from './lib/sound'

const withDisplayName = (c) => ({ ...c, displayName: c.name.trim() || 'Você' })

function initialSelected(chars) {
  const i = chars.findIndex((c) => c.id === location.hash.slice(1))
  return i >= 0 ? i : 0
}

export default function App() {
  const [characters, setCharacters] = useState(loadCharacters)
  const [selected, setSelected] = useState(() => initialSelected(characters))
  const [playing, setPlaying] = useState(false)
  const [card, setCard] = useState(null)
  const gameRef = useRef(null)

  const chars = useMemo(() => characters.map(withDisplayName), [characters])
  const ch = chars[selected]
  const group = useMemo(() => chars.filter((c) => !c.isNew || c.id === ch.id), [chars, ch.id])

  const updateCharacter = (patch) => {
    setCharacters((list) => list.map((c, i) => {
      if (i !== selected) return c
      const next = { ...c, ...patch }
      save(next.id, { name: next.name, look: next.look })
      return next
    }))
  }

  const [away, setAway] = useState(false)
  const awayRef = useRef(away)
  awayRef.current = away

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        if (gameRef.current?.pause()) setAway(true)
        suspendAudio()
      } else if (!awayRef.current) {
        resumeAudio()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const comeBack = () => {
    setAway(false)
    initAudio()
    gameRef.current?.resume()
  }
  useCardKeys(comeBack, away)

  const begin = () => {
    initAudio()
    startMusic()
    setPlaying(true)
    try { history.replaceState(null, '', '#' + ch.id) } catch {}
    if (matchMedia('(max-width: 700px), (max-height: 520px)').matches) window.scrollTo(0, 0)
    else document.querySelector('.screen')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    gameRef.current?.begin()
  }

  const stop = () => {
    gameRef.current?.stop()
    stopMusic()
    setPlaying(false)
    setCard(null)
    setAway(false)
  }

  const onSign = useCallback((sign, info) => setCard({ sign, ...info }), [])

  const onContinue = () => {
    setCard(null)
    gameRef.current?.resume()
  }

  return (
    <div className={`wrap ${playing ? 'playing' : ''}`}>
      <header>
        <h1>2026: o ano da gente</h1>
        <p>Monte seu personagem e atravesse o ano. Cada placa no caminho guarda um momento.</p>
      </header>

      <GameScreen gameRef={gameRef} look={ch.look} name={ch.displayName} playing={playing} onSign={onSign}>
        {card?.sign.final && <FinalCard {...card} character={ch} group={group} onRestart={stop} />}
        {card && !card.sign.final && <EventCard {...card} onContinue={onContinue} />}
        {away && (
          <div className="ov away" onClick={comeBack}>
            <button className="btn pxb">▶ Toque para continuar</button>
          </div>
        )}
      </GameScreen>

      <TouchPad onKey={(k, down) => gameRef.current?.setKey(k, down)} onChangeCharacter={stop} />

      <CharacterCreator
        characters={chars}
        selected={selected}
        onSelect={setSelected}
        onChangeLook={(key, value) => updateCharacter({ look: { ...ch.look, [key]: value } })}
        onChangeName={(name) => updateCharacter({ name })}
        onPlay={begin}
      />

      <p className="tip">No computador: setas ou A/D para andar, espaço para pular, Enter para continuar.</p>
    </div>
  )
}
