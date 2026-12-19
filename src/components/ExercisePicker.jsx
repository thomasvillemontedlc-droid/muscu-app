import { useState } from 'react'
import { getExerciseMuscles, getMuscleLabel, matchesExerciseSearch, MUSCLE_GROUPS } from '../domain/muscleGroups.js'
import { ExerciseImageOverlay } from './ExerciseImageOverlay.jsx'
import { ExerciseThumbnail } from './ExerciseThumbnail.jsx'
import { BigButton } from './BigButton.jsx'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import { getActiveGym, isExerciseAvailable } from '../domain/gym.js'

// Champ texte avec suggestions cliquables, triées pour faire remonter les
// exercices déjà utilisés (suggestedIds) avant le reste. Liste déroulante
// limitée à ~3 lignes visibles avec défilement (voir CSS), pas une
// <datalist> native qui ne permet pas ce contrôle. Un filtre par muscle
// (optionnel) se combine avec la recherche par nom : quand il est actif, il
// prime sur le tri "déjà utilisé" et trie principal avant secondaire.
export function ExercisePicker({ exercises, suggestedIds = [], onAdd }) {
  const [value, setValue] = useState('')
  const [open, setOpen] = useState(false)
  const [muscleFilter, setMuscleFilter] = useState('')
  const [zoomedName, setZoomedName] = useState(null)
  const { data } = useAppDataContext()
  const gym = getActiveGym(data)

  function handleSubmit(e) {
    e.preventDefault()
    if (!value.trim()) return
    onAdd(value)
    setValue('')
    setOpen(false)
  }

  function handleSelect(exercise) {
    onAdd(exercise.name)
    setValue('')
    setOpen(false)
  }

  function handleMuscleFilterChange(e) {
    setMuscleFilter(e.target.value)
    setOpen(true)
  }

  const suggestedSet = new Set(suggestedIds)
  let ordered = [
    ...exercises.filter((e) => suggestedSet.has(e.id)),
    ...exercises.filter((e) => !suggestedSet.has(e.id)),
  ]

  if (muscleFilter) {
    ordered = ordered
      .filter((e) => {
        const { primary, secondary } = getExerciseMuscles(e.name)
        return primary.includes(muscleFilter) || secondary.includes(muscleFilter)
      })
      .sort((a, b) => {
        const aPrimary = getExerciseMuscles(a.name).primary.includes(muscleFilter) ? 0 : 1
        const bPrimary = getExerciseMuscles(b.name).primary.includes(muscleFilter) ? 0 : 1
        return aPrimary - bPrimary
      })
  }

  // Recherche sans accents, par mots, et par synonymes (noms anglais de
  // salle...) : voir domain/muscleGroups.js#matchesExerciseSearch.
  const query = value.trim()
  const matching = query ? ordered.filter((e) => matchesExerciseSearch(e.name, query)) : ordered
  // Salle choisie (domain/gym.js) : sans recherche, seulement ce qui est
  // faisable ; avec une recherche, tout, le matériel absent signalé et
  // classé en dernier (on cherche peut-être exprès un exercice d'ailleurs).
  const isAvailable = (e) => isExerciseAvailable(e.name, gym)
  const filtered = query
    ? [...matching.filter(isAvailable), ...matching.filter((e) => !isAvailable(e))]
    : matching.filter(isAvailable)
  const hiddenCount = query ? 0 : matching.length - filtered.length

  return (
    <div className="exercise-picker">
      <label className="exercise-picker__muscle-filter">
        <span>Filtrer par muscle</span>
        <select value={muscleFilter} onChange={handleMuscleFilterChange}>
          <option value="">Tous les muscles</option>
          {MUSCLE_GROUPS.map((id) => (
            <option key={id} value={id}>
              {getMuscleLabel(id)}
            </option>
          ))}
        </select>
      </label>

      <form className="exercise-picker__form" onSubmit={handleSubmit}>
        <input
          className="exercise-picker__input"
          type="text"
          placeholder="Nom de l'exercice"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          aria-label="Nom de l'exercice à ajouter"
        />
        <BigButton type="submit">Ajouter</BigButton>
      </form>

      {open &&
        (filtered.length > 0 ? (
          <ul className="exercise-picker__suggestions">
            {filtered.map((exercise) => (
              <li
                key={exercise.id}
                className={`exercise-picker__suggestion${isAvailable(exercise) ? '' : ' exercise-picker__suggestion--missing'}`}
              >
                {/* onMouseDown (pas onClick) pour s'exécuter avant le onBlur du champ */}
                <button type="button" onMouseDown={() => handleSelect(exercise)}>
                  <ExerciseThumbnail
                    key={exercise.name}
                    name={exercise.name}
                    className="exercise-picker__thumb"
                  />
                  {exercise.name}
                  {!isAvailable(exercise) && <span className="gym-missing-tag">pas dans ta salle</span>}
                </button>
                {/* Bouton distinct (stopPropagation + preventDefault) pour agrandir
                    l'image sans déclencher l'ajout de l'exercice du bouton ci-dessus. */}
                <button
                  type="button"
                  className="exercise-picker__zoom"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setZoomedName(exercise.name)
                  }}
                  aria-label={`Agrandir l'image de ${exercise.name}`}
                >
                  🔍
                </button>
              </li>
            ))}
          </ul>
        ) : (
          muscleFilter && <p className="exercise-picker__empty">Aucun exercice pour ce muscle.</p>
        ))}
      {open && hiddenCount > 0 && (
        <p className="exercise-picker__empty">
          {hiddenCount} exercice{hiddenCount > 1 ? 's' : ''} masqué{hiddenCount > 1 ? 's' : ''} : matériel absent de{' '}
          {gym.name}. Tape son nom pour le retrouver.
        </p>
      )}

      {zoomedName && <ExerciseImageOverlay name={zoomedName} onClose={() => setZoomedName(null)} />}
    </div>
  )
}
