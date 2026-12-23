import { useState } from 'react'
import { getChargeSuggestion } from '../../domain/chargeSuggestion.js'
import { getRecovery, isSickNow } from '../../domain/sickBreaks.js'
import { isFeatureOn } from '../../domain/testFeatures.js'
import { getExercisesUsedInTemplate, getLastPerformance } from '../../domain/history.js'
import { getExerciseUnit, isBodyweightExercise } from '../../domain/muscleGroups.js'
import {
  addSet,
  addWarmupSet,
  getDisplayedSetCount,
  markChargeSuggestionResolved,
  removeSet,
  setEntryUnilateral,
  setSetCount,
  updateSession,
  updateSet,
  updateSingleSet,
} from '../../domain/sessions.js'
import { isLastRemainingExercise, suggestExerciseToComplete } from '../../domain/completeSession.js'
import {
  getOrCreateExercise,
  setExerciseBarWeight,
  setExerciseGripWidth,
  setExercisePulleyHeight,
  setExercisePulleyNotch,
  setExerciseUnilateral,
  setExerciseWeightMode,
  setExerciseWeightStep,
} from '../../domain/exercises.js'
import {
  addExerciseEntryToSession,
  adjustRestSeconds,
  finishCurrentExerciseEarly,
  goToExerciseList,
  goToPreviousSet,
  removeExerciseEntryFromSession,
  reorderSessionEntries,
  skipRest,
  validateCurrentSet,
} from '../../domain/sessionRunner.js'
import { unlockAudio } from '../../lib/alarm.js'
import { vibrateSuccess } from '../../lib/haptics.js'
import { useRestTimer } from '../../hooks/useRestTimer.js'
import { RestBanner } from '../../components/RestBanner.jsx'
import { MiniRestTimer } from '../../components/MiniRestTimer.jsx'
import { CompleteSessionCard } from '../../components/CompleteSessionCard.jsx'
import { DraggableList } from '../../components/DraggableList.jsx'
import { ExercisePicker } from '../../components/ExercisePicker.jsx'
import { SetRow, SetRowHeader } from '../../components/SetRow.jsx'
import { HoldTimer } from '../../components/HoldTimer.jsx'
import { DoneSetsEditor } from '../../components/DoneSetsEditor.jsx'
import { DurationField } from '../../components/DurationField.jsx'
import { ExerciseImage } from '../../components/ExerciseImage.jsx'
import { ExerciseImageOverlay } from '../../components/ExerciseImageOverlay.jsx'
import { ExerciseImageViewer } from '../../components/ExerciseImageViewer.jsx'
import { ExerciseProgressBar } from '../../components/ExerciseProgressBar.jsx'
import { SetComparisonTable } from '../../components/SetComparisonTable.jsx'
import { StepperField } from '../../components/StepperField.jsx'
import { ExerciseSettings, WeightField } from '../../components/WeightField.jsx'
import { formatPerformanceSummary, formatSet, getSetLabel, getSetPosition } from '../../lib/formatSet.js'
import { GripPicker } from '../../components/GripPicker.jsx'
import { HoldTargetPicker } from '../../components/HoldTargetPicker.jsx'
import { RestQuiz } from '../../components/RestQuiz.jsx'
import { TestFeature } from '../../components/TestFeature.jsx'
import { SidePicker } from '../../components/SidePicker.jsx'
import { ReplaceExerciseSheet } from '../../components/ReplaceExerciseSheet.jsx'
import { formatDecimal, roundToHalf } from '../../lib/formatNumber.js'
import { getFirstWorkSetIndex, isWarmupSet } from '../../domain/setKinds.js'
import { Confetti } from '../../components/Confetti.jsx'
import { PulleyGuide } from '../../components/PulleyGuide.jsx'
import { WarmupAdder } from '../../components/WarmupAdder.jsx'
import { BigButton } from '../../components/BigButton.jsx'
import { TourStep } from '../../components/TourStep.jsx'
import { getActiveGym, isExerciseAvailable } from '../../domain/gym.js'

// Délai pendant lequel le retour visuel (vert + coche + confettis) reste
// affiché avant de réellement avancer à la série/l'écran suivant — assez
// court pour ne pas ralentir l'enchaînement, assez long pour être perçu.
const VALIDATE_FEEDBACK_MS = 450

// Poids initialement proposé (dernier poids + un pas), ajustable avant de
// valider : le StepperField fait à la fois +1 pas/+2 pas (boutons +/-, par
// pas de `suggestion.step`) et la valeur libre (un tap sur le nombre bascule
// en saisie). `key={entry.exerciseId}` côté appelant réinitialise ce
// composant (donc `weight`) à chaque nouvel exercice plutôt que de garder un
// state React partagé entre deux suggestions différentes.
function ChargeSuggestionCard({ suggestion, onAccept, onDecline }) {
  const [weight, setWeight] = useState(suggestion.newWeight)

  return (
    <div className="charge-suggestion">
      <p className="charge-suggestion__text">
        La dernière fois, tu as réussi toutes tes séries avec un ressenti facile. Passer à combien ?
      </p>
      <StepperField
        className="charge-suggestion__input"
        value={weight}
        onChange={setWeight}
        step={suggestion.step}
        decimal
        aria-label="Nouveau poids en kg"
      />
      <div className="charge-suggestion__actions">
        <BigButton onClick={() => onAccept(weight)}>Valider {weight}kg</BigButton>
        <BigButton variant="secondary" onClick={onDecline}>
          Garder {suggestion.currentWeight}kg
        </BigButton>
      </div>
    </div>
  )
}

export function ExerciseView({ session, data, setData }) {
  const [validating, setValidating] = useState(false)
  // Modifier la séance pendant le repos (voir handleReorderEdit et
  // consorts) : un simple bool local, pas une phase de la séance — le
  // chrono (useRestTimer ci-dessous) continue de tourner exactement
  // pareil pendant que ce bool est vrai, rien d'autre ne change tant
  // qu'on ne touche pas explicitement à la liste d'exercices.
  const [editingSession, setEditingSession] = useState(false)
  const [quizOpenFor, setQuizOpenFor] = useState(null)
  const [restImageOpen, setRestImageOpen] = useState(false)
  const [replaceOpen, setReplaceOpen] = useState(false)
  // Choix explicite grand/compact pour le repos en cours, valable seulement
  // pour la position où il a été fait (`key`, voir restKey) : toute
  // navigation ou nouveau repos revient au choix automatique ci-dessous.
  const [restView, setRestView] = useState(null)
  // Écran "Corriger une série faite" (voir plus bas), pour l'exercice où il
  // a été ouvert seulement.
  const [setsEditorFor, setSetsEditorFor] = useState(null)
  const timer = useRestTimer(session, setData)
  const entry = session.entries.find((e) => e.exerciseId === session.currentExerciseId)
  const set = entry.sets[session.currentSetIndex]
  // Séries déjà validées de l'exercice (voir sessionRunner.js
  // #validateCurrentSet) ; séances d'avant ce champ : celles avant le curseur.
  const doneSetCount = entry.doneSetCount ?? session.currentSetIndex
  // Repos en version compacte (barre en haut + toutes les séries
  // modifiables) quand on est revenu en arrière pendant le repos : série
  // précédente, ou exercice déjà commencé repris depuis la liste. Repos
  // "normal" (curseur sur la série qui suit celle qui l'a déclenché, ou
  // exercice pas encore commencé) : en grand comme avant. Ne dépend pas du
  // dépassement : une fois compacte, la barre ne repasse jamais en grand
  // toute seule (pas de saisie en cours qui disparaît sous les doigts).
  const restKey = `${session.id}-${entry.exerciseId}-${session.currentSetIndex}-${session.restStartedAt}`
  const isNormalRestPosition =
    session.pendingRestExerciseId === entry.exerciseId && session.currentSetIndex === session.pendingRestSetIndex + 1
  const autoCompact = (entry.doneSetCount ?? 0) > 0 && !isNormalRestPosition
  const restCompact = timer != null && (restView?.key === restKey ? restView.mode === 'compact' : autoCompact)
  // Séries déjà faites autres que celle en cours : ce qu'on peut corriger.
  const correctableSetIndexes = entry.sets.map((_, i) => i).filter((i) => i < doneSetCount && i !== session.currentSetIndex)
  const editorKey = `${session.id}-${entry.exerciseId}`
  const correcting = setsEditorFor === editorKey && correctableSetIndexes.length > 0
  // Série en cours déjà validée (retour en arrière) : la revalider corrige
  // sans relancer le repos (voir sessionRunner.js#validateCurrentSet).
  const isCorrection = session.currentSetIndex < (entry.doneSetCount ?? 0)
  const exercise = data.exercises.find((e) => e.id === entry.exerciseId)
  const isTimeBased = getExerciseUnit(entry.exerciseName) === 'time'
  // Chrono d'un exercice au temps en cours (voir handleStartHold), mémorisé
  // sur la séance pour survivre à un passage en arrière-plan.
  const holdStartedAt =
    session.hold?.exerciseId === entry.exerciseId && session.hold?.setIndex === session.currentSetIndex
      ? session.hold.startedAt
      : null
  // Nombre de séries réglable pendant l'exercice, sans jamais retirer une
  // série déjà faite ni celle en cours.
  const displayedSetCount = getDisplayedSetCount(entry.sets, exercise?.unilateral)
  const minSetCount = Math.max(
    1,
    Math.ceil(
      getDisplayedSetCount(
        entry.sets.slice(0, Math.max(session.currentSetIndex, (entry.doneSetCount ?? 0) - 1) + 1),
        exercise?.unilateral,
      ),
    ),
  )
  const otherSessions = data.sessions.filter((s) => s.id !== session.id)
  const last = getLastPerformance(otherSessions, entry.exerciseId)
  // Rappel pendant le repos (bandeau RestBanner) : même source que le
  // tableau de comparaison, séries de travail seulement.
  const lastSummary = last ? formatPerformanceSummary(last.sets, entry.exerciseName) : null
  const suggestedIds = getExercisesUsedInTemplate(otherSessions, session.templateName)
  // Seulement à l'arrivée sur la toute première série de l'exercice (pas à
  // chaque série), et pas pour un exercice au temps (pas de "charge" à
  // proposer pour un gainage). entry.chargeSuggestionResolved évite de la
  // reproposer si on navigue entre exercices sans avoir répondu.
  const firstWorkSetIndex = getFirstWorkSetIndex(entry.sets)
  const isWarmup = isWarmupSet(set)
  // Reprise après une maladie : ne pas pousser à charger plus.
  const isRecovering = isFeatureOn(data, 'coach') && (isSickNow(data) || getRecovery(data) != null)
  const chargeSuggestion =
    !isTimeBased && session.currentSetIndex === firstWorkSetIndex && !entry.chargeSuggestionResolved && !isRecovering
      ? getChargeSuggestion(otherSessions, entry.exerciseId, exercise)
      : null
  const setPosition = getSetPosition(entry.sets, session.currentSetIndex)
  const setDetail = setPosition.warmup
    ? `Échauffement${setPosition.sideLabel ? ` · ${setPosition.sideLabel}` : ''}`
    : `Série ${setPosition.position} / ${setPosition.total}${setPosition.sideLabel ? ` · ${setPosition.sideLabel}` : ''}`
  // Un échauffement s'ajoute avant les séries de travail, tant qu'aucune
  // n'a été entamée (curseur sur un échauffement ou sur la 1re série de
  // travail) et que l'exercice n'est pas déjà terminé.
  const canAddWarmup =
    session.currentSetIndex <= firstWorkSetIndex && !session.completedExerciseIds.includes(entry.exerciseId)

  // Durée en secondes pour un exercice au temps, sinon répétitions par
  // demi (7,5) : arrondi au 0,5 le plus proche.
  function handleRepsChange(reps) {
    const value = isTimeBased ? reps : roundToHalf(reps)
    setData({
      ...data,
      sessions: updateSet(data.sessions, session.id, entry.exerciseId, session.currentSetIndex, { reps: value }, doneSetCount),
    })
  }

  // Dernière répétition faite à moitié : −0,5 sur CETTE série seulement
  // (pas propagé aux suivantes comme une saisie normale, voir updateSet).
  function handleHalfRepDown() {
    setData((current) => ({
      ...current,
      sessions: updateSingleSet(current.sessions, session.id, entry.exerciseId, session.currentSetIndex, {
        reps: Math.max(0, set.reps - 0.5),
      }),
    }))
  }

  function handleAddWarmup(exerciseId, values) {
    const targetExercise = data.exercises.find((e) => e.id === exerciseId)
    setData((current) => ({
      ...current,
      sessions: addWarmupSet(current.sessions, session.id, exerciseId, {
        ...values,
        unilateral: targetExercise?.unilateral ?? false,
      }),
    }))
  }

  function handleWeightChange(weight) {
    // Forme fonctionnelle : WeightField peut appeler onBarWeightChange puis
    // onChange dans le même geste (mode "par côté"), donc deux setData
    // synchrones coup sur coup. Avec un objet littéral, le second écraserait
    // le premier (les deux partent du même `data` figé) ; la forme
    // fonctionnelle applique chaque mise à jour sur le résultat de la
    // précédente.
    setData((current) => ({
      ...current,
      sessions: updateSet(current.sessions, session.id, entry.exerciseId, session.currentSetIndex, { weight }, doneSetCount),
    }))
  }

  function handleWeightModeChange(weightInputMode) {
    setData((current) => ({
      ...current,
      exercises: setExerciseWeightMode(current.exercises, entry.exerciseId, weightInputMode),
    }))
  }

  function handleBarWeightChange(barWeight) {
    setData((current) => ({
      ...current,
      exercises: setExerciseBarWeight(current.exercises, entry.exerciseId, barWeight),
    }))
  }

  function handleStepChange(weightStep) {
    setData((current) => ({
      ...current,
      exercises: setExerciseWeightStep(current.exercises, entry.exerciseId, weightStep),
    }))
  }

  function handlePulleyHeightChange(pulleyHeight) {
    setData((current) => ({
      ...current,
      exercises: setExercisePulleyHeight(current.exercises, entry.exerciseId, pulleyHeight),
    }))
  }

  function handlePulleyNotchChange(pulleyNotch) {
    setData((current) => ({
      ...current,
      exercises: setExercisePulleyNotch(current.exercises, entry.exerciseId, pulleyNotch),
    }))
  }

  function handleGripWidthChange(gripWidth) {
    setData((current) => ({
      ...current,
      exercises: setExerciseGripWidth(current.exercises, entry.exerciseId, gripWidth),
    }))
  }

  function handleValidate() {
    if (validating) return
    // Débloque l'audio pendant ce geste utilisateur, pour que l'alarme
    // puisse sonner plus tard sans interaction directe (voir lib/alarm.js).
    unlockAudio()
    vibrateSuccess()
    setValidating(true)
    setTimeout(() => {
      setData((current) => ({ ...current, sessions: validateCurrentSet(current.sessions, session.id) }))
      setValidating(false)
    }, VALIDATE_FEEDBACK_MS)
  }

  // Gainage & co : le chrono part de 0. Lancé pendant le repos, il clôt
  // d'abord ce repos (temps réellement pris enregistré, voir skipRest).
  function handleStartHold() {
    unlockAudio()
    setData((current) => {
      const currentSession = current.sessions.find((s) => s.id === session.id)
      const sessions = currentSession?.restStartedAt != null ? skipRest(current.sessions, session.id) : current.sessions
      return {
        ...current,
        sessions: updateSession(sessions, session.id, {
          hold: { exerciseId: entry.exerciseId, setIndex: session.currentSetIndex, startedAt: Date.now() },
        }),
      }
    })
  }

  // Arrêt : la durée tenue devient celle de la série (seulement celle-ci),
  // puis validation normale, qui lance le repos.
  function handleStopHold() {
    if (holdStartedAt == null) return
    setData((current) => {
      const seconds = Math.max(0, Math.round((Date.now() - holdStartedAt) / 1000))
      return {
        ...current,
        sessions: updateSession(
          updateSingleSet(current.sessions, session.id, entry.exerciseId, session.currentSetIndex, { reps: seconds }),
          session.id,
          { hold: null },
        ),
      }
    })
    handleValidate()
  }

  function handleSetCountChangeCurrent(count) {
    setData((current) => ({
      ...current,
      sessions: setSetCount(current.sessions, session.id, entry.exerciseId, Math.max(minSetCount, count), exercise?.unilateral),
    }))
  }

  function handleFinishExercise() {
    setData({ ...data, sessions: finishCurrentExerciseEarly(data.sessions, session.id) })
  }

  function handlePreviousSet() {
    setData({ ...data, sessions: goToPreviousSet(data.sessions, session.id) })
  }

  function handleGoToList() {
    setData({ ...data, sessions: goToExerciseList(data.sessions, session.id) })
  }

  function handleSkipRest() {
    setData({ ...data, sessions: skipRest(data.sessions, session.id) })
  }

  function handleAdjustRest(deltaSeconds) {
    setData({ ...data, sessions: adjustRestSeconds(data.sessions, session.id, deltaSeconds) })
  }

  function handleReorderEntries(fromIndex, toIndex) {
    setData({ ...data, sessions: reorderSessionEntries(data.sessions, session.id, fromIndex, toIndex) })
  }

  // L'exercice en cours (celui dont on attend la prochaine série) ne peut
  // pas être retiré ici : le retirer laisserait currentExerciseId pointer
  // sur rien, et il n'y a pas d'écran vers lequel retomber proprement dans
  // ce cas. Le réordonner reste possible (currentExerciseId ne dépend pas
  // de la position dans le tableau).
  function handleRemoveEntry(exerciseId) {
    if (exerciseId === session.currentExerciseId) return
    setData({ ...data, sessions: removeExerciseEntryFromSession(data.sessions, session.id, exerciseId) })
  }

  function handleAddExerciseEntry(name) {
    const { exercise: added, exercises } = getOrCreateExercise(data.exercises, name)
    const sessions = addExerciseEntryToSession(data.sessions, session.id, added)
    setData({ ...data, exercises, sessions })
  }

  // Édition d'une série précise depuis l'écran de modification (n'importe
  // quel exercice, n'importe quelle série) : updateSingleSet (contrairement
  // à updateSet utilisé par le déroulé guidé) ne touche que cette série,
  // pour ne jamais écraser des séries déjà faites avec des valeurs
  // différentes.
  function handleEditSetWeightChange(exerciseId, setIndex, weight) {
    setData((current) => ({
      ...current,
      sessions: updateSingleSet(current.sessions, session.id, exerciseId, setIndex, { weight }),
    }))
  }

  function handleEditSetRepsChange(exerciseId, setIndex, reps) {
    setData((current) => ({
      ...current,
      sessions: updateSingleSet(current.sessions, session.id, exerciseId, setIndex, { reps }),
    }))
  }

  function handleEditWeightModeChange(exerciseId, weightInputMode) {
    setData((current) => ({
      ...current,
      exercises: setExerciseWeightMode(current.exercises, exerciseId, weightInputMode),
    }))
  }

  function handleEditBarWeightChange(exerciseId, barWeight) {
    setData((current) => ({
      ...current,
      exercises: setExerciseBarWeight(current.exercises, exerciseId, barWeight),
    }))
  }

  function handleEditPulleyHeightChange(exerciseId, pulleyHeight) {
    setData((current) => ({
      ...current,
      exercises: setExercisePulleyHeight(current.exercises, exerciseId, pulleyHeight),
    }))
  }

  function handleEditPulleyNotchChange(exerciseId, pulleyNotch) {
    setData((current) => ({
      ...current,
      exercises: setExercisePulleyNotch(current.exercises, exerciseId, pulleyNotch),
    }))
  }

  function handleEditGripWidthChange(exerciseId, gripWidth) {
    setData((current) => ({
      ...current,
      exercises: setExerciseGripWidth(current.exercises, exerciseId, gripWidth),
    }))
  }

  // Bascule Unilatéral : met à jour le réglage mémorisé sur l'exercice ET
  // double/fusionne aussitôt les séries de CETTE séance (voir
  // domain/sessions.js#setEntryUnilateral) dans le même setData.
  function handleUnilateralChange(exerciseId, unilateral) {
    setData((current) => ({
      ...current,
      exercises: setExerciseUnilateral(current.exercises, exerciseId, unilateral),
      sessions: setEntryUnilateral(current.sessions, session.id, exerciseId, unilateral),
    }))
  }

  function handleAddSetToEntry(exerciseId) {
    const targetEntry = session.entries.find((e) => e.exerciseId === exerciseId)
    const targetExercise = data.exercises.find((e) => e.id === exerciseId)
    const lastSet = targetEntry.sets[targetEntry.sets.length - 1] ?? { weight: 0, reps: 0 }
    const { side: _side, warmup: _warmup, ...lastSetWithoutSide } = lastSet
    const newSets = targetExercise?.unilateral
      ? [{ ...lastSetWithoutSide, side: 'droit' }, { ...lastSetWithoutSide, side: 'gauche' }]
      : [lastSetWithoutSide]
    setData({ ...data, sessions: addSet(data.sessions, session.id, exerciseId, newSets) })
  }

  // Retirer une série de l'exercice en cours décalerait les index des
  // séries suivantes sans que currentSetIndex ne bouge en face : la série
  // qu'on croit être en train de faire ne serait plus la bonne au retour.
  // Ajouter une série (toujours en fin de liste) ne pose pas ce problème.
  function handleRemoveSetFromEntry(exerciseId, setIndex) {
    if (exerciseId === session.currentExerciseId) return
    setData({ ...data, sessions: removeSet(data.sessions, session.id, exerciseId, setIndex) })
  }

  function handleSetCountChange(exerciseId, count) {
    const targetExercise = data.exercises.find((e) => e.id === exerciseId)
    setData({
      ...data,
      sessions: setSetCount(data.sessions, session.id, exerciseId, Math.max(1, count), targetExercise?.unilateral),
    })
  }

  function handleDismissCompleteSuggestion() {
    setData((current) => ({
      ...current,
      sessions: updateSession(current.sessions, session.id, { completeSuggestionDismissed: true }),
    }))
  }

  function handleAcceptChargeSuggestion(weight) {
    setData((current) => {
      const sessions = updateSet(current.sessions, session.id, entry.exerciseId, firstWorkSetIndex, { weight })
      return { ...current, sessions: markChargeSuggestionResolved(sessions, session.id, entry.exerciseId) }
    })
  }

  function handleDeclineChargeSuggestion() {
    setData((current) => ({
      ...current,
      sessions: markChargeSuggestionResolved(current.sessions, session.id, entry.exerciseId),
    }))
  }

  // Deux actions différentes, deux signes différents (avant : deux "←").
  const navButtons = (
    <div className="exercise-active__nav">
      <button id="tip-exercise-flow" type="button" className="back-link" onClick={handleGoToList}>
        ☰ Tous les exercices
      </button>
      {session.currentSetIndex > 0 && (
        <button type="button" className="back-link" onClick={handlePreviousSet}>
          ↺ Série précédente
        </button>
      )}
    </div>
  )

  // Modification de la séance pendant le repos : même écran/mêmes actions
  // que celui de préparation (réordonner, ajouter, retirer un exercice,
  // éditer poids/répétitions de n'importe quelle série), mais le chrono
  // continue de tourner en vrai (même hook useRestTimer, juste affiché en
  // mini format dans un coin) : ni la phase ni currentExerciseId/
  // currentSetIndex ne bougent tant qu'on ne valide pas de série, donc rien
  // de la série en cours ne se perd en repassant par cet écran. Retirer un
  // exercice ou une série de l'EXERCICE EN COURS reste bloqué (voir
  // handleRemoveEntry/handleRemoveSetFromEntry) : ça décalerait les index
  // sans que currentExerciseId/currentSetIndex ne suivent. Vérifié AVANT le
  // rest-page ci-dessous : sinon, tant que le repos est actif, ce dernier
  // reprendrait toujours la main et cet écran ne serait jamais atteignable.
  if (editingSession) {
    return (
      <div className="page">
        <MiniRestTimer timer={timer} />
        <h1>Modifier ma séance</h1>

        {/* Dupliqué en haut (voir aussi le même bouton en bas) : la liste
            d'exercices/séries à modifier peut être longue, ce bouton doit
            rester atteignable sans avoir à tout faire défiler. Reste un
            simple retour d'état local (setEditingSession(false)), pas une
            navigation — le repos ou l'exercice en cours n'ont jamais bougé
            pendant l'édition. */}
        <div className="edit-session__return edit-session__return--top">
          <BigButton onClick={() => setEditingSession(false)}>
            {timer && !timer.isOvershoot ? 'Retour au repos' : 'Revenir à mon exercice'}
          </BigButton>
        </div>

        <DraggableList
          className="prep-exercise-list"
          items={session.entries}
          getKey={(sessionEntry) => sessionEntry.exerciseId}
          onReorder={handleReorderEntries}
          renderItem={(sessionEntry, index, { titleProps, isCollapsed }) => {
            const isCurrentExercise = sessionEntry.exerciseId === session.currentExerciseId
            const entryExercise = data.exercises.find((e) => e.id === sessionEntry.exerciseId)
            // Déplacement en cours (appui long sur un titre, voir
            // DraggableList) : titres seuls.
            if (isCollapsed) {
              return (
                <div className="prep-exercise prep-exercise--collapsed">
                  <span className="prep-exercise__name" {...titleProps}>
                    {sessionEntry.exerciseName}
                  </span>
                </div>
              )
            }
            return (
              <div className="prep-exercise">
                <div className="prep-exercise__header">
                  <span className="prep-exercise__name" {...titleProps}>
                    {sessionEntry.exerciseName}
                  </span>
                  <button
                    type="button"
                    className="prep-exercise__remove"
                    onClick={() => handleRemoveEntry(sessionEntry.exerciseId)}
                    disabled={isCurrentExercise}
                    aria-label="Retirer de cette séance"
                    title={isCurrentExercise ? "Exercice en cours, ne peut pas être retiré maintenant" : undefined}
                  >
                    ✕
                  </button>
                </div>

                <div className="prep-exercise__set-controls">
                  <label className="prep-exercise__set-count">
                    <span>Nombre de séries</span>
                    <StepperField
                      value={getDisplayedSetCount(sessionEntry.sets, entryExercise?.unilateral)}
                      onChange={(count) => handleSetCountChange(sessionEntry.exerciseId, count)}
                      step={1}
                      min={1}
                      disabled={isCurrentExercise}
                      aria-label="Nombre de séries"
                    />
                  </label>
                  <label className="prep-exercise__unilateral">
                    <input
                      type="checkbox"
                      checked={entryExercise?.unilateral ?? false}
                      disabled={isCurrentExercise}
                      onChange={(e) => handleUnilateralChange(sessionEntry.exerciseId, e.target.checked)}
                    />
                    Unilatéral (droit/gauche)
                  </label>
                </div>

                <ExerciseSettings
                  exercise={entryExercise}
                  onModeChange={(mode) => handleEditWeightModeChange(sessionEntry.exerciseId, mode)}
                  onPulleyHeightChange={(height) => handleEditPulleyHeightChange(sessionEntry.exerciseId, height)}
                  onPulleyNotchChange={(notch) => handleEditPulleyNotchChange(sessionEntry.exerciseId, notch)}
                  onGripWidthChange={(width) => handleEditGripWidthChange(sessionEntry.exerciseId, width)}
                />
                <SetRowHeader exercise={entryExercise} />
                {sessionEntry.sets.map((set, setIndex) => (
                  <SetRow
                    key={setIndex}
                    index={setIndex}
                    label={getSetLabel(sessionEntry.sets, setIndex)}
                    warmup={isWarmupSet(set)}
                    weight={set.weight}
                    reps={set.reps}
                    side={set.side}
                    exercise={entryExercise}
                    onChangeWeight={(weight) => handleEditSetWeightChange(sessionEntry.exerciseId, setIndex, weight)}
                    onChangeReps={(reps) => handleEditSetRepsChange(sessionEntry.exerciseId, setIndex, reps)}
                    onChangeBarWeight={(barWeight) => handleEditBarWeightChange(sessionEntry.exerciseId, barWeight)}
                    onRemove={() => handleRemoveSetFromEntry(sessionEntry.exerciseId, setIndex)}
                    removeDisabled={isCurrentExercise || set.side != null}
                  />
                ))}

                <button type="button" className="add-set-button" onClick={() => handleAddSetToEntry(sessionEntry.exerciseId)}>
                  + Ajouter une série
                </button>
                {/* Échauffement : seulement pour un exercice pas encore
                    entamé (il s'insère avant les séries de travail). */}
                {!isCurrentExercise && !(sessionEntry.doneSetCount > 0) && (
                  <WarmupAdder
                    entry={sessionEntry}
                    exercise={entryExercise}
                    onAdd={(values) => handleAddWarmup(sessionEntry.exerciseId, values)}
                  />
                )}
              </div>
            )
          }}
        />

        <ExercisePicker exercises={data.exercises} suggestedIds={suggestedIds} onAdd={handleAddExerciseEntry} />

        <BigButton onClick={() => setEditingSession(false)}>
          {timer && !timer.isOvershoot ? 'Retour au repos' : 'Revenir à mon exercice'}
        </BigButton>
      </div>
    )
  }

  // Correction d'une série déjà faite : écran à part, sans la saisie ni le
  // bouton de la série en cours. Avant, on corrigeait au-dessus de ces
  // champs et "Valider" validait la série EN COURS : l'exercice avançait au
  // lieu d'enregistrer la correction. Ici, chaque modification est
  // enregistrée aussitôt (DoneSetsEditor) et "Valider la correction" ne
  // fait que revenir à l'écran précédent : ni progression ni repos touchés.
  if (correcting) {
    return (
      <div className="page">
        {timer && (
          <MiniRestTimer
            timer={timer}
            onAdjust={handleAdjustRest}
            onSkip={handleSkipRest}
            onExpand={() => setSetsEditorFor(null)}
          />
        )}
        <h1>Corriger</h1>
        <p className="last-performance">{entry.exerciseName}</p>
        <DoneSetsEditor
          sessionId={session.id}
          entry={entry}
          exercise={exercise}
          doneCount={doneSetCount}
          onlyDone
          setData={setData}
        />
        <div className="exercise-active__validate-bar">
          <BigButton onClick={() => setSetsEditorFor(null)}>Valider la correction</BigButton>
        </div>
      </div>
    )
  }

  // Pendant le repos (décompte encore en cours, pas le dépassement une fois
  // à zéro), le chrono doit rester l'élément dominant de l'écran EN TAILLE
  // (police, voir CSS) : on masque le reste de l'écran actif (tableau,
  // saisie) plutôt que de le faire cohabiter. L'image du prochain exercice
  // est volontairement grande et non recadrée (contrairement à
  // ExerciseThumbnail utilisée dans le sélecteur) : elle prend l'espace
  // disponible autour du chrono, quitte à rendre l'écran plus grand que la
  // fenêtre (défilement), mais ne réduit jamais la taille du chrono
  // lui-même. Dès le dépassement, l'écran normal revient pour permettre
  // d'enchaîner sur la série suivante.
  // Avant un exercice au temps, le repos compte vers le haut et reste à
  // l'écran jusqu'à ce qu'on relance l'exercice (pas de bascule au
  // dépassement).
  const countUpRest = isTimeBased
  if (timer && (!timer.isOvershoot || countUpRest) && !restCompact) {
    const restImage = (
      <button
        type="button"
        className="rest-page__next-image-trigger"
        onClick={() => setRestImageOpen(true)}
        aria-label="Agrandir l'image de l'exercice"
      >
        <ExerciseImage key={entry.exerciseName} name={entry.exerciseName} className="rest-page__next-image" />
      </button>
    )
    // Quiz ouvert pour ce repos seulement : il se referme avec lui. L'image lui
    // laisse la place, pour garder le chrono et la question à l'écran.
    const quizOpen = quizOpenFor === session.restStartedAt && isFeatureOn(data, 'quiz')
    return (
      <div className="page rest-page">
        {navButtons}
        <ExerciseProgressBar session={session} />
        {/* Wrapper dédié (voir .rest-page__body dans styles/global.css) : en
            portrait, colonne qui occupe l'espace restant exactement comme
            avant (le chrono y grandit toujours seul) ; en paysage, une media
            query le passe en ligne (image à côté du chrono plutôt
            qu'au-dessus) pour tenir dans la faible hauteur disponible. */}
        <div className="rest-page__body">
          <div className="rest-page__next">
            {!quizOpen && restImage}
            {/* "Prochain exercice" seulement si on change vraiment
                d'exercice : sinon c'est la série suivante du même. */}
            <p className="rest-page__next-label">{doneSetCount > 0 ? 'Série suivante' : 'Prochain exercice'}</p>
            <h2 className="rest-page__next-name">{entry.exerciseName}</h2>
            <GripPicker session={session} entry={entry} setData={setData} />
            <SidePicker session={session} entry={entry} setData={setData} />
            <PulleyGuide exercise={exercise} onNotchChange={handlePulleyNotchChange} />
          </div>
          <RestBanner timer={timer} onAdjust={handleAdjustRest} nextLastPerformance={lastSummary} countUp={countUpRest} />
          <TestFeature id="quiz">
            <RestQuiz
              key={`${session.restStartedAt}-${entry.exerciseId}`}
              session={session}
              entry={entry}
              open={quizOpen}
              onOpenChange={(open) => setQuizOpenFor(open ? session.restStartedAt : null)}
            />
          </TestFeature>
          {isTimeBased && <HoldTargetPicker session={session} entry={entry} setData={setData} seconds={set.reps} />}
        </div>
        {restImageOpen && <ExerciseImageOverlay name={entry.exerciseName} onClose={() => setRestImageOpen(false)} />}
        <TourStep
          id="rest-adjust"
          selector=".rest-timer"
          text="Ajuste le repos en direct avec +15s/-15s, ou un temps personnalisé juste en dessous. Une alarme sonne à la fin."
        />
        <TourStep
          id="rest-screen-lock-warning"
          selector=".rest-timer"
          text="Pour être sûr d'entendre l'alarme, évite de verrouiller l'écran manuellement pendant le repos : le son n'est pas garanti écran verrouillé."
        />
        <p className="rest-page__set-detail">{setDetail}</p>

        {correctableSetIndexes.length > 0 && (
          <div className="rest-page__done-sets">
            <p className="rest-page__done-sets-title">Une erreur ? Touche une série pour la corriger</p>
            {correctableSetIndexes.map((i) => (
              <button
                key={i}
                type="button"
                className="rest-page__done-set"
                onClick={() => setSetsEditorFor(editorKey)}
              >
                {getSetLabel(entry.sets, i)} · {formatSet(entry.sets[i], entry.exerciseName)}
              </button>
            ))}
          </div>
        )}
        <button type="button" className="rest-page__skip" onClick={() => setEditingSession(true)}>
          Modifier ma séance
        </button>
        {/* Action la plus fréquente pendant le repos : un vrai bouton large
            en bas, à portée de pouce (avant : petit lien souligné). */}
        <div className="rest-page__skip-bar">
          {countUpRest ? (
            <BigButton onClick={handleStartHold}>▶ Démarrer {entry.exerciseName.toLowerCase()}</BigButton>
          ) : (
            <BigButton variant="secondary" onClick={handleSkipRest}>
              Passer le repos
            </BigButton>
          )}
        </div>
      </div>
    )
  }

  // Carte "Compléter ta séance" : seulement sur le dernier exercice non
  // terminé, tant qu'elle n'a pas été masquée pour cette séance.
  const completeSuggestion =
    !session.completeSuggestionDismissed && isLastRemainingExercise(session)
      ? suggestExerciseToComplete(session, data.sessions, data.templates, data.exercises, undefined, getActiveGym(data))
      : null

  return (
    <div className="page">
      {restCompact && (
        <MiniRestTimer
          timer={timer}
          onAdjust={handleAdjustRest}
          onSkip={handleSkipRest}
          onExpand={() => setRestView({ key: restKey, mode: 'big' })}
        />
      )}
      {navButtons}
      <TourStep
        id="exercise-flow"
        selector="#tip-exercise-flow"
        text="Chaque série validée enchaîne automatiquement sur la suivante. Reviens à la liste à tout moment ici."
      />

      <ExerciseProgressBar session={session} />

      {!restCompact && <RestBanner timer={timer} onAdjust={handleAdjustRest} nextLastPerformance={lastSummary} />}

      <div className="exercise-active__title-row">
        <h1>
          {entry.exerciseName}
          {!isExerciseAvailable(entry.exerciseName, getActiveGym(data)) && (
            <span className="gym-missing-tag">pas dans ta salle</span>
          )}
        </h1>
        <button type="button" className="exercise-active__replace" onClick={() => setReplaceOpen(true)} disabled={validating}>
          Remplacer
        </button>
      </div>
      <GripPicker session={session} entry={entry} setData={setData} disabled={validating || holdStartedAt != null} />
      <SidePicker session={session} entry={entry} setData={setData} disabled={validating || holdStartedAt != null} />
      {isTimeBased && !isCorrection && holdStartedAt == null && (
        <HoldTargetPicker session={session} entry={entry} setData={setData} seconds={set.reps} disabled={validating} />
      )}
      {replaceOpen && (
        <ReplaceExerciseSheet
          session={session}
          entry={entry}
          data={data}
          setData={setData}
          onClose={() => setReplaceOpen(false)}
        />
      )}
      <p className={`session-date${isWarmup ? ' session-date--warmup' : ''}`}>{setDetail}</p>

      {/* Deux colonnes en paysage (voir .exercise-active__layout) : rappel
          et tableau à gauche, saisie et validation à droite, visibles sans
          défiler. En portrait, simple empilement comme avant. */}
      <div className="exercise-active__layout">
        <div className="exercise-active__info">
          {!last && <p className="last-performance last-performance--empty">Première fois sur cet exercice</p>}
          <PulleyGuide exercise={exercise} onNotchChange={handlePulleyNotchChange} />

          {restCompact ? (
            // Toutes les séries de l'exercice, celles déjà faites modifiables
            // (voir DoneSetsEditor) : pendant un repos compact, ou ouvert à la
            // main ("Corriger une série faite").
            <DoneSetsEditor
              sessionId={session.id}
              entry={entry}
              exercise={exercise}
              doneCount={doneSetCount}
              currentSetIndex={session.currentSetIndex}
              setData={setData}
            />
          ) : (
            <SetComparisonTable entry={entry} last={last} currentSetIndex={session.currentSetIndex} />
          )}

          <ExerciseImageViewer key={entry.exerciseName} name={entry.exerciseName} />
        </div>
        <div className="exercise-active__input">
          {chargeSuggestion && (
            <ChargeSuggestionCard
              key={entry.exerciseId}
              suggestion={chargeSuggestion}
              onAccept={handleAcceptChargeSuggestion}
              onDecline={handleDeclineChargeSuggestion}
            />
          )}


          <div
            className={`exercise-active__fields${validating ? ' exercise-active__fields--validated' : ''}${
              isTimeBased ? ' exercise-active__fields--time' : ''
            }`}
          >
            {validating && <span className="exercise-active__check">✓</span>}
            {validating && <Confetti />}

            <label className="exercise-active__field">
              <span>{isTimeBased ? 'Durée' : 'Répétitions'}</span>
              {isTimeBased ? (
                <>
                  <HoldTimer startedAt={holdStartedAt} targetSeconds={set.reps} />
                  {/* Saisie à la main : corriger une durée, ou en noter une
                      chronométrée ailleurs. */}
                  {holdStartedAt == null && (
                    <details className="hold-timer__manual">
                      <summary>Saisir la durée à la main</summary>
                      <DurationField
                        // Voir le commentaire d'origine : ExerciseView ne se
                        // démonte jamais entre deux séries, la key remet le
                        // champ à zéro à chaque nouvelle série.
                        key={`${session.id}-${entry.exerciseId}-${session.currentSetIndex}`}
                        className="exercise-active__input"
                        value={set.reps}
                        onChange={handleRepsChange}
                        disabled={validating}
                        withTimer={false}
                        aria-label="Durée"
                      />
                      <button type="button" className="add-set-button" onClick={handleValidate} disabled={validating}>
                        Valider cette durée
                      </button>
                    </details>
                  )}
                </>
              ) : (
                <>
                  <StepperField
                    className="exercise-active__input"
                    value={set.reps}
                    onChange={handleRepsChange}
                    step={1}
                    decimal
                    normalize={roundToHalf}
                    format={formatDecimal}
                    disabled={validating}
                    aria-label="Répétitions"
                  />
                  <button
                    type="button"
                    className="exercise-active__half-rep"
                    onClick={handleHalfRepDown}
                    disabled={validating}
                    aria-label="Retirer une demi-répétition (dernière répétition faite à moitié)"
                title="Dernière répétition faite à moitié"
                  >
                    −½ rép
                  </button>
                </>
              )}
            </label>
            <label className="exercise-active__field">
              {/* En mode "par côté", WeightField affiche déjà ses propres
                  libellés (Barre / Par côté) : garder ce "Poids (kg)" en plus
                  ajouterait une ligne de texte que le champ Répétitions n'a
                  pas, décalant les deux champs verticalement l'un par rapport
                  à l'autre. */}
              {(exercise?.weightInputMode ?? 'total') !== 'perSide' && (
                <span>{isBodyweightExercise(entry.exerciseName) ? 'Lest (kg, 0 = PDC)' : 'Poids (kg)'}</span>
              )}
              <WeightField
                className="exercise-active__input"
                exercise={exercise}
                value={set.weight}
                onChange={handleWeightChange}
                onModeChange={handleWeightModeChange}
                onBarWeightChange={handleBarWeightChange}
                onStepChange={handleStepChange}
                onPulleyHeightChange={handlePulleyHeightChange}
                onGripWidthChange={handleGripWidthChange}
                stepper
                aria-label="Poids en kg"
              />
            </label>
          </div>

          <TourStep
            id="exercise-input"
            selector=".weight-field__mode-toggle"
            text={'Poids et répétitions se règlent avec les boutons +/-. "Saisir par côté" pour un haltère par bras.'}
          />

          {/* Collé en bas de l'écran (au-dessus de la barre de navigation) :
              validable sans avoir à faire défiler. */}
          <div className="exercise-active__validate-bar">
            {isTimeBased && !isCorrection ? (
              holdStartedAt != null ? (
                <BigButton onClick={handleStopHold} disabled={validating}>
                  ■ Stop et valider
                </BigButton>
              ) : (
                <BigButton onClick={handleStartHold} disabled={validating}>
                  {validating ? 'Série validée ✓' : '▶ Démarrer'}
                </BigButton>
              )
            ) : (
              <BigButton onClick={handleValidate} disabled={validating}>
                {validating
                  ? 'Série validée ✓'
                  : isCorrection
                    ? 'Valider la correction'
                    : isWarmup
                      ? "Valider l'échauffement"
                      : 'Valider la série'}
              </BigButton>
            )}
          </div>

          {/* Une série de plus ou de moins sans quitter l'exercice. */}
          <div className="exercise-active__set-count">
            <span>Séries</span>
            <StepperField
              value={displayedSetCount}
              onChange={handleSetCountChangeCurrent}
              step={1}
              min={minSetCount}
              aria-label="Nombre de séries de cet exercice"
            />
          </div>

          {!restCompact && correctableSetIndexes.length > 0 && (
            <button type="button" className="add-set-button" onClick={() => setSetsEditorFor(editorKey)}>
              ✎ Corriger une série faite
            </button>
          )}

          {canAddWarmup && (
            <WarmupAdder
              key={entry.exerciseId}
              entry={entry}
              exercise={exercise}
              onAdd={(values) => handleAddWarmup(entry.exerciseId, values)}
              disabled={validating}
            />
          )}

          {session.currentSetIndex > 0 && (
            <BigButton variant="secondary" onClick={handleFinishExercise} disabled={validating}>
              Terminer cet exercice
            </BigButton>
          )}

        </div>
      </div>

      {completeSuggestion && (
        <CompleteSessionCard
          suggestion={completeSuggestion}
          exercises={data.exercises}
          suggestedIds={suggestedIds}
          onAdd={handleAddExerciseEntry}
          onDismiss={handleDismissCompleteSuggestion}
        />
      )}
    </div>
  )
}
