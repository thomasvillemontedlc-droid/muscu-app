import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { buildSessionSummary, getCompletionProgress, getSessionStats, getTrendFromDiff } from '../../domain/sessionSummary.js'
import { getMuscleIntensities, getMuscleVolumes } from '../../domain/muscleHeatmap.js'
import { getPrimaryMusclesWorked, getStretchSuggestions } from '../../domain/stretches.js'
import { formatSet } from '../../lib/formatSet.js'
import { formatDecimal } from '../../lib/formatNumber.js'
import { formatDuration } from '../../lib/formatDuration.js'
import { FeelingPicker, getFeelingLabel } from '../../components/FeelingPicker.jsx'
import { setEntryFeeling } from '../../domain/sessions.js'
import { TrendDot } from '../../components/TrendDot.jsx'
import { BodyHeatmap, BodyHeatmapLegend } from '../../components/BodyHeatmap.jsx'
import { BigButton } from '../../components/BigButton.jsx'
import { RoutineRunner } from '../../components/RoutineRunner.jsx'
import { SessionReward } from '../../components/SessionReward.jsx'
import { SessionForm } from '../../components/FormPicker.jsx'
import { TestFeature } from '../../components/TestFeature.jsx'
import { TourStep } from '../../components/TourStep.jsx'

function formatRest(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  if (minutes === 0) return `${seconds}s`
  if (seconds === 0) return `${minutes}min`
  return `${minutes}min${String(seconds).padStart(2, '0')}`
}

export function FinishedView({ session, data, setData }) {
  const navigate = useNavigate()
  const [runningStretches, setRunningStretches] = useState(false)
  // Ressenti du dernier exercice : valider sa dernière série mène
  // directement ici, sans passer par la liste où se trouve FeelingPicker
  // (PickExerciseView.jsx). Demandé tant qu'il n'a pas de feeling ; une fois
  // touché, la carte reste ouverte (pour la note libre) jusqu'à "OK".
  const lastExerciseId = session.completedExerciseIds?.at(-1)
  const lastEntry = session.entries.find((e) => e.exerciseId === lastExerciseId)
  const [feelingOpen, setFeelingOpen] = useState(lastEntry != null && lastEntry.feeling == null)
  const summary = buildSessionSummary(data.sessions, session)
  const completionProgress = getCompletionProgress(data.sessions, session)
  const stats = getSessionStats(session)
  const intensities = getMuscleIntensities(getMuscleVolumes(session))
  const duration = formatDuration(stats.durationMs)
  const stretches = getStretchSuggestions(getPrimaryMusclesWorked(session))

  if (runningStretches) {
    return (
      <RoutineRunner
        title="Étirements"
        startLabel="Lancer les étirements"
        hint="Suggestions générales, pas un programme de récupération personnalisé."
        initialItems={stretches.map((s) => ({
          id: s.id,
          muscleLabel: s.muscleLabel,
          name: s.name,
          durationSeconds: s.holdSeconds,
          sides: s.sides,
        }))}
        skipLabel="Passer les étirements"
        onDone={() => setRunningStretches(false)}
        finishLabel="Voir mes progrès"
        onFinish={() => navigate('/progress')}
      />
    )
  }

  function handleLastFeelingChange(feeling) {
    setData((current) => ({
      ...current,
      sessions: setEntryFeeling(current.sessions, session.id, lastEntry.exerciseId, feeling),
    }))
  }

  // "Passer" enregistre un ressenti vide : ne plus le redemander si on
  // revient sur cet écran.
  function handleSkipLastFeeling() {
    handleLastFeelingChange({ value: null, note: '' })
    setFeelingOpen(false)
  }

  return (
    <div className="page">
      <h1>Séance terminée 🎉</h1>
      <p className="last-performance">{session.templateName}</p>

      <TestFeature id="game">
        <SessionReward data={data} session={session} />
      </TestFeature>

      {feelingOpen && lastEntry && (
        <section className="last-feeling">
          <p className="last-feeling__title">Comment s'est passé {lastEntry.exerciseName} ?</p>
          <FeelingPicker feeling={lastEntry.feeling} onChange={handleLastFeelingChange} />
          {lastEntry.feeling == null ? (
            <button type="button" className="last-feeling__skip" onClick={handleSkipLastFeeling}>
              Passer
            </button>
          ) : (
            <button type="button" className="last-feeling__skip" onClick={() => setFeelingOpen(false)}>
              OK
            </button>
          )}
        </section>
      )}

      <TestFeature id="coach">
        <SessionForm session={session} data={data} setData={setData} />
      </TestFeature>

      <BodyHeatmap intensities={intensities} />
      <BodyHeatmapLegend intensities={intensities} />

      <ul className="session-stats">
        {duration && <li>Durée : {duration}</li>}
        <li>{stats.totalSets} séries</li>
        <li>{formatDecimal(stats.totalReps)} répétitions</li>
      </ul>

      {completionProgress && <p className="session-summary__completion">{completionProgress.message}</p>}

      {summary.length === 0 ? (
        <p className="empty-state">Aucun exercice complété.</p>
      ) : (
        <ul className="session-summary">
          {summary.map((item) => (
            <li
              key={item.exerciseId}
              className={`session-summary__item${item.bestProgress ? ' session-summary__item--best' : ''}`}
            >
              <div className="session-summary__header">
                <TrendDot trend={item.trend} />
                <span className="session-summary__name">{item.exerciseName}</span>
                {item.bestProgress && <span className="session-summary__best-badge">🏆 Meilleure progression</span>}
              </div>

              <ul className="session-summary__sets">
                {item.sets.map((s, i) => (
                  <li key={i}>
                    <span>{formatSet(s, item.exerciseName)}</span>
                    {s.restTakenSeconds != null && (
                      <span className="session-summary__rest">Repos {formatRest(s.restTakenSeconds)}</span>
                    )}
                  </li>
                ))}
              </ul>

              {item.progressKg != null ? (
                <p className={`session-summary__progress volume-diff--${getTrendFromDiff(item.progressKg)}`}>
                  {item.progressKg > 0 ? '+' : ''}
                  {item.progressKg}
                  {item.progressUnit}
                  {item.progressPercent != null
                    ? ` (${item.progressKg > 0 ? '+' : ''}${item.progressPercent}%)`
                    : ''}{' '}
                  vs dernière fois
                </p>
              ) : (
                <p className="session-summary__progress session-summary__progress--muted">
                  Première fois sur cet exercice
                </p>
              )}

              {item.feeling && (item.feeling.value || item.feeling.note) && (
                <p className="session-summary__feeling">
                  {getFeelingLabel(item.feeling.value)}
                  {item.feeling.note ? ` — ${item.feeling.note}` : ''}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      {stretches.length > 0 && (
        <section className="stretch-suggestions">
          <h2>Étirements suggérés</h2>
          <p className="stretch-suggestions__hint">
            Suggestions générales, pas un programme de récupération personnalisé.
          </p>
          <ul>
            {stretches.map((stretch) => (
              <li key={stretch.id}>
                <span className="stretch-suggestions__muscle">{stretch.muscleLabel}</span>
                <span>{stretch.name}</span>
                <span className="stretch-suggestions__hold">{stretch.holdSeconds}s</span>
              </li>
            ))}
          </ul>
          <BigButton variant="secondary" onClick={() => setRunningStretches(true)}>
            Lancer les étirements
          </BigButton>

          <TourStep
            id="stretches"
            selector=".stretch-suggestions"
            text="Des étirements adaptés aux muscles travaillés te sont proposés à chaque fin de séance."
          />
        </section>
      )}

      <BigButton onClick={() => navigate('/progress')}>Voir ma progression</BigButton>
    </div>
  )
}
