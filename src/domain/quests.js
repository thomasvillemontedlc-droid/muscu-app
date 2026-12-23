import { getDayFoods, hasMealNotes } from './foods.js'
import { getSleepMinutes, shiftDayKey } from './journal.js'
import { getWorkSets } from './setKinds.js'
import { getWeekKey, isCounted } from './weeks.js'

// Trois quêtes par semaine : une de sport, une de sommeil, une de repas. Elles
// récompensent le soin (repos, ressenti, nuits, assiette), jamais plus de
// séances ni plus de charge. Tout est recalculé depuis l'historique.
// Barème resserré à partir de la semaine du 28/12/2026. Les semaines d'avant
// gardent l'ancien : personne ne perd un niveau déjà gagné.
export const getQuestReward = (weekKey) => (weekKey >= '2026-12-28' ? 15 : 25)

const count = (days, test) => days.filter(test).length
const entriesOf = (sessions) =>
  sessions.flatMap((s) => s.entries.filter((e) => s.completedExerciseIds?.includes(e.exerciseId) ?? true))

const SPORT = [
  { id: 'feeling', icon: '💬', name: 'Note ton ressenti sur 5 exercices', target: 5, count: ({ sessions }) => count(entriesOf(sessions), (e) => e.feeling?.value) },
  {
    id: 'rest',
    icon: '⏱️',
    name: 'Prends 8 vrais repos (60 s ou plus)',
    target: 8,
    count: ({ sessions }) => count(entriesOf(sessions).flatMap((e) => getWorkSets(e.sets)), (s) => s.restTakenSeconds >= 60),
  },
  {
    id: 'whole',
    icon: '✅',
    name: 'Termine une séance sans rien sauter',
    target: 1,
    count: ({ sessions }) => count(sessions, (s) => s.entries.length > 0 && s.entries.every((e) => s.completedExerciseIds?.includes(e.exerciseId))),
  },
]

const SLEEP = [
  { id: 'nights', icon: '🌙', name: 'Note 5 nuits', target: 5, count: ({ days }) => count(days, (d) => getSleepMinutes(d) != null) },
  { id: 'long', icon: '😴', name: 'Dors 7 heures ou plus, 4 nuits', target: 4, count: ({ days }) => count(days, (d) => getSleepMinutes(d) >= 420) },
]

const FOOD = [
  { id: 'meals', icon: '📝', name: 'Note tes repas 4 jours', target: 4, count: ({ days }) => count(days, (d) => hasMealNotes(d)) },
  { id: 'veg', icon: '🥦', name: 'Fruits ou légumes, 5 jours', target: 5, count: ({ days }) => count(days, (d) => getDayFoods(d).has('veg')) },
  { id: 'pulses', icon: '🫘', name: 'Des légumes secs, 2 jours', target: 2, count: ({ days }) => count(days, (d) => getDayFoods(d).has('pulses')) },
  { id: 'fish', icon: '🐟', name: 'Du poisson, 2 jours', target: 2, count: ({ days }) => count(days, (d) => getDayFoods(d).has('fish')) },
]

// Numéro de semaine depuis un lundi fixe : la rotation est la même à chaque
// calcul, sans rien enregistrer.
function getWeekNumber(weekKey) {
  const [year, month, day] = weekKey.split('-').map(Number)
  return Math.round((Date.UTC(year, month - 1, day) - Date.UTC(2024, 0, 1)) / (7 * 24 * 60 * 60 * 1000))
}

function evaluate(sessions, journal, weekKey) {
  const days = Array.from({ length: 7 }, (_, i) => journal?.[shiftDayKey(weekKey, i)]).filter(Boolean)
  const n = getWeekNumber(weekKey)
  return [SPORT, SLEEP, FOOD].map((pool) => {
    const { count: getCount, ...quest } = pool[((n % pool.length) + pool.length) % pool.length]
    const have = Math.min(quest.target, getCount({ sessions, days }))
    return { ...quest, have, done: have >= quest.target }
  })
}

export function getWeekQuests(data, weekKey) {
  return evaluate(data.sessions.filter((s) => isCounted(s) && getWeekKey(s.date) === weekKey), data.journal, weekKey)
}

// Points de toutes les quêtes réussies, semaines passées comprises.
export function getQuestPoints(data, now = new Date()) {
  const byWeek = {}
  for (const session of data.sessions) {
    if (isCounted(session)) (byWeek[getWeekKey(session.date)] ??= []).push(session)
  }
  for (const day of Object.keys(data.journal ?? {})) byWeek[getWeekKey(`${day}T12:00:00`)] ??= []
  const thisWeek = getWeekKey(now)
  let points = 0
  for (const [week, sessions] of Object.entries(byWeek)) {
    if (week <= thisWeek) points += count(evaluate(sessions, data.journal, week), (q) => q.done) * getQuestReward(week)
  }
  return points
}
