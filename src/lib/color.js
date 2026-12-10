const hx = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16))

export const mix = (a, b, t) => {
  const p = hx(a), q = hx(b)
  return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join('')
}
export const dk = (c, t) => mix(c, '#140a26', t)
export const lt = (c, t) => mix(c, '#ffffff', t)

export const hash = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453
  return s - Math.floor(s)
}
