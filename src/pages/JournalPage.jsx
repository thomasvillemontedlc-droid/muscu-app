import { useState } from 'react'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import {
  buildDaySummary,
  dayKeyToDate,
  formatSleep,
  getDayKey,
  getSleepMinutes,
  getSleepWeek,
  PROTEIN_OPTIONS,
  shiftDayKey,
  updateJournalDay,
} from '../domain/journal.js'
import { FOODS, getDayFoods, toggleFood } from '../domain/foods.js'
import { BigButton } from '../components/BigButton.jsx'
import { FormPicker } from '../components/FormPicker.jsx'
import { TestFeature } from '../components/TestFeature.jsx'

// Hauteur pleine des barres de la semaine.
const FULL_BAR_MINUTES = 10 * 60

// Journal quotidien : sommeil (heures de coucher et de réveil) et repas en
// texte libre. Volontairement court, tout est optionnel et enregistré à la
// saisie. Voir domain/journal.js.
export function JournalPage() {
  const { data, setData } = useAppDataContext()
  const today = getDayKey()
  const [dayKey, setDayKey] = useState(today)
  const [notice, setNotice] = useState(null)
  const entry = data.journal?.[dayKey] ?? {}
  const sleep = getSleepMinutes(entry)
  const week = getSleepWeek(data.journal, dayKey)
  const dayLabel =
    dayKey === today
      ? "Aujourd'hui"
      : dayKeyToDate(dayKey).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })

  function update(changes) {
    setData((current) => ({ ...current, journal: updateJournalDay(current.journal, dayKey, changes) }))
  }

  function goTo(nextKey) {
    setDayKey(nextKey)
    setNotice(null)
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildDaySummary(data, dayKey))
      setNotice('Journée copiée. Colle-la dans ton application de nutrition.')
    } catch {
      setNotice('Copie refusée par le navigateur.')
    }
  }

  return (
    <div className="page">
      <h1>Journal</h1>

      <div className="journal-day">
        <button type="button" onClick={() => goTo(shiftDayKey(dayKey, -1))} aria-label="Jour précédent">
          ‹
        </button>
        <span aria-live="polite">{dayLabel}</span>
        <button
          type="button"
          onClick={() => goTo(shiftDayKey(dayKey, 1))}
          disabled={dayKey >= today}
          aria-label="Jour suivant"
        >
          ›
        </button>
      </div>

      <section className="journal-card">
        <h2>Sommeil</h2>
        <div className="journal-sleep">
          <label>
            <span>Coucher</span>
            <input type="time" value={entry.bedTime ?? ''} onChange={(e) => update({ bedTime: e.target.value })} />
          </label>
          <label>
            <span>Réveil</span>
            <input type="time" value={entry.wakeTime ?? ''} onChange={(e) => update({ wakeTime: e.target.value })} />
          </label>
        </div>
        <p className="journal-sleep__total">{sleep != null ? formatSleep(sleep) : 'Renseigne tes deux heures'}</p>

        <div className="journal-week">
          {week.days.map((day) => (
            <button
              key={day.key}
              type="button"
              className={`journal-week__day${day.key === dayKey ? ' journal-week__day--current' : ''}`}
              onClick={() => goTo(day.key)}
              aria-label={`${dayKeyToDate(day.key).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric' })} : ${
                day.minutes != null ? formatSleep(day.minutes) : 'non renseigné'
              }`}
            >
              <span className="journal-week__track">
                <span
                  className="journal-week__bar"
                  style={{ height: `${Math.min(100, ((day.minutes ?? 0) / FULL_BAR_MINUTES) * 100)}%` }}
                />
              </span>
              <span>{'DLMMJVS'[dayKeyToDate(day.key).getDay()]}</span>
            </button>
          ))}
        </div>
        {week.average != null && (
          <p className="journal-card__hint">
            Moyenne : {formatSleep(week.average)} sur {week.count} nuit{week.count > 1 ? 's' : ''} notée
            {week.count > 1 ? 's' : ''} (7 jours).
          </p>
        )}
      </section>

      <TestFeature id="coach">
        <section className="journal-card">
          <h2>Forme du jour</h2>
          <FormPicker value={entry.form} onChange={(form) => update({ form })} />
        </section>
      </TestFeature>

      <section className="journal-card">
        <h2>Repas</h2>
        <textarea
          rows={4}
          value={entry.meals ?? ''}
          onChange={(e) => update({ meals: e.target.value })}
          placeholder="Ex : midi poulet riz, soir omelette et pain"
          aria-label="Ce que tu as mangé"
        />
        <TestFeature id="coach">
          <p className="journal-card__label">Au menu (reconnu dans ton texte, corrige en touchant)</p>
          <div className="food-chips">
            {FOODS.map((food) => {
              const on = getDayFoods(entry).has(food.id)
              return (
                <button
                  key={food.id}
                  type="button"
                  className={on ? 'food-chip food-chip--on' : 'food-chip'}
                  aria-pressed={on}
                  onClick={() => update({ foods: toggleFood(entry, food.id) })}
                >
                  {food.name}
                </button>
              )
            })}
          </div>
        </TestFeature>
        <p className="journal-card__label">Assez de protéines ?</p>
        <div className="journal-choices">
          {PROTEIN_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={entry.protein === option.value ? 'journal-choice journal-choice--selected' : 'journal-choice'}
              aria-pressed={entry.protein === option.value}
              onClick={() => update({ protein: entry.protein === option.value ? null : option.value })}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <BigButton variant="secondary" onClick={handleCopy}>
        Copier ma journée
      </BigButton>
      <p className="journal-card__hint" role="status">
        {notice ?? 'Sommeil, repas et séance du jour en texte, à coller dans ton application de nutrition.'}
      </p>
    </div>
  )
}
