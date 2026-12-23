import { getOrCreateExercise } from './exercises.js'
import { EXERCISE_MUSCLES, resolveExerciseCanonicalKey } from './muscleGroups.js'
import { replaceExerciseInSession } from './sessionRunner.js'

// Même mouvement, poignée ou position différente. Ce sont des exercices séparés : on ne
// tire pas la même charge à la corde et à la barre, l'historique reste propre
// à chacun.
const GROUPS = [
  [
    ['extension-triceps-a-la-poulie-haute-barre', 'Barre'],
    ['extension-triceps-a-la-poulie-haute-corde', 'Corde'],
    ['extension-triceps-a-la-poulie-prise-inversee', 'Prise inversée'],
  ],
  [
    ['tirage-vertical-poulie-haute-pronation', 'Pronation'],
    ['tirage-vertical-poulie-haute-supination', 'Supination'],
    ['tirage-vertical-prise-neutre', 'Prise neutre'],
  ],
  [
    ['gainage-planche', 'Face'],
    ['gainage-lateral', 'Côté'],
    ['gainage-dorsal-planche-inversee', 'Dos'],
  ],
]

export function isSideHold(exerciseName) {
  return resolveExerciseCanonicalKey(exerciseName) === 'gainage-lateral'
}

// `taken` : version déjà présente ailleurs dans la séance, non proposable.
export function getGripVariants(session, exerciseName) {
  const key = resolveExerciseCanonicalKey(exerciseName)
  const inSession = new Set(session.entries.map((e) => resolveExerciseCanonicalKey(e.exerciseName)))
  const group = GROUPS.find((g) => g.some(([k]) => k === key))
  return group?.map(([k, label]) => ({ key: k, label, current: k === key, taken: k !== key && inSession.has(k) })) ?? null
}

// Reprend l'exercice déjà connu sous un autre nom ("Extension triceps à la
// poulie haute" = version barre) avant d'en créer un : sinon revenir en
// arrière ferait perdre son historique. Sans effet si cette version est déjà
// dans la séance.
export function swapGripVariant(data, sessionId, exerciseId, variant) {
  const session = data.sessions.find((s) => s.id === sessionId)
  const known = data.exercises.filter((e) => resolveExerciseCanonicalKey(e.name) === variant.key)
  if (!session || known.some((e) => session.entries.some((entry) => entry.exerciseId === e.id))) return data
  // Plusieurs noms pour la même version : celui fait le plus récemment.
  const lastDone = (e) =>
    data.sessions.reduce((max, s) => (s.date > max && s.entries.some((x) => x.exerciseId === e.id) ? s.date : max), '')
  const best = known.sort((a, b) => lastDone(b).localeCompare(lastDone(a)))[0]
  const found = best
    ? { exercise: best, exercises: data.exercises }
    : getOrCreateExercise(data.exercises, EXERCISE_MUSCLES[variant.key].name)
  // Le gainage de côté se fait à droite puis à gauche, sauf choix contraire.
  const exercise = isSideHold(found.exercise.name) ? { unilateral: true, ...found.exercise } : found.exercise
  const exercises = found.exercises.map((e) => (e.id === exercise.id ? exercise : e))
  return { ...data, exercises, sessions: replaceExerciseInSession(data.sessions, sessionId, exerciseId, exercise) }
}
