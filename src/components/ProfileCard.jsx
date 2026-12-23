import { isProfileFilled } from '../domain/meals.js'
import { ProfileFields } from './ProfileFields.jsx'
import { ProteinExplanation } from './ProteinTarget.jsx'

// Poids, taille, séances. Rempli une fois pour toutes : en haut du journal
// tant qu'il manque (avec une croix pour passer), tout en bas ensuite.
export function ProfileCard({ data, setData, onTop, onDone }) {
  function skip() {
    setData((current) => ({ ...current, settings: { ...current.settings, profileSkipped: true } }))
    onDone()
  }

  return (
    <section className="journal-card profile-card">
      <h2>Mon profil</h2>
      {onTop && (
        <button type="button" className="profile-card__skip" onClick={skip} aria-label="Ne pas remplir mon profil">
          ✕
        </button>
      )}
      {onTop && <p className="journal-card__hint">Pour savoir combien de protéines viser. À remplir une seule fois.</p>}
      <ProfileFields data={data} setData={setData} />
      <ProteinExplanation data={data} />
      <p className="journal-card__hint">
        Repère pour un adulte en bonne santé. Maladie des reins ou grossesse : demande à ton médecin.
      </p>
      {onTop && (
        <button
          type="button"
          className="journal-choice journal-choice--selected profile-card__done"
          disabled={!isProfileFilled(data)}
          onClick={onDone}
        >
          C&apos;est bon
        </button>
      )}
    </section>
  )
}
