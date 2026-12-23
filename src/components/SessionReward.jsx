import { Link } from 'react-router-dom'
import { BUILDINGS, getSessionBricks } from '../domain/camp.js'
import { getSessionReward } from '../domain/game.js'
import { formatDecimal } from '../lib/formatNumber.js'
import { formatStreak } from './GameCard.jsx'

// Récompense en haut de l'écran de fin : points, records battus, semaine
// réussie, passage de niveau (voir domain/game.js). Rien si la séance est vide.
export function SessionReward({ data, session }) {
  const reward = getSessionReward(data, session)
  if (reward.points === 0) return null
  const bricks = getSessionBricks(session)
  return (
    <section className="session-reward">
      <p className="session-reward__points">+{reward.points + reward.weekBonus + reward.questPoints} XP</p>
      {reward.leveledUp && <p className="session-reward__event">⬆️ Niveau {reward.level.level} atteint</p>}
      {reward.weekWon && <p className="session-reward__event">🔥 {formatStreak(reward.week.streak)} : +{reward.weekBonus}</p>}
      {reward.questPoints > 0 && <p className="session-reward__event">🎯 Quête terminée : +{reward.questPoints}</p>}
      <ul className="session-reward__records">
        {reward.exercises.map((e) => (
          <li key={e.exerciseId}>
            <span>
              {e.exerciseName}
              {e.reasons.length > 0 && <small> · {e.reasons.join(', ')}</small>}
            </span>
            <strong>+{e.points}</strong>
          </li>
        ))}
        {reward.sessionBonus > 0 && (
          <li>
            <span>Séance complète</span>
            <strong>+{reward.sessionBonus}</strong>
          </li>
        )}
      </ul>
      {!session.goal && (
        <p className="session-reward__bricks">
          Choisis Force ou Endurance dans « Ajuster avant de commencer » : progresser dans ce sens rapporte plus.
        </p>
      )}
      {reward.records.length > 0 && (
        <ul className="session-reward__records">
          {reward.records.map((r) => (
            <li key={r.exerciseName}>
              <span>🏆 Record : {r.exerciseName}</span>
              <strong>
                {formatDecimal(r.before)} → {formatDecimal(r.now)} {r.unit}
              </strong>
            </li>
          ))}
        </ul>
      )}
      <p className="session-reward__bricks">
        {BUILDINGS.filter((b) => bricks[b.id]).map((b) => (
          <span key={b.id} style={{ borderColor: b.color }}>
            🧱 {bricks[b.id]} {b.name}
          </span>
        ))}
      </p>
      <Link to="/camp" className="game-card__link">
        <span>🏕️ Voir ton camp</span>
        <span>{reward.weekWon ? <strong className="game-card__todo">Coffre gagné</strong> : '→'}</span>
      </Link>
    </section>
  )
}
