import { useState } from 'react'
import { isFeatureOn } from '../domain/testFeatures.js'
import {
  addActivity,
  formatActivity,
  getActivityXp,
  getDayActivities,
  getSport,
  removeActivity,
  SPORTS,
} from '../domain/activities.js'

const EMPTY = { sport: 'run', name: '', minutes: '', km: '' }

// Sports hors musculation, notés à la main pour le jour affiché.
export function OtherSports({ data, setData, dayKey }) {
  const [form, setForm] = useState(EMPTY)
  const activities = getDayActivities(data.activities, dayKey)
  const sport = getSport(form.sport)
  const isOther = form.sport === 'other'
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })
  const minutes = Math.round(Number(form.minutes))

  function handleSubmit(e) {
    e.preventDefault()
    setData((current) =>
      addActivity(current, {
        day: dayKey,
        sport: form.sport,
        name: isOther ? form.name : null,
        minutes,
        km: sport.distance ? Number(form.km) : null,
      }),
    )
    setForm({ ...EMPTY, sport: form.sport })
  }

  return (
    <section className="journal-card">
      <h2>Sport</h2>
      {activities.length > 0 && (
        <ul className="activity-list">
          {activities.map((a) => (
            <li key={a.id}>
              <span aria-hidden="true">{getSport(a.sport).icon}</span>
              <span>{formatActivity(a)}</span>
              {isFeatureOn(data, 'game') && <strong>+{getActivityXp(a)} XP</strong>}
              <button
                type="button"
                className="meal-item__remove"
                onClick={() => setData((current) => removeActivity(current, a.id))}
                aria-label={`Supprimer ${formatActivity(a)}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      <details className="journal-more">
        <summary>+ Ajouter un sport (hors musculation)</summary>
      <form className="activity-form" onSubmit={handleSubmit}>
        <label className="activity-form__wide">
          <span>Sport</span>
          <select value={form.sport} onChange={set('sport')}>
            {SPORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        {isOther && (
          <label className="activity-form__wide">
            <span>Lequel ?</span>
            <input type="text" maxLength={40} required value={form.name} onChange={set('name')} />
          </label>
        )}
        <label>
          <span>Durée (min)</span>
          <input type="number" inputMode="numeric" min="1" max="1440" required value={form.minutes} onChange={set('minutes')} />
        </label>
        {sport.distance && (
          <label>
            <span>Distance (km)</span>
            <input type="number" inputMode="decimal" step="any" min="0" placeholder="facultatif" value={form.km} onChange={set('km')} />
          </label>
        )}
        <button type="submit" className="journal-choice journal-choice--selected activity-form__wide" disabled={!(minutes > 0)}>
          Ajouter
        </button>
      </form>
      </details>
    </section>
  )
}
