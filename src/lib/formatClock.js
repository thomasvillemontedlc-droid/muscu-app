export function formatClock(ms) {
  const totalSeconds = Math.ceil(Math.abs(ms) / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

// Compteur en secondes qui monte : "12" sous la minute, "1:05" au-delà
// (chrono de gainage et repos qui comptent vers le haut).
export function formatCount(seconds) {
  return seconds < 60 ? String(seconds) : formatClock(seconds * 1000)
}
