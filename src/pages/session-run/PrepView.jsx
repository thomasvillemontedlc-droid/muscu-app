import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  getOrCreateExercise,
  setExerciseBarWeight,
  setExerciseGripWidth,
  setExercisePulleyHeight,
  setExercisePulleyNotch,
  setExerciseUnilateral,
  setExerciseWeightMode,
} from '../../domain/exercises.js'
import { getExercisesUsedInTemplate } from '../../domain/history.js'
import {
  addSet,
  addWarmupSet,
  getDisplayedSetCount,
  removeSet,
  setEntryUnilateral,
  setSetCount,
  updateSet,
} from '../../domain/sessions.js'
import { isWarmupSet } from '../../domain/setKinds.js'
import { getExerciseUnit } from '../../domain/muscleGroups.js'
import { formatPlannedSetsSummary, getSetLabel } from '../../lib/formatSet.js'
import { formatDecimal } from '../../lib/formatNumber.js'
import { getEstimatedSessionStats, getSessionDurationEstimates } from '../../domain/sessionSummary.js'
import {
  addExerciseEntryToSession,
  removeExerciseEntryFromSession,
  reorderSessionEntries,
  setRestSeconds,
  setSessionGoal,
  startSession,
} from '../../domain/sessionRunner.js'
import { TRAINING_GOALS } from '../../domain/trainingGoal.js'
import { getPlannedMusclesWorked, getWarmupMoveSuggestions, getWarmupSuggestions } from '../../domain/warmup.js'
import { formatDuration } from '../../lib/formatDuration.js'
import { DraggableList } from '../../components/DraggableList.jsx'
import { ExercisePicker } from '../../components/ExercisePicker.jsx'
import { NumberField } from '../../components/NumberField.jsx'
import { RoutineRunner } from '../../components/RoutineRunner.jsx'
import { SetRow, SetRowHeader } from '../../components/SetRow.jsx'
import { ExerciseSettings } from '../../components/WeightField.jsx'
import { HoldTargetPicker } from '../../components/HoldTargetPicker.jsx'
import { StepperField } from '../../components/StepperField.jsx'
import { BigButton } from '../../components/BigButton.jsx'
import { WarmupAdder } from '../../components/WarmupAdder.jsx'
import { getActiveGym, isExerciseAvailable } from '../../domain/gym.js'

export function PrepView({ session, data, setData }) {
  const location = useLocation()
  const gym = getActiveGym(data)
  // "Commencer" depuis l'accueil lance directement l'échauffement (puis la
  // séance) : cet écran de préparation ne sert qu'à "Ajuster avant de
  // commencer".
  const [showWarmup, setShowWarmup] = useState(() => location.state?.startNow === true)
  const otherSessions = data.sessions.filter((s) => s.id !== session.id)
  const suggestedIds = getExercisesUsedInTemplate(otherSessions, session.templateName)
  const estimate = getEstimatedSessionStats(session)
  // Durée : séance seule (calibrée sur tes dernières séances identiques si
  // possible) et avec échauffement + étirements, voir
  // domain/sessionSummary.js#getSessionDurationEstimates.
  const durations = getSessionDurationEstimates(data.sessions, session)
  const estimatedDuration = formatDuration(durations.withoutRoutinesMs)
  const estimatedDurationWithRoutines = formatDuration(durations.withRoutinesMs)
  const durationHint =
    durations.calibratedOn > 0
      ? `Ajustée sur ${durations.calibratedOn === 1 ? 'ta dernière séance' : `tes ${durations.calibratedOn} dernières séances`} identique${durations.calibratedOn > 1 ? 's' : ''}.`
      : 'Estimation théorique, ajustée dès ta première séance terminée.'
  // Écran compact pour toute séance : lancement en haut, exercices repliés
  // en une ligne résumée, options secondaires dans "Plus d'options". Avant,
  // une séance jamais faite s'affichait toute dépliée avec "Commencer" tout
  // en bas d'une très longue page.
  // Un seul exercice déplié à la fois (null = tous repliés).
  const [expandedId, setExpandedId] = useState(null)

  function handleReorder(fromIndex, toIndex) {
    setData({ ...data, sessions: reorderSessionEntries(data.sessions, session.id, fromIndex, toIndex) })
  }

  function handleRemoveExercise(exerciseId) {
    setData({ ...data, sessions: removeExerciseEntryFromSession(data.sessions, session.id, exerciseId) })
  }

  function handleAddExercise(name) {
    const { exercise, exercises } = getOrCreateExercise(data.exercises, name)
    const sessions = addExerciseEntryToSession(data.sessions, session.id, exercise)
    setData({ ...data, exercises, sessions })
  }

  // Série d'échauffement insérée avant les séries de travail (charge et
  // répétitions choisies dans components/WarmupAdder.jsx) ; autant qu'on veut.
  function handleAddWarmup(exerciseId, values) {
    const exercise = data.exercises.find((e) => e.id === exerciseId)
    setData((current) => ({
      ...current,
      sessions: addWarmupSet(current.sessions, session.id, exerciseId, {
        ...values,
        unilateral: exercise?.unilateral ?? false,
      }),
    }))
  }

  function handleAddSet(exerciseId) {
    const entry = session.entries.find((e) => e.exerciseId === exerciseId)
    const exercise = data.exercises.find((e) => e.id === exerciseId)
    const lastSet = entry.sets[entry.sets.length - 1] ?? { weight: 0, reps: 0 }
    const { side: _side, ...lastSetWithoutSide } = lastSet
    const newSets = exercise?.unilateral
      ? [{ ...lastSetWithoutSide, side: 'droit' }, { ...lastSetWithoutSide, side: 'gauche' }]
      : [lastSetWithoutSide]
    setData({ ...data, sessions: addSet(data.sessions, session.id, exerciseId, newSets) })
  }

  function handleRemoveSet(exerciseId, setIndex) {
    setData({ ...data, sessions: removeSet(data.sessions, session.id, exerciseId, setIndex) })
  }

  function handleSetCountChange(exerciseId, count) {
    const exercise = data.exercises.find((e) => e.id === exerciseId)
    setData({
      ...data,
      sessions: setSetCount(data.sessions, session.id, exerciseId, Math.max(1, count), exercise?.unilateral),
    })
  }

  function handlePulleyHeightChange(exerciseId, pulleyHeight) {
    setData((current) => ({ ...current, exercises: setExercisePulleyHeight(current.exercises, exerciseId, pulleyHeight) }))
  }

  function handlePulleyNotchChange(exerciseId, pulleyNotch) {
    setData((current) => ({ ...current, exercises: setExercisePulleyNotch(current.exercises, exerciseId, pulleyNotch) }))
  }

  function handleGripWidthChange(exerciseId, gripWidth) {
    setData((current) => ({ ...current, exercises: setExerciseGripWidth(current.exercises, exerciseId, gripWidth) }))
  }

  // Voir ExerciseView.jsx#handleUnilateralChange : même logique, met à jour
  // le réglage mémorisé ET double/fusionne aussitôt les séries de cette
  // séance dans le même setData.
  function handleUnilateralChange(exerciseId, unilateral) {
    setData((current) => ({
      ...current,
      exercises: setExerciseUnilateral(current.exercises, exerciseId, unilateral),
      sessions: setEntryUnilateral(current.sessions, session.id, exerciseId, unilateral),
    }))
  }

  // Forme fonctionnelle : WeightField peut appeler onBarWeightChange puis
  // onChange dans le même geste (mode "par côté"), donc deux setData
  // synchrones coup sur coup. Avec un objet littéral, le second écraserait
  // le premier (les deux partent du même `data` figé) ; la forme
  // fonctionnelle applique chaque mise à jour sur le résultat de la
  // précédente.
  function handleUpdateSet(exerciseId, setIndex, changes) {
    setData((current) => ({ ...current, sessions: updateSet(current.sessions, session.id, exerciseId, setIndex, changes) }))
  }

  function handleWeightModeChange(exerciseId, weightInputMode) {
    setData((current) => ({ ...current, exercises: setExerciseWeightMode(current.exercises, exerciseId, weightInputMode) }))
  }

  function handleBarWeightChange(exerciseId, barWeight) {
    setData((current) => ({ ...current, exercises: setExerciseBarWeight(current.exercises, exerciseId, barWeight) }))
  }

  function handleStartingExerciseChange(e) {
    const exerciseId = e.target.value
    const fromIndex = session.entries.findIndex((entry) => entry.exerciseId === exerciseId)
    if (fromIndex <= 0) return

    setData({ ...data, sessions: reorderSessionEntries(data.sessions, session.id, fromIndex, 0) })
  }

  function handleRestMinutesChange(minutes) {
    setData({
      ...data,
      sessions: setRestSeconds(data.sessions, session.id, minutes * 60 + (session.restSeconds % 60)),
    })
  }

  function handleRestSecondsChange(seconds) {
    setData({
      ...data,
      sessions: setRestSeconds(data.sessions, session.id, Math.floor(session.restSeconds / 60) * 60 + seconds),
    })
  }

  function handleGoalChange(e) {
    const goal = e.target.value || null
    setData({ ...data, sessions: setSessionGoal(data.sessions, session.id, goal) })
  }

  function handleStart() {
    setData({ ...data, sessions: startSession(data.sessions, session.id) })
  }

  // L'échauffement est un aller simple avant la séance : ni lancé ni passé
  // ne modifient la phase de la séance elle-même (toujours 'prep' jusqu'à
  // handleStart), c'est un simple écran intercalaire côté état local.
  if (showWarmup) {
    return (
      <RoutineRunner
        title="Échauffement"
        startLabel="Lancer l’échauffement"
        hint="Suggestions générales, pas un échauffement personnalisé."
        initialItems={getWarmupSuggestions(getPlannedMusclesWorked(session))}
        suggestions={getWarmupMoveSuggestions(getPlannedMusclesWorked(session))}
        skipLabel="Passer l'échauffement"
        onDone={handleStart}
        finishLabel="Commencer la séance"
        onFinish={handleStart}
        tip={{
          id: 'warmup-customize',
          text: "Ajoute, retire ou change la durée de chaque mouvement. Même principe pour les étirements en fin de séance.",
        }}
      />
    )
  }

  // Champs partagés entre l'affichage détaillé (bloc de lancement en bas)
  // et le mode compact (carte de lancement en haut / "Plus d'options").
  const restField = (
    <div className="prep-field">
      <span>Temps de repos</span>
      <div className="rest-duration-fields">
        <label className="rest-duration-fields__field">
          <NumberField
            value={Math.floor(session.restSeconds / 60)}
            onChange={handleRestMinutesChange}
            aria-label="Minutes de repos"
          />
          <span>min</span>
        </label>
        <label className="rest-duration-fields__field">
          <NumberField
            value={session.restSeconds % 60}
            onChange={handleRestSecondsChange}
            aria-label="Secondes de repos"
          />
          <span>s</span>
        </label>
      </div>
    </div>
  )

  const startingField = session.entries.length > 0 && (
    <label className="prep-field">
      <span>Commencer par</span>
      <select className="prep-field__select" value={session.entries[0].exerciseId} onChange={handleStartingExerciseChange}>
        {session.entries.map((entry) => (
          <option key={entry.exerciseId} value={entry.exerciseId}>
            {entry.exerciseName}
          </option>
        ))}
      </select>
    </label>
  )

  const goalField = (
    <>
      <label className="prep-field">
        <span>Objectif de la séance</span>
        <select className="prep-field__select" value={session.goal ?? ''} onChange={handleGoalChange}>
          <option value="">Aucun (garde les valeurs habituelles)</option>
          {TRAINING_GOALS.map((goal) => (
            <option key={goal.value} value={goal.value}>
              {goal.label}
            </option>
          ))}
        </select>
      </label>
      <p className="prep-field__hint">
        Ajuste seulement les répétitions par défaut des exercices jamais faits avant - ne force rien sur ceux déjà
        pratiqués.
      </p>
    </>
  )

  return (
    <div className="page">
      <Link to="/" className="back-link">
        ← Mes séances
      </Link>

      <h1>{session.templateName}</h1>

      {session.entries.length > 0 && (
        <section className="featured-session prep-quickstart">
          <ul className="session-stats prep-quickstart__stats">
            <li>~{estimatedDuration} sans échauffement ni étirements</li>
            <li>~{estimatedDurationWithRoutines} avec échauffement et étirements</li>
            <li>{estimate.totalSets} séries</li>
          </ul>
          <p className="prep-field__hint">{durationHint}</p>
          {restField}
          <BigButton onClick={() => setShowWarmup(true)}>Commencer la séance</BigButton>
        </section>
      )}

      <DraggableList
        className="prep-exercise-list"
        items={session.entries}
        getKey={(entry) => entry.exerciseId}
        onReorder={handleReorder}
        renderItem={(entry, index, { titleProps, isCollapsed }) => {
          const entryExercise = data.exercises.find((e) => e.id === entry.exerciseId)

          // Déplacement en cours (appui long sur un titre) : titres seuls.
          if (isCollapsed) {
            return (
              <div className="prep-exercise prep-exercise--collapsed">
                <span className="prep-exercise__name" {...titleProps}>
                  {entry.exerciseName}
                </span>
              </div>
            )
          }

          const removeButton = (
            <button
              type="button"
              className="prep-exercise__remove"
              onClick={() => handleRemoveExercise(entry.exerciseId)}
              aria-label="Retirer de cette séance"
            >
              ✕
            </button>
          )

          // Mode compact, exercice replié : une ligne nom + résumé ; un
          // toucher la déplie (et replie l'éventuel autre exercice ouvert).
          const expanded = expandedId === entry.exerciseId
          if (!expanded) {
            return (
              <div className="prep-exercise prep-exercise--folded">
                <div className="prep-exercise__header">
                  <button
                    type="button"
                    className="prep-exercise__toggle"
                    {...titleProps}
                    onClick={() => setExpandedId(entry.exerciseId)}
                    aria-expanded="false"
                  >
                    <span className="prep-exercise__name">
                      {entry.exerciseName}
                      {!isExerciseAvailable(entry.exerciseName, gym) && (
                        <span className="gym-missing-tag">pas dans ta salle</span>
                      )}
                    </span>
                    <span className="prep-exercise__summary">
                      {formatPlannedSetsSummary(entry.sets, entry.exerciseName)}
                    </span>
                  </button>
                  {removeButton}
                </div>
              </div>
            )
          }

          return (
          <div className="prep-exercise">
            <div className="prep-exercise__header">
              <button
                type="button"
                className="prep-exercise__toggle"
                {...titleProps}
                onClick={() => setExpandedId(null)}
                aria-expanded="true"
              >
                <span className="prep-exercise__name">{entry.exerciseName}</span>
              </button>
              {removeButton}
            </div>

            <div className="prep-exercise__set-controls">
              <label className="prep-exercise__set-count">
                <span>Nombre de séries</span>
                <StepperField
                  value={getDisplayedSetCount(entry.sets, entryExercise?.unilateral)}
                  onChange={(count) => handleSetCountChange(entry.exerciseId, count)}
                  step={1}
                  min={1}
                  aria-label="Nombre de séries"
                />
              </label>
              <label className="prep-exercise__unilateral">
                <input
                  type="checkbox"
                  checked={entryExercise?.unilateral ?? false}
                  onChange={(e) => handleUnilateralChange(entry.exerciseId, e.target.checked)}
                />
                Unilatéral (droit/gauche)
              </label>
            </div>

            <ExerciseSettings
              exercise={entryExercise}
              onModeChange={(mode) => handleWeightModeChange(entry.exerciseId, mode)}
              onPulleyHeightChange={(height) => handlePulleyHeightChange(entry.exerciseId, height)}
              onPulleyNotchChange={(notch) => handlePulleyNotchChange(entry.exerciseId, notch)}
              onGripWidthChange={(width) => handleGripWidthChange(entry.exerciseId, width)}
            />
            {getExerciseUnit(entry.exerciseName) === 'time' && (
              <HoldTargetPicker
                session={session}
                entry={entry}
                setData={setData}
                seconds={entry.sets.find((set) => !isWarmupSet(set))?.reps ?? 0}
              />
            )}
            <SetRowHeader exercise={entryExercise} />
            {entry.sets.map((set, setIndex) => (
              <SetRow
                // Voir ExerciseView.jsx : SessionRunPage ne remonte jamais
                // entre deux séances (pas de key sur session.id), donc un
                // key uniquement basé sur setIndex laisserait le chrono
                // d'un champ Durée (DurationField, exercices "au temps")
                // partager son état entre deux séances différentes.
                key={`${session.id}-${entry.exerciseId}-${setIndex}`}
                index={setIndex}
                label={getSetLabel(entry.sets, setIndex)}
                warmup={isWarmupSet(set)}
                weight={set.weight}
                reps={set.reps}
                side={set.side}
                exercise={entryExercise}
                onChangeWeight={(weight) => handleUpdateSet(entry.exerciseId, setIndex, { weight })}
                onChangeReps={(reps) => handleUpdateSet(entry.exerciseId, setIndex, { reps })}
                onChangeBarWeight={(barWeight) => handleBarWeightChange(entry.exerciseId, barWeight)}
                onRemove={() => handleRemoveSet(entry.exerciseId, setIndex)}
                removeDisabled={set.side != null}
              />
            ))}

            <button type="button" className="add-set-button" onClick={() => handleAddSet(entry.exerciseId)}>
              + Ajouter une série
            </button>
            <WarmupAdder
              entry={entry}
              exercise={entryExercise}
              onAdd={(values) => handleAddWarmup(entry.exerciseId, values)}
            />
          </div>
          )
        }}
      />

      <ExercisePicker exercises={data.exercises} suggestedIds={suggestedIds} onAdd={handleAddExercise} />

      {session.entries.length === 0 ? (
        <p className="empty-state">Ajoute au moins un exercice pour commencer.</p>
      ) : (
        <details className="prep-more-options">
          <summary>Plus d'options</summary>
          {startingField}
          {goalField}
          <p className="prep-field__hint">
            {estimate.totalSets} séries · ~{formatDecimal(estimate.totalReps)} répétitions
          </p>
        </details>
      )}
    </div>
  )
}
