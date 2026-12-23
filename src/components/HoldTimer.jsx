import { useEffect, useRef } from 'react'
import { useNow } from '../hooks/useNow.js'
import { playSingleBeep } from '../lib/alarm.js'
import { formatCount } from '../lib/formatClock.js'

// Chrono des exercices au temps (gainage, planche...) : part de 0 et monte
// (1, 2, 3...) à partir de `startedAt` (ms, mémorisé sur la séance, voir
// ExerciseView.jsx#handleStartHold), au lieu de repartir de la durée déjà
// saisie. Arrêté : affiche l'objectif de la série.
export function HoldTimer({ startedAt, targetSeconds }) {
  const now = useNow(250)
  const running = startedAt != null
  const elapsedSeconds = running ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0

  // Un bip à l'objectif : en gainage, on ne regarde pas l'écran. Pas de bip en
  // retard (écran rouvert bien après).
  const beepedFor = useRef(null)
  const reached = running && targetSeconds > 0 && elapsedSeconds >= targetSeconds && elapsedSeconds <= targetSeconds + 1
  useEffect(() => {
    if (!reached || beepedFor.current === startedAt) return
    beepedFor.current = startedAt
    playSingleBeep()
  }, [reached, startedAt])

  return (
    <div className={`hold-timer${running ? ' hold-timer--running' : ''}`}>
      <span className="hold-timer__value">{running ? formatCount(elapsedSeconds) : '0'}</span>
      <span className="hold-timer__target">
        {targetSeconds > 0 ? `Objectif : ${formatCount(targetSeconds)} s` : 'Pas encore d\'objectif'}
      </span>
    </div>
  )
}
