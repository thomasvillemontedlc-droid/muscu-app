import { Link } from 'react-router-dom'
import { getCampTodo } from '../domain/camp.js'
import { countRunning } from '../domain/challenges.js'
import { getWeekStreak } from '../domain/game.js'

export function formatStreak(streak) {
  return `${streak} semaine${streak > 1 ? 's' : ''} réussie${streak > 1 ? 's' : ''} d'affilée`
}

// Résumé du jeu sur l'accueil (voir domain/game.js) : objectif de la semaine,
// série en cours (le niveau est en haut, voir XpBar.jsx), accès au camp (domain/camp.js) et aux défis.
export function GameCard({ data, linkToCamp = false }) {
  const running = linkToCamp ? countRunning(data) : 0
  const todo = linkToCamp ? getCampTodo(data) : 0
  const { streak, done, target, won } = getWeekStreak(data)
  return (
    <section className="game-card" aria-label="Ta progression dans le jeu">
      <p className="game-card__week">
        <span>{won ? '✓ Semaine réussie' : `Cette semaine : ${done} / ${target} séance${target > 1 ? 's' : ''}`}</span>
        {streak > 0 && <span className="game-card__streak">🔥 {formatStreak(streak)}</span>}
      </p>
      {linkToCamp && (
        <>
          <Link to="/camp" className="game-card__link">
            <span>🏕️ Ton camp</span>
            <span>{todo > 0 ? <strong className="game-card__todo">{todo} à récupérer</strong> : '→'}</span>
          </Link>
          <Link to="/defis" className="game-card__link">
            <span>🤝 Défis entre amis</span>
            <span>{running > 0 ? `${running} en cours →` : '→'}</span>
          </Link>
        </>
      )}
    </section>
  )
}
