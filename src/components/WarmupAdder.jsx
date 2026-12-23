import { useState } from 'react'
import { getEffectiveWeightStep } from '../domain/exercises.js'
import { getExerciseUnit } from '../domain/muscleGroups.js'
import { getWarmupDefaults } from '../domain/sessions.js'
import { formatDecimal, roundToHalf } from '../lib/formatNumber.js'
import { BigButton } from './BigButton.jsx'
import { StepperField } from './StepperField.jsx'
import { WeightField } from './WeightField.jsx'

// "+ Série d'échauffement" : demande la charge et les répétitions avant
// d'ajouter la série. Pré-rempli à la moitié de la charge de travail, donc un
// simple "Ajouter" suffit la plupart du temps. onAdd({ weight, reps }).
export function WarmupAdder({ entry, exercise, onAdd, disabled }) {
  const [draft, setDraft] = useState(null)
  const isTimeBased = getExerciseUnit(entry.exerciseName) === 'time'

  if (!draft) {
    return (
      <button
        type="button"
        className="add-set-button add-set-button--warmup"
        onClick={() => setDraft(getWarmupDefaults(entry, getEffectiveWeightStep(exercise)))}
        disabled={disabled}
      >
        + Série d&apos;échauffement
      </button>
    )
  }

  return (
    <div className="warmup-adder">
      <p className="warmup-adder__title">Série d&apos;échauffement</p>
      <div className="warmup-adder__field">
        <span>Poids (kg)</span>
        <WeightField
          exercise={exercise}
          value={draft.weight}
          onChange={(weight) => setDraft((current) => ({ ...current, weight }))}
          stepper
          aria-label="Poids de l'échauffement en kg"
        />
      </div>
      <div className="warmup-adder__field">
        <span>{isTimeBased ? 'Durée (s)' : 'Répétitions'}</span>
        <StepperField
          value={draft.reps}
          onChange={(reps) => setDraft((current) => ({ ...current, reps }))}
          step={isTimeBased ? 5 : 1}
          decimal={!isTimeBased}
          normalize={isTimeBased ? undefined : roundToHalf}
          format={formatDecimal}
          aria-label={isTimeBased ? "Durée de l'échauffement en secondes" : "Répétitions de l'échauffement"}
        />
      </div>
      <BigButton
        onClick={() => {
          onAdd(draft)
          setDraft(null)
        }}
        disabled={disabled}
      >
        Ajouter
      </BigButton>
      <BigButton variant="secondary" onClick={() => setDraft(null)}>
        Annuler
      </BigButton>
    </div>
  )
}
