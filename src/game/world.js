import { EVENTS } from '../data/config'
import { hash } from '../lib/color'

export const W = 320
export const H = 180
export const GY = 152
export const GAP = 400
export const START = 100
export const PLAYER_H = 23

export const SIGNS = EVENTS.map((e, i) => ({ ...e, x: START + 70 + i * GAP }))
export const LAST_SIGN_X = SIGNS[SIGNS.length - 1].x
export const WORLD = LAST_SIGN_X + 150

export const PLATFORMS = []
export const STAR_SPOTS = []
for (let i = 0; i < SIGNS.length - 1; i++) {
  const a = SIGNS[i].x
  PLATFORMS.push({ x: a + 90, y: 124, w: 40 }, { x: a + 170, y: 102, w: 32 }, { x: a + 260, y: 120, w: 48 })
  for (const [dx, y] of [[60, 138], [110, 112], [186, 90], [230, 138], [284, 108], [340, 138]]) STAR_SPOTS.push({ x: a + dx, y })
}

export const SKY = [
  ['#120a35', '#4a2380', 1],
  ['#2a6cd6', '#a8dcff', 0],
  ['#3a8fd8', '#ffd9a0', 0],
  ['#3b1a66', '#ff7a59', 0.35],
  ['#0c0826', '#2e2370', 1],
]
export const CLOUDS = Array.from({ length: 7 }, (_, i) => ({ x: i * 150 + hash(i) * 60, y: 18 + hash(i + 9) * 40, s: 0.8 + hash(i + 3) * 0.6 }))
export const SKYDOTS = Array.from({ length: 60 }, (_, i) => ({ x: hash(i + 40) * W, y: hash(i + 90) * 100, b: hash(i + 7) > 0.8 }))
export const FIREFLIES = Array.from({ length: 26 }, (_, i) => ({ x: hash(i + 400) * W, y: GY - 8 - hash(i + 500) * 60, ph: hash(i + 600) * 6.28 }))
export const FIREWORK_COLORS = ['#ff5d8f', '#ffd23f', '#3ec1d3', '#9b6bff', '#7dff9a']
