import { dayKeyToDate, getDayKey } from '../domain/journal.js'
import { findGap, isSickNow } from '../domain/sickBreaks.js'
import { BigButton } from './BigButton.jsx'

const format = (dayKey) => dayKeyToDate(dayKey).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })

// Déclarer une maladie, passée ou en cours (domain/sickBreaks.js). Un trou
// sans séance est proposé tout seul ; les dates restent modifiables.
export function SickBreak({ data, setData }) {
  const today = getDayKey()
  const breaks = data.sickBreaks ?? []
  const gap = findGap(data)
  const isSick = isSickNow(data)

  const setBreaks = (change) => setData((current) => ({ ...current, sickBreaks: change(current.sickBreaks ?? []) }))
  const update = (index, changes) => setBreaks((list) => list.map((b, i) => (i === index ? { ...b, ...changes } : b)))

  return (
    <section className="journal-card">
      <h2>Maladie</h2>
      {gap && !isSick && (
        <>
          <p>
            Aucune séance du {format(gap.from)} au {format(gap.to)}. Tu étais malade ?
          </p>
          <div className="journal-choices sick-break__choices">
            <button type="button" className="journal-choice journal-choice--selected" onClick={() => setBreaks((list) => [...list, gap])}>
              J&apos;étais malade
            </button>
            <button
              type="button"
              className="journal-choice"
              onClick={() => setData((current) => ({ ...current, settings: { ...current.settings, dismissedGap: gap.from } }))}
            >
              Non
            </button>
          </div>
        </>
      )}

      {breaks.map((b, index) => (
        <div key={index} className="sick-break">
          <label>
            <span className="journal-card__label">Malade du</span>
            <input
              type="date"
              value={b.from}
              max={b.to ?? today}
              onChange={(e) => e.target.value && e.target.value <= (b.to ?? today) && update(index, { from: e.target.value })}
            />
          </label>
          <label>
            <span className="journal-card__label">{b.to ? 'au' : 'au (en cours)'}</span>
            <input
              type="date"
              value={b.to ?? ''}
              min={b.from}
              max={today}
              onChange={(e) => e.target.value >= b.from && e.target.value <= today && update(index, { to: e.target.value })}
            />
          </label>
          <button type="button" className="sick-break__remove" onClick={() => setBreaks((list) => list.filter((_, i) => i !== index))}>
            Retirer
          </button>
        </div>
      ))}

      {isSick ? (
        <BigButton onClick={() => setBreaks((list) => list.map((b) => (b.to == null ? { ...b, to: today } : b)))}>Je suis guéri</BigButton>
      ) : (
        !gap && (
          <BigButton variant="secondary" onClick={() => setBreaks((list) => [...list, { from: today, to: null }])}>
            Je suis malade
          </BigButton>
        )
      )}
      <p className="journal-card__hint">Ces jours sortent du bilan et ne cassent pas ta série.</p>
    </section>
  )
}
