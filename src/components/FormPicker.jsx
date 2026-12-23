import { FORM_OPTIONS } from '../domain/coach.js'
import { getDayKey, updateJournalDay } from '../domain/journal.js'

// Forme du jour en un geste, rangée dans le journal. Sert au bilan
// (domain/coach.js) : le ressenti est un bon indicateur de fatigue.
export function FormPicker({ value, onChange }) {
  return (
    <div className="journal-choices">
      {FORM_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={value === option.value ? 'journal-choice journal-choice--selected' : 'journal-choice'}
          aria-pressed={value === option.value}
          onClick={() => onChange(value === option.value ? null : option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

// Même question à la fin d'une séance, enregistrée au jour de la séance.
export function SessionForm({ session, data, setData }) {
  const dayKey = getDayKey(new Date(session.date))
  return (
    <section className="last-feeling">
      <p className="last-feeling__title">Et toi, en forme ce jour-là ?</p>
      <FormPicker
        value={data.journal?.[dayKey]?.form}
        onChange={(form) =>
          setData((current) => ({ ...current, journal: updateJournalDay(current.journal, dayKey, { form }) }))
        }
      />
    </section>
  )
}
