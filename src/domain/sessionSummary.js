import { getLastPerformance } from './history.js'
import { getExerciseUnit } from './muscleGroups.js'
import { getSessionStatus } from './sessions.js'
import { getWorkSets, isWarmupSet } from './setKinds.js'
import { getStretchSuggestions } from './stretches.js'
import { getPlannedMusclesWorked, getWarmupSuggestions } from './warmup.js'

// Hypothèse grossière pour l'estimation de durée avant de lancer la séance
// (voir getEstimatedSessionStats) : temps d'exécution d'une répétition
// classique. Pour un exercice "au temps", set.reps est déjà une durée en
// secondes (voir domain/muscleGroups.js#getExerciseUnit) - pas besoin de
// cette hypothèse dans ce cas.
const ESTIMATED_SECONDS_PER_REP = 4

// Séance précédente avec le même nom de template, pour comparer la
// progression (fonctionnalité "récap de fin de séance").
export function getPreviousSessionByTemplate(sessions, currentSession) {
  return (
    [...sessions]
      .filter((s) => s.id !== currentSession.id)
      .filter((s) => s.templateName === currentSession.templateName)
      .filter((s) => s.date < currentSession.date)
      .sort((a, b) => b.date.localeCompare(a.date))[0] ?? null
  )
}

// Charge max pour un exercice classique, durée max tenue (secondes, stockées
// dans "reps") pour un exercice "au temps" — voir domain/muscleGroups.js#getExerciseUnit.
function getMaxMetric(sets, unit) {
  return getWorkSets(sets).reduce((max, set) => Math.max(max, unit === 'time' ? set.reps : set.weight), 0)
}

// Équivalent du "volume" (poids × reps) pour un exercice au temps : la durée
// totale tenue sur la série, plutôt qu'une charge qui n'a pas de sens ici.
function getMetricVolume(sets, unit) {
  return getWorkSets(sets).reduce((total, set) => total + (unit === 'time' ? set.reps : set.weight * set.reps), 0)
}

// Séances créées avant le suivi de complétion (completedExerciseIds absent)
// : on suppose que tout était prévu comme fait, pour ne pas déclencher de
// fausse "progression" par rapport à une séance simplement plus ancienne.
function getCompletedCounts(session) {
  const completedIds = session.completedExerciseIds ?? session.entries.map((e) => e.exerciseId)
  const completedEntries = session.entries.filter((e) => completedIds.includes(e.exerciseId))
  return {
    exercises: completedEntries.length,
    sets: completedEntries.reduce((total, e) => total + getWorkSets(e.sets).length, 0),
  }
}

// Même code couleur up/neutral/down que getExerciseTrend, appliqué à un
// écart numérique plutôt qu'à un exercice.
export function getTrendFromDiff(diff) {
  if (diff == null || diff === 0) return 'neutral'
  return diff > 0 ? 'up' : 'down'
}

// 'up' si la charge (ou la durée, pour un exercice au temps) max OU le
// volume de CET exercice a progressé par rapport à la fois précédente,
// 'down' si l'un des deux a reculé (et aucun n'a progressé), 'neutral'
// sinon (identique ou pas de comparaison).
export function getExerciseTrend(previousEntry, currentEntry, unit = 'reps') {
  if (!previousEntry) return 'neutral'

  const currentMax = getMaxMetric(currentEntry.sets, unit)
  const previousMax = getMaxMetric(previousEntry.sets, unit)
  const currentVolume = getMetricVolume(currentEntry.sets, unit)
  const previousVolume = getMetricVolume(previousEntry.sets, unit)

  if (currentMax > previousMax || currentVolume > previousVolume) return 'up'
  if (currentMax < previousMax || currentVolume < previousVolume) return 'down'
  return 'neutral'
}

// Progression au niveau de la séance entière (pas un exercice précis) :
// plus d'exercices ou de séries complétés que la dernière fois avec ce même
// template, indépendamment des charges. Distinct du message par exercice.
export function getCompletionProgress(sessions, session) {
  const previous = getPreviousSessionByTemplate(sessions, session)
  if (!previous) return null

  const current = getCompletedCounts(session)
  const before = getCompletedCounts(previous)

  if (current.exercises > before.exercises) {
    return {
      message:
        current.exercises >= session.entries.length
          ? `Bravo, tu as complété toute la séance cette fois-ci (contre ${before.exercises}/${previous.entries.length} exercices la dernière fois) !`
          : `Bravo, tu as fait plus d'exercices que la dernière fois (${current.exercises} contre ${before.exercises}) !`,
    }
  }

  if (current.exercises === before.exercises && current.sets > before.sets) {
    return { message: `Bravo, tu as fait plus de séries que la dernière fois (${current.sets} contre ${before.sets}) !` }
  }

  return null
}

// Durée, nombre de séries et de répétitions totales des exercices complétés
// d'une séance. Séances créées avant l'ajout de startedAt/finishedAt : durée
// non disponible (null) plutôt qu'une estimation fausse.
export function getSessionStats(session) {
  const completedIds = session.completedExerciseIds ?? session.entries.map((e) => e.exerciseId)
  const completedEntries = session.entries.filter((e) => completedIds.includes(e.exerciseId))
  // Séries d'échauffement exclues des séries et répétitions comptées.
  const allSets = completedEntries.flatMap((e) => getWorkSets(e.sets))

  return {
    durationMs: session.startedAt && session.finishedAt ? session.finishedAt - session.startedAt : null,
    totalSets: allSets.length,
    totalReps: allSets.reduce((total, set) => total + set.reps, 0),
  }
}

// Estimation (pas un chrono réel) de la durée et du nombre de répétitions
// d'une séance pas encore lancée (écran de préparation), à partir des
// exercices/séries/répétitions choisis et du temps de repos réglé. Le repos
// est compté après chaque série sauf la toute dernière de la séance (voir
// domain/sessionRunner.js#validateCurrentSet, qui ne démarre jamais de repos
// après la dernière série validée).
export function getEstimatedSessionStats(session) {
  let totalSets = 0
  let totalReps = 0
  let activeSeconds = 0

  for (const entry of session.entries) {
    const unit = getExerciseUnit(entry.exerciseName)
    for (const set of entry.sets) {
      // Un échauffement prend du temps mais ne compte pas comme une série.
      if (!isWarmupSet(set)) {
        totalSets += 1
        totalReps += set.reps
      }
      activeSeconds += unit === 'time' ? set.reps : set.reps * ESTIMATED_SECONDS_PER_REP
    }
  }

  const restSeconds = totalSets > 0 ? (totalSets - 1) * session.restSeconds : 0

  return { totalSets, totalReps, durationMs: (activeSeconds + restSeconds) * 1000 }
}

// Calibrage de l'estimation sur l'historique : durée RÉELLE des dernières
// séances terminées de la même séance type (de "Commencer" à la dernière
// série, donc sans échauffement ni étirements, voir PrepView/FinishedView),
// rapportée à ce que la formule ci-dessus aurait prévu pour ces mêmes
// séances. Ce rapport corrige ensuite l'estimation de la séance à venir :
// elle suit ton rythme réel (transitions, réglages, repos dépassés) tout en
// tenant compte des séries ajoutées ou retirées aujourd'hui.
// null sans historique exploitable.
const CALIBRATION_SESSIONS = 5
const MIN_PLAUSIBLE_MS = 5 * 60 * 1000
const MAX_PLAUSIBLE_MS = 4 * 60 * 60 * 1000

export function getDurationCalibration(sessions, session) {
  const past = sessions
    .filter((s) => s.id !== session.id)
    .filter((s) => (session.templateId ? s.templateId === session.templateId : s.templateName === session.templateName))
    .filter((s) => getSessionStatus(s) === 'done' && s.startedAt && s.finishedAt)
    .filter((s) => {
      const ms = s.finishedAt - s.startedAt
      return ms >= MIN_PLAUSIBLE_MS && ms <= MAX_PLAUSIBLE_MS
    })
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, CALIBRATION_SESSIONS)

  let actualMs = 0
  let estimatedMs = 0
  let count = 0
  for (const s of past) {
    const estimate = getEstimatedSessionStats(s).durationMs
    // Anciennes séances sans restSeconds : pas d'estimation comparable.
    if (!Number.isFinite(estimate) || estimate <= 0) continue
    actualMs += s.finishedAt - s.startedAt
    estimatedMs += estimate
    count += 1
  }
  if (count === 0) return null

  // Bornes : une séance aberrante ne doit pas rendre l'estimation absurde.
  const factor = Math.min(8, Math.max(0.4, actualMs / estimatedMs))
  return { factor, count, averageMs: actualMs / count }
}

// Durée prévue de l'échauffement guidé et des étirements de fin, à partir
// des mêmes suggestions que celles proposées à l'écran (muscles principaux
// prévus), côtés droit/gauche comptés deux fois, + quelques secondes de
// transition par mouvement.
const ROUTINE_TRANSITION_SECONDS = 5

export function getRoutinesDurationMs(session) {
  const muscles = getPlannedMusclesWorked(session)
  const warmupSeconds = getWarmupSuggestions(muscles).reduce(
    (total, move) => total + (move.durationSeconds + ROUTINE_TRANSITION_SECONDS) * (move.sides ? 2 : 1),
    0,
  )
  const stretchSeconds = getStretchSuggestions(muscles).reduce(
    (total, stretch) => total + (stretch.holdSeconds + ROUTINE_TRANSITION_SECONDS) * (stretch.sides ? 2 : 1),
    0,
  )
  return (warmupSeconds + stretchSeconds) * 1000
}

// Durée affichée avant de lancer la séance : séance seule (calibrée sur
// l'historique si possible), et avec échauffement + étirements.
export function getSessionDurationEstimates(sessions, session) {
  const base = getEstimatedSessionStats(session).durationMs
  const calibration = getDurationCalibration(sessions, session)
  const withoutRoutinesMs = calibration ? base * calibration.factor : base
  return {
    withoutRoutinesMs,
    withRoutinesMs: withoutRoutinesMs + getRoutinesDurationMs(session),
    calibratedOn: calibration?.count ?? 0,
  }
}

// Estimation du temps qu'il reste pour terminer le RESTE de la séance en
// cours (écran d'exercice actif) : les séries restantes de l'exercice
// courant (à partir de currentSetIndex inclus, la série en train d'être
// faite compte encore comme "à faire") et toutes les séries des exercices
// pas encore complétés, avec un repos entre chaque série restante (même
// hypothèse 4s/rep et même règle de repos que getEstimatedSessionStats
// ci-dessus). Volontairement PAS un chrono qui défile seul : recalculée à
// chaque changement d'état de la séance (série validée, séries ajoutées/
// retirées, repos modifié) plutôt que sur le temps réellement écoulé, qui ne
// reflète pas ce qu'il reste à faire si on s'attarde sur une série.
// `sessions` (optionnel) : applique le même calibrage sur l'historique que
// l'estimation avant séance (getDurationCalibration).
export function getRemainingSessionEstimate(session, sessions = null) {
  let totalSets = 0
  let activeSeconds = 0

  for (const entry of session.entries) {
    if (session.completedExerciseIds?.includes(entry.exerciseId)) continue

    const unit = getExerciseUnit(entry.exerciseName)
    const startIndex = entry.exerciseId === session.currentExerciseId ? session.currentSetIndex : 0

    for (const set of entry.sets.slice(startIndex)) {
      totalSets += 1
      activeSeconds += unit === 'time' ? set.reps : set.reps * ESTIMATED_SECONDS_PER_REP
    }
  }

  const restSeconds = totalSets > 0 ? (totalSets - 1) * session.restSeconds : 0
  const factor = sessions ? (getDurationCalibration(sessions, session)?.factor ?? 1) : 1

  return (activeSeconds + restSeconds) * 1000 * factor
}

// Un item par exercice effectivement complété dans la séance, avec la
// progression par rapport à la DERNIÈRE FOIS que CET EXERCICE a été fait
// (tous templates confondus, via getLastPerformance) — pas seulement la
// dernière fois avec ce même template : un exercice partagé entre plusieurs
// séances types doit se comparer à sa propre dernière occurrence. Le ou les
// exercices à la plus forte progression (%) sont marqués bestProgress pour
// être mis en avant à l'affichage. progressKg est en kg pour un exercice
// classique, en secondes pour un exercice "au temps" (voir progressUnit).
export function buildSessionSummary(sessions, session) {
  // Seulement les séances d'AVANT : sinon, revoir une ancienne séance dans
  // l'historique la compare à une plus récente.
  const otherSessions = sessions.filter((s) => s.id !== session.id && s.date < session.date)
  const completedIds = session.completedExerciseIds ?? []

  const items = session.entries
    .filter((entry) => completedIds.includes(entry.exerciseId))
    .map((entry) => {
      const unit = getExerciseUnit(entry.exerciseName)
      const last = getLastPerformance(otherSessions, entry.exerciseId)
      const currentMax = getMaxMetric(entry.sets, unit)
      const previousMax = last ? getMaxMetric(last.sets, unit) : null

      // Arrondi à 2 décimales (pas de figure au-delà en musculation, voir
      // components/StepperField.jsx) pour effacer l'imprécision binaire des
      // nombres flottants (ex : 62.5 - 65.6 = -3.099999999999943 en JS) avant
      // tout affichage ou calcul dérivé (progressPercent doit refléter le
      // même écart que celui affiché).
      const rawProgressKg = previousMax !== null ? currentMax - previousMax : null
      const progressKg = rawProgressKg !== null ? Math.round(rawProgressKg * 100) / 100 : null
      const progressPercent =
        progressKg !== null && previousMax > 0 ? Math.round((progressKg / previousMax) * 100) : null

      return {
        exerciseId: entry.exerciseId,
        exerciseName: entry.exerciseName,
        sets: getWorkSets(entry.sets),
        feeling: entry.feeling ?? null,
        progressKg,
        progressUnit: unit === 'time' ? 's' : 'kg',
        progressPercent,
        trend: getExerciseTrend(last ? { sets: last.sets } : null, entry, unit),
      }
    })

  const bestPercent = Math.max(0, ...items.map((item) => item.progressPercent ?? -Infinity))
  return items.map((item) => ({ ...item, bestProgress: bestPercent > 0 && item.progressPercent === bestPercent }))
}

// Progression en séries (échauffements compris) : plus parlant que le
// nombre d'exercices terminés, qui reste à 0 pendant tout le premier.
export function getSetProgress(session) {
  let done = 0
  let total = 0
  for (const entry of session.entries) {
    total += entry.sets.length
    done += session.completedExerciseIds?.includes(entry.exerciseId)
      ? entry.sets.length
      : Math.min(entry.doneSetCount ?? 0, entry.sets.length)
  }
  return { done, total }
}
