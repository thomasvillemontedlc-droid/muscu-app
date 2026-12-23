import { getDayProtein, getProfile, getProteinTarget, getSportDaysPerWeek } from '../domain/meals.js'
import { hasMealNotes } from '../domain/foods.js'

// Protéines du jour face au repère de la personne. Ne compte que les aliments
// ajoutés un par un : le texte libre ne dit pas les quantités.
export function ProteinTarget({ data, entry }) {
  const profile = getProfile(data)
  const { value: sessions } = getSportDaysPerWeek(data)
  const target = getProteinTarget(profile, sessions)
  const day = getDayProtein(entry)

  let hint = null
  if (!target) hint = 'Ajoute ton poids dans « Mon profil » pour savoir combien viser.'
  else if (day.count === 0 && hasMealNotes(entry)) hint = "Seuls les aliments choisis dans la liste sont comptés."
  else if (day.unknown > 0) hint = `${day.unknown} aliment${day.unknown > 1 ? 's' : ''} sans valeur, non compté${day.unknown > 1 ? 's' : ''}.`

  return (
    <div className="protein-target">
      <p className="protein-target__total">
        <strong>{day.grams} g</strong> de protéines{target ? ` sur ${target.grams} g` : ''}
      </p>
      {target && (
        <span className="protein-target__track">
          <span style={{ width: `${Math.min(100, (day.grams / target.grams) * 100)}%` }} />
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
