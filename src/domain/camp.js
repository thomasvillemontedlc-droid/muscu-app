import { hasMealNotes } from './foods.js'
import { getWonWeeks, isCounted } from './game.js'
import { getSleepMinutes } from './journal.js'
import { getExerciseMuscles } from './muscleGroups.js'

// Le camp : ce qu'on fait vraiment fait grandir un bâtiment, une semaine
// réussie ouvre un coffre, les trouvailles décorent le camp. Les briques sont recalculées depuis
// l'historique ; seuls les chantiers lancés et les coffres ouverts sont
// mémorisés (data.camp : { built: { id: niveau }, opened: [semaine],
// found: [id] }). On ne perd jamais rien.
export const BUILDINGS = [
  { id: 'push', name: 'Forge', what: 'pectoraux, épaules, triceps', unit: 'exercice', color: '#e85a4f', muscles: ['pectoraux', 'deltoides', 'triceps'] },
  { id: 'pull', name: 'Tour', what: 'dos et biceps', unit: 'exercice', color: '#3a7bd5', muscles: ['dorsaux', 'trapezes', 'biceps', 'brachial', 'avant-bras'] },
  { id: 'legs', name: 'Stade', what: 'jambes et fessiers', unit: 'exercice', color: '#f08a3e', muscles: ['quadriceps', 'ischio-jambiers', 'fessiers', 'mollets', 'adducteurs', 'abducteurs'] },
  { id: 'core', name: 'Temple', what: 'abdos et bas du dos', unit: 'exercice', color: '#9b6bd6', muscles: ['abdos-haut', 'abdos-bas', 'abdos-profonds', 'obliques', 'lombaires'] },
  { id: 'sleep', name: 'Refuge', what: 'sommeil', unit: 'nuit', color: '#6d7ae0' },
  { id: 'food', name: 'Cantine', what: 'repas', unit: 'jour', color: '#2fb39a' },
]

export const RARITIES = [
  { name: 'Commun', color: '#c9d6c4' },
  { name: 'Rare', color: '#5ab4ff' },
  { name: 'Épique', color: '#c27bff' },
  { name: 'Légendaire', color: '#ffc531' },
]

export const LOOT = [
  { id: 'lanternes', name: 'Lanternes', rarity: 0 },
  { id: 'banc', name: 'Banc en bois', rarity: 0 },
  { id: 'feu', name: 'Feu de camp', rarity: 0 },
  { id: 'tente', name: 'Tente', rarity: 0 },
  { id: 'cerisier', name: 'Cerisier', rarity: 1 },
  { id: 'fontaine', name: 'Fontaine', rarity: 1 },
  { id: 'haltere', name: 'Haltère géant', rarity: 1 },
  { id: 'renard', name: 'Renard coureur', rarity: 2 },
  { id: 'hibou', name: 'Hibou du repos', rarity: 2 },
  { id: 'gorille', name: 'Gorille gardien', rarity: 2 },
  { id: 'couronne', name: "Couronne d'acier", rarity: 3 },
  { id: 'dragon', name: 'Dragon du camp', rarity: 3 },
]

// Briques gagnées par une séance : une par exercice terminé et par bâtiment
// dont il travaille un muscle principal.
export function getSessionBricks(session) {
  const bricks = {}
  if (!isCounted(session)) return bricks
  for (const entry of session.entries) {
    if (session.completedExerciseIds && !session.completedExerciseIds.includes(entry.exerciseId)) continue
    const { primary } = getExerciseMuscles(entry.exerciseName)
    for (const b of BUILDINGS) {
      if (b.muscles?.some((m) => primary.includes(m))) bricks[b.id] = (bricks[b.id] ?? 0) + 1
    }
  }
  return bricks
}

function getAllBricks(data) {
  const total = {}
  for (const session of data.sessions) {
    for (const [id, n] of Object.entries(getSessionBricks(session))) total[id] = (total[id] ?? 0) + n
  }
  for (const day of Object.values(data.journal ?? {})) {
    if (getSleepMinutes(day) != null) total.sleep = (total.sleep ?? 0) + 1
    if (hasMealNotes(day)) total.food = (total.food ?? 0) + 1
  }
  return total
}

// Niveau n -> n + 1 : 3 × (n + 1) briques. 3 pour construire, puis 6, 9...
function getCost(level) {
  return 3 * (level + 1)
}

// Chaque bâtiment avec son niveau construit et l'avancée du prochain.
// `ready` : assez de briques, il reste à lancer le chantier.
export function getBuildings(data) {
  const bricks = getAllBricks(data)
  return BUILDINGS.map((building) => {
    const level = data.camp?.built?.[building.id] ?? 0
    let spent = 0
    for (let l = 0; l < level; l += 1) spent += getCost(l)
    const needed = getCost(level)
    const have = Math.max(0, (bricks[building.id] ?? 0) - spent)
    return { ...building, level, have: Math.min(have, needed), needed, ready: have >= needed }
  })
}

// Construit un niveau. `data` inchangé si les briques manquent.
export function build(data, buildingId) {
  const building = getBuildings(data).find((b) => b.id === buildingId)
  if (!building?.ready) return data
  return { ...data, camp: { ...data.camp, built: { ...data.camp?.built, [buildingId]: building.level + 1 } } }
}

// Un coffre par semaine réussie, pas encore ouvert. Aucun quand tout est trouvé.
export function getChests(data, now = new Date()) {
  if ((data.camp?.found?.length ?? 0) >= LOOT.length) return []
  const opened = new Set(data.camp?.opened)
  return getWonWeeks(data, now).filter((week) => !opened.has(week))
}

const RARITY_ODDS = [0.6, 0.88, 0.98, 1]

// Ouvre le plus ancien coffre : tire un rang, puis un objet pas encore trouvé
// de ce rang (ou du rang restant le plus proche). `rng` injecté pour les tests.
export function openChest(data, now = new Date(), rng = Math.random) {
  const [week] = getChests(data, now)
  if (!week) return { data, loot: null }
  const found = data.camp?.found ?? []
  const roll = rng()
  const rarity = RARITY_ODDS.findIndex((limit) => roll < limit)
  const left = LOOT.filter((l) => !found.includes(l.id))
  const nearest = Math.min(...left.map((l) => Math.abs(l.rarity - rarity)))
  const pool = left.filter((l) => Math.abs(l.rarity - rarity) === nearest)
  const loot = pool[Math.floor(rng() * pool.length)]
  return {
    data: { ...data, camp: { ...data.camp, opened: [...(data.camp?.opened ?? []), week], found: [...found, loot.id] } },
    loot,
  }
}

// Allure d'un bâtiment (public/camp/<id>-<allure>.webp) : change aux niveaux
// 3 et 6. 0 = pas encore construit.
export function getStage(level) {
  if (level === 0) return 0
  return level >= 6 ? 3 : level >= 3 ? 2 : 1
}

// Ce qui attend l'utilisateur dans le camp (pastille de l'accueil).
export function getCampTodo(data, now = new Date()) {
  return getBuildings(data).filter((b) => b.ready).length + getChests(data, now).length
}
