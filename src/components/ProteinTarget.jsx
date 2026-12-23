import { getDayProtein, getProfile, getProteinStatus, getProteinTarget, getSportDaysPerWeek } from '../domain/meals.js'

const VERDICTS = { yes: '✓ Suffisant', about: 'Un peu juste', no: 'Pas assez' }

// Protéines du jour, estimées d'après les repas, face au repère de la personne.
export function ProteinTarget({ data, entry }) {
  const target = getProteinTarget(getProfile(data), getSportDaysPerWeek(data).value)
  const grams = getDayProtein(data, entry)

  let hint = null
  if (!target) hint = 'Ajoute ton poids dans « Mon profil » pour savoir combien viser.'
  else if (grams === 0) hint = 'Écris tes repas, le calcul se fait tout seul.'
  // Verdict de l'app, sans tenir compte des réponses données à la main avant.
  // Rien tant que midi et soir ne sont pas notés, sauf si le compte y est déjà.
  else hint = grams >= target.grams * 0.9 ? VERDICTS.yes : VERDICTS[getProteinStatus(data, { ...entry, protein: null }, target)]

  return (
    <div className="protein-target">
      <p className="protein-target__total">
        {grams > 0 && 'Environ '}
        <strong>{grams} g</strong> de protéines{target ? ` sur ${target.grams} g` : ''}
      </p>
      {target && (
        <span className="protein-target__track">
          <span style={{ width: `${Math.min(100, (grams / target.grams) * 100)}%` }} />
        </span>
      )}
      {hint && <p className="journal-card__hint">{hint}</p>}
    </div>
  )
}

// D'où vient le repère, affiché avec le profil.
export function ProteinExplanation({ data }) {
  const { value: sessions, measured } = getSportDaysPerWeek(data)
  const target = getProteinTarget(getProfile(data), sessions)
  if (!target) return null
  return (
    <p className="journal-card__hint">
      Protéines, besoin de base : {target.min} g. Avec {sessions} séance{sessions > 1 ? 's' : ''} par semaine
      {measured ? ' (tes 4 dernières semaines)' : ''}, vise jusqu&apos;à {target.grams} g.
    </p>
  )
}
