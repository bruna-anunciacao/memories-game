import { MONTHS } from '../data/options'
import { mix, dk, lt, hash } from '../lib/color'
import { fontsReady } from '../lib/fonts'
import {
  W as BASE_W, H, GY, GAP, START, PLAYER_H, SIGNS, LAST_SIGN_X, WORLD, PLATFORMS, STAR_SPOTS,
  SKY, CLOUDS, SKYDOTS, FIREFLIES, FIREWORK_COLORS,
} from './world'

const KEYMAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'j', ArrowUp: 'j', KeyW: 'j' }
const newPlayer = () => ({ x: START, y: GY - PLAYER_H, vx: 0, vy: 0, ground: true, flip: false })

export function createGame(canvas, callbacks) {
  const cx = canvas.getContext('2d')
  let W = BASE_W

  const signs = SIGNS.map((s) => ({ ...s, seen: false }))
  const starList = STAR_SPOTS.map((s) => ({ ...s, got: false }))

  let sprites = null
  let name = ''
  let P = newPlayer()
  let camX = 0, t = 0, stars = 0
  let keys = { l: 0, r: 0, j: 0 }
  let playing = false, paused = true
  let parts = []
  let rockets = [], sparks = []
  let celebrate = 0, celebrateSign = null
  let textReady = false
  fontsReady.then(() => { textReady = true })
  let lastHud = ''
  let raf = 0

  const reset = () => {
    P = newPlayer(); camX = 0; stars = 0; parts = []; rockets = []; sparks = []; celebrate = 0; celebrateSign = null; lastHud = ''
    keys = { l: 0, r: 0, j: 0 }
    signs.forEach((s) => (s.seen = false))
    starList.forEach((s) => (s.got = false))
  }

  const R = (c, x, y, w, h) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h) }
  const circ = (c, x0, y0, r) => {
    cx.fillStyle = c
    for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); cx.fillRect(x0 - w, y0 + y, w * 2 + 1, 1) }
  }

  function drawSky(p) {
    const seg = p * (SKY.length - 1), k = Math.min(SKY.length - 2, Math.floor(seg)), f = seg - k
    const top = mix(SKY[k][0], SKY[k + 1][0], f), bot = mix(SKY[k][1], SKY[k + 1][1], f)
    const nf = SKY[k][2] + (SKY[k + 1][2] - SKY[k][2]) * f
    const N = 12, bh = Math.ceil(GY / N)
    for (let i = 0; i < N; i++) {
      R(mix(top, bot, i / (N - 1)), 0, i * bh, W, bh)
      if (i < N - 1) {
        cx.fillStyle = mix(top, bot, (i + 1) / (N - 1))
        for (let x = 0; x < W; x += 2) { cx.fillRect(x, i * bh + bh - 2, 1, 1); cx.fillRect(x + 1, i * bh + bh - 1, 1, 1) }
      }
    }
    return nf
  }

  function drawScenery(nf, p) {
    drawHorizonGlow(nf)
    drawSkyStars(nf)
    drawSunMoon(nf, p)
    drawClouds(nf)
    drawFireworks(p)
    drawMountains(nf)
    drawFarCity(nf)
    drawCity(nf)
    drawPalms(nf)
    drawBushes(nf)
    drawGround(nf)
  }

  function drawHorizonGlow(nf) {
    const glow = mix('#ffe2b0', '#ff5d8f', nf)
    for (let i = 0; i < 5; i++) {
      cx.globalAlpha = 0.05 + nf * 0.03
      R(glow, 0, GY - 70 + i * 12, W, 70 - i * 12)
    }
    cx.globalAlpha = 1
  }

  function drawSkyStars(nf) {
    if (nf <= 0) return
    cx.globalAlpha = nf
    for (const s of SKYDOTS) {
      const tw = s.b && (t >> 4) % 3 === 0
      R(s.b ? '#fff' : '#d9d0ff', s.x, s.y, 1, 1)
      if (s.b && !tw) { R('#ffffff88', s.x - 1, s.y, 3, 1); R('#ffffff88', s.x, s.y - 1, 1, 3) }
    }
    cx.globalAlpha = 1
  }

  function drawSunMoon(nf, p) {
    if (nf > 0.5) {
      const mx = W - 62, my = 30
      cx.globalAlpha = 0.08; circ('#d9ccff', mx, my, 18)
      cx.globalAlpha = 0.14; circ('#e6dcff', mx, my, 13)
      cx.globalAlpha = 1
      circ('#cfc6ea', mx, my, 9)
      circ('#f4f1ff', mx - 1, my - 1, 8)
      circ('#ffffff', mx - 3, my - 3, 3)
      R('#d9d3f0', mx + 1, my - 4, 3, 2); R('#d9d3f0', mx + 3, my + 2, 2, 2)
      R('#d9d3f0', mx - 4, my + 2, 2, 1); R('#e4def5', mx - 1, my + 4, 3, 1)
    } else {
      const sx = W - 68, sy = Math.round(32 + p * 40)
      cx.globalAlpha = 0.12; circ('#fff3b0', sx, sy, 20)
      cx.globalAlpha = 0.2; circ('#fff3b0', sx, sy, 15)
      cx.globalAlpha = 1
      circ('#ffd23f', sx, sy, 11)
      circ('#ffe066', sx, sy, 10)
      circ('#fff3b0', sx - 3, sy - 3, 4)
    }
  }

  function drawClouds(nf) {
    const base = mix('#ffffff', '#6e5fa8', nf), shade = mix('#c9d6f5', '#463a7c', nf), light = mix('#ffffff', '#8f80c8', nf)
    cx.globalAlpha = 1 - nf * 0.35
    for (const c of CLOUDS) {
      const x = Math.round(((c.x - camX * 0.1) % 1050 + 1050) % 1050 - 80), y = Math.round(c.y), s = c.s
      const blobs = [[0, 4, 5], [8, 0, 7], [17, 2, 6], [25, 5, 4]]
      for (const [bx, by, r] of blobs) circ(shade, x + Math.round(bx * s), y + Math.round(by * s) + 2, Math.round(r * s))
      for (const [bx, by, r] of blobs) circ(base, x + Math.round(bx * s), y + Math.round(by * s), Math.round(r * s))
      circ(light, x + Math.round(7 * s), y - Math.round(2 * s), Math.round(3 * s))
      R(shade, x - Math.round(4 * s), y + Math.round(8 * s), Math.round(32 * s), 1)
    }
    cx.globalAlpha = 1
  }

  function drawMountains(nf) {
    const far = mix('#9d97d6', '#2e2668', nf)
    for (let x = 0; x < W; x += 2) {
      const wx = x + camX * 0.1, h = 52 + 14 * Math.sin(wx * 0.011 + 1) + 6 * Math.sin(wx * 0.037), y = Math.round(GY - 28 - h)
      R(far, x, y, 2, GY - y)
      R(lt(far, 0.12), x, y, 2, 1)
    }
    const mt = mix('#6a5aa8', '#2a2060', nf), lit = lt(mt, 0.12), shade = dk(mt, 0.2), ridge = lt(mt, 0.3)
    const mh = (wx) => 36 + 15 * Math.sin(wx * 0.017) + 8 * Math.sin(wx * 0.049)
    for (let x = 0; x < W; x += 2) {
      const wx = x + camX * 0.2, h = mh(wx), y = Math.round(GY - 22 - h)
      const rising = mh(wx + 2) > h
      R(rising ? lit : shade, x, y, 2, GY - y)
      R(ridge, x, y, 2, 1)
      for (let yy = y + 5; yy < GY - 20; yy += 6) if (hash(Math.floor(wx / 2) * 13 + yy) > 0.75) R(rising ? mt : dk(shade, 0.15), x, yy, 2, 1)
    }
  }

  function drawFarCity(nf) {
    const c = mix('#5b5299', '#1d1640', nf), i0 = Math.floor(camX * 0.28 / 18) - 1
    for (let i = i0; i < i0 + 21; i++) {
      const bw = 10 + Math.floor(hash(i + 300) * 8), bh = 30 + Math.floor(hash(i + 350) * 40), x = Math.round(i * 18 - camX * 0.28), y = GY - 6 - bh
      R(c, x, y, bw, bh + 6)
      if (nf > 0.3) for (let wy = y + 4; wy < GY - 10; wy += 6) if (hash(i * 31 + wy) > 0.7) R('#a8925a', x + 2 + Math.floor(hash(wy + i) * (bw - 4)), wy, 1, 1)
    }
  }

  function drawCity(nf) {
    const bc = mix('#4b3d8c', '#1c1545', nf), i0 = Math.floor(camX * 0.42 / 26) - 1
    const warm = ['#ffd86b', '#ffe9a8', '#ffb36b', '#ffd86b']
    for (let i = i0; i < i0 + 15; i++) {
      const bw = 16 + Math.floor(hash(i) * 10), bh = 26 + Math.floor(hash(i + 50) * 40)
      const x = Math.round(i * 26 - camX * 0.42), y = GY - 6 - bh
      const body = mix(bc, hash(i + 70) > 0.5 ? '#6a3d8c' : '#3d4f9c', 0.22), bL = lt(body, 0.12), bD = dk(body, 0.3)
      const roof = hash(i + 5)
      if (roof > 0.8) {
        const ax = x + Math.floor(bw / 2)
        R(bD, ax, y - 9, 1, 9); R(bD, ax - 2, y - 5, 5, 1)
        if (nf > 0.3 && (t >> 5) % 2) R('#ff4d6d', ax, y - 10, 1, 1)
      } else if (roof > 0.6) {
        R(bD, x + 3, y - 6, 7, 5); R(lt(bD, 0.15), x + 3, y - 6, 7, 1)
        R(bD, x + 4, y - 1, 1, 1); R(bD, x + 8, y - 1, 1, 1)
      } else if (roof > 0.4) {
        R(body, x + 3, y - 5, bw - 6, 5); R(bL, x + 3, y - 5, bw - 6, 1); R(bD, x + bw - 5, y - 5, 2, 5)
      }
      R(body, x, y, bw, bh + 6)
      R(bL, x, y, 1, bh + 6)
      R(bD, x + bw - 2, y, 2, bh + 6)
      R(lt(body, 0.22), x - 1, y - 1, bw + 2, 1)
      for (let wy = y + 3; wy < GY - 9; wy += 5) {
        for (let wx = x + 2; wx <= x + bw - 5; wx += 4) {
          const h = hash(i * 97 + wy * 13 + wx)
          let c
          if (nf > 0.3) c = h > 0.55 ? warm[Math.floor(h * 40) % 4] : '#241c4a'
          else c = h > 0.5 ? '#cfe4ff' : '#7f90c8'
          R(c, wx, wy, 2, 3)
          if (nf <= 0.3) R('#ffffff', wx, wy, 1, 1)
          R(bD, wx, wy + 3, 2, 1)
        }
      }
      if (nf > 0.4 && bh > 36 && hash(i + 33) > 0.8) {
        const neon = ['#ff5d8f', '#3ec1d3', '#9b6bff'][Math.floor(hash(i + 34) * 3)]
        cx.globalAlpha = 0.3; R(neon, x + bw - 3, y + 7, 6, 18)
        cx.globalAlpha = 1; R(neon, x + bw - 2, y + 8, 4, 16); R(lt(neon, 0.5), x + bw - 1, y + 10, 2, 12)
      }
    }
  }

  function drawPalms(nf) {
    const tc = mix('#34a06a', '#22604e', nf), tL = lt(tc, 0.3), tD = dk(tc, 0.3)
    const trunk = mix('#9a6a3a', '#5a3c2a', nf), trunkL = lt(trunk, 0.2), trunkD = dk(trunk, 0.3), coco = mix('#6b4a22', '#2a1c12', nf)
    const leaves = [[-13, 3, 11], [-10, 5, 5], [-5, 6, 2], [5, 6, 2], [10, 5, 5], [13, 3, 11]]
    const j0 = Math.floor(camX * 0.7 / 46) - 1
    for (let i = j0; i < j0 + 10; i++) {
      const x = Math.round(i * 46 + hash(i + 11) * 20 - camX * 0.7), hh = 26 + Math.floor(hash(i + 3) * 14)
      const dir = hash(i + 21) > 0.5 ? 1 : -1
      let tx = x, ty = GY - 4
      for (let k = 0; k < hh; k++) {
        tx = x + Math.round(Math.sin((k / hh) * 1.3) * 5 * dir)
        ty = GY - 4 - k
        R(trunk, tx, ty, 3, 1); R(trunkL, tx, ty, 1, 1); R(trunkD, tx + 2, ty, 1, 1)
        if (k % 3 === 0) R(trunkD, tx, ty, 3, 1)
      }
      for (const [dx, lift, droop] of leaves) {
        const n = Math.abs(dx)
        for (let s = 0; s <= n; s++) {
          const f = s / n
          const fx = tx + 1 + Math.round(dx * f), fy = ty - Math.round(lift * f) + Math.round(droop * f * f)
          R(tc, fx, fy, 1, 1)
          if (s > 1 && s < n) {
            R(s % 2 ? tD : tc, fx, fy + 1, 1, 1 + (s % 2))
            if (s % 3 === 0) R(tL, fx, fy - 1, 1, 1)
          }
        }
      }
      R(tD, tx, ty - 1, 3, 2)
      R(coco, tx - 1, ty + 1, 2, 2); R(coco, tx + 2, ty + 1, 2, 2); R(coco, tx + 1, ty + 2, 2, 2)
      R(lt(coco, 0.3), tx - 1, ty + 1, 1, 1)
    }
  }

  function drawGround(nf) {
    const g1 = mix('#6ee896', '#36845a', nf * 0.6), g2 = mix('#2fa86a', '#1f5a3a', nf * 0.6), g3 = dk(g2, 0.25)
    const dirt = mix('#7a4a2c', '#4a2c1c', nf * 0.5), dD = dk(dirt, 0.25), dL = lt(dirt, 0.12), deep = dk(dirt, 0.18)
    const stone = mix('#9a8f9e', '#4e465a', nf * 0.5)
    R(g2, 0, GY, W, 4); R(g1, 0, GY, W, 1)
    R(dirt, 0, GY + 4, W, H - GY - 4)
    R(dD, 0, GY + 4, W, 1)
    R(deep, 0, GY + 17, W, H - GY - 17)
    R(dk(deep, 0.15), 0, GY + 17, W, 1)
    for (let x = -(Math.floor(camX) % 3); x < W; x += 3) {
      const wx = Math.floor((x + camX) / 3)
      if (hash(wx) > 0.5) R(g2, x, GY + 4, 2, hash(wx + 1) > 0.7 ? 2 : 1)
      const b = hash(wx + 2)
      if (b > 0.55) { const bh = b > 0.85 ? 3 : b > 0.7 ? 2 : 1; R(g1, x + 1, GY - bh, 1, bh) }
      if (hash(wx + 4) > 0.94) {
        const col = ['#ff8fb1', '#fff07a', '#ffffff', '#b9a6ff'][Math.floor(hash(wx + 8) * 4)]
        R(g3, x + 1, GY - 3, 1, 3); R(col, x, GY - 5, 3, 1); R(col, x + 1, GY - 6, 1, 3); R('#ffd23f', x + 1, GY - 5, 1, 1)
      }
      for (let y = GY + 7; y < H; y += 5) {
        const hv = hash(wx * 7 + y)
        if (hv > 0.82) R(y > GY + 17 ? dk(deep, 0.2) : dD, x, y, 2, 1)
        else if (hv < 0.022) { R(dk(stone, 0.3), x, y, 4, 3); R(stone, x, y, 3, 2); R(lt(stone, 0.3), x, y, 1, 1) }
        else if (hv < 0.07) R(dL, x + 1, y, 1, 1)
      }
    }
  }

  function drawBushes(nf) {
    const bush = mix('#3fbf6a', '#1f5a3a', nf * 0.6), bD = dk(bush, 0.25), bL = lt(bush, 0.25)
    const k0 = Math.floor(camX / 90) - 1
    for (let i = k0; i < k0 + 6; i++) {
      if (hash(i + 900) < 0.35) continue
      const x = Math.round(i * 90 + hash(i + 901) * 50 - camX), s = 3 + Math.floor(hash(i + 902) * 3)
      circ(bD, x, GY + 1, s + 1); circ(bD, x + s + 2, GY + 1, s)
      circ(bush, x, GY, s); circ(bush, x + s + 2, GY + 1, s - 1)
      R(bL, x - 1, GY - s + 1, 2, 1); R(bL, x + s + 2, GY - s + 3, 2, 1)
      if (hash(i + 903) > 0.5) { R('#ff8fb1', x - 1, GY - 2, 1, 1); R('#ff8fb1', x + s + 1, GY - 1, 1, 1) }
    }
  }

  function drawFireworks(p) {
    if ((p > 0.8 && t % 45 === 0) || (celebrate > 0 && t % 9 === 0)) {
      rockets.push({ x: 30 + hash(t) * (W - 60), y: GY - 30, vy: -2.2 - hash(t + 1) * 0.8, c: FIREWORK_COLORS[Math.floor(hash(t + 2) * FIREWORK_COLORS.length)] })
    }
    for (const r of rockets) {
      r.y += r.vy
      r.vy += 0.035
      R('#fff3b0', r.x, r.y, 1, 2)
      if (r.vy >= -0.3) {
        r.dead = true
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * 6.28, sp = 0.8 + hash(t + i) * 0.5
          sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, l: 40 + Math.floor(hash(t + i + 50) * 15), c: r.c })
        }
      }
    }
    rockets = rockets.filter((r) => !r.dead)
    for (const s of sparks) {
      s.x += s.vx; s.y += s.vy; s.vx *= 0.97; s.vy = s.vy * 0.97 + 0.02; s.l--
      cx.globalAlpha = Math.min(1, s.l / 20)
      R(s.l > 45 ? '#fff' : s.c, s.x, s.y, 1, 1)
    }
    cx.globalAlpha = 1
    sparks = sparks.filter((s) => s.l > 0)
  }

  function drawFireflies(p) {
    const a = Math.max(0, Math.min(1, (p - 0.7) / 0.1))
    if (!a) return
    for (const f of FIREFLIES) {
      if (Math.sin(t * 0.05 + f.ph * 3) < 0.1) continue
      const x = f.x + Math.sin(t * 0.01 + f.ph) * 10, y = f.y + Math.cos(t * 0.013 + f.ph * 2) * 6
      cx.globalAlpha = a * 0.35
      R('#d8ff6a', x - 1, y, 3, 1); R('#d8ff6a', x, y - 1, 1, 3)
      cx.globalAlpha = a
      R('#fffbb0', x, y, 1, 1)
    }
    cx.globalAlpha = 1
  }

  function drawIcon(k, x, y) {
    const r = (c, a, b, w, h) => R(c, x + a, y + b, w, h)
    if (k === 'trophy') { r('#b8860b', 2, 0, 16, 2); r('#ffd23f', 3, 2, 14, 8); r('#fff3b0', 5, 3, 2, 5); r('#e0a100', 14, 2, 3, 8); r('#ffd23f', 0, 2, 3, 6); r('#ffd23f', 17, 2, 3, 6); r('#e0a100', 8, 10, 4, 4); r('#7a4a12', 5, 14, 10, 2); r('#5a340c', 4, 16, 12, 2) }
    else if (k === 'ballot') { r('#ffffff', 7, 0, 6, 7); r('#c9c9da', 8, 1, 4, 1); r('#e8e8f2', 2, 6, 16, 11); r('#b0b0c8', 15, 6, 3, 11); r('#24163f', 6, 8, 8, 2); r('#3ec1d3', 4, 12, 4, 2); r('#9aa0b8', 2, 16, 16, 2) }
    else if (k === 'palm') { circ('#ff9f40', x + 14, y + 5, 5); r('#ffd23f', 12, 3, 3, 2); r('#7a4a22', 8, 7, 3, 11); r('#5a3418', 10, 7, 1, 11); r('#2fa86a', 1, 4, 8, 2); r('#2fa86a', 10, 3, 9, 2); r('#3fbf6a', 4, 1, 11, 2); r('#1f7a4c', 0, 6, 3, 2); r('#1f7a4c', 17, 5, 3, 2) }
    else if (k === 'gamepad') {
      const o = '#1a1030', b = '#3a2a73'
      r(o, 0, 4, 20, 11); r(o, -1, 6, 22, 7); r(o, 0, 12, 7, 5); r(o, 13, 12, 7, 5)
      r(b, 1, 5, 18, 9); r(b, 0, 7, 20, 5); r(b, 1, 13, 5, 3); r(b, 14, 13, 5, 3)
      r('#5a4aa0', 2, 5, 16, 1); r('#5a4aa0', 1, 7, 1, 4)
      r('#d9d0ff', 3, 9, 5, 1); r('#d9d0ff', 5, 7, 1, 5)
      r('#8a7ac0', 9, 9, 2, 1)
      r('#ff5d8f', 14, 7, 2, 2); r('#3ec1d3', 12, 9, 2, 2); r('#ffd23f', 16, 9, 2, 2); r('#7dff9a', 14, 11, 2, 2)
    }
    else if (k === 'football') {
      circ('#1a1030', x + 10, y + 9, 9)
      circ('#c9c9da', x + 10, y + 9, 8)
      circ('#ffffff', x + 9, y + 8, 7)
      const p = '#1a1030', l = '#7a7a94'
      r(p, 8, 7, 4, 3); r(p, 9, 6, 2, 1); r(p, 9, 10, 2, 1)
      r(p, 3, 4, 3, 2); r(p, 14, 4, 3, 2); r(p, 2, 11, 2, 3); r(p, 16, 11, 2, 3); r(p, 9, 16, 2, 1)
      r(l, 6, 5, 2, 1); r(l, 12, 5, 2, 1); r(l, 5, 10, 3, 1); r(l, 12, 10, 3, 1); r(l, 10, 12, 1, 3)
    }
    else if (k === 'cake') {
      const o = '#1a1030'
      r(o, 1, 7, 18, 12); r(o, 0, 17, 20, 2)
      r('#ffd9b0', 2, 8, 16, 10); r('#e8b888', 2, 15, 16, 3)
      r('#ff8fb1', 2, 8, 16, 3); r('#ff5d8f', 4, 11, 2, 2); r('#ff5d8f', 9, 11, 2, 1); r('#ff5d8f', 14, 11, 2, 2)
      r('#ffd23f', 4, 13, 1, 1); r('#3ec1d3', 8, 14, 1, 1); r('#9b6bff', 13, 13, 1, 1)
      r('#fff8ec', 1, 18, 18, 1)
      for (const cxp of [5, 9, 13]) {
        r(o, cxp - 1, 2, 3, 6); r('#b9a6ff', cxp, 3, 1, 5)
        const fl = (t >> 3) % 2
        r('#ff9f40', cxp, 0 + fl, 1, 2); r('#ffd23f', cxp, 1 + fl, 1, 1)
      }
    }
    else if (k === 'tree') { r('#ffd23f', 8, 0, 3, 3); r('#1f8a4c', 6, 3, 7, 4); r('#1f8a4c', 4, 7, 11, 5); r('#1f8a4c', 2, 12, 15, 4); r('#2fa86a', 7, 4, 2, 2); r('#2fa86a', 5, 8, 3, 2); r('#6b3f1f', 8, 16, 3, 3); r('#ff5d8f', 6, 9, 2, 2); r('#3ec1d3', 12, 13, 2, 2); r('#ffd23f', 9, 11, 2, 2) }
    else {
      const c = ['#ff5d8f', '#ffd23f', '#3ec1d3', '#9b6bff'], k2 = (t % 60) / 60
      for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28; R(c[i % 4], x + 10 + Math.cos(a) * (3 + k2 * 8), y + 9 + Math.sin(a) * (3 + k2 * 8), 2, 2) }
      R('#fff', x + 9, y + 8, 2, 2)
    }
  }

  function drawPlatform(pl) {
    const brick = '#c46a2e', bL = '#e8894a', bD = '#7a3c15', moss = '#4fd07a', mossD = '#2fa86a'
    R('#1a1030', pl.x - 1, pl.y - 1, pl.w + 2, 9)
    R(brick, pl.x, pl.y, pl.w, 7)
    R(bD, pl.x, pl.y + 4, pl.w, 1)
    R(bD, pl.x, pl.y + 6, pl.w, 1)
    for (let i = pl.x; i < pl.x + pl.w; i += 8) {
      R(bD, i, pl.y + 2, 1, 2); R(bL, i + 1, pl.y + 2, 6, 1)
      R(bD, i + 4, pl.y + 5, 1, 1); R(bL, i + 5, pl.y + 5, 3, 1)
      if (i > pl.x) R(bL, i - 3, pl.y + 5, 2, 1)
    }
    R(mossD, pl.x, pl.y, pl.w, 2)
    R(moss, pl.x, pl.y, pl.w, 1)
    for (let i = pl.x; i < pl.x + pl.w; i += 2) {
      const h = hash(i * 3 + pl.y)
      if (h > 0.55) R(mossD, i, pl.y + 2, 1, h > 0.85 ? 2 : 1)
      if (h < 0.15) R(moss, i, pl.y - 1, 1, 1)
    }
  }

  function drawSign(e) {
    const wood = '#7a4a2a', wL = '#a06a3e', wD = '#4a2e20', ink = '#1a1030'
    cx.globalAlpha = 0.3
    R('#000', e.x - 22, GY, 45, 2)
    cx.globalAlpha = 1
    for (const px of [e.x - 16, e.x + 14]) {
      R(ink, px - 1, GY - 40, 5, 41)
      R(wood, px, GY - 40, 3, 40); R(wL, px, GY - 40, 1, 40); R(wD, px + 2, GY - 40, 1, 40)
      for (let y = GY - 36; y < GY; y += 7) R(wD, px + 1, y, 1, 2)
    }
    R(ink, e.x - 21, GY - 75, 43, 38)
    R(wood, e.x - 20, GY - 74, 41, 36)
    R(wL, e.x - 20, GY - 74, 41, 1); R(wL, e.x - 20, GY - 74, 1, 36)
    R(wD, e.x - 20, GY - 39, 41, 1); R(wD, e.x + 20, GY - 74, 1, 36)
    const fill = e.seen ? '#fff8ec' : '#ffd23f'
    R(ink, e.x - 18, GY - 72, 37, 32)
    R(fill, e.x - 17, GY - 71, 35, 30)
    R(lt(fill, 0.5), e.x - 17, GY - 71, 35, 1)
    R(e.seen ? '#e6dccb' : '#e0a100', e.x - 17, GY - 45, 35, 4)
    for (const [nx, ny] of [[-19, -73], [19, -73], [-19, -41], [19, -41]]) { R('#d9d0e6', e.x + nx, GY + ny, 1, 1) }
    drawIcon(e.icon, e.x - 10, GY - 68)
    if (!e.seen) {
      const b = (t >> 3) % 4 < 2 ? 0 : 1
      R(ink, e.x - 4, GY - 88 + b, 9, 6)
      R('#ff5d8f', e.x - 3, GY - 87 + b, 7, 1); R('#ff5d8f', e.x - 2, GY - 86 + b, 5, 1)
      R('#ff5d8f', e.x - 1, GY - 85 + b, 3, 1); R('#ffd0df', e.x, GY - 84 + b, 1, 1)
    }
    R(ink, e.x - 15, GY + 8, 32, 14)
    R('#3a2a73', e.x - 14, GY + 9, 30, 12)
    R('#4b3896', e.x - 14, GY + 9, 30, 1)
    cx.fillStyle = '#fff'; cx.font = '8px "Press Start 2P",monospace'; cx.textAlign = 'center'
    if (textReady) cx.fillText(MONTHS[e.month], e.x + 1, GY + 19)
  }

  function drawWorld() {
    cx.save()
    cx.translate(-Math.round(camX), 0)
    for (const pl of PLATFORMS) {
      if (pl.x > camX + W || pl.x + pl.w < camX) continue
      drawPlatform(pl)
    }
    for (const e of signs) {
      if (e.x < camX - 50 || e.x > camX + W + 50) continue
      drawSign(e)
    }
    for (const s of starList) {
      if (s.got) continue
      const b = Math.round(Math.sin(t * 0.08 + s.x) * 1.5), w = [3, 2, 1, 2][(t >> 3) % 4]
      R('#1a1030', s.x - w - 1, s.y - 1 + b, w * 2 + 3, 3); R('#1a1030', s.x - 1, s.y - 5 + b, 3, 11)
      R('#ffd23f', s.x - w, s.y + b, w * 2 + 1, 1); R('#ffd23f', s.x, s.y - 4 + b, 1, 9); R('#ffd23f', s.x - 1, s.y - 1 + b, 3, 3); R('#fff', s.x, s.y - 1 + b, 1, 1)
    }
    for (const q of parts) R(q.c, q.x, q.y, q.s || 1, q.s || 1)
    R('#00000040', P.x + 3, GY, 10, 2)
    if (sprites) {
      const fr = !P.ground ? 2 : Math.abs(P.vx) > 0 ? (t >> 3) % 2 : 0
      cx.save()
      if (P.flip) { cx.translate(Math.round(P.x) + 16, Math.round(P.y)); cx.scale(-1, 1); cx.drawImage(sprites[fr], 0, 0) }
      else cx.drawImage(sprites[fr], Math.round(P.x), Math.round(P.y))
      cx.restore()
    }
    if (!playing && name && textReady) {
      cx.font = '8px "Press Start 2P",monospace'; cx.textAlign = 'center'
      const tw = cx.measureText(name).width + 8
      R('#1a1030', P.x + 8 - tw / 2 - 1, P.y - 15, tw + 2, 13); R('#fff8ec', P.x + 8 - tw / 2, P.y - 14, tw, 11)
      cx.fillStyle = '#24163f'; cx.fillText(name, P.x + 8, P.y - 5)
    }
    cx.restore()
  }

  function celebrateStep() {
    celebrate--
    P.flip = false
    keys = { l: 0, r: 0, j: celebrate % 32 < 3 ? 1 : 0 }
    if (celebrate % 6 === 0) {
      for (let i = 0; i < 6; i++) {
        const h = hash(t * 7 + i)
        parts.push({ x: P.x + 8 + (h - 0.5) * 120, y: P.y - 40 - hash(t + i * 3) * 30, vx: (hash(t + i) - 0.5) * 0.6, vy: 0.2, l: 70, s: 2, c: FIREWORK_COLORS[i % FIREWORK_COLORS.length] })
      }
    }
    if (celebrate === 0) {
      keys = { l: 0, r: 0, j: 0 }
      paused = true
      callbacks.onSign?.(celebrateSign, { stars, totalStars: starList.length })
    }
  }

  function step() {
    if (celebrate > 0) celebrateStep()
    if (paused) return
    const ax = keys.r - keys.l
    P.vx = ax * 1.6
    if (ax) P.flip = ax < 0
    if (keys.j && P.ground) { P.vy = -4.4; P.ground = false; if (!celebrate) callbacks.onSfx?.('jump') }
    P.vy = Math.min(P.vy + 0.22, 5)
    P.x = Math.max(10, Math.min(WORLD - 26, P.x + P.vx))
    const py = P.y
    P.y += P.vy
    P.ground = false
    if (P.y + PLAYER_H >= GY) { P.y = GY - PLAYER_H; P.vy = 0; P.ground = true }
    for (const p of PLATFORMS) {
      if (P.vy >= 0 && py + PLAYER_H <= p.y + 1 && P.y + PLAYER_H >= p.y && P.x + 12 > p.x && P.x + 4 < p.x + p.w) { P.y = p.y - PLAYER_H; P.vy = 0; P.ground = true }
    }
    for (const s of starList) {
      if (!s.got && Math.abs(P.x + 8 - s.x) < 9 && Math.abs(P.y + 12 - s.y) < 14) {
        s.got = true; stars++
        callbacks.onSfx?.('star')
        for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28; parts.push({ x: s.x, y: s.y, vx: Math.cos(a) * 1.2, vy: Math.sin(a) * 1.2, l: 22, c: i % 2 ? '#fff' : '#ffd23f' }) }
      }
    }
    for (const e of signs) if (!e.seen && P.x + 8 >= e.x) { reachSign(e); break }
    camX = Math.max(0, Math.min(WORLD - W, P.x - W * 0.4))
  }

  function reachSign(e) {
    e.seen = true
    keys = { l: 0, r: 0, j: 0 }
    if (e.final && e !== signs[0]) { celebrate = 150; celebrateSign = e; callbacks.onSfx?.('celebrate'); return }
    callbacks.onSfx?.('sign')
    paused = true
    callbacks.onSign?.(e, { stars, totalStars: starList.length })
  }

  function frame() {
    cx.imageSmoothingEnabled = false
    const p = Math.min(0.999, camX / (WORLD - W))
    const nf = drawSky(p)
    drawScenery(nf, p)
    drawWorld()
    drawFireflies(p)
    parts = parts.filter((q) => ((q.x += q.vx), (q.y += q.vy), (q.vy += 0.05), --q.l > 0))
    if (playing) {
      const pct = Math.round(Math.max(0, Math.min(100, ((P.x - START) / (LAST_SIGN_X - START)) * 100)))
      let m = 0
      for (const e of signs) if (P.x + 8 >= e.x - GAP / 2) m = e.month
      const hud = { month: MONTHS[m], pct, stars }
      const key = `${hud.month}|${pct}|${stars}`
      if (key !== lastHud) { lastHud = key; callbacks.onHud?.(hud) }
    }
  }

  const STEP_MS = 1000 / 60
  let last = performance.now(), acc = 0
  function loop(now) {
    acc += Math.min(now - last, 250)
    last = now
    let ticked = false
    while (acc >= STEP_MS) {
      t++
      if (playing && !paused) step()
      acc -= STEP_MS
      ticked = true
    }
    if (ticked) frame()
    raf = requestAnimationFrame(loop)
  }

  const onKeyDown = (e) => {
    const k = KEYMAP[e.code]
    if (k && playing && !paused && document.activeElement?.tagName !== 'INPUT') { keys[k] = 1; e.preventDefault() }
  }
  const onKeyUp = (e) => { const k = KEYMAP[e.code]; if (k) keys[k] = 0 }
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  raf = requestAnimationFrame(loop)

  return {
    setSprites(s) { sprites = s },
    setViewWidth(w) {
      if (w === W) return
      W = w
      canvas.width = w
      camX = Math.max(0, Math.min(WORLD - W, P.x - W * 0.4))
    },
    setName(n) { name = n },
    begin() { reset(); playing = true; reachSign(signs[0]) },
    stop() { reset(); playing = false; paused = true },
    resume() { if (playing) paused = false },
    pause() {
      if (!playing || paused) return false
      paused = true
      keys = { l: 0, r: 0, j: 0 }
      return true
    },
    setKey(k, down) { keys[k] = down ? 1 : 0 },
    destroy() {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    },
  }
}
