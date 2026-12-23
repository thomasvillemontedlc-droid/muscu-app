import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import {
  addChallenge,
  buildInvite,
  buildResult,
  CHALLENGE_TYPES,
  cleanName,
  createChallenge,
  DURATIONS,
  formatPeriod,
  getChallenges,
  getChallengeTitle,
  getMaxTarget,
  getMyScore,
  getRanking,
  getStatus,
  getType,
  MAX_NAME,
  parseShared,
  removeChallenge,
  setFriendScore,
} from '../domain/challenges.js'
import { copyText, isIosBrowser, shareText } from '../lib/shareText.js'
import { BigButton } from '../components/BigButton.jsx'
import { ConfirmDialog } from '../components/ConfirmDialog.jsx'

const STATUS = { won: '✓ Relevé', over: 'Terminé', soon: 'Bientôt', running: 'En cours' }
const NOTICES = {
  copied: 'Message copié. Colle-le dans ta conversation.',
  failed: "L'envoi n'a pas marché. Réessaie.",
}
// BASE_URL est relatif (« ./ ») : à résoudre depuis la page.
const getBaseUrl = () => new URL(import.meta.env.BASE_URL, window.location.href.split('#')[0]).href

const isEnded = (challenge) => getStatus(challenge, 0) === 'over'

// Défis entre amis par lien. Règles et format du lien dans domain/challenges.js.
export function ChallengesPage() {
  const { search } = useLocation()
  // Un nouveau lien ouvert alors que la page est déjà là repart de zéro.
  return <Challenges key={search} search={search} />
}

function Challenges({ search }) {
  const { data, setData } = useAppDataContext()
  const [received, setReceived] = useState(() => parseShared(`defis${search}`))
  const [notice, setNotice] = useState(null)
  const [toRemove, setToRemove] = useState(null)
  const [name, setName] = useState(data.settings?.firstName ?? '')
  const challenges = getChallenges(data)
  const inviting = received && !isEnded(received.challenge) && !challenges.some((c) => c.id === received.challenge.id)

  async function send(text) {
    setNotice(NOTICES[await shareText(text)] ?? null)
  }

  function handleCreate(fields) {
    const challenge = createChallenge({ ...fields, from: name })
    setData((current) => addChallenge(current, challenge, name))
    send(buildInvite(challenge, getBaseUrl()))
  }

  function handleAccept({ challenge, result }) {
    const friends = { [challenge.from]: null, ...(result && { [result.name]: result.score }) }
    setData((current) => addChallenge(current, { ...challenge, friends }, name))
    setReceived(null)
    setNotice('Défi relevé. Ton score se compte tout seul.')
  }

  function handleScore({ challenge, result }) {
    setData((current) => setFriendScore(current, challenge.id, result.name, result.score))
    setReceived(null)
    setNotice(`Score de ${result.name} ajouté.`)
  }

  return (
    <div className="page">
      <Link to="/" className="back-link">
        ← Séances
      </Link>
      <h1>Défis</h1>
      {notice && (
        <p className="challenge-notice" role="status">
          {notice}
        </p>
      )}

      {received && (
        <Received
          key={`${received.challenge.id}-${received.result?.name}-${received.result?.score}`}
          data={data}
          received={received}
          name={name}
          onName={setName}
          onAccept={() => handleAccept(received)}
          onScore={() => handleScore(received)}
          onCopy={async () => setNotice((await copyText(`${getBaseUrl()}#/defis${search}`)) === 'copied' ? "Défi copié. Ouvre maintenant l'app." : NOTICES.failed)}
        />
      )}

      {/* Invitation à l'écran : rien d'autre, pour ne pas perdre la personne. */}
      {!inviting && (
        <>
          {challenges.map((challenge) => (
            <ChallengeCard
              key={challenge.id}
              data={data}
              challenge={challenge}
              onInvite={() => send(buildInvite(challenge, getBaseUrl()))}
              onScore={() =>
                send(buildResult(challenge, data.settings?.firstName || 'Un ami', getMyScore(data, challenge), getBaseUrl()))
              }
              onRemove={() => setToRemove(challenge)}
            />
          ))}

          <NewChallenge name={name} onName={setName} onCreate={handleCreate} open={challenges.length === 0 && !received} />

          <section className="journal-card">
            <h2>Tu as reçu un message ?</h2>
            <PasteField
              onReceive={(found) => {
                setReceived(found)
                setNotice(null)
                window.scrollTo({ top: 0 })
              }}
            />
          </section>
          <p className="journal-card__hint">
            Pas de compte : chacun compte sur son téléphone et envoie son score par message. Le lien contient le défi, ton
            prénom et ton score, rien d&apos;autre.
          </p>
        </>
      )}

      <ConfirmDialog
        open={toRemove != null}
        title="Supprimer ce défi ?"
        message="Il disparaît de ton téléphone, avec les scores reçus."
        confirmLabel="Supprimer"
        danger
        onConfirm={() => {
          setData((current) => removeChallenge(current, toRemove.id))
          setToRemove(null)
        }}
        onCancel={() => setToRemove(null)}
      />
    </div>
  )
}

function NameField({ value, onChange }) {
  return (
    <label className="challenge-field">
      <span>Ton prénom (tes amis le verront)</span>
      <input type="text" maxLength={MAX_NAME} autoComplete="given-name" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}

// Défi ou score reçu par lien ou par message collé.
function Received({ data, received, name, onName, onAccept, onScore, onCopy }) {
  const { challenge, result } = received
  const known = getChallenges(data).find((c) => c.id === challenge.id)
  if (known) {
    if (!result || known.friends?.[result.name] === result.score) return null
    if (result.name === data.settings?.firstName) {
      return <p className="challenge-notice">C&apos;est ton propre score : envoie ce message à tes amis.</p>
    }
    return (
      <section className="journal-card challenge-received">
        <h2>
          {result.name} : {result.score} sur {challenge.target}
        </h2>
        <p>{getChallengeTitle(challenge)}</p>
        <BigButton onClick={onScore}>Ajouter son score</BigButton>
      </section>
    )
  }
  return <Invitation challenge={challenge} name={name} onName={onName} onAccept={onAccept} onCopy={onCopy} />
}

// Premier écran vu par un ami invité : un seul chemin, relever le défi. Le cas
// de l'app déjà installée sur iPhone reste derrière un lien.
function Invitation({ challenge, name, onName, onAccept, onCopy }) {
  const [hasApp, setHasApp] = useState(false)
  const [missing, setMissing] = useState(false)
  const ended = isEnded(challenge)
  return (
    <section className="journal-card challenge-received">
      <h2>{challenge.from} te défie</h2>
      <p className="challenge-card__title">
        {getType(challenge.type).icon} {getChallengeTitle(challenge)}
      </p>
      <p className="journal-card__hint">{ended ? 'Ce défi est terminé.' : formatPeriod(challenge)}</p>
      {!ended && !hasApp && (
        <>
          <NameField value={name} onChange={onName} />
          {missing && !cleanName(name) && <p role="alert">Écris ton prénom pour relever le défi.</p>}
          <BigButton onClick={() => (cleanName(name) ? onAccept() : setMissing(true))}>Relever le défi</BigButton>
          <p className="challenge-received__promise">Gratuit, sans compte.</p>
          {isIosBrowser() && (
            <button type="button" className="challenge-link" onClick={() => setHasApp(true)}>
              J&apos;ai déjà l&apos;app sur mon écran d&apos;accueil
            </button>
          )}
        </>
      )}
      {!ended && hasApp && (
        <>
          <ol className="challenge-steps">
            <li>Copie le défi avec le bouton.</li>
            <li>Ouvre l&apos;app depuis ton écran d&apos;accueil.</li>
            <li>Va dans « Défis entre amis » et colle-le.</li>
          </ol>
          <BigButton onClick={onCopy}>Copier le défi</BigButton>
          <button type="button" className="challenge-link" onClick={() => setHasApp(false)}>
            Retour
          </button>
        </>
      )}
    </section>
  )
}

function ChallengeCard({ data, challenge, onInvite, onScore, onRemove }) {
  const score = getMyScore(data, challenge)
  const status = getStatus(challenge, score)
  return (
    <section className={`journal-card challenge-card challenge-card--${status}`}>
      <p className="challenge-card__status">
        <span>{STATUS[status]}</span>
        <button type="button" onClick={onRemove} aria-label={`Supprimer le défi ${getChallengeTitle(challenge)}`}>
          ✕
        </button>
      </p>
      <h2 className="challenge-card__title">
        {getType(challenge.type).icon} {getChallengeTitle(challenge)}
      </h2>
      <p className="journal-card__hint">{formatPeriod(challenge)}</p>
      <ul className="challenge-ranking">
        {getRanking(data, challenge).map((row) => (
          <li key={row.me ? 'me' : `friend-${row.name}`} className={row.me ? 'challenge-ranking__me' : undefined}>
            <span>{row.name}</span>
            <span className="challenge-ranking__track">
              <span style={{ width: `${Math.min(100, ((row.score ?? 0) / challenge.target) * 100)}%` }} />
            </span>
            <span>{row.score == null ? 'pas reçu' : `${row.score} / ${challenge.target}`}</span>
          </li>
        ))}
      </ul>
      <div className="challenge-card__actions">
        <button type="button" className="journal-choice journal-choice--selected" onClick={onScore}>
          Envoyer mon score
        </button>
        {status !== 'over' && (
          <button type="button" className="journal-choice" onClick={onInvite}>
            Inviter
          </button>
        )}
      </div>
    </section>
  )
}

function NewChallenge({ name, onName, onCreate, open }) {
  const [typeId, setTypeId] = useState(CHALLENGE_TYPES[0].id)
  const [days, setDays] = useState(DURATIONS[0])
  const [target, setTarget] = useState(CHALLENGE_TYPES[0].start)
  const type = getType(typeId)
  const step = type.step ?? 1
  const max = getMaxTarget(type, days)

  function chooseType(next) {
    setTypeId(next.id)
    setTarget(next.start)
  }

  function chooseDays(next) {
    setDays(next)
    setTarget((t) => Math.min(t, getMaxTarget(type, next)))
  }

  return (
    <details className="journal-card journal-more challenge-new" open={open}>
      <summary>Lancer un défi</summary>
      {['Sport', 'Sommeil', 'Alimentation'].map((domain) => (
        <div key={domain}>
          <p className="journal-card__label">{domain}</p>
          <div className="food-chips">
            {CHALLENGE_TYPES.filter((t) => t.domain === domain).map((t) => (
              <button
                key={t.id}
                type="button"
                className={t.id === typeId ? 'food-chip food-chip--on' : 'food-chip'}
                aria-pressed={t.id === typeId}
                onClick={() => chooseType(t)}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        </div>
      ))}
      <p className="journal-card__label">Objectif</p>
      <div className="hold-target__row">
        <button type="button" onClick={() => setTarget(target - step)} disabled={target <= step} aria-label="Baisser l'objectif">
          −
        </button>
        <strong>{type.title(target)}</strong>
        <button type="button" onClick={() => setTarget(target + step)} disabled={target + step > max} aria-label="Monter l'objectif">
          +
        </button>
      </div>
      <p className="journal-card__label">Durée, à partir d&apos;aujourd&apos;hui</p>
      <div className="journal-choices">
        {DURATIONS.map((d) => (
          <button
            key={d}
            type="button"
            className={d === days ? 'journal-choice journal-choice--selected' : 'journal-choice'}
            aria-pressed={d === days}
            onClick={() => chooseDays(d)}
          >
            {d / 7} semaine{d > 7 ? 's' : ''}
          </button>
        ))}
      </div>
      <NameField value={name} onChange={onName} />
      <BigButton onClick={() => onCreate({ type: typeId, target, days })} disabled={!cleanName(name)}>
        Envoyer le défi
      </BigButton>
    </details>
  )
}

function PasteField({ onReceive }) {
  const [text, setText] = useState('')
  const wrong = text.trim() !== ''
  return (
    <label className="challenge-field">
      <span>Colle ici le message entier, défi ou score.</span>
      <textarea
        rows={2}
        placeholder="Appui long ici, puis Coller"
        value={text}
        onChange={(e) => {
          const found = parseShared(e.target.value)
          setText(found ? '' : e.target.value)
          if (found) onReceive(found)
        }}
      />
      {wrong && <small role="status">Pas de défi trouvé dans ce texte. Copie le message en entier, avec le lien.</small>}
    </label>
  )
}
