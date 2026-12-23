import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import { build, getBuildings, getChests, getStage, LOOT, openChest, RARITIES } from '../domain/camp.js'
import { vibrateSuccess } from '../lib/haptics.js'
import { getTrophies } from '../domain/trophies.js'
import { getQuestReward, getWeekQuests } from '../domain/quests.js'
import { getWeekKey } from '../domain/weeks.js'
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
  const hour = new Date().getHours()
  const isNight = hour >= 21 || hour < 7
  const quests = getWeekQuests(data, getWeekKey())
  const trophies = getTrophies(data)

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
      image: `${building.id}-${getStage(building.level + 1)}`,
      title: `${building.name}, niveau ${building.level + 1}`,
      text:
        getStage(building.level + 1) > getStage(building.level)
          ? 'Nouvelle allure ! Regarde ton camp.'
          : `Grâce à : ${building.what}.`,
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
      image: result.loot.id,
      title: result.loot.name,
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

      <div className={isNight ? 'camp-view camp-view--night' : 'camp-view'}>
        <CampScene buildings={buildings} found={found} onSelect={handleBuild} />
        {event?.win && <Confetti key={event.key} />}
      </div>
      <p className="camp-event" role="status" style={event?.color ? { borderColor: event.color } : undefined}>
        {event?.image && <img src={`${import.meta.env.BASE_URL}camp/${event.image}.webp`} alt="" />}
        <span>
          <strong>{event?.title ?? 'Touche un bâtiment'}</strong>
          <span>{event?.text ?? 'Un 🔨 signale un chantier prêt.'}</span>
        </span>
      </p>

      {chests.length > 0 && (
        <button type="button" className="camp-chest" onClick={handleOpenChest}>
          <img src={`${import.meta.env.BASE_URL}camp/coffre.webp`} alt="" />
          <span>
            <strong>Ouvrir un coffre</strong>
            <span>
              {chests.length} semaine{chests.length > 1 ? 's' : ''} réussie{chests.length > 1 ? 's' : ''} à récompenser
            </span>
          </span>
        </button>
      )}

      <GameCard data={data} />

      <h2>Quêtes de la semaine</h2>
      <ul className="camp-buildings">
        {quests.map((q) => (
          <li key={q.id} className={q.done ? 'camp-building camp-building--ready' : 'camp-building'}>
            <span className="camp-building__name">
              {q.icon} {q.name}
            </span>
            <span className="camp-building__count">{q.done && '✓ '}+{getQuestReward(getWeekKey(new Date()))}</span>
            <span className="camp-building__track">
              <span style={{ width: `${(q.have / q.target) * 100}%`, background: 'var(--color-primary)' }} />
            </span>
            <span className="camp-building__count">
              {q.have} / {q.target}
            </span>
          </li>
        ))}
      </ul>
      <p className="progress-section__hint">Nouvelles quêtes chaque lundi. En rater une ne retire rien.</p>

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
              <img className={has ? undefined : 'camp-loot__unknown'} src={`${import.meta.env.BASE_URL}camp/${l.id}.webp`} alt="" loading="lazy" />
              <span>{has ? l.name : RARITIES[l.rarity].name}</span>
            </li>
          )
        })}
      </ul>

      <h2>
        Trophées {trophies.filter((t) => t.done).length} / {trophies.length}
      </h2>
      <ul className="camp-buildings">
        {trophies.map((t) => (
          <li key={t.id} className={t.done ? 'camp-trophy camp-trophy--done' : 'camp-trophy'}>
            <span className="camp-trophy__icon">{t.icon}</span>
            <span>
              <strong>{t.name}</strong>
              <span>{t.what}</span>
            </span>
            <span className="camp-building__count">{t.done ? '✓' : `${t.have} / ${t.target}`}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
