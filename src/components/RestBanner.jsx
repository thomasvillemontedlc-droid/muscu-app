import { useState } from 'react'
import { formatClock, formatCount } from '../lib/formatClock.js'
import { NumberField } from './NumberField.jsx'

const DEFAULT_CUSTOM_SECONDS = 5

// Affiche le chrono de repos en cours, si actif. N'affiche rien avant la
// toute première série de la séance (aucun repos à décompter).
// `onAdjust` (+15s/-15s, ou le montant personnalisé ci-dessous) modifie le
// temps restant sans réinitialiser le chrono (voir
// domain/sessionRunner.js#adjustRestSeconds) ; reste utilisable pendant le
// dépassement, où il peut d'ailleurs faire revenir le décompte au-dessus de
// zéro. `nextLastPerformance` (optionnel) : résumé de la dernière
// performance du prochain exercice (lib/formatSet.js#formatPerformanceSummary),
// précédé de son nom si `nextExerciseName` est fourni.
// `countUp` : avant un exercice au temps (gainage...), le repos s'affiche
// comme un chrono qui monte (1, 2, 3...) jusqu'à ce qu'on relance l'exercice,
// sans réglages +/- ; le bip sonne quand même à la durée de repos prévue.
export function RestBanner({ timer, onAdjust, nextExerciseName, nextLastPerformance, countUp = false }) {
  // État purement local à ce bandeau (la valeur tapée, pas le repos
  // lui-même) : pas besoin de le faire vivre dans la séance, il repart à sa
  // valeur par défaut à chaque nouveau montage du composant.
  const [customSeconds, setCustomSeconds] = useState(DEFAULT_CUSTOM_SECONDS)

  if (!timer) return null

  if (countUp) {
    return (
      <div className="rest-timer rest-timer--count-up">
        <span className="rest-timer__label">Repos</span>
        <span className="rest-timer__clock">{formatCount(Math.floor(timer.elapsedMs / 1000))}</span>
        <p className="rest-timer__count-up-hint">Bip à {formatClock(timer.restSeconds * 1000)}</p>
        <AudioHint ready={timer.audioReady} />
      </div>
    )
  }

  function handleCustomSecondsChange(value) {
    // Au moins 1s : un montant à 0 ou négatif rendrait les boutons +/-
    // personnalisés incohérents avec leur propre signe.
    setCustomSeconds(Math.max(1, Math.round(value)))
  }

  return (
    <div className={timer.isOvershoot ? 'rest-timer rest-timer--overshoot' : 'rest-timer'}>
      <div className="rest-timer__row">
        <button
          type="button"
          className="rest-timer__adjust"
          onClick={() => onAdjust(-15)}
          aria-label="Retirer 15 secondes au repos"
        >
          −15s
        </button>
        {/* Grossit à chacune des 3 dernières secondes (en phase avec les
            bips de décompte, voir hooks/useRestTimer.js). */}
        <span
          className={`rest-timer__clock${timer.countdownSecond ? ` rest-timer__clock--countdown-${timer.countdownSecond}` : ''}`}
        >
          {timer.isOvershoot ? `+${formatClock(timer.overshootMs)}` : formatClock(timer.remainingMs)}
        </span>
        <button
          type="button"
          className="rest-timer__adjust"
          onClick={() => onAdjust(15)}
          aria-label="Ajouter 15 secondes au repos"
        >
          +15s
        </button>
      </div>

      {/* Repos fini pendant que l'app était en arrière-plan : l'alarme
          vient de sonner au retour, on dit depuis combien de temps. */}
      {timer.endedWhileAway && (
        <p className="rest-timer__ended-away" role="status">
          Repos terminé depuis {formatClock(timer.overshootMs)}
        </p>
      )}

      {/* Audio suspendu/interrompu (retour dans l'app sur iOS...) : le
          décompte et l'alarme ne sonneraient pas. N'importe quel toucher le
          réactive (lib/alarm.js#installAudioUnlockListeners) ; disparaît dès
          que le son est de nouveau disponible. */}
      <AudioHint ready={timer.audioReady} />

      {/* Ajustement libre du repos, en plus des ±15s : sans libellé,
          impossible de deviner à quoi servait ce champ. */}
      <div className="rest-timer__custom">
        <span className="rest-timer__custom-label">Ajuster de</span>
        <button
          type="button"
          className="rest-timer__custom-button"
          onClick={() => onAdjust(-customSeconds)}
          aria-label={`Retirer ${customSeconds} secondes au repos`}
        >
          −
        </button>
        <NumberField
          className="rest-timer__custom-input"
          value={customSeconds}
          onChange={handleCustomSecondsChange}
          aria-label="Nombre de secondes personnalisé"
        />
        <span className="rest-timer__custom-unit">s</span>
        <button
          type="button"
          className="rest-timer__custom-button"
          onClick={() => onAdjust(customSeconds)}
          aria-label={`Ajouter ${customSeconds} secondes au repos`}
        >
          +
        </button>
      </div>

      {nextLastPerformance && (
        <p className="rest-timer__next-last">
          {nextExerciseName && <span className="rest-timer__next-name">{nextExerciseName}</span>}
          La dernière fois : {nextLastPerformance}
        </p>
      )}
    </div>
  )
}

// Le toucher qui réactive le son est souvent un appui sur un bouton. Si le
// message disparaissait à ce moment-là, l'écran remonterait sous le doigt et
// l'appui tomberait à côté : il s'efface donc en gardant sa place.
function AudioHint({ ready }) {
  const [wasLocked, setWasLocked] = useState(!ready)
  if (!ready && !wasLocked) setWasLocked(true)
  if (ready && !wasLocked) return null
  return (
    <p className="rest-timer__audio-locked" role="status" style={ready ? { visibility: 'hidden' } : undefined}>
      🔇 Touche l'écran pour réactiver le son
    </p>
  )
}
