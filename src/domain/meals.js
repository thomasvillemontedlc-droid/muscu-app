import { createId } from '../storage/ids.js'
import { FOOD_LIST } from './foodData.js'
import { FOODS, getMealFoods, toPlain } from './foods.js'
import { getDayKey, shiftDayKey } from './journal.js'
import { getMeal, getMeals, UNSORTED, updateMeal } from './mealTimes.js'
import { countSickDays } from './sickBreaks.js'
import { isCounted } from './weeks.js'

// Aliments précis d'une journée (journal[jour].items) :
// { id, foodId, name, family, grams, protein }. `protein` = grammes de
// protéines pour 100 g, recopié à l'ajout : une journée passée ne change pas
// si la base évolue. null = inconnu.

// Portion de référence prévue pour ce gabarit.
const REFERENCE_BODY = { weight: 70, height: 175 }
// 10 × poids + 6,25 × taille : la part "gabarit" de la formule de
// Mifflin-St Jeor (dépense au repos). Estimation, bornée pour rester
// réaliste.
const bodySize = ({ weight, height }) => 10 * weight + 6.25 * height

export function getProfile(data) {
  const { bodyWeightKg: weight, heightCm: height } = data.settings ?? {}
  // Hors de ces bornes : saisie en cours ("7" avant "75") ou erreur.
  return { weight: weight >= 30 && weight <= 250 ? weight : null, height: height >= 100 && height <= 230 ? height : null }
}

export function getPortionScale({ weight, height }) {
  if (!weight || !height) return 1
  return Math.min(1.35, Math.max(0.75, bodySize({ weight, height }) / bodySize(REFERENCE_BODY)))
}

// Portion proposée : la dernière que la personne a réglée pour cet aliment,
// sinon la portion courante adaptée à son gabarit. Ce qui se compte (œuf,
// yaourt, tranche) reste en nombre entier.
export function getPortion(data, food) {
  const usual = data.foodPortions?.[food.id]
  if (usual) return usual
  const grams = food.portion * getPortionScale(getProfile(data))
  if (food.unit) return Math.max(1, Math.round(grams / food.unit)) * food.unit
  return Math.max(5, Math.round(grams / 10) * 10)
}

export function getProtein(food, grams) {
  return food.protein == null ? null : (food.protein * grams) / 100
}

const compare = (a, b) => a.name.localeCompare(b.name, 'fr')

export function getAllFoods(data) {
  return [...FOOD_LIST, ...(data.customFoods ?? [])].sort(compare)
}

// Début d'un mot du nom ("pou" -> Poulet, "ter" -> Pomme de terre). Les noms
// qui commencent par la saisie d'abord, puis ordre alphabétique.
export function searchFoods(foods, query, limit = Infinity) {
  const wanted = toPlain(query).trim()
  if (!wanted) return []
  const scored = foods.flatMap((food) => {
    const name = toPlain(food.name)
    if (name.startsWith(wanted)) return [[0, food]]
    return ` ${name.replace(/[^a-z0-9]+/g, ' ')}`.includes(` ${wanted}`) ? [[1, food]] : []
  })
  return scored
    .sort(([a, foodA], [b, foodB]) => a - b || compare(foodA, foodB))
    .slice(0, limit)
    .map(([, food]) => food)
}

// Fin du texte qui commence le nom de l'aliment : "midi pois ch" -> "pois ch".
// À défaut, le dernier mot.
function getTypedEnd(text, food) {
  const starts = [...text.matchAll(/[^\s,;:.+]+/g)].map((m) => m.index).slice(-4)
  const name = toPlain(food.name)
  return starts.find((i) => name.startsWith(toPlain(text.slice(i)))) ?? starts.at(-1) ?? text.length
}

// Aliments proposés pendant l'écriture, d'après la fin du texte : les trois
// derniers mots ("pois ch"), puis deux, puis le dernier (2 lettres au moins).
// Rien après une espace : le mot est fini.
export function suggestFromText(foods, text) {
  const words = /(?:[^\s,;:.+]+ ){0,2}[^\s,;:.+]{2,}$/.exec(text)?.[0].split(' ') ?? []
  const found = words.flatMap((_, i) => searchFoods(foods, words.slice(i).join(' '), 5))
  return [...new Set(found)].slice(0, 5)
}

// L'aliment choisi passe dans la liste du repas : ses lettres quittent le texte.
export function removeTypedFood(text, food) {
  return text.slice(0, getTypedEnd(text, food))
}

function updateItems(data, dayKey, change) {
  const entry = data.journal?.[dayKey] ?? {}
  return { ...data, journal: { ...data.journal, [dayKey]: { ...entry, items: change(entry.items ?? []) } } }
}

export function addMealItem(data, dayKey, food, time) {
  const { id: foodId, name, family, protein, unit, unitName } = food
  const item = { id: createId(), foodId, name, family, protein, time, grams: getPortion(data, food) }
  if (unit) Object.assign(item, { unit, unitName })
  return updateItems(data, dayKey, (items) => [...items, item])
}

// La portion réglée devient la portion proposée la prochaine fois.
export function setMealItemGrams(data, dayKey, item, grams) {
  const next = updateItems(data, dayKey, (items) => items.map((i) => (i.id === item.id ? { ...i, grams } : i)))
  return grams > 0 ? { ...next, foodPortions: { ...data.foodPortions, [item.foodId]: grams } } : next
}

export function removeMealItem(data, dayKey, itemId) {
  return updateItems(data, dayKey, (items) => items.filter((i) => i.id !== itemId))
}

export function moveMealItem(data, dayKey, itemId, time) {
  return updateItems(data, dayKey, (items) => items.map((i) => (i.id === itemId ? { ...i, time } : i)))
}

// Tout un repas noté au mauvais moment : il s'ajoute à celui d'arrivée.
export function moveMeal(data, dayKey, fromId, toId) {
  const entry = data.journal?.[dayKey]
  const from = getMeal(entry, fromId)
  const to = getMeal(entry, toId)
  const already = getMealFoods(to)
  // Un aliment décoché ici ne doit pas décocher celui du repas d'arrivée.
  const foods = Object.entries(from.foods ?? {}).filter(([id, on]) => on || !already.has(id))
  let next = updateMeal(data, dayKey, toId, {
    meals: [to.meals.trim(), from.meals.trim()].filter(Boolean).join(', '),
    foods: { ...to.foods, ...Object.fromEntries(foods) },
  })
  next = updateMeal(next, dayKey, fromId, { meals: '', foods: {} })
  const ids = new Set(from.items.map((i) => i.id))
  return updateItems(next, dayKey, (items) => items.map((i) => (ids.has(i.id) ? { ...i, time: toId } : i)))
}

// Aliment absent de la base : protéines pour 100 g lues sur l'étiquette, ou
// laissées vides.
export function createCustomFood({ name, family, protein }) {
  return { id: `perso-${createId()}`, name: name.trim(), family, portion: 100, protein: protein ?? null, custom: true }
}

// Portion protéinée courante d'une famille : la médiane de ses aliments. Sert
// quand on connaît la famille ("poulet" dans le texte) sans l'aliment exact.
const FAMILY_PROTEIN = Object.fromEntries(
  FOODS.map(({ id }) => {
    const grams = FOOD_LIST.filter((f) => f.family === id && f.protein != null)
      .map((f) => getProtein(f, f.portion))
      .sort((a, b) => a - b)
    return [id, grams[Math.floor(grams.length / 2)] ?? 0]
  }),
)
const MAIN_FAMILIES = ['poultry', 'fish', 'meat', 'cured']

function getMealProtein(data, meal) {
  const scale = getPortionScale(getProfile(data))
  const families = getMealFoods(meal)
  const precise = new Set(meal.items.map((i) => i.family))
  // Un burger est à la fois "viande" et "cheat meal" : compté une seule fois.
  if (!precise.has('cheat') && MAIN_FAMILIES.some((id) => families.has(id))) families.delete('cheat')
  const items = meal.items.map((i) => getProtein(i, i.grams) ?? FAMILY_PROTEIN[i.family] * scale)
  const guessed = [...families].filter((id) => !precise.has(id)).map((id) => (FAMILY_PROTEIN[id] ?? 0) * scale)
  return [...items, ...guessed].reduce((sum, grams) => sum + grams, 0)
}

// Protéines du jour, estimées par l'app : aliments précis avec leur portion,
// aliments reconnus dans le texte avec une portion courante.
export function getDayProtein(data, entry) {
  return Math.round(getMeals(entry).reduce((sum, meal) => sum + getMealProtein(data, meal), 0))
}

// Jour suffisant ? 'yes', 'about', 'no', ou null si on ne peut pas juger :
// pas de poids, ou midi et soir pas tous les deux notés. Les réponses données
// à la main avant ce calcul restent valables. Seuils (90 % et 70 % du repère) :
// choix de l'app.
export function getProteinStatus(data, entry, target) {
  if (entry?.protein) return entry.protein
  const isNoted = (id) => {
    const { meals, items } = getMeal(entry, id)
    return meals.trim().length >= 3 || items.length > 0
  }
  if (!target || !(isNoted(UNSORTED.id) || (isNoted('lunch') && isNoted('dinner')))) return null
  const ratio = getDayProtein(data, entry) / target.grams
  if (ratio >= 0.9) return 'yes'
  return ratio >= 0.7 ? 'about' : 'no'
}

// Séances par semaine, tous sports : le nombre saisi par la personne, sinon
// les jours de sport des 4 dernières semaines (jours de maladie déduits).
export function getSportDaysPerWeek(data, now = new Date()) {
  const chosen = data.settings?.sessionsPerWeek
  if (chosen != null) return { value: chosen, measured: false }
  const today = getDayKey(now)
  const from = shiftDayKey(today, -27)
  const days = new Set([
    ...data.sessions.filter(isCounted).map((s) => getDayKey(new Date(s.date))),
    ...(data.activities ?? []).map((a) => a.day),
  ])
  const count = [...days].filter((d) => d >= from && d <= today).length
  const weeks = Math.max(1, (28 - countSickDays(data, from, today)) / 7)
  return { value: Math.min(7, Math.round(count / weeks)), measured: true }
}

// Besoin de base d'un adulte (Anses) et plafond utile pour prendre du muscle
// (sources.js#proteines2018), en g par kilo. Entre les deux, on monte
// progressivement jusqu'à 3 séances par semaine : cette progression est un
// choix de l'app, pas un chiffre d'étude.
const BASE_PER_KG = 0.83
const MAX_PER_KG = 1.6
const FULL_SESSIONS = 3

// Repère par jour. Au-delà d'un IMC de 30, le poids retenu est celui d'un IMC
// de 30 : le besoin suit surtout la masse maigre. null sans poids.
export function getProteinTarget({ weight, height }, sessionsPerWeek) {
  if (!weight) return null
  const kg = height ? Math.min(weight, 30 * (height / 100) ** 2) : weight
  const perKg = BASE_PER_KG + (MAX_PER_KG - BASE_PER_KG) * Math.min(1, sessionsPerWeek / FULL_SESSIONS)
  return { grams: Math.round((kg * perKg) / 5) * 5, min: Math.round(kg * BASE_PER_KG), perKg }
}

export function isProfileFilled(data) {
  return Boolean(data.settings?.bodyWeightKg && data.settings?.heightCm)
}
