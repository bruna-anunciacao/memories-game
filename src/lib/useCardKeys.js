import { useEffect, useRef } from 'react'

export function useCardKeys(onEnter, active = true) {
  const handlerRef = useRef(onEnter)
  handlerRef.current = onEnter

  useEffect(() => {
    if (!active) return
    const onKeyDown = (e) => {
      if (e.code === 'Space') { e.preventDefault(); return }
      if (e.key === 'Enter') {
        e.preventDefault()
        if (!e.repeat) handlerRef.current?.()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [active])
}
