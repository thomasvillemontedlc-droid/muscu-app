import { isSideHold } from '../domain/gripVariants.js'
import { isMidPair, setCurrentSide } from '../domain/sessions.js'
import { isWarmupSet } from '../domain/setKinds.js'

const SIDES = [
  ['droit', 'Côté droit'],
  ['gauche', 'Côté gauche'],
]

// Côté à faire maintenant. Toujours proposé pour le gainage latéral ; pour les
// autres exercices, seulement s'ils sont réglés en droite/gauche.
export function SidePicker({ session, entry, setData, disabled }) {
  const index = session.currentSetIndex
  const set = entry.sets[index]
  const isDone = index < (entry.doneSetCount ?? 0)
  if (!set || isDone || (!set.side && (isWarmupSet(set) || !isSideHold(entry.exerciseName)))) return null
  const locked = isMidPair(entry.sets, index)
  return (
    <div className="grip-picker" role="group" aria-label="Côté à faire">
      {SIDES.map(([side, label]) => (
        <button
          key={side}
          type="button"
          className={set.side === side ? 'food-chip food-chip--on' : 'food-chip'}
          aria-pressed={set.side === side}
          disabled={disabled || (locked && set.side !== side)}
          onClick={() => setData((current) => setCurrentSide(current, session.id, entry.exerciseId, side))}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
