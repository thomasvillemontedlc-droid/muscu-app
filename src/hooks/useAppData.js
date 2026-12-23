import { useCallback, useEffect, useState } from 'react'
import { withWeekTarget } from '../domain/game.js'
import { loadData, saveData } from '../storage/storage.js'

// Hook volontairement "bête" : il synchronise un état React avec le
// localStorage. Toute la logique métier vit dans domain/*.js sous forme de
// fonctions pures (data -> nouvelle data), appelées par les pages puis
// passées à setData. Seule exception : chaque mise à jour passe par
// withWeekTarget, qui retient l'objectif de la semaine en cours pour le jeu.
export function useAppData() {
  const [data, setRawData] = useState(() => withWeekTarget(loadData()))

  const setData = useCallback((update) => {
    setRawData((current) => withWeekTarget(typeof update === 'function' ? update(current) : update))
  }, [])

  useEffect(() => {
    saveData(data)
  }, [data])

  return [data, setData]
}
