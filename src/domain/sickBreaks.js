import { dayKeyToDate, getDayKey, shiftDayKey } from './journal.js'
import { getWeekKey, isCounted } from './weeks.js'

// Pauses maladie (data.sickBreaks : [{ from, to }], jours locaux inclus, `to`
// null tant qu'on est malade). Ces jours sortent du bilan et ne cassent pas la
// série de semaines ; la reprise est allégée. Champ optionnel, absent des
// données plus anciennes.
const MIN_GAP_DAYS = 10
const GAP_LOOKBACK_DAYS = 60
// Une pause courte ne demande pas de reprise allégée.
const LONG_BREAK_DAYS = 7
const RECOVERY_DAYS = 14

const countDays = (from, to) => Math.round((dayKeyToDate(to) - dayKeyToDate(from)) / 86400000) + 1

function getSessionDays(data) {
  return [...new Set(data.sessions.filter(isCounted).map((s) => getDayKey(new Date(s.date))))].sort()
}

// Pauses avec leur vraie fin : reprendre une séance termine la maladie, même
// si on a oublié de le dire.
function getClosedBreaks(data, today) {
  if (!data.sickBreaks?.length) return []
  const days = getSessionDays(data)
  return data.sickBreaks
    .map(({ from, to }) => {
      const back = to == null ? days.find((d) => d > from) : null
      return { from, to: to ?? (back ? shiftDayKey(back, -1) : today), open: to == null && !back }
    })
    .sort((a, b) => a.from.localeCompare(b.from))
}

export function isSickNow(data, now = new Date()) {
  return getClosedBreaks(data, getDayKey(now)).some((b) => b.open)
}

export function countSickDays(data, from, to) {
  const sick = new Set()
  for (const b of getClosedBreaks(data, to)) {
    for (let day = b.from < from ? from : b.from; day <= b.to && day <= to; day = shiftDayKey(day, 1)) sick.add(day)
  }
  return sick.size
}

// Semaine neutralisée : malade au moins 3 jours sur 7.
export function isSickWeek(data, weekKey, now = new Date()) {
  if (!data.sickBreaks?.length || weekKey > getWeekKey(now)) return false
  const end = shiftDayKey(weekKey, 6)
  const today = getDayKey(now)
  return countSickDays(data, weekKey, end < today ? end : today) >= 3
}

// Trou récent sans séance, à proposer comme pause maladie. null s'il n'y en a
// pas, s'il est déjà déclaré ou si on a répondu non.
export function findGap(data, now = new Date()) {
  const today = getDayKey(now)
  const days = [...getSessionDays(data).filter((d) => d <= today), shiftDayKey(today, 1)]
  for (let i = days.length - 1; i > 0; i -= 1) {
    const from = shiftDayKey(days[i - 1], 1)
    const to = shiftDayKey(days[i], -1)
    if (countDays(to, today) > GAP_LOOKBACK_DAYS) return null
    if (countDays(from, to) < MIN_GAP_DAYS) continue
    if (data.settings?.dismissedGap === from || countSickDays(data, from, to) > 0) return null
    return { from, to }
  }
  return null
}

// Reprise après une longue maladie : 14 jours à partir de la première séance.
// week 1 ou 2, null si on n'est pas en reprise.
export function getRecovery(data, now = new Date()) {
  const today = getDayKey(now)
  const last = getClosedBreaks(data, today).at(-1)
  if (!last || last.open || countDays(last.from, last.to) < LONG_BREAK_DAYS) return null
  const back = getSessionDays(data).find((d) => d > last.to)
  const elapsed = back ? countDays(back, today) - 1 : 0
  if (elapsed >= RECOVERY_DAYS) return null
  return { week: elapsed < 7 ? 1 : 2 }
}
