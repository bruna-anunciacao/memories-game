import { FRIENDS, NEW_CHARACTER } from '../data/config'

const KEY = 'retro2026:'

export function load(id) {
  try { return JSON.parse(localStorage.getItem(KEY + id) || 'null') } catch { return null }
}

export function save(id, value) {
  try { localStorage.setItem(KEY + id, JSON.stringify(value)) } catch {}
}

export function loadCharacters() {
  const merge = (base, isNew) => {
    const s = load(base.id)
    return { id: base.id, name: s?.name || base.name, look: { ...base.look, ...(s?.look || {}) }, message: base.message, isNew }
  }
  return [...FRIENDS.map((f) => merge(f, false)), merge(NEW_CHARACTER, true)]
}
