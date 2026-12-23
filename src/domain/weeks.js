import { getDayKey } from './journal.js'
import { getSessionStatus } from './sessions.js'

// Bases communes au jeu (game.js), aux quêtes et au camp : quelles séances
// comptent, et dans quelle semaine.
export function isCounted(session) {
  if (session.phase === 'exercise' || session.phase === 'picking') return false
  if (session.phase === 'finished' && !session.completedExerciseIds?.length) return false
  return getSessionStatus(session) !== 'not-done'
}

// Lundi de la semaine, en jour local ("2026-12-21").
export function getWeekKey(date = new Date()) {
  const d = new Date(date)
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return getDayKey(d)
}
