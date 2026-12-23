import { getGripVariants, swapGripVariant } from '../domain/gripVariants.js'

// Barre, corde... ou gainage de face, de côté, sur le dos : change la version de l'exercice en cours en une touche.
// Rien si l'exercice n'existe que dans une version.
export function GripPicker({ session, entry, setData, disabled }) {
  const variants = getGripVariants(session, entry.exerciseName)
  if (!variants) return null
  return (
    <div className="grip-picker" role="group" aria-label="Poignée ou position">
      {variants.map((v) => (
        <button
          key={v.key}
          type="button"
          className={v.current ? 'food-chip food-chip--on' : 'food-chip'}
          aria-pressed={v.current}
          disabled={disabled || v.taken}
          onClick={() => !v.current && setData((current) => swapGripVariant(current, session.id, entry.exerciseId, v))}
        >
          {v.label}
        </button>
      ))}
    </div>
  )
}
