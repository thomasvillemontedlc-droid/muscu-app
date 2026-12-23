import { useCallback, useEffect, useState } from 'react'
import { withWeekTarget } from '../domain/game.js'
import { loadData, saveData } from '../storage/storage.js'

// Retient l'objectif de la semaine pour le jeu, même éteint (l'historique est
// là si on l'allume plus tard). Une erreur du jeu ne doit jamais empêcher
// d'enregistrer une séance.
function keepWeekTarget(data) {
  try {
    return withWeekTarget(data)
  } catch {
    return data
  }
}

// Hook volontairement "bête" : il synchronise un état React avec le
// localStorage. Toute la logique métier vit dans domain/*.js sous forme de
// fonctions pures (data -> nouvelle data), appelées par les pages puis
// passées à setData. Seule exception : keepWeekTarget ci-dessus.
export function useAppData() {
  const [data, setRawData] = useState(() => keepWeekTarget(loadData()))

  const setData = useCallback((update) => {
    setRawData((current) => keepWeekTarget(typeof update === 'function' ? update(current) : update))
  }, [])

  useEffect(() => {
    saveData(data)
  }, [data])

  return [data, setData]
}
