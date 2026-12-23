import { getDayKey, shiftDayKey } from './journal.js'
import { isCounted } from './weeks.js'

// Défis sportifs entre amis. Le score se calcule ici, sur le téléphone : seul
// le total part en ligne (lib/challengesApi.js, supabase/schema.sql). Jamais
// de défi sur le sommeil, le poids ou les repas : le score en dirait trop.
const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`

export const CHALLENGE_TYPES = [
  {
    id: 'seances', icon: '🏋️', label: 'Séances de muscu', perDay: true, start: 3, step: 1,
    title: (n) => plural(n, 'séance de muscu', 'séances de muscu'),
    count: (data, inRange) => data.sessions.filter((s) => isCounted(s) && inRange(getDayKey(new Date(s.date)))).length,
  },
  {
    id: 'minutes', icon: '🏃', label: "Minutes d'autres sports", max: 3000, start: 90, step: 15,
    title: (n) => `${n} minutes d'autres sports`,
    count: (data, inRange) => (data.activities ?? []).filter((a) => inRange(a.day)).reduce((sum, a) => sum + a.minutes, 0),
  },
]
export const DURATIONS = [7, 14, 28]
export const MAX_NAME = 20
const MAX_SCORE = 10000

export const getType = (id) => CHALLENGE_TYPES.find((t) => t.id === id)
export const getMaxTarget = (type, days) => (type.perDay ? days : type.max)
export const getChallengeTitle = (c) => getType(c.type).title(c.target)
export const cleanName = (name) => (name ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME)

const formatDay = (day) => `${day.slice(8)}/${day.slice(5, 7)}`
export const formatPeriod = (c) => `du ${formatDay(c.starts)} au ${formatDay(c.ends)}`

export function getMyScore(data, { type, starts, ends }) {
  return Math.min(MAX_SCORE, Math.round(getType(type).count(data, (day) => day >= starts && day <= ends)))
}

export const isOver = (challenge, today = getDayKey()) => today > challenge.ends

// Scores à envoyer : ceux qui ont changé. Le serveur accepte encore pendant 2
// jours après la fin, pour qui n'avait pas de réseau.
export function getScoresToSend(data, challenges, today = getDayKey()) {
  return challenges
    .filter((c) => getType(c.type) && today <= shiftDayKey(c.ends, 2))
    .map((c) => ({ challenge: c.id, score: getMyScore(data, c), sent: c.members.find((m) => m.me)?.score }))
    .filter(({ score, sent }) => sent != null && score !== sent)
    .map(({ challenge, score }) => ({ challenge, score }))
}

// "abcd-efgh ", ou un message entier avec le lien : garde les 8 caractères.
export function parseCode(text) {
  const plain = /code=([^&\s]+)/.exec(text ?? '')?.[1] ?? text ?? ''
  const code = plain.toUpperCase().replace(/[^A-Z0-9]/g, '')
  return /^[2-9A-HJ-NP-Z]{8}$/.test(code) ? code : null
}

export const formatCode = (code) => `${code.slice(0, 4)}-${code.slice(4)}`

export function buildInvite(challenge, name, baseUrl) {
  return `${name} te défie : ${getChallengeTitle(challenge)}, ${formatPeriod(challenge)}. Tu relèves ?\n${baseUrl}#/defis?code=${challenge.code}\nCode : ${formatCode(challenge.code)}`
}
