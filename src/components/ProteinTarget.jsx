import { getDayProtein, getProfile, getProteinTarget, getSportDaysPerWeek } from '../domain/meals.js'

// Protéines du jour face au repère de la personne. Ne compte que les aliments
// ajoutés un par un : le texte libre ne dit pas les quantités.
export function ProteinTarget({ data, entry }) {
  const profile = getProfile(data)
  const { value: sessions, measured } = getSportDaysPerWeek(data)
  const target = getProteinTarget(profile, sessions)
  const day = getDayProtein(entry)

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
      <p className="journal-card__hint">
        {target
          ? `Besoin de base : ${target.min} g. Avec ${sessions} séance${sessions > 1 ? 's' : ''} par semaine${
              measured ? ' (tes 4 dernières semaines)' : ''
            }, vise jusqu'à ${target.grams} g.`
          : 'Indique ton poids dans « Mon profil » pour savoir combien viser par jour.'}
        {day.unknown > 0 && ` ${day.unknown} aliment${day.unknown > 1 ? 's' : ''} sans valeur, non compté${day.unknown > 1 ? 's' : ''}.`}
      </p>
    </div>
  )
}
