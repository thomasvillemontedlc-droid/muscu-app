import { shiftDayKey } from './journal.js'

// Familles d'aliments suivies dans le journal : on coche, ou elles sont
// reconnues dans le texte des repas. Repères de Santé publique France
// (domain/sources.js#pnns2019), comptés en JOURS où l'aliment apparaît : on
// ne connaît pas les quantités.
export const FOODS = [
  { id: 'veg', name: 'Fruits ou légumes', words: 'legumes?(?! secs?)|fruits?(?! (secs?|de mer|a coque))|salade|tomates?|carottes?|courgettes?|brocolis?|haricots verts|epinards?|poivrons?|concombres?|choux?|aubergines?|poireaux?|champignons?|ratatouille|pommes?(?!s? de terre)|bananes?|oranges?|clementines?|poires?|fraises?|kiwis?|raisins?|avocats?|soupe' },
  { id: 'pulses', name: 'Légumes secs', words: 'legumes? secs?|lentilles?|pois chiches?|pois casses?|haricots (rouges|blancs|noirs)|houmous|chili|dhal|dal|falafels?|flageolets?' },
  { id: 'grains', name: 'Céréales complètes', words: "complete?s?|flocons? d.avoine|avoine|porridge|quinoa|sarrasin|boulgour|pain de seigle" },
  { id: 'nuts', name: 'Noix, amandes', words: 'noix(?! de (coco|muscade))|amandes?|noisettes?|cacahuetes?|pistaches?|cajou|fruits a coque' },
  { id: 'fish', name: 'Poisson', words: 'poissons?|saumon|thon|sardines?|maquereaux?|cabillaud|colin|truite|hareng|merlu|lieu noir' },
  { id: 'meat', name: 'Viande hors volaille', words: 'boeuf|steaks?(?! (de soja|vegeta|de thon|de poulet))|bolognaise|lasagnes?|porc|agneau|veau|viande hachee|burger|kebab|chili con carne' },
  { id: 'cured', name: 'Charcuterie', words: 'jambon|saucissons?|saucisses?|lardons?|chorizo|bacon|charcuterie|rillettes|pate de campagne|merguez|salami' },
]

const PATTERNS = FOODS.map((f) => [f.id, new RegExp(`(?<![a-z])(${f.words})(?![a-z])`)])

export function detectFoods(text) {
  const plain = (text ?? '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    // "sans fromage", "pas de poisson" : ne pas compter le mot qui suit.
    .replace(/(sans|pas de|pas d'|plus de) ?[a-z]+/g, ' ')
  return PATTERNS.filter(([, pattern]) => pattern.test(plain)).map(([id]) => id)
}

// Aliments du jour : le texte, corrigé par ce qui a été coché ou décoché
// (entry.foods : { fish: true, meat: false }).
export function getDayFoods(entry) {
  const foods = new Set(detectFoods(entry?.meals))
  for (const [id, on] of Object.entries(entry?.foods ?? {})) {
    if (on) foods.add(id)
    else foods.delete(id)
  }
  return foods
}

export function hasFoodNotes(entry) {
  return Boolean(entry?.meals?.trim()) || Object.values(entry?.foods ?? {}).some(Boolean)
}

export function toggleFood(entry, id) {
  return { ...entry?.foods, [id]: !getDayFoods(entry).has(id) }
}

// Jours où chaque aliment apparaît, sur les 7 jours finissant à `dayKey`.
export function getFoodWeek(journal, dayKey) {
  const counts = Object.fromEntries(FOODS.map((f) => [f.id, 0]))
  let noted = 0
  for (let i = 0; i < 7; i += 1) {
    const entry = journal?.[shiftDayKey(dayKey, -i)]
    if (!hasFoodNotes(entry)) continue
    noted += 1
    for (const id of getDayFoods(entry)) counts[id] += 1
  }
  return { counts, noted }
}
