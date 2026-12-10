import { useState } from 'react'

export default function TouchPad({ onKey, onChangeCharacter }) {
  return (
    <div className="pad" aria-label="Controles">
      <div className="dpad">
        <PadKey k="l" onKey={onKey} label="Andar para a esquerda">◀</PadKey>
        <PadKey k="r" onKey={onKey} label="Andar para a direita">▶</PadKey>
      </div>
      <button className="small" onClick={onChangeCharacter}>trocar personagem</button>
      <PadKey k="j" onKey={onKey} label="Pular" className="j">PULA</PadKey>
    </div>
  )
}

function PadKey({ k, onKey, label, className = '', children }) {
  const [on, setOn] = useState(false)
  const press = (e) => { e.preventDefault(); onKey(k, true); setOn(true) }
  const release = () => { onKey(k, false); setOn(false) }
  return (
    <button className={`k pxb ${className} ${on ? 'on' : ''}`} aria-label={label}
      onPointerDown={press} onPointerUp={release} onPointerLeave={release} onPointerCancel={release}>
      {children}
    </button>
  )
}
