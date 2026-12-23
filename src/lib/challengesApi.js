import { useSyncExternalStore } from 'react'
import { getScoresToSend } from '../domain/challenges.js'

// Seule partie de l'app qui parle à un serveur. N'y passent que le prénom, le
// défi et le score : ne jamais envoyer `data` d'ici. Le compte est créé sans
// email, au premier défi lancé ou relevé, jamais avant.
// La clé est publique par nature : c'est la base qui protège (supabase/schema.sql).
const SERVER_URL = import.meta.env.VITE_SUPABASE_URL
const PUBLIC_KEY = import.meta.env.VITE_SUPABASE_KEY
export const areChallengesAvailable = Boolean(SERVER_URL && PUBLIC_KEY)

// Rangés à part des données de l'app : ni l'un ni l'autre ne part dans une
// sauvegarde envoyée à quelqu'un.
const ACCOUNT_KEY = 'muscu-compte'
const CACHE_KEY = 'muscu-defis'

const MESSAGES = {
  unknown_code: 'Aucun défi en cours avec ce code.',
  full: 'Ce défi est complet (20 personnes).',
  too_many: 'Tu as déjà 10 défis en cours. Quittes-en un pour continuer.',
  bad_start: "La date de ton téléphone n'a pas l'air juste.",
  rate: 'Trop de demandes. Réessaie dans une heure.',
}

function toMessage(error) {
  const known = Object.keys(MESSAGES).find((key) => error?.message?.includes(key))
  if (known) return MESSAGES[known]
  if (error?.status === 429) return MESSAGES.rate
  if (!navigator.onLine || /fetch|network|load failed/i.test(error?.message ?? '')) return 'Pas de connexion. Réessaie quand tu as du réseau.'
  return "Ça n'a pas marché. Réessaie."
}

// Chargée seulement quand on s'en sert : l'app reste légère sans les défis.
let client = null
async function getClient() {
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(SERVER_URL, PUBLIC_KEY, { auth: { storageKey: ACCOUNT_KEY, detectSessionInUrl: false } }),
  )
  try {
    return await client
  } catch (error) {
    client = null
    throw error
  }
}

async function call(name, args) {
  const { data, error } = await (await getClient()).rpc(name, args)
  if (error) throw error
  return data
}

export const hasAccount = () => localStorage.getItem(ACCOUNT_KEY) != null

async function signIn() {
  const { auth } = await getClient()
  const { data } = await auth.getSession()
  if (data.session) return
  const { error } = await auth.signInAnonymously()
  if (error) throw error
}

// Dernière liste reçue, gardée pour l'affichage hors-ligne.
const listeners = new Set()
function readCache() {
  try {
    const list = JSON.parse(localStorage.getItem(CACHE_KEY))
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}
let challenges = readCache()

function setChallenges(list) {
  challenges = list
  localStorage.setItem(CACHE_KEY, JSON.stringify(list))
  for (const listener of listeners) listener()
}

export function useChallenges() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => challenges,
  )
}

const refresh = async () => setChallenges(await call('my_challenges'))

async function sendScores(data) {
  const scores = getScoresToSend(data, challenges)
  for (const score of scores) await call('send_score', score)
  return scores.length > 0
}

// En fond, quand une séance ou un sport s'ajoute. Sans réseau, le prochain
// passage rattrape.
export async function syncScores(data) {
  if (!hasAccount() || challenges.length === 0) return
  try {
    if (await sendScores(data)) await refresh()
  } catch (error) {
    console.warn('Score de défi non envoyé, nouvel essai plus tard', error)
  }
}

// Actions de la page : { value } ou { error: "message à afficher" }.
const attempt = (action) => async (...args) => {
  try {
    return { value: await action(...args) }
  } catch (error) {
    console.warn('Défis', error)
    return { error: toMessage(error) }
  }
}

export const openChallenges = attempt(async (data) => {
  if (!hasAccount()) return
  await refresh()
  if (await sendScores(data)) await refresh()
})

export const previewChallenge = attempt((code) => call('preview_challenge', { code }))

export const createChallenge = attempt(async (data, fields) => {
  await signIn()
  const code = await call('create_challenge', fields)
  await refresh()
  if (await sendScores(data)) await refresh()
  return challenges.find((c) => c.code === code)
})

export const joinChallenge = attempt(async (data, code, name) => {
  await signIn()
  await call('join_challenge', { code, name })
  await refresh()
  if (await sendScores(data)) await refresh()
})

export const leaveChallenge = attempt(async (id) => {
  await call('leave_challenge', { challenge: id })
  await refresh()
})

export const deleteAccount = attempt(async () => {
  await call('delete_account')
  await (await getClient()).auth.signOut({ scope: 'local' })
  localStorage.removeItem(ACCOUNT_KEY)
  setChallenges([])
})
