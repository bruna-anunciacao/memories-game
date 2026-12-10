import { OPTS } from '../data/options'
import SpriteCanvas from './SpriteCanvas'

export default function CharacterCreator({ characters, selected, onSelect, onChangeLook, onChangeName, onPlay }) {
  const ch = characters[selected]

  return (
    <section className="panel pxb" aria-label="Criador de personagem">
      <h2>Quem é você?</h2>

      <div className="presets">
        {characters.map((c, i) => (
          <button key={c.id} className="pre" aria-pressed={i === selected} onClick={() => onSelect(i)}>
            {c.isNew ? <b>+</b> : <SpriteCanvas look={c.look} />}
            <span>{c.isNew ? 'Novo' : c.displayName}</span>
          </button>
        ))}
      </div>

      <div className="ed">
        <div className="stage"><SpriteCanvas look={ch.look} /></div>
        <div>
          {OPTS.map(([key, label, list]) => (
            <OptionRow key={key} id={key} label={label} list={list} value={ch.look[key]}
              onStep={(d) => onChangeLook(key, (ch.look[key] + d + list.length) % list.length)} />
          ))}
          <div className="nm">
            <label htmlFor="name">Nome</label>
            <input id="name" maxLength={12} autoComplete="off" value={ch.name}
              onChange={(e) => onChangeName(e.target.value)} />
          </div>
          <button className="btn pxb go" onClick={onPlay}>JOGAR ▶</button>
        </div>
      </div>

      <p className="note">
        Os nomes, as lembranças e as mensagens finais são de exemplo: troque pelos de vocês.
        O visual que cada um montar fica salvo neste celular.
      </p>
    </section>
  )
}

function OptionRow({ id, label, list, value, onStep }) {
  const v = list[value]
  const isColor = typeof v === 'string'
  return (
    <div className="opt">
      <label id={`l-${id}`}>{label}</label>
      <button onClick={() => onStep(-1)} aria-label={`${label}: anterior`}>◀</button>
      <output aria-labelledby={`l-${id}`}>
        {isColor ? <><span className="sw" style={{ background: v }} />{value + 1}/{list.length}</> : v[1]}
      </output>
      <button onClick={() => onStep(1)} aria-label={`${label}: próximo`}>▶</button>
    </div>
  )
}
