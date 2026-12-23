import { useEffect, useRef, useState } from 'react'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import { answerCard, getAnswers, getNextCard, QUESTIONS_PER_EXERCISE } from '../domain/quiz.js'

const SWIPE_DISTANCE = 80

// Quiz du repos : un bouton, puis 3 questions par exercice, à glisser
// (droite = oui, gauche = non) ou à répondre avec les boutons. Pas fini
// pendant ce repos : on reprend au suivant.
export function RestQuiz({ session, entry, open, onOpenChange }) {
  const { data, setData } = useAppDataContext()
  const root = useRef(null)
  // Réponse affichée, avant de passer à la question suivante.
  const [reviewing, setReviewing] = useState(false)
  const answers = getAnswers(data, session.id, entry.exerciseId)
  const next = getNextCard(data, session, entry)
  const right = answers.filter((a) => a.answer === a.card.truth).length

  useEffect(() => {
    if (open) root.current?.scrollIntoView({ block: 'nearest' })
  }, [open, reviewing, answers.length])

  if (!open) {
    if (!next) {
      return answers.length > 0 ? (
        <p className="rest-quiz__done">
          Quiz fait : {right} sur {answers.length}
        </p>
      ) : null
    }
    return (
      <button type="button" className="rest-quiz__open" onClick={() => onOpenChange(true)}>
        {answers.length > 0
          ? `Continuer le quiz (${answers.length + 1}/${QUESTIONS_PER_EXERCISE})`
          : `Faire le quiz (${QUESTIONS_PER_EXERCISE} questions)`}
      </button>
    )
  }

  function answer(card, value) {
    setData((current) =>
      answerCard(current, { sessionId: session.id, exerciseId: entry.exerciseId, card, answer: value }),
    )
    setReviewing(true)
  }

  return (
    <div className="rest-quiz" ref={root}>
      {reviewing || !next ? (
        <QuizResult
          last={answers.at(-1)}
          score={next ? null : `${right} sur ${answers.length}`}
          onNext={() => {
            setReviewing(false)
            if (!next) onOpenChange(false)
          }}
        />
      ) : (
        <QuizQuestion
          key={next.id}
          card={next}
          number={answers.length + 1}
          onAnswer={(value) => answer(next, value)}
        />
      )}
    </div>
  )
}

function QuizResult({ last, score, onNext }) {
  const { card, answer } = last
  const ok = answer === card.truth
  return (
    <div className={`quiz-card quiz-card--${ok ? 'right' : 'wrong'}`} role="status">
      <p className="quiz-card__result">
        {ok ? 'Bien vu' : 'Raté'} : c'est {card.truth ? 'oui' : 'non'}
      </p>
      <p className="quiz-card__statement">{card.text}</p>
      <p>{card.why}</p>
      <p className="quiz-card__source">Source : {card.source}</p>
      <button type="button" className="quiz-card__next" onClick={onNext}>
        {score ? `Terminé : ${score}` : 'Question suivante'}
      </button>
    </div>
  )
}

function QuizQuestion({ card, number, onAnswer }) {
  const start = useRef(null)
  const [offset, setOffset] = useState(0)

  function handleEnd() {
    if (start.current == null) return
    start.current = null
    setOffset(0)
    if (Math.abs(offset) >= SWIPE_DISTANCE) onAnswer(offset > 0)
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
      <p className="quiz-card__label">
        Question {number} sur {QUESTIONS_PER_EXERCISE} · oui ou non ?
      </p>
      <p className="quiz-card__question">{card.text}</p>
      <div className="quiz-card__buttons">
        <button type="button" onClick={() => onAnswer(false)}>
          ← Non
        </button>
        <button type="button" onClick={() => onAnswer(true)}>
          Oui →
        </button>
      </div>
    </div>
  )
}
