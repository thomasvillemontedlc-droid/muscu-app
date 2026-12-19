import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import {
  createGym,
  deleteGym,
  EQUIPMENT_GROUPS,
  getActiveGym,
  PHOTO_PRESET,
  toggleEquipment,
  updateGym,
} from '../domain/gym.js'
import { BigButton } from '../components/BigButton.jsx'
import { ConfirmDialog } from '../components/ConfirmDialog.jsx'

// "Ma salle" : une ou plusieurs salles, chacune avec le matériel coché une
// fois sur place. La salle choisie filtre les exercices proposés partout
// dans l'app (voir domain/gym.js).
export function GymPage() {
  const { data, setData } = useAppDataContext()
  const [newName, setNewName] = useState('')
  const [pendingDeleteId, setPendingDeleteId] = useState(null)
  const gyms = data.gyms ?? []
  const activeGym = getActiveGym(data)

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
