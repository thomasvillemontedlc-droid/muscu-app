import { Link } from 'react-router-dom'
import { getCampTodo } from '../domain/camp.js'
import { getLevel, getTotalPoints, getWeekStreak } from '../domain/game.js'

export function LevelBar({ level }) {
  return (
    <div className="level-bar">
      <div className="level-bar__header">
        <span className="level-bar__level">Niveau {level.level} · {level.title}</span>
        <span>
          {level.current} / {level.needed} points
        </span>
      </div>
      <div className="level-bar__track">
        <div className="level-bar__fill" style={{ width: `${(level.current / level.needed) * 100}%` }} />
      </div>
    </div>
  )
}

export function formatStreak(streak) {
  return `${streak} semaine${streak > 1 ? 's' : ''} réussie${streak > 1 ? 's' : ''} d'affilée`
}

// Résumé du jeu sur l'accueil (voir domain/game.js) : niveau, objectif de la
// semaine, série en cours, et accès au camp (domain/camp.js).
export function GameCard({ data, linkToCamp = false }) {
  const todo = linkToCamp ? getCampTodo(data) : 0
  const level = getLevel(getTotalPoints(data))
  const { streak, done, target, won } = getWeekStreak(data)
  return (
    <section className="game-card" aria-label="Ta progression dans le jeu">
      <LevelBar level={level} />
      <p className="game-card__week">
        <span>{won ? '✓ Semaine réussie' : `Cette semaine : ${done} / ${target} séance${target > 1 ? 's' : ''}`}</span>
        {streak > 0 && <span className="game-card__streak">🔥 {formatStreak(streak)}</span>}
      </p>
      {linkToCamp && (
        <Link to="/camp" className="game-card__link">
          <span>🏕️ Ton camp</span>
          <span>{todo > 0 ? <strong className="game-card__todo">{todo} à récupérer</strong> : '→'}</span>
        </Link>
      )}
    </section>
  )
}
