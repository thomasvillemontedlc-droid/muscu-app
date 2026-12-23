import { setHoldTarget } from '../domain/sessions.js'

const CHOICES = [20, 30, 45, 60, 90, 120]
const STEP = 5

const format = (s) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60}` : ''}`)

// Objectif de durée d'un exercice au temps (gainage...). Retenu pour les
// prochaines séances, quelle que soit la durée réellement tenue.
export function HoldTargetPicker({ session, entry, setData, seconds, disabled }) {
  const choose = (value) => setData((current) => setHoldTarget(current, session.id, entry.exerciseId, value))
  return (
    <div className="hold-target" role="group" aria-label="Objectif de temps">
      <div className="hold-target__row">
        <button type="button" onClick={() => choose(seconds - STEP)} disabled={disabled || seconds <= STEP} aria-label="5 secondes de moins">
          −
        </button>
        <strong>{seconds > 0 ? `Objectif : ${format(seconds)}` : 'Choisis ton objectif'}</strong>
        <button type="button" onClick={() => choose(seconds + STEP)} disabled={disabled} aria-label="5 secondes de plus">
          +
        </button>
      </div>
      <div className="hold-target__choices">
        {CHOICES.map((value) => (
          <button
            key={value}
            type="button"
            className={value === seconds ? 'food-chip food-chip--on' : 'food-chip'}
            aria-pressed={value === seconds}
            disabled={disabled}
            onClick={() => choose(value)}
          >
            {format(value)}
          </button>
        ))}
      </div>
    </div>
  )
}
