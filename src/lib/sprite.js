import { STYLES, HAIR, SKIN, CLOTH, PANTS, ACC } from '../data/options'
import { mix, dk, lt } from './color'

export const SPRITE_W = 16
export const SPRITE_H = 24

export function buildSprite(L, frame) {
  const g = Array.from({ length: SPRITE_H }, () => Array(SPRITE_W).fill(null))
  const r = (x, y, w, h, c) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && i < SPRITE_W && j >= 0 && j < SPRITE_H) g[j][i] = c
  }
  const st = STYLES[L.style][0], ac = ACC[L.acc][0]
  const hr = HAIR[L.hair], hS = dk(hr, 0.3), hL = lt(hr, 0.3)
  const sk = SKIN[L.skin], sS = dk(sk, 0.2)
  const sh = CLOTH[L.shirt], shS = dk(sh, 0.25)
  const pa = PANTS[L.pants], pS = dk(pa, 0.3)
  const shoe = '#2b2235', eye = '#1a1030'

  if (st === 'long') { r(3, 5, 2, 9, hS); r(11, 5, 2, 9, hS) }
  if (st === 'afro') { r(3, 1, 10, 8, hr); r(2, 3, 12, 6, hr); r(3, 9, 2, 2, hr); r(11, 9, 2, 2, hr) }
  if (st === 'ponytail') { r(12, 5, 2, 7, hr); r(13, 8, 1, 4, hS) }

  if (frame === 2) { r(5, 19, 3, 2, pa); r(8, 18, 3, 2, pS); r(5, 21, 3, 1, shoe); r(9, 20, 3, 1, shoe) }
  else if (frame === 1) { r(4, 20, 3, 2, pa); r(9, 20, 3, 1, pS); r(3, 22, 4, 1, shoe); r(10, 21, 3, 1, shoe) }
  else { r(5, 20, 3, 2, pa); r(8, 20, 3, 2, pS); r(4, 22, 4, 1, shoe); r(8, 22, 4, 1, shoe) }
  r(4, 17, 8, 3, pa); r(11, 17, 1, 3, pS); r(4, 17, 8, 1, dk(pa, 0.4))

  r(4, 12, 8, 5, sh); r(4, 16, 8, 1, shS); r(11, 12, 1, 5, shS); r(7, 12, 2, 1, sS)
  if (frame === 2) { r(2, 9, 1, 3, sh); r(2, 8, 1, 1, sk); r(12, 10, 1, 3, shS) }
  else { r(3, 12, 1, 3, sh); r(3, 15, 1, 1, sk); r(12, 12, 1, 3, shS); r(12, 15, 1, 1, sS) }
  r(7, 11, 2, 1, sS)

  r(4, 4, 8, 7, sk); r(11, 5, 1, 6, sS); g[4][4] = g[4][11] = g[10][4] = g[10][11] = null
  r(6, 7, 1, 2, eye); r(9, 7, 1, 2, eye); g[9][5] = g[9][10] = mix(sk, '#ff6f91', 0.45); g[9][7] = g[9][8] = sS

  if (['short', 'long', 'bun', 'ponytail'].includes(st)) { r(4, 3, 8, 2, hr); r(4, 5, 8, 1, hr); r(4, 6, 1, 1, hr); r(11, 6, 1, 1, hr); r(5, 6, 2, 1, hr); r(6, 3, 2, 1, hL) }
  if (st === 'long') { r(4, 7, 1, 4, hr); r(11, 7, 1, 4, hr) }
  if (st === 'bun') { r(6, 1, 4, 2, hr); r(7, 1, 1, 1, hL) }
  if (st === 'afro') { r(4, 4, 8, 2, hr); r(5, 2, 1, 1, hL); r(9, 2, 1, 1, hL); r(3, 5, 1, 1, hL); r(12, 6, 1, 1, hL) }
  if (st === 'shaved') { const c = mix(hr, sk, 0.35); r(4, 3, 8, 2, c); r(4, 5, 1, 1, c); r(11, 5, 1, 1, c) }
  if (st === 'bald') { r(4, 3, 8, 1, sk); r(6, 4, 2, 1, lt(sk, 0.35)) }

  if (ac === 'glasses') { r(5, 6, 6, 1, eye); r(5, 7, 2, 2, '#a8dcff'); r(9, 7, 2, 2, '#a8dcff'); g[8][6] = g[8][9] = eye }
  if (ac === 'cap') { const c = dk(sh, 0.1); r(4, 2, 8, 3, c); r(10, 4, 4, 1, dk(c, 0.3)); r(5, 2, 2, 1, lt(c, 0.3)) }
  if (ac === 'headphones') { const f = '#2b2235'; r(4, 2, 8, 1, f); r(3, 3, 1, 3, f); r(12, 3, 1, 3, f); r(2, 6, 2, 3, f); r(12, 6, 2, 3, f); g[7][2] = g[7][13] = '#ff5d8f' }
  if (ac === 'santa') { r(4, 2, 8, 2, '#d62839'); r(6, 1, 5, 1, '#d62839'); r(11, 1, 1, 1, '#a01d2c'); r(12, 2, 1, 1, '#fff'); r(3, 4, 10, 1, '#fff') }

  const out = g.map((row) => row.slice())
  for (let j = 0; j < SPRITE_H; j++) for (let i = 0; i < SPRITE_W; i++) {
    if (!g[j][i] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => g[j + b] && g[j + b][i + a])) out[j][i] = '#1a1030'
  }

  const c = document.createElement('canvas')
  c.width = SPRITE_W; c.height = SPRITE_H
  const x = c.getContext('2d')
  out.forEach((row, j) => row.forEach((v, i) => { if (v) { x.fillStyle = v; x.fillRect(i, j, 1, 1) } }))
  return c
}

export const buildFrames = (look) => [0, 1, 2].map((f) => buildSprite(look, f))
