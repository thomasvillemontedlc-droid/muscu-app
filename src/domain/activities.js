import { createId } from '../storage/ids.js'

// Autres sports, notés à la main (data.activities) :
// { id, day: "2026-12-23", sport, name, minutes, km }. km optionnel ; name
// seulement pour "Autre sport".
export const SPORTS = [
  { id: 'climb', name: 'Escalade', icon: '🧗' },
  { id: 'badminton', name: 'Badminton', icon: '🏸' },
  { id: 'basket', name: 'Basket', icon: '🏀' },
  { id: 'box', name: 'Boxe', icon: '🥊' },
  { id: 'cross', name: 'Cross-training, HIIT', icon: '⚡' },
  { id: 'dance', name: 'Danse', icon: '💃' },
  { id: 'elliptical', name: 'Elliptique', icon: '🏃' },
  { id: 'foot', name: 'Football', icon: '⚽' },
  { id: 'golf', name: 'Golf', icon: '⛳', gentle: true },
  { id: 'hand', name: 'Handball', icon: '🤾' },
  { id: 'hike', name: 'Randonnée', icon: '🥾', distance: true },
  { id: 'horse', name: 'Équitation', icon: '🏇' },
  { id: 'martial', name: 'Arts martiaux', icon: '🥋' },
  { id: 'padel', name: 'Padel', icon: '🎾' },
  { id: 'pilates', name: 'Pilates', icon: '🧘', gentle: true },
  { id: 'roller', name: 'Roller', icon: '🛼', distance: true },
  { id: 'rope', name: 'Corde à sauter', icon: '🪢' },
  { id: 'row', name: 'Rameur, aviron', icon: '🚣', distance: true },
  { id: 'rugby', name: 'Rugby', icon: '🏉' },
  { id: 'run', name: 'Course à pied', icon: '🏃', distance: true },
  { id: 'ski', name: 'Ski, snowboard', icon: '⛷️', distance: true },
  { id: 'surf', name: 'Surf', icon: '🏄' },
  { id: 'swim', name: 'Natation', icon: '🏊', distance: true },
  { id: 'tennis', name: 'Tennis', icon: '🎾' },
  { id: 'tabletennis', name: 'Tennis de table', icon: '🏓' },
  { id: 'volley', name: 'Volley', icon: '🏐' },
  { id: 'walk', name: 'Marche', icon: '🚶', gentle: true, distance: true },
  { id: 'bike', name: 'Vélo', icon: '🚴', distance: true },
  { id: 'yoga', name: 'Yoga', icon: '🧘', gentle: true },
].sort((a, b) => a.name.localeCompare(b.name, 'fr'))

const OTHER = { id: 'other', name: 'Autre sport', icon: '🏅', distance: true }
SPORTS.push(OTHER)

export function getSport(id) {
  return SPORTS.find((s) => s.id === id) ?? OTHER
}

// 1 XP pour 2 minutes (4 pour les activités douces), 60 au maximum PAR JOUR :
// au-delà, le jeu ne doit pas pousser à en faire plus. La distance ne rapporte
// rien, elle n'est là que pour mémoire.
const MAX_XP_PER_DAY = 60

export function getActivityXp(activity) {
  return Math.min(MAX_XP_PER_DAY, Math.floor(activity.minutes / (getSport(activity.sport).gentle ? 4 : 2)))
}

export function getActivitiesXp(activities) {
  const byDay = {}
  for (const a of activities ?? []) byDay[a.day] = (byDay[a.day] ?? 0) + getActivityXp(a)
  return Object.values(byDay).reduce((sum, xp) => sum + Math.min(MAX_XP_PER_DAY, xp), 0)
}

export function getDayActivities(activities, day) {
  return (activities ?? []).filter((a) => a.day === day)
}

export function addActivity(data, { day, sport, name, minutes, km }) {
  if (!(minutes > 0)) return data
  const activity = { id: createId(), day, sport, name: name?.trim() || null, minutes, km: km > 0 ? km : null }
  return { ...data, activities: [...(data.activities ?? []), activity] }
}

export function removeActivity(data, id) {
  return { ...data, activities: (data.activities ?? []).filter((a) => a.id !== id) }
}

export function formatActivity({ sport, name, minutes, km }) {
  const hours = Math.floor(minutes / 60)
  const time = hours ? `${hours} h ${String(minutes % 60).padStart(2, '0')}` : `${minutes} min`
  return `${name ?? getSport(sport).name}, ${time}${km ? `, ${String(km).replace('.', ',')} km` : ''}`
}
