import { createId } from '../storage/ids.js'
import { getDayFoods, hasFoodNotes } from './foods.js'
import { getDayKey, getSleepMinutes, shiftDayKey } from './journal.js'
import { isCounted } from './weeks.js'

// Défis entre amis, sans compte ni serveur : tout tient dans le lien envoyé.
// Chacun compte sur son téléphone, puis renvoie son score par le même lien.
// Les scores ne sont donc pas vérifiés : c'est entre amis.

const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`
const countDays = (days, test) => days.filter((entry) => entry && test(entry)).length

export const CHALLENGE_TYPES = [
  {
    id: 'seances', domain: 'Sport', icon: '🏋️', label: 'Séances de muscu', perDay: true, start: 3,
    title: (n) => plural(n, 'séance de muscu', 'séances de muscu'),
    count: ({ data, inRange }) => data.sessions.filter((s) => isCounted(s) && inRange(getDayKey(new Date(s.date)))).length,
  },
  {
    id: 'minutes', domain: 'Sport', icon: '🏃', label: "Minutes d'autres sports", step: 15, max: 3000, start: 90,
    title: (n) => `${n} minutes d'autres sports`,
    count: ({ data, inRange }) => (data.activities ?? []).filter((a) => inRange(a.day)).reduce((sum, a) => sum + a.minutes, 0),
  },
  {
    id: 'sommeil', domain: 'Sommeil', icon: '😴', label: 'Nuits de 7 h ou plus', perDay: true, start: 5,
    title: (n) => plural(n, 'nuit de 7 h ou plus', 'nuits de 7 h ou plus'),
    count: ({ days }) => countDays(days, (d) => getSleepMinutes(d) >= 420),
  },
  {
    id: 'minuit', domain: 'Sommeil', icon: '🌙', label: 'Couché avant minuit', perDay: true, start: 5,
    title: (n) => `${plural(n, 'coucher', 'couchers')} avant minuit`,
    count: ({ days }) => countDays(days, (d) => d.bedTime >= '18:00'),
  },
  {
    id: 'legumes', domain: 'Alimentation', icon: '🥦', label: 'Fruits ou légumes', perDay: true, start: 5,
    title: (n) => `${plural(n, 'jour', 'jours')} avec des fruits ou des légumes`,
    count: ({ days }) => countDays(days, (d) => getDayFoods(d).has('veg')),
  },
  {
    id: 'sanscheat', domain: 'Alimentation', icon: '🍕', label: 'Sans cheat meal', perDay: true, start: 5,
    title: (n) => `${plural(n, 'jour noté', 'jours notés')} sans cheat meal`,
    count: ({ days }) => countDays(days, (d) => hasFoodNotes(d) && !getDayFoods(d).has('cheat')),
  },
]
export const DURATIONS = [7, 14, 28]
export const MAX_NAME = 20

export const getType = (id) => CHALLENGE_TYPES.find((t) => t.id === id)
export const getMaxTarget = (type, days) => (type.perDay ? days : type.max)
export const getChallengeTitle = (c) => getType(c.type).title(c.target)
export const getEndDay = (c) => shiftDayKey(c.start, c.days - 1)
export const cleanName = (name) => (name ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME)

const formatDay = (day) => `${day.slice(8)}/${day.slice(5, 7)}`
export const formatPeriod = (c) => `du ${formatDay(c.start)} au ${formatDay(getEndDay(c))}`

export function getMyScore(data, challenge) {
  const end = getEndDay(challenge)
  const inRange = (day) => day >= challenge.start && day <= end
  const days = Array.from({ length: challenge.days }, (_, i) => data.journal?.[shiftDayKey(challenge.start, i)])
  return getType(challenge.type).count({ data, inRange, days })
}

export function getStatus(challenge, score, today = getDayKey()) {
  if (score >= challenge.target) return 'won'
  if (today > getEndDay(challenge)) return 'over'
  return today < challenge.start ? 'soon' : 'running'
}

export function getChallenges(data) {
  return data.challenges ?? []
}

// Défis encore en cours, pour l'accueil.
export function countRunning(data, today = getDayKey()) {
  return getChallenges(data).filter((c) => today <= getEndDay(c)).length
}

export function createChallenge({ type, target, days, from }, start = getDayKey()) {
  return { id: createId().replace(/[^a-z0-9]/gi, '').slice(0, 12), type, target, days, start, from: cleanName(from), friends: {} }
}

export function addChallenge(data, challenge, myName) {
  if (getChallenges(data).some((c) => c.id === challenge.id)) return data
  return {
    ...data,
    settings: { ...data.settings, firstName: cleanName(myName) },
    challenges: [challenge, ...getChallenges(data)],
  }
}

export function removeChallenge(data, id) {
  return { ...data, challenges: getChallenges(data).filter((c) => c.id !== id) }
}

export function setFriendScore(data, id, name, score) {
  return {
    ...data,
    challenges: getChallenges(data).map((c) => (c.id === id ? { ...c, friends: { ...c.friends, [name]: score } } : c)),
  }
}

// Classement : moi, puis les scores reçus. `score` null = pas encore reçu.
export function getRanking(data, challenge) {
  const mine = { name: 'Toi', score: getMyScore(data, challenge), me: true }
  const others = Object.entries(challenge.friends ?? {}).map(([name, score]) => ({ name, score }))
  return [mine, ...others].sort((a, b) => (b.score ?? -1) - (a.score ?? -1))
}

// --- Lien ---

function buildLink(challenge, baseUrl, result) {
  const { id, type, target, days, start, from } = challenge
  const params = new URLSearchParams({ i: id, t: type, n: target, j: days, d: start, de: from })
  if (result) {
    params.set('p', result.name)
    params.set('s', result.score)
  }
  return `${baseUrl}#/defis?${params}`
}

export function buildInvite(challenge, baseUrl) {
  return `Défi de ${challenge.from} : ${getChallengeTitle(challenge)}, ${formatPeriod(challenge)}. Tu relèves ?\n${buildLink(challenge, baseUrl)}`
}

export function buildResult(challenge, name, score, baseUrl) {
  return `Défi « ${getChallengeTitle(challenge)} » : ${name} en est à ${score} sur ${challenge.target}.\n${buildLink(challenge, baseUrl, { name, score })}`
}

// Lit un message ou un lien reçu. Tout est vérifié : le lien vient d'ailleurs.
// Renvoie { challenge, result: { name, score } | null }, ou null.
export function parseShared(text) {
  const query = /defis\?(\S+)/.exec(text ?? '')?.[1]
  if (!query) return null
  const params = new URLSearchParams(query)
  const type = getType(params.get('t'))
  const id = params.get('i') ?? ''
  const start = params.get('d') ?? ''
  const days = Number(params.get('j'))
  const target = Number(params.get('n'))
  const from = cleanName(params.get('de'))
  const validDay = /^20\d\d-\d\d-\d\d$/.test(start) && shiftDayKey(start, 0) === start
  if (!type || !/^[a-z0-9]{6,12}$/i.test(id) || !validDay || !DURATIONS.includes(days) || !from) return null
  if (!Number.isInteger(target) || target < 1 || target > getMaxTarget(type, days)) return null

  const name = cleanName(params.get('p'))
  const score = Number(params.get('s'))
  const result = name && params.has('s') && Number.isInteger(score) && score >= 0 && score <= 99999 ? { name, score } : null
  return { challenge: { id, type: type.id, target, days, start, from, friends: {} }, result }
}
