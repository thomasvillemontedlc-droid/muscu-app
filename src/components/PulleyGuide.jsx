import { getPulleyLevel, isPulleyExercise, isTwinPulleyExercise } from '../domain/exercises.js'

// Hauteur de la poulie sur le dessin (viewBox 72 × 88, sol à 82).
const LEVELS = {
  haut: { y: 10, title: 'Poulie tout en haut', detail: 'Au-dessus de ta tête' },
  visage: { y: 27, title: 'Poulie à hauteur du visage', detail: null },
  epaules: { y: 40, title: "Poulie à hauteur d'épaules", detail: null },
  bas: { y: 77, title: 'Poulie tout en bas', detail: 'Près du sol' },
}

// Où placer la poulie avant de commencer : dessin, hauteur en toutes lettres,
// et le cran de SA machine, à noter une fois (mémorisé par exercice). Rien
// pour un exercice sans poulie.
export function PulleyGuide({ exercise, onNotchChange }) {
  if (!isPulleyExercise(exercise?.name)) return null
  const level = LEVELS[getPulleyLevel(exercise)]
  const twin = isTwinPulleyExercise(exercise.name)
  const detail = [level?.detail, twin && 'Même cran des deux côtés'].filter(Boolean).join('. ')

  return (
    <div className="pulley-guide">
      {level && (
        <svg className="pulley-guide__drawing" viewBox="0 0 72 88" aria-hidden="true">
          <path className="pulley-guide__post" d="M58 4V82M48 82H68" />
          <circle className="pulley-guide__body" cx="22" cy="26" r="7" />
          <path className="pulley-guide__body" d="M22 38V58M22 58L16 80M22 58L28 80M22 40L36 46" />
          <path className="pulley-guide__cable" d={`M36 46L58 ${level.y}`} />
          <circle className="pulley-guide__pulley" cx="58" cy={level.y} r="6" />
        </svg>
      )}
      <div className="pulley-guide__text">
        <strong>{level?.title ?? 'Réglage de la poulie'}</strong>
        {detail && <span>{detail}</span>}
      </div>
      <label className="pulley-guide__notch">
        <span>Ton cran</span>
        <input
          type="text"
          inputMode="numeric"
          placeholder="–"
          value={exercise.pulleyNotch ?? ''}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, 3)
            onNotchChange(digits === '' ? null : Number(digits))
          }}
          aria-label="Cran de la poulie sur ta machine"
        />
      </label>
    </div>
  )
}
