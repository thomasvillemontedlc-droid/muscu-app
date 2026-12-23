import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import { getDayKey } from '../domain/journal.js'
import {
  buildInvite,
  CHALLENGE_TYPES,
  cleanName,
  DURATIONS,
  formatCode,
  formatPeriod,
  getChallengeTitle,
  getMaxTarget,
  getType,
  isOver,
  MAX_NAME,
  parseCode,
} from '../domain/challenges.js'
import {
  createChallenge,
  deleteAccount,
  hasAccount,
  joinChallenge,
  leaveChallenge,
  openChallenges,
  previewChallenge,
  useChallenges,
} from '../lib/challengesApi.js'
import { isIosBrowser, shareText } from '../lib/shareText.js'
import { BigButton } from '../components/BigButton.jsx'
import { ConfirmDialog } from '../components/ConfirmDialog.jsx'

// BASE_URL est relatif (« ./ ») : à résoudre depuis la page.
const getBaseUrl = () => new URL(import.meta.env.BASE_URL, window.location.href.split('#')[0]).href
const NOTICES = { copied: 'Invitation copiée. Colle-la dans ta conversation.', failed: "L'envoi n'a pas marché. Donne le code à tes amis." }

// Défis entre amis. Un code reçu (lien ou saisie) montre l'invitation seule.
export function ChallengesPage() {
  const code = parseCode(new URLSearchParams(useLocation().search).get('code'))
  return code ? <Invitation key={code} code={code} /> : <Challenges />
}

function Page({ children }) {
  return (
    <div className="page">
      <Link to="/" className="back-link">
        ← Séances
      </Link>
      <h1>Défis</h1>
      {children}
    </div>
  )
}

function Notice({ children }) {
  return children ? (
    <p className="challenge-notice" role="status">
      {children}
    </p>
  ) : null
}

const saveName = (name) => (current) => ({ ...current, settings: { ...current.settings, firstName: cleanName(name) } })

function Challenges() {
  const { data, setData } = useAppDataContext()
  const challenges = useChallenges()
  const [notice, setNotice] = useState(useLocation().state?.notice ?? null)
  const [leaving, setLeaving] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const latest = useRef(data)
  useEffect(() => {
    latest.current = data
  })
  useEffect(() => {
    openChallenges(latest.current).then(({ error }) => error && setNotice(error))
  }, [])

  const invite = async (challenge, name) =>
    setNotice(NOTICES[await shareText(buildInvite(challenge, name, getBaseUrl()))] ?? null)

  async function handleCreate(fields) {
    setData(saveName(fields.name))
    const { value, error } = await createChallenge(data, fields)
    // Pas d'envoi automatique : Safari refuse le partage après une attente.
    setNotice(error ?? (value ? 'Défi créé. Touche « Inviter » pour l\'envoyer.' : null))
  }

  async function confirm(action, done) {
    setLeaving(null)
    setDeleting(false)
    setNotice((await action()).error ?? done)
  }

  return (
    <Page>
      <Notice>{notice}</Notice>
      {challenges.filter((c) => getType(c.type)).map((challenge) => (
        <ChallengeCard
          key={challenge.id}
          challenge={challenge}
          onInvite={() => invite(challenge, challenge.members.find((m) => m.me)?.name ?? 'Un ami')}
          onLeave={() => setLeaving(challenge)}
        />
      ))}
      <NewChallenge firstName={data.settings?.firstName} onCreate={handleCreate} open={challenges.length === 0} />
      <CodeField />

      <details className="journal-more challenge-privacy">
        <summary>Tes données</summary>
        <p className="journal-card__hint">
          En ligne : ton prénom, tes défis et tes scores, avec un numéro de compte. Tes amis du défi voient ton prénom et
          ton score. Chaque défi s&apos;efface 30 jours après sa fin.
        </p>
        <p className="journal-card__hint">
          Sur ton téléphone seulement : poids, sommeil, repas et détail de tes séances.
        </p>
        {hasAccount() && (
          <button type="button" className="challenge-link" onClick={() => setDeleting(true)}>
            Supprimer mon compte
          </button>
        )}
      </details>

      <ConfirmDialog
        open={leaving != null}
        title="Quitter ce défi ?"
        message="Ton score sera effacé pour tout le monde."
        confirmLabel="Quitter"
        danger
        onConfirm={() => confirm(() => leaveChallenge(leaving.id), null)}
        onCancel={() => setLeaving(null)}
      />
      <ConfirmDialog
        open={deleting}
        title="Supprimer ton compte ?"
        message="Ton prénom, tes défis et tes scores en ligne sont effacés. Tes séances restent sur ton téléphone."
        confirmLabel="Supprimer"
        danger
        onConfirm={() => confirm(deleteAccount, 'Compte supprimé.')}
        onCancel={() => setDeleting(false)}
      />
    </Page>
  )
}

// Premier écran vu par un ami invité : un seul chemin, relever le défi.
function Invitation({ code }) {
  const { data, setData } = useAppDataContext()
  const navigate = useNavigate()
  const [challenge, setChallenge] = useState(null)
  const [error, setError] = useState(null)
  const [name, setName] = useState(data.settings?.firstName ?? '')
  const [busy, setBusy] = useState(false)
  const known = useChallenges().some((c) => c.code === code)

  useEffect(() => {
    if (known) navigate('/defis', { replace: true })
  }, [known, navigate])
  useEffect(() => {
    let active = true
    previewChallenge(code).then((result) => {
      if (!active) return
      if (result.error) setError(result.error)
      else setChallenge(result.value)
    })
    return () => {
      active = false
    }
  }, [code])

  async function handleJoin() {
    if (!cleanName(name)) {
      setError('Écris ton prénom pour relever le défi.')
      return
    }
    setBusy(true)
    setData(saveName(name))
    const result = await joinChallenge(data, code, cleanName(name))
    setBusy(false)
    if (result.error) setError(result.error)
    else navigate('/defis', { replace: true, state: { notice: 'Défi relevé. Ton score se compte tout seul.' } })
  }

  return (
    <Page>
      <Notice>{error ?? (challenge ? null : 'Je cherche le défi…')}</Notice>
      {challenge && getType(challenge.type) && (
        <section className="journal-card challenge-received">
          <h2>{challenge.from} te défie</h2>
          <p className="challenge-card__title">
            {getType(challenge.type).icon} {getChallengeTitle(challenge)}
          </p>
          <p className="journal-card__hint">{formatPeriod(challenge)}</p>
          <NameField value={name} onChange={setName} />
          <BigButton onClick={handleJoin} disabled={busy}>
            Relever le défi
          </BigButton>
          <p className="challenge-received__promise">Gratuit, sans email. Tes amis voient ton prénom et ton score.</p>
        </section>
      )}
      {/* iPhone : Safari et l'app de l'écran d'accueil ne partagent rien. */}
      {challenge && isIosBrowser() && (
        <p className="challenge-received__promise">
          Déjà l&apos;app sur ton écran d&apos;accueil ? Ouvre-la, va dans Défis et tape <strong>{formatCode(code)}</strong>.
        </p>
      )}
      {!challenge && error && (
        <Link to="/defis" className="text-link">
          Voir mes défis
        </Link>
      )}
    </Page>
  )
}

function NameField({ value, onChange }) {
  return (
    <label className="challenge-field">
      <span>Ton prénom</span>
      <input type="text" maxLength={MAX_NAME} autoComplete="given-name" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

function CodeField() {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const code = parseCode(text)
  return (
    <form
      className="journal-card challenge-code"
      onSubmit={(e) => {
        e.preventDefault()
        if (code) navigate(`/defis?code=${code}`)
      }}
    >
      <label className="challenge-field">
        <span>Tu as reçu un code ?</span>
        <input
          type="text"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
          placeholder="ABCD-EFGH"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      {code && <BigButton variant="secondary">Voir le défi</BigButton>}
    </form>
  )
}

function ChallengeCard({ challenge, onInvite, onLeave }) {
  const over = isOver(challenge)
  const won = challenge.members.some((m) => m.me && m.score >= challenge.target)
  return (
    <section className={`journal-card challenge-card${won ? ' challenge-card--won' : ''}`}>
      <p className="challenge-card__status">
        <span>{won ? '✓ Relevé' : over ? 'Terminé' : 'En cours'}</span>
        <button type="button" onClick={onLeave} aria-label={`Quitter le défi ${getChallengeTitle(challenge)}`}>
          ✕
        </button>
      </p>
      <h2 className="challenge-card__title">
        {getType(challenge.type).icon} {getChallengeTitle(challenge)}
      </h2>
      <p className="journal-card__hint">{formatPeriod(challenge)}</p>
      <ul className="challenge-ranking">
        {challenge.members.map((m, i) => (
          <li key={i} className={m.me ? 'challenge-ranking__me' : undefined}>
            <span>{m.me ? 'Toi' : m.name}</span>
            <span className="challenge-ranking__track">
              <span style={{ width: `${Math.min(100, (m.score / challenge.target) * 100)}%` }} />
            </span>
            <span>
              {m.score} / {challenge.target}
            </span>
          </li>
        ))}
      </ul>
      {!over && (
        <button
          type="button"
          className={`journal-choice challenge-card__invite${challenge.members.length === 1 ? ' journal-choice--selected' : ''}`}
          onClick={onInvite}
        >
          Inviter
        </button>
      )}
    </section>
  )
}

function NewChallenge({ firstName, onCreate, open }) {
  const [name, setName] = useState(firstName ?? '')
  const [typeId, setTypeId] = useState(CHALLENGE_TYPES[0].id)
  const [days, setDays] = useState(DURATIONS[0])
  const [target, setTarget] = useState(CHALLENGE_TYPES[0].start)
  const [busy, setBusy] = useState(false)
  const type = getType(typeId)
  const max = getMaxTarget(type, days)

  async function handleCreate() {
    setBusy(true)
    await onCreate({ type: typeId, target, starts: getDayKey(), days, name: cleanName(name) })
    setBusy(false)
  }

  return (
    <details className="journal-card journal-more challenge-new" open={open}>
      <summary>Lancer un défi</summary>
      <div className="food-chips">
        {CHALLENGE_TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            className={t.id === typeId ? 'food-chip food-chip--on' : 'food-chip'}
            aria-pressed={t.id === typeId}
            onClick={() => {
              setTypeId(t.id)
              setTarget(t.start)
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>
      <div className="hold-target__row challenge-new__target">
        <button type="button" onClick={() => setTarget(target - type.step)} disabled={target <= type.step} aria-label="Baisser l'objectif">
          −
        </button>
        <strong>{type.title(target)}</strong>
        <button type="button" onClick={() => setTarget(target + type.step)} disabled={target + type.step > max} aria-label="Monter l'objectif">
          +
        </button>
      </div>
      <div className="journal-choices">
        {DURATIONS.map((d) => (
          <button
            key={d}
            type="button"
            className={d === days ? 'journal-choice journal-choice--selected' : 'journal-choice'}
            aria-pressed={d === days}
            onClick={() => {
              setDays(d)
              setTarget(Math.min(target, getMaxTarget(type, d)))
            }}
          >
            {d / 7} semaine{d > 7 ? 's' : ''}
          </button>
        ))}
      </div>
      <NameField value={name} onChange={setName} />
      <BigButton onClick={handleCreate} disabled={busy || !cleanName(name)}>
        Créer le défi
      </BigButton>
    </details>
  )
}
