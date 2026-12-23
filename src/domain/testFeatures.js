// Fonctions "en test" : allumées d'office, à éteindre une par une dans
// Réglages. Éteintes, l'app est exactement l'app d'origine (programme,
// séance, historique, progression). Leurs données restent enregistrées :
// éteindre puis rallumer ne fait rien perdre.
export const TEST_FEATURES = [
  { id: 'game', name: 'Le jeu', text: 'Points, niveaux, quêtes, camp à faire grandir et défis entre amis.' },
  { id: 'coach', name: 'Le bilan', text: "Analyse de tes séances, de ton sommeil et de tes repas, avec des conseils sourcés." },
  { id: 'quiz', name: 'Le quiz du repos', text: 'Une question par exercice pendant tes pauses, sur tes muscles et ton entraînement.' },
]

export function isFeatureOn(data, id) {
  return data.settings?.testFeatures?.[id] !== false
}

export function setFeature(data, id, on) {
  return {
    ...data,
    settings: { ...data.settings, testFeatures: { ...data.settings?.testFeatures, [id]: on } },
  }
}
