import { useEffect, useState } from 'react'
import { getOfflineStatus } from '../lib/offline.js'

// Dit si l'app est prête à s'ouvrir sans réseau (lib/offline.js).
export function OfflineStatus() {
  const [status, setStatus] = useState(null)

  useEffect(() => {
    let active = true
    const refresh = () =>
      getOfflineStatus()
        .then((next) => active && setStatus(next))
        .catch(() => {})
    refresh()
    const timer = setInterval(refresh, 2000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  const ready = status?.app
  const complete = ready && status.images >= status.total
  return (
    <section className="settings-section">
      <h2>Hors ligne</h2>
      <p>
        {!ready && "Pas encore prêt. Garde l'app ouverte un instant avec du réseau."}
        {ready && !complete && `L'app s'ouvre sans réseau. Images : ${status.images} sur ${status.total}, le reste arrive avec du réseau.`}
        {complete && "Tout est prêt : l'app et ses images marchent sans réseau."}
      </p>
    </section>
  )
}
