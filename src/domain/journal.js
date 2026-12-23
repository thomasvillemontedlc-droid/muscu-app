import { formatActivity, getDayActivities } from './activities.js'
import { formatSet } from '../lib/formatSet.js'
import { describeMeal, getMeals } from './mealTimes.js'

// Journal quotidien (data.journal) : { "2026-12-23": { bedTime, wakeTime,
// byMeal, items, protein } } (repas : mealTimes.js). La nuit est rangée au jour du RÉVEIL. Tous les champs
// sont optionnels : on note ce qu'on veut, en quelques secondes.

export const PROTEIN_OPTIONS = [
  { value: 'yes', label: 'Oui' },
  { value: 'about', label: 'À peu près' },
  { value: 'no', label: 'Non' },
]

// Jour LOCAL, pas UTC : à 0 h 30 en France, toISOString() donnerait la veille.
export function getDayKey(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// Midi : évite tout décalage de jour au changement d'heure.
export function dayKeyToDate(dayKey) {
  const [year, month, day] = dayKey.split('-').map(Number)
  return new Date(year, month - 1, day, 12)
}

export function shiftDayKey(dayKey, days) {
  const date = dayKeyToDate(dayKey)
  date.setDate(date.getDate() + days)
  return getDayKey(date)
}

export function updateJournalDay(journal, dayKey, changes) {
  return { ...journal, [dayKey]: { ...journal?.[dayKey], ...changes } }
}

function toMinutes(time) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time ?? '')
  return match ? Number(match[1]) * 60 + Number(match[2]) : null
}

// Minutes entre coucher et réveil, minuit compris (23:30 -> 7:00 = 7 h 30).
// null s'il manque une heure ou si les deux sont identiques.
export function getSleepMinutes(entry) {
  const bed = toMinutes(entry?.bedTime)
  const wake = toMinutes(entry?.wakeTime)
  if (bed == null || wake == null || bed === wake) return null
  return (wake - bed + 24 * 60) % (24 * 60)
}

export function formatSleep(minutes) {
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`
}

// Les 7 jours finissant à `dayKey`, et la moyenne des seules nuits notées.
export function getSleepWeek(journal, dayKey) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const key = shiftDayKey(dayKey, i - 6)
    return { key, minutes: getSleepMinutes(journal?.[key]) }
  })
  const known = days.filter((d) => d.minutes != null)
  const average = known.length ? Math.round(known.reduce((sum, d) => sum + d.minutes, 0) / known.length) : null
  return { days, average, count: known.length }
}

// Résumé texte d'une journée (sommeil, repas, séances), à coller dans une
// application de nutrition ou un assistant : le lien entre les deux sans
// serveur ni compte.
export function buildDaySummary(data, dayKey) {
  const entry = data.journal?.[dayKey] ?? {}
  const lines = [`Ma journée du ${dayKeyToDate(dayKey).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}`]

  const sleep = getSleepMinutes(entry)
  if (sleep != null) lines.push(`Sommeil : ${formatSleep(sleep)} (${entry.bedTime} - ${entry.wakeTime})`)

  const sessions = data.sessions.filter((s) => s.phase === 'finished' && getDayKey(new Date(s.date)) === dayKey)
  for (const session of sessions) {
    lines.push(`Séance de musculation : ${session.templateName}`)
    for (const e of session.entries) {
      if (!session.completedExerciseIds?.includes(e.exerciseId)) continue
      lines.push(`- ${e.exerciseName} : ${e.sets.map((set) => formatSet(set, e.exerciseName)).join(', ')}`)
    }
  }
  if (sessions.length === 0) lines.push('Pas de séance de musculation.')

  for (const activity of getDayActivities(data.activities, dayKey)) lines.push(`Autre sport : ${formatActivity(activity)}`)

  for (const meal of getMeals(entry)) {
    const text = describeMeal(meal, (i) => `${i.name} (${i.grams} g)`)
    if (text) lines.push(`${meal.name} : ${text}`)
  }
  const protein = PROTEIN_OPTIONS.find((o) => o.value === entry.protein)
  if (protein) lines.push(`Assez de protéines selon moi : ${protein.label.toLowerCase()}`)
  return lines.join('\n')
}
