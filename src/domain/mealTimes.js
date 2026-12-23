// Repas de la journée. Chacun a son texte et ses familles cochées
// (journal[jour].byMeal[id] : { meals, foods }) ; ses aliments précis sont dans
// journal[jour].items, avec `time`. Le reste (journaux d'avant) garde ses
// champs directement sur le jour.
export const MEAL_TIMES = [
  { id: 'breakfast', icon: '☕', name: 'Petit déjeuner', short: 'Matin' },
  { id: 'lunch', icon: '☀️', name: 'Midi', short: 'Midi' },
  { id: 'dinner', icon: '🌙', name: 'Soir', short: 'Soir' },
]
export const UNSORTED = { id: 'unsorted', icon: '📝', name: 'Sans repas précis' }

const isKnown = (id) => MEAL_TIMES.some((m) => m.id === id)

// Un repas, avec les mêmes champs qu'un jour : { meals, foods, items }.
export function getMeal(entry, id) {
  const items = (entry?.items ?? []).filter((i) => (isKnown(i.time) ? i.time : UNSORTED.id) === id)
  const { meals, foods } = (id === UNSORTED.id ? entry : entry?.byMeal?.[id]) ?? {}
  return { meals: meals ?? '', foods, items }
}

export function getMeals(entry) {
  return [...MEAL_TIMES, UNSORTED].map((m) => ({ ...m, ...getMeal(entry, m.id) }))
}

export function updateMeal(data, dayKey, id, changes) {
  const entry = data.journal?.[dayKey] ?? {}
  const next =
    id === UNSORTED.id
      ? { ...entry, ...changes }
      : { ...entry, byMeal: { ...entry.byMeal, [id]: { ...entry.byMeal?.[id], ...changes } } }
  return { ...data, journal: { ...data.journal, [dayKey]: next } }
}

// "Poulet, blanc ; Riz ; un peu de sauce" : aliments précis, puis le texte.
export function describeMeal({ meals, items }, formatItem = (i) => i.name) {
  return [...items.map(formatItem), meals.trim().replace(/[\s,;]+$/, '')].filter(Boolean).join(' ; ')
}
