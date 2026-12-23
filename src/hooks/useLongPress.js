import { useEffect, useRef } from 'react'
import { vibrateSuccess } from '../lib/haptics.js'

const HOLD_MS = 450
// Le doigt qui glisse fait défiler la page, il n'appuie pas.
const MOVE_PX = 10

// Appui long sur un bouton qui a aussi un appui court. Le "clic" envoyé quand
// le doigt se lève après un appui long est ignoré.
export function useLongPress(onLongPress, onClick) {
  const timer = useRef(null)
  const start = useRef(null)
  const held = useRef(false)
  const cancel = () => clearTimeout(timer.current)
  useEffect(() => cancel, [])

  return {
    onPointerDown: (e) => {
      cancel()
      held.current = false
      start.current = [e.clientX, e.clientY]
      timer.current = setTimeout(() => {
        held.current = true
        vibrateSuccess()
        onLongPress()
      }, HOLD_MS)
    },
    onPointerMove: (e) => {
      const [x, y] = start.current ?? [e.clientX, e.clientY]
      if (Math.hypot(e.clientX - x, e.clientY - y) > MOVE_PX) cancel()
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onPointerLeave: cancel,
    // Menu du navigateur sur appui long.
    onContextMenu: (e) => e.preventDefault(),
    onClick: () => {
      if (held.current) held.current = false
      else onClick()
    },
  }
}
