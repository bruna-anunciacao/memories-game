import { buildSprite, SPRITE_W, SPRITE_H } from './sprite'
import { mix, hash } from './color'
import { fontsReady } from './fonts'

export const PHOTO_W = 144
export const PHOTO_H = 96
const GROUND = 82

const BURSTS = [[28, 22, '#ff5d8f'], [112, 16, '#ffd23f'], [76, 10, '#3ec1d3'], [132, 38, '#9b6bff']]

export function drawPhoto(canvas, characters, playerId) {
  canvas.width = PHOTO_W
  canvas.height = PHOTO_H
  const cx = canvas.getContext('2d')
  cx.imageSmoothingEnabled = false
  const R = (c, x, y, w, h) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h) }
  const circ = (c, x0, y0, r) => {
    cx.fillStyle = c
    for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); cx.fillRect(x0 - w, y0 + y, w * 2 + 1, 1) }
  }

  const N = 8, bh = Math.ceil(GROUND / N)
  for (let i = 0; i < N; i++) {
    R(mix('#0c0826', '#3a2370', i / (N - 1)), 0, i * bh, PHOTO_W, bh)
    cx.fillStyle = mix('#0c0826', '#3a2370', (i + 1) / (N - 1))
    for (let x = 0; x < PHOTO_W; x += 2) { cx.fillRect(x, i * bh + bh - 1, 1, 1) }
  }
  for (let i = 0; i < 40; i++) R(hash(i + 7) > 0.85 ? '#ffffff' : '#bfb3ff', hash(i + 11) * PHOTO_W, hash(i + 23) * 60, 1, 1)

  circ('#cfc6ea', 20, 52, 6); circ('#f4f1ff', 19, 51, 5)

  for (const [bx, by, c] of BURSTS) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.28
      R(c, bx + Math.cos(a) * 9, by + Math.sin(a) * 9, 1, 1)
      R(c, bx + Math.cos(a) * 5, by + Math.sin(a) * 5, 1, 1)
    }
    R('#ffffff', bx, by, 1, 1)
  }

  cx.globalAlpha = 0.18
  R('#ff5d8f', 0, GROUND - 22, PHOTO_W, 22)
  cx.globalAlpha = 1
  for (let i = 0; i < 9; i++) {
    const w = 10 + Math.floor(hash(i + 70) * 8), h = 10 + Math.floor(hash(i + 80) * 16), x = i * 17 - 4
    R('#1d1640', x, GROUND - h, w, h)
    for (let wy = GROUND - h + 3; wy < GROUND - 2; wy += 4) if (hash(i * 13 + wy) > 0.5) R('#ffd86b', x + 3, wy, 1, 1)
  }

  drawPalm(R, 12, GROUND)
  drawChristmasTree(R, 128, GROUND)

  R('#36845a', 0, GROUND, PHOTO_W, 2); R('#6ee896', 0, GROUND, PHOTO_W, 1)
  R('#4a2c1c', 0, GROUND + 2, PHOTO_W, PHOTO_H - GROUND - 2)
  for (let x = 0; x < PHOTO_W; x += 3) if (hash(x + 300) > 0.6) R('#36845a', x, GROUND - 1, 1, 1)

  const ordered = orderAroundPlayer(characters, playerId)
  const gap = 19, startX = Math.round(PHOTO_W / 2 - (ordered.length * gap) / 2 + 1)
  ordered.forEach((c, i) => {
    const isPlayer = c.id === playerId
    const sprite = buildSprite(c.look, isPlayer ? 2 : 0)
    const x = startX + i * gap, y = GROUND - SPRITE_H - (isPlayer ? 5 : 0)
    cx.globalAlpha = 0.35
    R('#000', x + 3, GROUND, SPRITE_W - 6, 1)
    cx.globalAlpha = 1
    cx.drawImage(sprite, x, y)
  })

  cx.font = '8px "Press Start 2P", monospace'
  cx.textAlign = 'center'
  cx.fillStyle = '#1a1030'
  cx.fillText('FELIZ NATAL', PHOTO_W / 2 + 1, 33)
  cx.fillStyle = '#ffd23f'
  cx.fillText('FELIZ NATAL', PHOTO_W / 2, 32)
}

function orderAroundPlayer(characters, playerId) {
  const others = characters.filter((c) => c.id !== playerId)
  const player = characters.find((c) => c.id === playerId)
  if (!player) return others
  const mid = Math.floor(others.length / 2)
  return [...others.slice(0, mid), player, ...others.slice(mid)]
}

function drawPalm(R, x, base) {
  for (let k = 0; k < 30; k++) { const tx = x + Math.round(Math.sin((k / 30) * 1.3) * 4); R(k % 3 ? '#6b4a2a' : '#4a3020', tx, base - k, 2, 1) }
  const tx = x + 4, ty = base - 30
  for (const [dx, lift, droop] of [[-10, 3, 8], [-6, 4, 3], [6, 4, 3], [10, 3, 8], [0, 4, 0]]) {
    const n = Math.abs(dx) || 3
    for (let s = 0; s <= n; s++) {
      const f = s / n
      R(s % 2 ? '#2f8a5a' : '#22604e', tx + Math.round(dx * f), ty - Math.round(lift * f) + Math.round(droop * f * f) - (dx === 0 ? s : 0), 1, 2)
    }
  }
  R('#4a3020', tx - 1, ty + 1, 2, 2); R('#4a3020', tx + 1, ty + 2, 2, 2)
}

function drawChristmasTree(R, x, base) {
  const g = '#1f8a4c', gL = '#2fa86a', gD = '#156a3a'
  R('#6b3f1f', x - 1, base - 4, 3, 4)
  const layers = [[base - 10, 9], [base - 17, 7], [base - 23, 5], [base - 28, 3]]
  for (const [y, w] of layers) {
    for (let r = 0; r < 7; r++) R(r < 2 ? gL : r > 5 ? gD : g, x - Math.round(w * (r + 1) / 7), y + r, Math.round(w * (r + 1) / 7) * 2 + 1, 1)
  }
  const lights = ['#ff5d8f', '#ffd23f', '#3ec1d3', '#ffffff']
  for (let i = 0; i < 12; i++) R(lights[i % 4], x - 7 + Math.floor(hash(i + 50) * 15), base - 26 + Math.floor(hash(i + 60) * 20), 1, 1)
  R('#ffd23f', x - 1, base - 31, 3, 1); R('#ffd23f', x, base - 32, 1, 3); R('#fff3b0', x, base - 31, 1, 1)
}

export async function exportPhoto(characters, playerId, caption) {
  await fontsReady
  const src = document.createElement('canvas')
  drawPhoto(src, characters, playerId)
  const S = 6, pad = 8, bottom = 30
  const out = document.createElement('canvas')
  out.width = (PHOTO_W + pad * 2) * S
  out.height = (PHOTO_H + pad + bottom) * S
  const cx = out.getContext('2d')
  cx.fillStyle = '#fff8ec'
  cx.fillRect(0, 0, out.width, out.height)
  cx.imageSmoothingEnabled = false
  cx.drawImage(src, pad * S, pad * S, PHOTO_W * S, PHOTO_H * S)
  cx.fillStyle = '#24163f'
  cx.font = `${12 * S}px "Pixelify Sans", sans-serif`
  cx.textAlign = 'center'
  cx.fillText(caption, out.width / 2, (PHOTO_H + pad + bottom / 2 + 4) * S)
  return new Promise((resolve) => out.toBlob(resolve, 'image/png'))
}
