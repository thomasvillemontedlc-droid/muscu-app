import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import { buildCoachText, describeSleepLink, getCoachReport, TARGET_SETS } from '../domain/coach.js'
import { formatSleep } from '../domain/journal.js'
import { SOURCES } from '../domain/sources.js'
import { formatDecimal } from '../lib/formatNumber.js'
import { SickBreak } from '../components/SickBreak.jsx'
import { BigButton } from '../components/BigButton.jsx'

const DOMAIN_ICONS = { sport: '🏋️', sleep: '🌙', food: '🥗', form: '🔋' }
const TRENDS = { up: '↗', flat: '→', down: '↘' }

function Source({ id }) {
  const source = SOURCES[id]
  return (
    <li>
      <a href={source.url} target="_blank" rel="noreferrer">
        {source.label}
      </a>
      <span className={`coach-trust coach-trust--${source.trust === 'solide' ? 'high' : 'mid'}`}>{source.trust}</span>
      <p>{source.says}</p>
    </li>
  )
}

function Finding({ finding }) {
  return (
    <li className={`coach-finding coach-finding--${finding.kind}`}>
      <p className="coach-finding__title">
        <span aria-hidden="true">{DOMAIN_ICONS[finding.domain]}</span> {finding.title}
      </p>
      <p>{finding.text}</p>
      {finding.sources.length > 0 && (
        <details>
          <summary>Pourquoi ?</summary>
          <ul className="coach-sources">
            {finding.sources.map((id) => (
              <Source key={id} id={id} />
            ))}
          </ul>
        </details>
      )}
    </li>
  )
}

// Le bilan des 4 dernières semaines : trois choses à faire au plus, puis le
// détail. Règles et seuils dans domain/coach.js, sources dans sources.js.
export function CoachPage() {
  const { data, setData } = useAppDataContext()
  const [notice, setNotice] = useState(null)
  const report = getCoachReport(data)
  const weight = data.settings?.bodyWeightKg ?? ''

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildCoachText(report))
      setNotice('Bilan copié.')
    } catch {
      setNotice('Copie refusée par le navigateur.')
    }
  }

  function handleWeight(e) {
    const kg = Number(e.target.value)
    setData((current) => ({ ...current, settings: { ...current.settings, bodyWeightKg: kg > 0 ? kg : null } }))
  }

  return (
    <div className="page">
      <Link to="/" className="back-link">
        ← Séances
      </Link>
      <h1>Ton bilan</h1>

      <ul className="session-stats session-stats--tiles">
        <li>
          <strong className="session-stats__value">{report.sessions}</strong>
          <span className="session-stats__label">séance{report.sessions > 1 ? 's' : ''} en 4 semaines</span>
        </li>
        <li>
          <strong className="session-stats__value">{report.sleep.count ? formatSleep(report.sleep.average) : '?'}</strong>
          <span className="session-stats__label">de sommeil en moyenne</span>
        </li>
      </ul>

      <SickBreak data={data} setData={setData} />

      <h2>À faire cette semaine</h2>
      {report.actions.length > 0 ? (
        <ol className="coach-actions">
          {report.actions.map((f) => (
            <li key={f.id}>
              <span>{f.action}</span>
              <small>
                {DOMAIN_ICONS[f.domain]} {f.title}
              </small>
            </li>
          ))}
        </ol>
      ) : (
        <p className="empty-state">
          {report.good.length > 0 ? 'Rien à changer. Continue comme ça.' : 'Pas encore assez de données pour te conseiller.'}
        </p>
      )}

      {report.missing.length > 0 && (
        <section className="journal-card">
          <h2>Pour un bilan plus juste</h2>
          <ul className="coach-missing">
            {report.missing.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
          <Link to="/journal" className="text-link">Ouvrir le journal</Link>
        </section>
      )}

      {report.good.length > 0 && (
        <>
          <h2>Ce qui va bien</h2>
          <ul className="coach-findings">
            {report.good.map((f) => (
              <Finding key={f.id} finding={f} />
            ))}
          </ul>
        </>
      )}

      {report.fixes.length > 0 && (
        <>
          <h2>À corriger</h2>
          <ul className="coach-findings">
            {report.fixes.map((f) => (
              <Finding key={f.id} finding={f} />
            ))}
          </ul>
        </>
      )}

      {report.muscles.length > 0 && (
        <>
          <h2>Séries par semaine</h2>
          <ul className="coach-bars">
            {report.muscles.map((m) => (
              <li key={m.id}>
                <span>{m.label}</span>
                <span className="coach-bars__track">
                  <span style={{ width: `${Math.min(100, (m.sets / (TARGET_SETS * 1.5)) * 100)}%` }} />
                </span>
                <strong>{formatDecimal(m.sets)}</strong>
              </li>
            ))}
          </ul>
          <p className="progress-section__hint">
            Trait : {TARGET_SETS} séries, le repère. Un muscle travaillé en secondaire compte pour une demi-série.
          </p>
        </>
      )}

      {report.trends.length > 0 && (
        <>
          <h2>Tes exercices sur 8 semaines</h2>
          <ul className="coach-trends">
            {report.trends.map((t) => (
              <li key={t.name} className={`coach-trends--${t.status}`}>
                <span>{t.name}</span>
                <strong>
                  {TRENDS[t.status]} {t.change > 0 ? '+' : ''}
                  {formatDecimal(t.change)} %
                </strong>
              </li>
            ))}
          </ul>
        </>
      )}

      <section className="journal-card">
        <h2>Ton sommeil et tes séances</h2>
        <p>{describeSleepLink(report.sleepLink)}</p>
        <p className="journal-card__hint">Un lien dans tes données n'est pas une preuve de cause.</p>
      </section>

      <section className="journal-card">
        <label>
          <span className="journal-card__label">Ton poids en kg (facultatif, pour le repère de protéines)</span>
          <input type="number" inputMode="decimal" min="30" max="250" value={weight} onChange={handleWeight} />
        </label>
      </section>

      <BigButton variant="secondary" onClick={handleCopy}>
        Copier mon bilan
      </BigButton>
      <p className="journal-card__hint" role="status">
        {notice ??
          "Des repères généraux pour un adulte en bonne santé, pas un avis médical. Grossesse, maladie ou traitement : demande d'abord à ton médecin."}
      </p>
    </div>
  )
}
