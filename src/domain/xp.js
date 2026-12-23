import { getExerciseMuscles, getExerciseUnit, resolveExerciseCanonicalKey } from './muscleGroups.js'
import { getSessionStatus } from './sessions.js'
import { getWorkSets } from './setKinds.js'

// XP d'un exercice terminé = base (selon l'exercice) + progression par
// rapport à la fois d'avant + accord avec l'objectif de la séance (force ou
// endurance). Garde-fous : jamais de malus (une reprise ou un jour sans
// rapporte quand même la base), et un bonus identique pour +1 kg ou +20 kg :
// charger trop lourd d'un coup ne rapporte rien de plus.
export const XP = { small: 10, medium: 15, large: 20, progress: 5, goalProgress: 10, goalZone: 5, sessionDone: 25 }

// Machines d'assistance : moins de poids = plus difficile.
export const ASSISTED_KEYS = new Set(['tractions-assistees-a-la-machine', 'dips-assistes-a-la-machine'])

// Plus un exercice mobilise de muscles, plus il rapporte (squat > curl).
function getBaseXp(exerciseName) {
  // Exercice personnel, inconnu de la base : valeur moyenne.
  if (!resolveExerciseCanonicalKey(exerciseName)) return XP.medium
  const { primary, secondary } = getExerciseMuscles(exerciseName)
  const count = primary.length + secondary.length
  if (count >= 3) return XP.large
  return count === 2 ? XP.medium : XP.small
}

function summarize(entry) {
  const assisted = ASSISTED_KEYS.has(resolveExerciseCanonicalKey(entry.exerciseName))
  const sets = getWorkSets(entry.sets).filter((s) => s.reps > 0)
  const weights = sets.map((s) => s.weight ?? 0)
  const weight = sets.length === 0 ? 0 : assisted ? Math.min(...weights) : Math.max(...weights)
  const atWeight = sets.filter((s) => (s.weight ?? 0) === weight)
  return {
    assisted,
    sets,
    weight,
    bestReps: Math.max(0, ...atWeight.map((s) => s.reps)),
    totalReps: atWeight.reduce((sum, s) => sum + s.reps, 0),
  }
}

// 'weight' : plus lourd, en tenant au moins la moitié des répétitions d'avant
// (une seule répétition arrachée ne compte pas). 'reps' : même poids, plus de
// répétitions au total (ou de secondes, au temps).
function getProgress(now, before) {
  if (!before || before.sets.length === 0) return null
  const heavier = now.assisted ? now.weight < before.weight : now.weight > before.weight
  if (heavier && now.bestReps >= before.bestReps / 2) return 'weight'
  if (now.weight === before.weight && now.totalReps > before.totalReps) return 'reps'
  return null
}

// Zones de domain/trainingGoal.js : force autour de 4-6, endurance 15-20.
function isInGoalZone(goal, sets) {
  const inZone = sets.filter((s) => (goal === 'force' ? s.reps <= 6 : s.reps >= 15)).length
  return inZone * 2 >= sets.length
}

function getExerciseXp(entry, goal, now, before) {
  const isTimeBased = getExerciseUnit(entry.exerciseName) === 'time'
  const reasons = []
  let points = getBaseXp(entry.exerciseName)
  const progress = getProgress(now, before)
  if (progress) {
    const matchesGoal = (goal === 'force' && progress === 'weight') || (goal === 'endurance' && progress === 'reps')
    points += matchesGoal ? XP.goalProgress : XP.progress
    reasons.push(progress === 'weight' ? (now.assisted ? "moins d'aide" : 'plus lourd') : isTimeBased ? 'plus longtemps' : 'plus de reps')
  }
  if (goal && !isTimeBased && isInGoalZone(goal, now.sets)) {
    points += XP.goalZone
    reasons.push(goal === 'force' ? 'zone force' : 'zone endurance')
  }
  return { exerciseId: entry.exerciseId, exerciseName: entry.exerciseName, points, reasons }
}

// XP de chaque séance (Map id -> { points, exercises }), en une passe du plus
// ancien au plus récent : chaque exercice est comparé à la fois d'avant. Un
// exercice compte dès sa validation, même séance en cours ; un exercice où
// seul l'échauffement a été fait ne rapporte rien.
export function getXpBySession(sessions) {
  const previous = new Map()
  const result = new Map()
  for (const session of [...sessions].sort((a, b) => a.date.localeCompare(b.date))) {
    const isDone = getSessionStatus(session) === 'done'
    // Séances d'avant les phases : pas de liste d'exercices terminés.
    const completed = session.phase
      ? session.entries.filter((e) => session.completedExerciseIds?.includes(e.exerciseId))
      : isDone
        ? session.entries
        : []
    const exercises = []
    for (const entry of completed) {
      const now = summarize(entry)
      if (now.sets.length === 0) continue
      exercises.push(getExerciseXp(entry, session.goal, now, previous.get(entry.exerciseId)))
      previous.set(entry.exerciseId, now)
    }
    const bonus = isDone && exercises.length > 0 ? XP.sessionDone : 0
    result.set(session.id, { exercises, bonus, points: bonus + exercises.reduce((sum, e) => sum + e.points, 0) })
  }
  return result
}
