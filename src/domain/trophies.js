import { getBuildings, LOOT } from './camp.js'
import { getBestStreak, getSessionRecords } from './game.js'
import { getDayFoods, hasMealNotes } from './foods.js'
import { getSleepMinutes } from './journal.js'
import { isCounted } from './weeks.js'

// Trophées : grandes étapes, recalculées depuis l'historique. Sans points,
// pour le plaisir. Le record compte par nombre, jamais par charge.
export function getTrophies(data, now = new Date()) {
  const sessions = data.sessions.filter(isCounted)
  const days = Object.values(data.journal ?? {})
  const buildings = getBuildings(data)
  const streak = getBestStreak(data, now)
  const records = sessions.reduce((sum, s) => sum + getSessionRecords(sessions, s).length, 0)
  const foods = new Set(days.flatMap((d) => [...getDayFoods(d)]))
  const long = days.filter((d) => getSleepMinutes(d) >= 420).length

  return [
    { id: 'first', icon: '🥇', name: 'Première pierre', what: 'Terminer une séance', have: sessions.length, target: 1 },
    { id: 's25', icon: '💪', name: 'Habitué', what: 'Terminer 25 séances', have: sessions.length, target: 25 },
    { id: 's100', icon: '🏛️', name: 'Centurion', what: 'Terminer 100 séances', have: sessions.length, target: 100 },
    { id: 'w4', icon: '🔥', name: 'Un mois tenu', what: "4 semaines réussies d'affilée", have: streak, target: 4 },
    { id: 'w12', icon: '☄️', name: 'Un trimestre tenu', what: "12 semaines réussies d'affilée", have: streak, target: 12 },
    { id: 'records', icon: '🏆', name: 'Chasseur de records', what: 'Battre 10 records', have: records, target: 10 },
    { id: 'n30', icon: '🌙', name: 'Bon dormeur', what: '30 nuits de 7 heures ou plus', have: long, target: 30 },
    { id: 'm30', icon: '🍽️', name: 'À table', what: 'Noter 30 jours de repas', have: days.filter((d) => hasMealNotes(d)).length, target: 30 },
    { id: 'varied', icon: '🥗', name: 'Assiette variée', what: "Goûter à 5 familles d'aliments bénéfiques", have: ['veg', 'pulses', 'grains', 'nuts', 'fish'].filter((id) => foods.has(id)).length, target: 5 },
    { id: 'village', icon: '🏕️', name: 'Vrai village', what: 'Construire les 6 bâtiments', have: buildings.filter((b) => b.level > 0).length, target: 6 },
    { id: 'max', icon: '🏰', name: 'Architecte', what: 'Un bâtiment au niveau 6', have: Math.max(...buildings.map((b) => b.level)), target: 6 },
    { id: 'loot', icon: '🐉', name: 'Collection complète', what: 'Trouver toutes les décorations', have: data.camp?.found?.length ?? 0, target: LOOT.length },
  ].map((t) => ({ ...t, have: Math.min(t.have, t.target), done: t.have >= t.target }))
}
