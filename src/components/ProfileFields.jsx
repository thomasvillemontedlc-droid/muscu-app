import { getSportDaysPerWeek } from '../domain/meals.js'

// Poids, taille et séances par semaine (data.settings) : ils règlent le repère
// de protéines et la portion proposée. Tout est facultatif.
export function ProfileFields({ data, setData }) {
  const { settings } = data
  const measured = getSportDaysPerWeek({ ...data, settings: { ...settings, sessionsPerWeek: null } }).value

  function update(field, value, allowZero = false) {
    const number = value === '' ? null : Number(value)
    const valid = number > 0 || (allowZero && number === 0)
    setData((current) => ({ ...current, settings: { ...current.settings, [field]: valid ? number : null } }))
  }

  return (
    <div className="profile-fields">
      <label>
        <span>Poids (kg)</span>
        <input
          type="number"
          inputMode="decimal"
          step="any"
          min="30"
          max="250"
          value={settings?.bodyWeightKg ?? ''}
          onChange={(e) => update('bodyWeightKg', e.target.value)}
        />
      </label>
      <label>
        <span>Taille (cm)</span>
        <input
          type="number"
          inputMode="numeric"
          min="100"
          max="230"
          value={settings?.heightCm ?? ''}
          onChange={(e) => update('heightCm', e.target.value)}
        />
      </label>
      <label>
        <span>Séances / sem.</span>
        <input
          type="number"
          inputMode="numeric"
          min="0"
          max="14"
          placeholder={String(measured)}
          value={settings?.sessionsPerWeek ?? ''}
          onChange={(e) => update('sessionsPerWeek', e.target.value, true)}
        />
      </label>
    </div>
  )
}
