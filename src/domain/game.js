import { getExerciseUnit, isBodyweightExercise, resolveExerciseCanonicalKey } from './muscleGroups.js'
import { getDayKey, getSleepMinutes } from './journal.js'
import { getActiveProgramTemplateIds } from './program.js'
import { getQuestPoints } from './quests.js'
import { getSessionStatus } from './sessions.js'
import { getWorkSets } from './setKinds.js'
import { isSickWeek } from './sickBreaks.js'
import { getWeekKey, isCounted } from './weeks.js'

export { getWeekKey, isCounted }

// Le jeu : points, niveaux, série de semaines, records. Tout est RECALCULÉ
// depuis l'historique (rien à synchroniser, les séances passées comptent, et
// supprimer une séance retire ses points). Principes : aucun point pour la
// charge soulevée (ça pousserait à charger trop lourd), et une régularité
// comptée à la semaine, jamais au jour (ça pousserait à sauter les repos).
export const POINTS = { exercise: 15, sessionDone: 25, sleep: 10, meals: 10 }

// Prime d'une semaine réussie : 50 points, 25 de plus par semaine réussie
// d'affilée, plafond 150. La régularité rapporte, mais se gagne dans le temps.
function getWeekBonus(rank) {
  return Math.min(50 + 25 * (rank - 1), 150)
}

// Points par exercice terminé, gagnés dès sa validation (donc aussi pendant
// une séance en cours), plus une prime quand toute la séance est faite. Un
// exercice où seul l'échauffement a été fait ne rapporte rien.
export function getSessionPoints(session) {
  const isDone = getSessionStatus(session) === 'done'
  // Séances d'avant les phases : pas de liste d'exercices terminés.
  const completed = session.phase
    ? session.entries.filter((e) => session.completedExerciseIds?.includes(e.exerciseId))
    : isDone
      ? session.entries
      : []
  const count = completed.filter((e) => getWorkSets(e.sets).length > 0).length
  return count * POINTS.exercise + (isDone && count > 0 ? POINTS.sessionDone : 0)
}

export function getTotalPoints(data, now = new Date()) {
  const sessions = data.sessions.reduce((sum, s) => sum + getSessionPoints(s), 0)
  const journal = Object.values(data.journal ?? {}).reduce(
    (sum, day) => sum + (getSleepMinutes(day) != null ? POINTS.sleep : 0) + (day.meals?.trim() ? POINTS.meals : 0),
    0,
  )
  let rank = 0
  let previous = null
  const won = new Set(getWonWeeks(data, now))
  let bonus = 0
  for (const week of won) {
    rank = previous === getPreviousActiveWeek(data, week, won, now) ? rank + 1 : 1
    bonus += getWeekBonus(rank)
    previous = week
  }
  return sessions + journal + bonus + getQuestPoints(data, now)
}

// Niveau 1 à 0 point ; passer du niveau n au suivant coûte 200 + 50 × (n − 1)
// points : 2 séances au début, puis de plus en plus.
export function getLevel(points) {
  let level = 1
  let rest = points
  let needed = 200
  while (rest >= needed) {
    rest -= needed
    level += 1
    needed += 50
  }
  return { level, title: TITLES.findLast(([from]) => level >= from)[1], current: rest, needed }
}

// Titre porté à partir de chaque niveau.
const TITLES = [
  [1, 'Débutant'],
  [3, 'Lancé'],
  [6, 'Régulier'],
  [10, 'Solide'],
  [15, 'Athlète'],
  [20, 'Vétéran'],
  [30, 'Légende'],
]

// Plus longue suite de semaines réussies.
export function getBestStreak(data, now = new Date()) {
  let best = 0
  let rank = 0
  let previous = null
  const won = new Set(getWonWeeks(data, now))
  for (const week of won) {
    rank = previous === getPreviousActiveWeek(data, week, won, now) ? rank + 1 : 1
    best = Math.max(best, rank)
    previous = week
  }
  return best
}

function getPreviousWeekKey(weekKey) {
  const [year, month, day] = weekKey.split('-').map(Number)
  return getDayKey(new Date(year, month - 1, day - 7, 12))
}

// Semaine d'avant, en sautant celles où l'on était malade : elles n'allongent
// pas la série, mais ne la cassent pas.
function getPreviousActiveWeek(data, weekKey, won, now) {
  let key = getPreviousWeekKey(weekKey)
  while (!won.has(key) && isSickWeek(data, key, now)) key = getPreviousWeekKey(key)
  return key
}

// Séances prévues cette semaine par le programme actif (1 sans programme).
function getCurrentTarget(data, now) {
  return Math.max(1, getActiveProgramTemplateIds(data.alternation, data.programs, now).length)
}

// Retient l'objectif de la semaine en cours (data.weekTargets) : changer de
// programme plus tard ne doit pas casser les semaines déjà réussies. Renvoie
// `data` inchangé (même référence) s'il n'y a rien à mettre à jour.
export function withWeekTarget(data, now = new Date()) {
  const week = getWeekKey(now)
  const target = getCurrentTarget(data, now)
  if (data.weekTargets?.[week] === target) return data
  return { ...data, weekTargets: { ...data.weekTargets, [week]: target } }
}

function getWeekCounts(data) {
  const counts = {}
  for (const session of data.sessions) {
    if (!isCounted(session)) continue
    const key = getWeekKey(session.date)
    counts[key] = (counts[key] ?? 0) + 1
  }
  return counts
}

function getTarget(data, weekKey, now) {
  return data.weekTargets?.[weekKey] ?? getCurrentTarget(data, now)
}

// Toutes les semaines réussies, de la plus ancienne à la plus récente (un
// coffre chacune, voir domain/camp.js).
export function getWonWeeks(data, now = new Date()) {
  return Object.entries(getWeekCounts(data))
    .filter(([key, count]) => count >= getTarget(data, key, now))
    .map(([key]) => key)
    .sort()
}

// Semaines réussies d'affilée. La semaine en cours s'ajoute dès qu'elle est
// réussie et ne casse jamais la série tant qu'elle n'est pas finie.
export function getWeekStreak(data, now = new Date()) {
  const wonWeeks = new Set(getWonWeeks(data, now))
  const thisWeek = getWeekKey(now)
  const won = wonWeeks.has(thisWeek)
  let streak = won ? 1 : 0
  const previous = (key) => getPreviousActiveWeek(data, key, wonWeeks, now)
  for (let key = previous(thisWeek); wonWeeks.has(key); key = previous(key)) streak += 1
  return { streak, done: getWeekCounts(data)[thisWeek] ?? 0, target: getCurrentTarget(data, now), won }
}

// Machines d'assistance : plus de poids = plus facile, donc pas de record.
export const NO_RECORD_KEYS = new Set(['tractions-assistees-a-la-machine', 'dips-assistes-a-la-machine'])

function getBest(entry, field) {
  return Math.max(0, ...getWorkSets(entry.sets).filter((s) => s.reps > 0).map((s) => s[field] ?? 0))
}

// Records battus pendant cette séance, par rapport à toutes les précédentes :
// meilleure charge, ou plus longue durée pour un exercice au temps, ou plus de
// répétitions au poids du corps. Jamais sur une première fois (rien à battre).
export function getSessionRecords(sessions, session) {
  const previous = sessions.filter((s) => s.id !== session.id && isCounted(s) && s.date < session.date)
  const records = []
  for (const entry of session.entries) {
    if (!session.completedExerciseIds?.includes(entry.exerciseId)) continue
    if (NO_RECORD_KEYS.has(resolveExerciseCanonicalKey(entry.exerciseName))) continue
    const past = previous.flatMap((s) =>
      s.entries.filter(
        (e) => e.exerciseId === entry.exerciseId && (s.completedExerciseIds?.includes(e.exerciseId) ?? true),
      ),
    )
    if (past.length === 0) continue

    const compare = (field, unit) => {
      const before = Math.max(...past.map((e) => getBest(e, field)))
      const now = getBest(entry, field)
      if (before > 0 && now > before) records.push({ exerciseName: entry.exerciseName, before, now, unit })
    }
    if (getExerciseUnit(entry.exerciseName) === 'time') compare('reps', 's')
    else if ([entry, ...past].every((e) => getBest(e, 'weight') === 0)) {
      if (isBodyweightExercise(entry.exerciseName)) compare('reps', 'reps')
    } else compare('weight', 'kg')
  }
  return records
}

// Tout ce que l'écran de fin affiche. Calculé au moment de CETTE séance (les
// suivantes sont ignorées) : rouvrir une ancienne séance montre ce qu'elle
// avait rapporté, et seule celle qui complète la semaine touche la prime.
export function getSessionReward(data, session) {
  const at = new Date(session.date)
  const before = { ...data, sessions: data.sessions.filter((s) => s.date < session.date && s.id !== session.id) }
  const after = { ...data, sessions: [...before.sessions, session] }
  const week = getWeekStreak(after, at)
  const weekWon = week.won && !getWeekStreak(before, at).won
  const total = getTotalPoints(after, at)
  const points = getSessionPoints(session)
  const weekBonus = weekWon ? getWeekBonus(week.streak) : 0
  // Quêtes terminées par cette séance.
  const questPoints = getQuestPoints(after, at) - getQuestPoints(before, at)
  return {
    points,
    weekBonus,
    questPoints,
    level: getLevel(total),
    leveledUp: getLevel(total).level > getLevel(total - points - weekBonus - questPoints).level,
    week,
    weekWon,
    records: getSessionRecords(data.sessions, session),
  }
}
