const MUTE_KEY = 'retro2026:muted'

let ctx = null
let master = null, musicBus = null, sfxBus = null
let muted = readMuted()
const listeners = new Set()

function readMuted() {
  try { return localStorage.getItem(MUTE_KEY) === '1' } catch { return false }
}

const isStopped = () => ctx && (ctx.state === 'suspended' || ctx.state === 'interrupted')

function silentWavUrl() {
  const n = 4000
  const buf = new ArrayBuffer(44 + n)
  const v = new DataView(buf)
  const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)) }
  str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVE')
  str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true)
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true)
  str(36, 'data'); v.setUint32(40, n, true)
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128)
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }))
}

let silentEl = null
function playEvenWhenSilenced() {
  try {
    if (navigator.audioSession) { navigator.audioSession.type = 'playback'; return }
  } catch {}
  if (!silentEl) {
    silentEl = new Audio(silentWavUrl())
    silentEl.loop = true
    silentEl.setAttribute('playsinline', '')
  }
  silentEl.play().catch(() => {})
}

function primeContext() {
  const b = ctx.createBuffer(1, 1, 22050)
  const s = ctx.createBufferSource()
  s.buffer = b
  s.connect(ctx.destination)
  s.start(0)
}

export function initAudio() {
  playEvenWhenSilenced()
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = muted ? 0 : 1
    master.connect(ctx.destination)
    musicBus = ctx.createGain()
    musicBus.gain.value = 0.1
    musicBus.connect(master)
    sfxBus = ctx.createGain()
    sfxBus.gain.value = 0.22
    sfxBus.connect(master)
  }
  if (isStopped()) ctx.resume().catch(() => {})
  primeContext()
}

export const isMuted = () => muted

export function setMuted(value) {
  muted = value
  try { localStorage.setItem(MUTE_KEY, value ? '1' : '0') } catch {}
  if (master) master.gain.setTargetAtTime(value ? 0 : 1, ctx.currentTime, 0.02)
  listeners.forEach((fn) => fn(value))
}

export function onMuteChange(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function suspendAudio() {
  silentEl?.pause()
  if (ctx && ctx.state === 'running') ctx.suspend()
}

export function resumeAudio() {
  silentEl?.play().catch(() => {})
  if (isStopped()) ctx.resume().catch(() => {})
}

const midi = (m) => 440 * 2 ** ((m - 69) / 12)

function tone({ freq, freqEnd, type = 'square', dur = 0.1, vol = 1, when = 0, bus = sfxBus, at }) {
  const t0 = at ?? ctx.currentTime + when
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t0)
  if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.006)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g)
  g.connect(bus)
  o.start(t0)
  o.stop(t0 + dur + 0.02)
}

const SFX = {
  jump: () => tone({ freq: 260, freqEnd: 640, dur: 0.14, vol: 0.5 }),
  star: () => {
    tone({ freq: midi(83), dur: 0.07, vol: 0.45 })
    tone({ freq: midi(88), dur: 0.18, vol: 0.45, when: 0.06 })
  },
  sign: () => [72, 76, 79, 84].forEach((m, i) => tone({ freq: midi(m), dur: 0.16, vol: 0.5, type: 'triangle', when: i * 0.07 })),
  celebrate: () => {
    stopMusic()
    const notes = [[72, 0], [72, 0.12], [72, 0.24], [76, 0.36], [79, 0.6], [76, 0.84], [79, 0.96], [84, 1.2]]
    notes.forEach(([m, w], i) => {
      tone({ freq: midi(m), dur: i === notes.length - 1 ? 0.9 : 0.14, vol: 0.45, when: w })
      tone({ freq: midi(m - 12), dur: i === notes.length - 1 ? 0.9 : 0.14, vol: 0.5, type: 'triangle', when: w })
    })
  },
}

export function sfx(name) {
  if (!ctx || ctx.state !== 'running') return
  SFX[name]?.()
}

const BPM = 138
const EIGHTH = 60 / BPM / 2
const _ = null
const PHRASE_A = [
  [76, 79, 84, 79, 76, 79, 81, 79],
  [76, 72, 76, 81, 79, 76, 72, 74],
  [77, 81, 84, 81, 77, 76, 74, 72],
  [74, 79, 83, 79, 77, 76, 74, _],
]
const PHRASE_B = [
  [76, 79, 84, 79, 76, 79, 81, 79],
  [76, 72, 76, 81, 79, 76, 72, 74],
  [77, 81, 84, 81, 77, 79, 81, 83],
  [84, _, 79, _, 72, _, _, _],
]
const MELODY = [...PHRASE_A, ...PHRASE_B].flat()
const ROOTS = [48, 45, 41, 43, 48, 45, 41, 43]

let timer = null
let step = 0
let nextTime = 0

function scheduleMusic() {
  if (!ctx) return
  if (nextTime < ctx.currentTime - 0.2) nextTime = ctx.currentTime + 0.05
  while (nextTime < ctx.currentTime + 0.12) {
    const i = step % MELODY.length
    const note = MELODY[i]
    if (note) tone({ freq: midi(note), dur: EIGHTH * 0.8, vol: 0.35, at: nextTime, bus: musicBus })
    const root = ROOTS[Math.floor(i / 8)]
    tone({ freq: midi(i % 2 ? root + 12 : root), dur: EIGHTH * 0.9, vol: 0.7, type: 'triangle', at: nextTime, bus: musicBus })
    nextTime += EIGHTH
    step++
  }
}

export function startMusic() {
  if (!ctx || timer) return
  step = 0
  nextTime = ctx.currentTime + 0.1
  timer = setInterval(scheduleMusic, 25)
}

export function stopMusic() {
  clearInterval(timer)
  timer = null
}
