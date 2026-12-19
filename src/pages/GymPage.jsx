import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import {
  createGym,
  deleteGym,
  EQUIPMENT_GROUPS,
  getActiveGym,
  PHOTO_PRESET,
  planGymAdaptation,
  toggleEquipment,
  updateGym,
} from '../domain/gym.js'
import { BigButton } from '../components/BigButton.jsx'
import { ConfirmDialog } from '../components/ConfirmDialog.jsx'
import { getOrCreateExercise } from '../domain/exercises.js'
import { replaceExerciseInTemplates } from '../domain/templates.js'

// "Ma salle" : une ou plusieurs salles, chacune avec le matériel coché une
// fois sur place. La salle choisie filtre les exercices proposés partout
// dans l'app (voir domain/gym.js).
export function GymPage() {
  const { data, setData } = useAppDataContext()
  const [newName, setNewName] = useState('')
  const [pendingDeleteId, setPendingDeleteId] = useState(null)
  // Adaptation des séances types : choix par exercice ("templateId:exerciseId"
  // -> nom du remplaçant, '' = garder tel quel). Absent = premier remplaçant
  // proposé.
  const [adaptOpen, setAdaptOpen] = useState(false)
  const [choices, setChoices] = useState({})
  const [notice, setNotice] = useState(null)
  const gyms = data.gyms ?? []
  const activeGym = getActiveGym(data)
  const plans = adaptOpen ? planGymAdaptation(data.templates, data.exercises, activeGym) : []

  function getChoice(plan, swap) {
    const key = `${plan.templateId}:${swap.exerciseId}`
    return key in choices ? choices[key] : (swap.options[0] ?? '')
  }

  function handleApplyAdaptation() {
    let { templates, exercises } = data
    let count = 0
    let skipped = 0
    const touched = new Set()
    for (const plan of plans) {
      for (const swap of plan.swaps) {
        const target = getChoice(plan, swap)
        if (!target) continue
        const created = getOrCreateExercise(exercises, target)
        // Remplaçant déjà dans la séance (choisi pour un autre exercice) :
        // le remplacement retirerait juste l'exercice. On le garde.
        const template = templates.find((t) => t.id === plan.templateId)
        if (template.exerciseIds.includes(created.exercise.id)) {
          skipped += 1
          continue
        }
        exercises = created.exercises
        templates = replaceExerciseInTemplates(templates, [plan.templateId], swap.exerciseId, created.exercise.id)
        count += 1
        touched.add(plan.templateId)
      }
    }
    setData({ ...data, templates, exercises })
    setAdaptOpen(false)
    setChoices({})
    const done =
      count === 0
        ? 'Aucun changement appliqué.'
        : `${count} exercice${count > 1 ? 's' : ''} remplacé${count > 1 ? 's' : ''} dans ${touched.size} séance${touched.size > 1 ? 's' : ''}.`
    setNotice(
      skipped > 0
        ? `${done} ${skipped} gardé${skipped > 1 ? 's' : ''} tel${skipped > 1 ? 's' : ''} quel${skipped > 1 ? 's' : ''} : même remplaçant choisi deux fois dans une séance.`
        : done,
    )
  }

  function handleCreate(e) {
    e.preventDefault()
    const { gym, gyms: next } = createGym(gyms, newName)
    setData({ ...data, gyms: next, activeGymId: gym.id })
    setNewName('')
  }

  function handleToggle(equipmentId) {
    setData((current) => ({ ...current, gyms: toggleEquipment(current.gyms, activeGym.id, equipmentId) }))
  }

  function handleGroupAll(group, checked) {
    const ids = group.items.map((i) => i.id)
    const others = activeGym.equipmentIds.filter((id) => !ids.includes(id))
    setData((current) => ({
      ...current,
      gyms: updateGym(current.gyms, activeGym.id, { equipmentIds: checked ? [...others, ...ids] : others }),
    }))
  }

  function handlePreset() {
    const merged = [...new Set([...activeGym.equipmentIds, ...PHOTO_PRESET.equipmentIds])]
    setData((current) => ({ ...current, gyms: updateGym(current.gyms, activeGym.id, { equipmentIds: merged }) }))
  }

  function confirmDelete() {
    setData(deleteGym(data, pendingDeleteId))
    setPendingDeleteId(null)
  }

  return (
    <div className="page">
      <Link to="/settings" className="back-link">
        ← Réglages
      </Link>
      <h1>Ma salle</h1>
      <p className="progress-section__hint">
        Coche le matériel de ta salle. L'app ne te proposera plus d'exercice impossible à faire chez toi, et adapte les
        séances créées depuis un modèle.
      </p>

      {gyms.length > 0 && (
        <section className="progress-section">
          <h2>Je m'entraîne à</h2>
          <div className="gym-picker">
            {gyms.map((gym) => (
              <button
                key={gym.id}
                type="button"
                className={`weight-field__preset-button${gym.id === data.activeGymId ? ' weight-field__preset-button--selected' : ''}`}
                onClick={() => setData({ ...data, activeGymId: gym.id })}
              >
                {gym.name}
              </button>
            ))}
            <button
              type="button"
              className={`weight-field__preset-button${data.activeGymId == null ? ' weight-field__preset-button--selected' : ''}`}
              onClick={() => setData({ ...data, activeGymId: null })}
            >
              Aucune (tout afficher)
            </button>
          </div>
        </section>
      )}

      <form className="template-create" onSubmit={handleCreate}>
        <input
          type="text"
          placeholder="Nom de la salle (ex : Basic-Fit Valence Sud)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          aria-label="Nom de la nouvelle salle"
        />
        <BigButton type="submit" variant={gyms.length === 0 ? 'primary' : 'secondary'}>
          Ajouter une salle
        </BigButton>
      </form>

      {activeGym && (
        <>
          <section className="progress-section">
            <div className="gym-header">
              <input
                className="gym-header__name"
                value={activeGym.name}
                onChange={(e) =>
                  setData((current) => ({ ...current, gyms: updateGym(current.gyms, activeGym.id, { name: e.target.value }) }))
                }
                aria-label="Nom de la salle"
              />
              <span className="gym-header__count">{activeGym.equipmentIds.length} cochés</span>
            </div>
            <button type="button" className="add-set-button" onClick={handlePreset}>
              + {PHOTO_PRESET.label}
            </button>
          </section>

          {EQUIPMENT_GROUPS.map((group) => {
            const allChecked = group.items.every((i) => activeGym.equipmentIds.includes(i.id))
            return (
              <section key={group.label} className="progress-section gym-group">
                <div className="gym-group__header">
                  <h2>{group.label}</h2>
                  <button type="button" className="subtle-button" onClick={() => handleGroupAll(group, !allChecked)}>
                    {allChecked ? 'Tout décocher' : 'Tout cocher'}
                  </button>
                </div>
                <ul className="gym-group__list">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <label className="gym-group__item">
                        <input
                          type="checkbox"
                          checked={activeGym.equipmentIds.includes(item.id)}
                          onChange={() => handleToggle(item.id)}
                        />
                        {item.label}
                      </label>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}

          <section className="progress-section gym-adapt">
            <h2>Adapter mes séances</h2>
            <p className="progress-section__hint">
              Remplace dans tes séances types les exercices impossibles ici. Tu choisis chaque remplacement avant
              d'appliquer ; ton historique ne change pas.
            </p>
            {notice && (
              <p className="gym-adapt__notice" role="status">
                {notice}
              </p>
            )}
            {!adaptOpen ? (
              <BigButton variant="secondary" onClick={() => setAdaptOpen(true)}>
                Voir les changements proposés
              </BigButton>
            ) : plans.length === 0 ? (
              <p className="empty-state">Toutes tes séances sont faisables dans cette salle.</p>
            ) : (
              <>
                {plans.map((plan) => (
                  <div key={plan.templateId} className="gym-adapt__template">
                    <h3>{plan.templateName}</h3>
                    {plan.swaps.map((swap) => {
                      const key = `${plan.templateId}:${swap.exerciseId}`
                      return (
                        <label key={key} className="gym-adapt__swap">
                          <span className="gym-adapt__from">{swap.fromName}</span>
                          <select
                            className="prep-field__select"
                            value={getChoice(plan, swap)}
                            onChange={(e) => setChoices({ ...choices, [key]: e.target.value })}
                          >
                            {swap.options.map((name) => (
                              <option key={name} value={name}>
                                → {name}
                              </option>
                            ))}
                            <option value="">Garder tel quel</option>
                          </select>
                          {getChoice(plan, swap) &&
                            plan.swaps.some(
                              (other) => other.exerciseId !== swap.exerciseId && getChoice(plan, other) === getChoice(plan, swap),
                            ) && <span className="gym-adapt__none">Déjà choisi pour un autre exercice de cette séance</span>}
                          {swap.options.length === 0 && (
                            <span className="gym-adapt__none">Aucun remplaçant faisable ici</span>
                          )}
                        </label>
                      )
                    })}
                  </div>
                ))}
                <BigButton onClick={handleApplyAdaptation}>Appliquer les remplacements</BigButton>
                <button type="button" className="subtle-button" onClick={() => setAdaptOpen(false)}>
                  Annuler
                </button>
              </>
            )}
          </section>

          <button type="button" className="subtle-button subtle-button--danger" onClick={() => setPendingDeleteId(activeGym.id)}>
            Supprimer cette salle
          </button>
        </>
      )}

      <ConfirmDialog
        open={pendingDeleteId != null}
        title="Supprimer cette salle ?"
        message="Son matériel coché sera perdu. Tes séances et ton historique ne changent pas."
        confirmLabel="Supprimer"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  )
}
