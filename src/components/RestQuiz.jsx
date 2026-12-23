import { useRef, useState } from 'react'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import { answerCard, getRestAnswer, getRestCard } from '../domain/quiz.js'

const SWIPE_DISTANCE = 80

// Une carte par repos, à glisser (droite = vrai, gauche = faux) ou à
// répondre avec les boutons. `fallback` : affiché s'il n'y a pas de carte.
export function RestQuiz({ session, exerciseName, fallback = null }) {
  const { data, setData } = useAppDataContext()
  const start = useRef(null)
  const [offset, setOffset] = useState(0)
  const rest = session.restStartedAt
  const answered = getRestAnswer(data, rest)
  const card = answered?.card ?? getRestCard(data, rest, exerciseName)
  if (!card) return fallback

  const answer = (value) =>
    setData((current) => answerCard(current, { sessionId: session.id, rest, card, answer: value }))

  function handleEnd() {
    if (start.current == null) return
    start.current = null
    setOffset(0)
    if (Math.abs(offset) >= SWIPE_DISTANCE) answer(offset > 0)
  }

  if (answered) {
    const right = answered.answer === card.truth
    return (
      <div className={`quiz-card quiz-card--${right ? 'right' : 'wrong'}`} role="status">
        <p className="quiz-card__result">
          {right ? 'Bien vu' : 'Raté'} : c'est {card.truth ? 'vrai' : 'faux'}
        </p>
        <p className="quiz-card__statement">{card.text}</p>
        <p>{card.why}</p>
        <p className="quiz-card__source">Source : {card.source}</p>
      </div>
    )
  }

  const lean = offset >= SWIPE_DISTANCE ? 'yes' : offset <= -SWIPE_DISTANCE ? 'no' : null
  return (
    <div
      className={`quiz-card quiz-card--open${lean ? ` quiz-card--${lean}` : ''}`}
      style={offset ? { transform: `translateX(${offset}px) rotate(${offset / 25}deg)`, transition: 'none' } : undefined}
      onPointerDown={(e) => {
        if (e.target.closest('button')) return
        start.current = e.clientX
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (start.current != null) setOffset(Math.max(-140, Math.min(140, e.clientX - start.current)))
      }}
      onPointerUp={handleEnd}
      onPointerCancel={() => {
        start.current = null
        setOffset(0)
      }}
    >
      <p className="quiz-card__label">Vrai ou faux ?</p>
      <p className="quiz-card__question">{card.text}</p>
      <div className="quiz-card__buttons">
        <button type="button" onClick={() => answer(false)}>
          ← Faux
        </button>
        <button type="button" onClick={() => answer(true)}>
          Vrai →
        </button>
      </div>
    </div>
  )
}
