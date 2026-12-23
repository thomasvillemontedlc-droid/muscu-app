import { shiftDayKey } from './journal.js'
import { getMeals } from './mealTimes.js'

// Familles d'aliments suivies dans le journal : on coche, ou elles sont
// reconnues dans le texte des repas. Repères de Santé publique France
// (domain/sources.js#pnns2019), comptés en JOURS où l'aliment apparaît : on
// ne connaît pas les quantités.
export const FOODS = [
  { id: 'vegetables', name: 'Légumes', words: 'legumes?(?! secs?)|salade|tomates?|carottes?|courgettes?|brocolis?|haricots verts|epinards?|poivrons?|concombres?|choux?|aubergines?|poireaux?|champignons?|ratatouille|soupe' },
  { id: 'fruits', name: 'Fruits', words: 'fruits?(?! (secs?|de mer|a coque))|pommes?(?!s? de terre)|bananes?|oranges?|clementines?|poires?|fraises?|kiwis?|raisins?|avocats?' },
  { id: 'poultry', name: 'Poulet, volaille', words: 'poulets?|dindes?|volailles?|canard|escalopes?(?! (de|d.) ?(veau|porc|boeuf|saumon|thon|foie|soja|tofu|espadon))|milanaises?' },
  { id: 'pulses', name: 'Légumes secs', words: 'legumes? secs?|lentilles?|pois chiches?|pois casses?|haricots (rouges|blancs|noirs)|houmous|chili|dhal|dal|falafels?|flageolets?' },
  { id: 'grains', name: 'Céréales complètes', words: "complete?s?|flocons? d.avoine|avoine|porridge|quinoa|sarrasin|boulgour|pain de seigle" },
  { id: 'nuts', name: 'Noix, amandes', words: 'noix(?! de (coco|muscade))|amandes?|noisettes?|cacahuetes?|pistaches?|cajou|fruits a coque' },
  { id: 'fish', name: 'Poisson', words: 'poissons?|saumon|thon|sardines?|maquereaux?|cabillaud|colin|truite|hareng|merlu|lieu noir' },
  { id: 'meat', name: 'Viande hors volaille', words: 'boeuf|steaks?(?! (de soja|vegeta|de thon|de poulet))|bolognaise|lasagnes?|porc|agneau|veau|viande hachee|burger|kebab|chili con carne' },
  { id: 'eggs', name: 'Œufs', words: 'oeufs?|omelettes?' },
  { id: 'dairy', name: 'Produits laitiers', words: 'yaourts?|yahourts?|fromages?|lait(?! de (coco|soja|avoine|amande))|skyr|petits? suisses?|emmental|mozzarella|comte' },
  { id: 'starches', name: 'Féculents', words: 'pates(?! de)|riz|pommes? de terre|patates?( douces?)?|semoule|pain|puree|gnocchis?|ble' },
  { id: 'cured', name: 'Charcuterie', words: 'jambon|saucissons?|saucisses?|lardons?|chorizo|bacon|charcuterie|rillettes|pate de campagne|merguez|salami' },
  { id: 'other', name: 'Tofu, whey, autres', words: 'tofu|tempeh|seitan|whey|proteines? en poudre|shaker|steaks? (de soja|vegetal|vegetaux)' },
  { id: 'cheat', name: 'Cheat meal', words: 'cheat ?meal|pizzas?|burgers?|kebab|frites?|nuggets|tacos|mcdo|fast.?food|raclette|glaces?|chips' },
]

const PATTERNS = FOODS.map((f) => [f.id, new RegExp(`(?<![a-z])(${f.words})(?![a-z])`)])

// Minuscules sans accents : "Œufs" -> "oeufs".
export function toPlain(text) {
  return (text ?? '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function detectFoods(text) {
  const plain = toPlain(text)
    // "sans fromage", "pas de poisson" : ne pas compter le mot qui suit.
    .replace(/(sans|pas de|pas d'|plus de) ?[a-z]+/g, ' ')
  return PATTERNS.filter(([, pattern]) => pattern.test(plain)).map(([id]) => id)
}

// Aliments d'un repas : le texte, corrigé par ce qui a été coché ou décoché
// (foods : { fish: true, meat: false }).
export function getMealFoods({ meals, foods: checked, items }) {
  const foods = new Set(detectFoods(meals))
  for (const [id, on] of Object.entries(checked ?? {})) {
    if (on) foods.add(id)
    else foods.delete(id)
  }
  // Un aliment précis ajouté compte pour sa famille, quoi que dise le texte.
  for (const item of items ?? []) foods.add(item.family)
  return foods
}

export function getDayFoods(entry) {
  const foods = new Set(getMeals(entry).flatMap((meal) => [...getMealFoods(meal)]))
  // "Fruits ou légumes" : le repère du bilan, des quêtes et des trophées (et
  // l'ancienne famille unique des journaux déjà remplis).
  if (foods.has('vegetables') || foods.has('fruits')) foods.add('veg')
  return foods
}

// Repas notés, en texte (un vrai mot, pas une lettre) ou aliment par aliment.
export function hasMealNotes(entry) {
  return getMeals(entry).some((meal) => meal.meals.trim().length >= 3 || meal.items.length > 0)
}

export function hasFoodNotes(entry) {
  return hasMealNotes(entry) || getMeals(entry).some((meal) => Object.values(meal.foods ?? {}).some(Boolean))
}

export function toggleFood(meal, id) {
  return { ...meal?.foods, [id]: !getMealFoods(meal ?? {}).has(id) }
}

// Jours où chaque aliment apparaît, sur les 7 jours finissant à `dayKey`.
export function getFoodWeek(journal, dayKey) {
  const counts = Object.fromEntries(['veg', ...FOODS.map((f) => f.id)].map((id) => [id, 0]))
  let noted = 0
  for (let i = 0; i < 7; i += 1) {
    const entry = journal?.[shiftDayKey(dayKey, -i)]
    if (!hasFoodNotes(entry)) continue
    noted += 1
    for (const id of getDayFoods(entry)) counts[id] += 1
  }
  return { counts, noted }
}
