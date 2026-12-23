import { useEffect } from 'react'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import { isFeatureOn } from '../domain/testFeatures.js'
import { areChallengesAvailable, syncScores } from '../lib/challengesApi.js'

// Envoie le score des défis en cours quand il change, où qu'on soit dans
// l'app. N'affiche rien, et ne fait rien pour qui n'a pas de défi.
export function ChallengeSync() {
  const { data } = useAppDataContext()
  const { sessions, activities } = data
  const on = areChallengesAvailable && isFeatureOn(data, 'game')
  useEffect(() => {
    if (!on) return
    const sync = () => syncScores({ sessions, activities })
    const timer = setTimeout(sync, 1500)
    window.addEventListener('online', sync)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('online', sync)
    }
  }, [on, sessions, activities])
  return null
}
