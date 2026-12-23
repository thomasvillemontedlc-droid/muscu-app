import { useEffect, useMemo, useState } from 'react'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import { getLevel, getTotalPoints } from '../domain/game.js'

const GAIN_MS = 2600

// Niveau et XP tout en haut de l'app, séance en cours comprise. Montée une
// seule fois (App.jsx) : elle voit donc l'XP augmenter où que ce soit, et
// affiche le gain ("+15 XP") au moment où il tombe.
export function XpBar() {
  const { data } = useAppDataContext()
  const total = useMemo(() => getTotalPoints(data), [data])
  const level = getLevel(total)
  const [seen, setSeen] = useState(total)
  const [gain, setGain] = useState(null)

  if (total !== seen) {
    setSeen(total)
    setGain(total > seen ? { key: total, points: total - seen, leveledUp: level.level > getLevel(seen).level } : null)
  }

  useEffect(() => {
    if (!gain) return undefined
    const timer = setTimeout(() => setGain(null), GAIN_MS)
    return () => clearTimeout(timer)
  }, [gain])

  return (
    <>
      <div className="xp-bar" aria-label={`Niveau ${level.level}, ${level.current} XP sur ${level.needed}`}>
        <div className="xp-bar__header">
          <span className="xp-bar__level">
            Niv. {level.level} · {level.title}
          </span>
          <span>
            {level.current} / {level.needed} XP
          </span>
        </div>
        <div className="xp-bar__track">
          <div className="xp-bar__fill" style={{ width: `${(level.current / level.needed) * 100}%` }} />
        </div>
      </div>
      <div role="status">
        {gain && (
          <p key={gain.key} className="xp-gain">
            +{gain.points} XP{gain.leveledUp && ` · Niveau ${level.level} !`}
          </p>
        )}
      </div>
    </>
  )
}
