import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import { build, getBuildings, getChests, LOOT, openChest, RARITIES } from '../domain/camp.js'
import { vibrateSuccess } from '../lib/haptics.js'
import { CampScene } from '../components/CampScene.jsx'
import { Confetti } from '../components/Confetti.jsx'
import { GameCard } from '../components/GameCard.jsx'

// Le camp : bâtiments à faire grandir, coffres des semaines réussies,
// collection. Règles dans domain/camp.js.
export function CampPage() {
  const { data, setData } = useAppDataContext()
  const [event, setEvent] = useState(null)
  const buildings = getBuildings(data)
  const chests = getChests(data)
  const found = data.camp?.found ?? []

  function handleBuild(id) {
    const building = buildings.find((b) => b.id === id)
    if (!building.ready) {
      setEvent({
        key: `${id}-info`,
        title: `${building.name} : ${building.have} / ${building.needed} briques`,
        text: `Pour grandir : ${building.what}.`,
      })
      return
    }
    vibrateSuccess()
    setData(build(data, id))
    setEvent({
      key: `${id}-${building.level + 1}`,
      win: true,
      title: `${building.name}, niveau ${building.level + 1}`,
      text: `Grâce à : ${building.what}.`,
    })
  }

  function handleOpenChest() {
    const result = openChest(data)
    if (!result.loot) return
    vibrateSuccess()
    setData(result.data)
    setEvent({
      key: result.loot.id,
      win: true,
      title: `${result.loot.icon} ${result.loot.name}`,
      text: `${RARITIES[result.loot.rarity].name}. Posé dans ton camp.`,
      color: RARITIES[result.loot.rarity].color,
    })
  }

  return (
    <div className="page">
      <Link to="/" className="back-link">
        ← Séances
      </Link>
      <h1>Ton camp</h1>

      <div className="camp-view">
        <CampScene buildings={buildings} found={found} onSelect={handleBuild} />
        {event?.win && <Confetti key={event.key} />}
      </div>
      <p className="camp-event" role="status" style={event?.color ? { borderColor: event.color } : undefined}>
        <strong>{event?.title ?? 'Touche un bâtiment'}</strong>
        <span>{event?.text ?? 'Un 🔨 signale un chantier prêt.'}</span>
      </p>

      {chests.length > 0 && (
        <button type="button" className="camp-chest" onClick={handleOpenChest}>
          <span className="camp-chest__icon">🎁</span>
          <span>
            <strong>Ouvrir un coffre</strong>
            <span>
              {chests.length} semaine{chests.length > 1 ? 's' : ''} réussie{chests.length > 1 ? 's' : ''} à récompenser
            </span>
          </span>
        </button>
      )}

      <GameCard data={data} />

      <h2>Bâtiments</h2>
      <ul className="camp-buildings">
        {buildings.map((b) => (
          <li key={b.id}>
            <button type="button" onClick={() => handleBuild(b.id)} className={b.ready ? 'camp-building camp-building--ready' : 'camp-building'}>
              <span className="camp-building__name">
                {b.name} <small>{b.level ? `niv. ${b.level}` : 'à construire'}</small>
              </span>
              <span className="camp-building__what">{b.ready ? '🔨 Prêt, touche pour construire' : b.what}</span>
              <span className="camp-building__track">
                <span style={{ width: `${(b.have / b.needed) * 100}%`, background: b.color }} />
              </span>
              <span className="camp-building__count">
                {b.have} / {b.needed}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="progress-section__hint">
        1 brique par exercice terminé, par nuit notée et par jour de repas noté. Un coffre par semaine réussie.
      </p>

      <h2>
        Collection {found.length} / {LOOT.length}
      </h2>
      <ul className="camp-loot">
        {LOOT.map((l) => {
          const has = found.includes(l.id)
          return (
            <li key={l.id} style={{ borderColor: has ? RARITIES[l.rarity].color : undefined }}>
              <span className="camp-loot__icon">{has ? l.icon : '?'}</span>
              <span>{has ? l.name : RARITIES[l.rarity].name}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
