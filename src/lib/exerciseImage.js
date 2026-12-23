import { slugify } from './slugify.js'
import { EXERCISE_MUSCLES, resolveExerciseCanonicalKey } from '../domain/muscleGroups.js'

// WebP en priorité (format final après compression automatique, voir
// scripts/compress-exercise-images.mjs) ; .png en repli pour une image tout
// juste déposée avant qu'un build/dev n'ait eu l'occasion de la compresser ;
// .svg en dernier repli pour un schéma vectoriel fait à la main. Le support
// WebP est universel sur les navigateurs actuels (Safari inclus depuis
// 2020) : pas besoin d'un vrai PNG de secours en production.
const EXTENSIONS = ['webp', 'png', 'svg']

// Chemins candidats de l'illustration d'un exercice, dérivés automatiquement
// de son nom (public/exercices/<nom-slugifié>.<ext>) : aucune correspondance
// à tenir à jour dans le code, déposer un fichier dans ce dossier suffit. On
// ne peut pas vérifier l'existence des fichiers à l'avance côté client — le
// composant qui affiche l'image (voir components/ExerciseImage.jsx) essaie
// chaque extension dans l'ordre et se masque si aucune ne charge.
// Variante de hauteur de poulie ("... vis-à-vis (haute)") : retombe sur
// l'image de l'exercice de base si elle n'a pas la sienne.
const HEIGHT_SUFFIX = /-vis-a-vis-(haute|moyenne|basse)$/

// Exercices génériques du catalogue illustrés par leur variante la plus
// courante.
const GENERIC_IMAGES = {
  tractions: 'tractions-pronation',
  'developpe-couche': 'developpe-couche-barre',
  'developpe-militaire': 'developpe-militaire-barre-debout',
  dips: 'dips-sur-barres-paralleles-buste-penche',
}

// Nom saisi autrement que dans le catalogue ("Tirage vertical poulie haute",
// "Curl marteau (haltère ou machine)") : on essaie aussi l'image de
// l'exercice du catalogue auquel il correspond (même résolution que pour
// les muscles, voir domain/muscleGroups.js).
export function getExerciseImageCandidates(exerciseName) {
  const slug = slugify(exerciseName)
  const key = resolveExerciseCanonicalKey(exerciseName)
  const canonical = key ? slugify(EXERCISE_MUSCLES[key].name) : null
  const slugs = [slug]
  if (HEIGHT_SUFFIX.test(slug)) slugs.push(slug.replace(HEIGHT_SUFFIX, '-vis-a-vis'))
  for (const candidate of [canonical, key, GENERIC_IMAGES[key]]) {
    if (candidate && !slugs.includes(candidate)) slugs.push(candidate)
  }
  return slugs.flatMap((s) => EXTENSIONS.map((ext) => `${import.meta.env.BASE_URL}exercices/${s}.${ext}`))
}

// Illustration d'un mouvement d'échauffement ou d'étirement
// (components/RoutineRunner.jsx) : public/mouvements/<nom-slugifié>.<ext>,
// même principe que les exercices. Retombe sur public/exercices/ pour un
// mouvement qui est aussi un exercice (ex. Rameur).
// Alternatives d'échauffement qui sont le même geste qu'un mouvement déjà
// illustré : même image.
const SAME_MOVE = {
  'etirement-actif-chat-vache': 'chat-vache-mobilite-du-dos',
  'cercles-des-epaules': 'rotations-des-epaules',
  'cercles-de-bras': 'rotations-des-bras-grands-cercles',
  'rotations-des-bras': 'rotations-des-bras-grands-cercles',
  'flexions-legeres-des-coudes-a-vide': 'flexions-legeres-des-coudes',
  'montees-de-genoux-lentes': 'montees-de-genoux',
  'etirements-des-poignets': 'bras-tendu-paume-vers-le-bas-doigts-tires-vers-soi',
  'rotations-du-bassin': 'cercles-de-hanches',
  'gainage-leger-15s': 'gainage-planche',
}

export function getMoveImageCandidates(moveName) {
  const name = slugify(moveName)
  const slug = SAME_MOVE[name] ?? name
  return [
    ...EXTENSIONS.map((ext) => `${import.meta.env.BASE_URL}mouvements/${slug}.${ext}`),
    ...EXTENSIONS.map((ext) => `${import.meta.env.BASE_URL}exercices/${slug}.${ext}`),
  ]
}
