import { createId } from '../storage/ids.js'
import { slugify } from '../lib/slugify.js'
import { EXERCISE_MUSCLES, getExerciseMuscles, resolveExerciseCanonicalKey } from './muscleGroups.js'

// "Ma salle" : le matériel présent dans chaque salle de l'utilisateur
// (data.gyms, la salle choisie dans data.activeGymId). Sans salle choisie,
// rien n'est filtré. Avec une salle, les exercices dont le matériel manque
// passent après les autres (sélecteur d'exercice), ne sont plus proposés
// ("Compléter ta séance") et sont remplacés à la création d'une séance
// depuis un modèle.

export const EQUIPMENT_GROUPS = [
  {
    label: 'Poids libres',
    items: [
      { id: 'barre', label: 'Barre et disques' },
      { id: 'rack', label: 'Rack / cage à squat' },
      { id: 'banc', label: 'Banc (plat ou réglable)' },
      { id: 'halteres', label: 'Haltères' },
      { id: 'barre-ez', label: 'Barre EZ' },
      { id: 'kettlebell', label: 'Kettlebells' },
      { id: 'pupitre', label: 'Pupitre à biceps' },
      { id: 'smith', label: 'Barre guidée (Smith machine)' },
      { id: 'barre-traction', label: 'Barre de traction' },
      { id: 'barres-paralleles', label: 'Barres parallèles (dips)' },
      { id: 'banc-lombaire', label: 'Banc à lombaires (chaise romaine)' },
    ],
  },
  {
    label: 'Poulies',
    items: [
      { id: 'poulie', label: 'Poulie réglable (haute / basse)' },
      { id: 'poulie-vis-a-vis', label: 'Poulies vis-à-vis' },
    ],
  },
  {
    label: 'Machines haut du corps',
    items: [
      { id: 'chest-press', label: 'Chest press (développé machine)' },
      { id: 'convergente', label: 'Développé machine convergente' },
      { id: 'pec-deck', label: 'Pec deck / Pectoral' },
      { id: 'reverse-fly', label: 'Reverse fly (oiseau machine)' },
      { id: 'shoulder-press', label: 'Shoulder press' },
      { id: 'elevations-machine', label: 'Élévations latérales machine' },
      { id: 'pulldown', label: 'Tirage vertical / Pulldown machine' },
      { id: 'low-row', label: 'Low row (rowing assis machine)' },
      { id: 'high-row', label: 'High row (rowing haut machine)' },
      { id: 'upper-back', label: 'Upper back' },
      { id: 't-bar', label: 'Rowing T-bar' },
      { id: 'pullover-machine', label: 'Pull-over machine' },
      { id: 'arm-curl', label: 'Arm curl (biceps machine)' },
      { id: 'triceps-machine', label: 'Triceps machine' },
      { id: 'dips-machine', label: 'Dips machine (assis)' },
      { id: 'chin-dip-assiste', label: 'Tractions / dips assistés' },
    ],
  },
  {
    label: 'Machines bas du corps',
    items: [
      { id: 'leg-press', label: 'Presse à cuisses' },
      { id: 'hack-squat', label: 'Hack squat' },
      { id: 'leg-extension', label: 'Leg extension' },
      { id: 'leg-curl-allonge', label: 'Leg curl allongé (prone)' },
      { id: 'leg-curl-assis', label: 'Leg curl assis' },
      { id: 'leg-curl-debout', label: 'Leg curl debout' },
      { id: 'adducteurs', label: 'Adducteurs' },
      { id: 'abducteurs', label: 'Abducteurs' },
      { id: 'mollets-debout', label: 'Mollets debout' },
      { id: 'mollets-assis', label: 'Mollets assis' },
      { id: 'hip-thrust-machine', label: 'Hip thrust machine' },
      { id: 'glute-machine', label: 'Kickback fessier machine' },
    ],
  },
  {
    label: 'Abdos et dos',
    items: [
      { id: 'abdominal-crunch', label: 'Abdominal crunch' },
      { id: 'total-abdominal', label: 'Total abdominal' },
      { id: 'rotary-torso', label: 'Rotary torso' },
      { id: 'lower-back', label: 'Lower back (lombaires machine)' },
    ],
  },
  {
    label: 'Cardio',
    items: [
      { id: 'rameur', label: 'Rameur' },
      { id: 'velo', label: 'Vélo' },
      { id: 'elliptique', label: 'Elliptique' },
      { id: 'tapis', label: 'Tapis de course' },
    ],
  },
]

export const ALL_EQUIPMENT_IDS = EQUIPMENT_GROUPS.flatMap((g) => g.items.map((i) => i.id))

// Les machines photographiées par l'utilisateur dans sa salle (étiquettes
// Technogym), pour pré-cocher une salle en un toucher.
export const PHOTO_PRESET = {
  label: 'Machines de mes photos (Basic-Fit)',
  equipmentIds: [
    'leg-curl-allonge',
    'leg-extension',
    'leg-curl-assis',
    'abdominal-crunch',
    'lower-back',
    'total-abdominal',
    'rotary-torso',
    'reverse-fly',
    'low-row',
    'chest-press',
    'pec-deck',
    'shoulder-press',
    'pulldown',
    'upper-back',
    'arm-curl',
    'chin-dip-assiste',
  ],
}

// Matériel requis, exercice par exercice quand la règle générale (plus bas)
// ne suffit pas. Chaque élément est requis ; un tableau = l'un ou l'autre.
// [] = rien de particulier (poids du corps, sol, élastique).
const EXERCISE_EQUIPMENT = {
  'developpe-a-la-machine-convergente': ['convergente'],
  'developpe-couche-a-la-machine-chest-press': ['chest-press'],
  'developpe-incline-a-la-machine': [['chest-press', 'convergente']],
  'pec-deck-butterfly': ['pec-deck'],
  'reverse-pec-deck': [['reverse-fly', 'pec-deck']],
  'developpe-epaules-a-la-machine': ['shoulder-press'],
  'elevations-laterales-a-la-machine': ['elevations-machine'],
  'tirage-vertical-a-la-machine': ['pulldown'],
  'pulldown-a-la-machine': ['pulldown'],
  'rowing-a-la-machine-assis': ['low-row'],
  'rowing-haut-a-la-machine-high-row': [['high-row', 'upper-back']],
  'upper-back-a-la-machine-haut-du-dos': ['upper-back'],
  'rowing-t-bar': ['t-bar'],
  'pull-over-a-la-machine': ['pullover-machine'],
  'curl-a-la-machine': ['arm-curl'],
  'extension-triceps-a-la-machine': ['triceps-machine'],
  'dips-machine': ['dips-machine'],
  'tractions-assistees-a-la-machine': ['chin-dip-assiste'],
  'dips-assistes-a-la-machine': ['chin-dip-assiste'],
  'presse-a-cuisses': ['leg-press'],
  'extension-mollets-a-la-presse': ['leg-press'],
  'hack-squat': ['hack-squat'],
  'leg-extension': ['leg-extension'],
  'leg-curl-allonge': ['leg-curl-allonge'],
  'leg-curl-assis': ['leg-curl-assis'],
  'leg-curl-debout-unilateral': ['leg-curl-debout'],
  'machine-adducteurs-serrer': ['adducteurs'],
  'machine-abducteurs-ecarter': ['abducteurs'],
  'abduction-hanche-a-la-machine': ['abducteurs'],
  'extension-mollets-debout-a-la-machine': ['mollets-debout'],
  'extension-mollets-assis': ['mollets-assis'],
  'hip-thrust-a-la-machine': ['hip-thrust-machine'],
  'kickback-fessier-a-la-machine': ['glute-machine'],
  'crunch-a-la-machine': ['abdominal-crunch'],
  'total-abdominal-a-la-machine': ['total-abdominal'],
  'rotation-du-buste-a-la-machine': ['rotary-torso'],
  'extension-lombaire-a-la-machine': ['lower-back'],
  'extension-lombaire-au-banc': ['banc-lombaire'],
  'rameur': ['rameur'],
  'velo': ['velo'],
  'elliptique': ['elliptique'],
  'tapis-de-course': ['tapis'],
  'step-up-sur-banc': ['banc'],
  'dips-sur-banc': ['banc'],
  'montee-de-banc-lestee': ['banc', 'halteres'],
  'souleve-de-terre': ['barre'],
  'souleve-de-terre-sumo': ['barre'],
  'squat-barre': ['barre', 'rack'],
  'front-squat': ['barre', 'rack'],
  'good-morning-barre': ['barre', 'rack'],
  'developpe-couche': ['barre', 'banc'],
  'developpe-couche-prise-serree': ['barre', 'banc'],
  'developpe-militaire': [['barre', 'halteres']],
  'clean-and-press': ['barre'],
  thruster: [['barre', 'halteres']],
  'goblet-squat': [['halteres', 'kettlebell']],
  'kettlebell-swing': ['kettlebell'],
  'squat-sumo': [['halteres', 'kettlebell', 'barre']],
  'hip-thrust': [['barre', 'halteres'], 'banc'],
  'hip-thrust-barre': ['barre', 'banc'],
  'tirage-menton-rowing-vertical': [['barre', 'halteres', 'poulie']],
  'developpe-arnold': ['halteres', 'banc'],
  'barre-au-front-skull-crusher': [['barre', 'barre-ez'], 'banc'],
  'curl-pupitre-larry-scott': ['pupitre'],
  'curl-araignee-spider-curl': ['halteres', 'banc'],
  'curl-concentre': ['halteres'],
  'souleve-de-terre-roumain': [['barre', 'halteres']],
  'souleve-de-terre-jambes-tendues': [['barre', 'halteres']],
  'releve-de-jambes-suspendu': [['barre-traction', 'barres-paralleles']],
  'releve-de-genoux-suspendu': [['barre-traction', 'barres-paralleles']],
  'suspension-a-la-barre-dead-hang': ['barre-traction'],
  'farmers-walk': [['halteres', 'kettlebell']],
  dips: [['barres-paralleles', 'chin-dip-assiste', 'dips-machine']],
}

// Règle générale, d'après le nom de l'exercice (clé canonique).
function inferEquipment(key) {
  if (key.includes('barre-guidee') || key.includes('smith')) return ['smith']
  if (key.includes('vis-a-vis')) return ['poulie-vis-a-vis']
  if (key.includes('poulie') || key.includes('face-pull') || key.includes('wood-chop')) return ['poulie']
  if (key.startsWith('tractions')) return ['barre-traction']
  if (key.startsWith('dips-sur-barres')) return ['barres-paralleles']
  const needsBench = /couche|incline|decline|assis|pull-over|unilateral/.test(key)
  if (/(^|-)ez(-|$)/.test(key)) return ['barre-ez']
  if (key.includes('haltere')) return needsBench ? ['halteres', 'banc'] : ['halteres']
  if (key.includes('barre') && !key.includes('suspension')) {
    const needs = ['barre']
    if (needsBench) needs.push('banc')
    if (key.includes('squat')) needs.push('rack')
    return needs
  }
  return []
}

export function getRequiredEquipment(exerciseName) {
  const key = resolveExerciseCanonicalKey(exerciseName)
  // Exercice inconnu (saisi à la main) : on ne sait pas, on ne bloque pas.
  if (!key) return []
  // La règle se lit sur le nom canonique (plus précis que la clé : "Curl
  // marteau haltères" a pour clé curl-marteau).
  return EXERCISE_EQUIPMENT[key] ?? inferEquipment(slugify(EXERCISE_MUSCLES[key].name))
}

export function getActiveGym(data) {
  return data.gyms?.find((g) => g.id === data.activeGymId) ?? null
}

// Faisable dans cette salle ? Toujours vrai sans salle choisie.
export function isExerciseAvailable(exerciseName, gym) {
  if (!gym) return true
  const have = new Set(gym.equipmentIds)
  return getRequiredEquipment(exerciseName).every((need) =>
    Array.isArray(need) ? need.some((id) => have.has(id)) : have.has(need),
  )
}

// Remplaçants faisables dans la salle pour un exercice qui ne l'est pas, du
// plus proche au moins proche : exercices du catalogue qui partagent au
// moins un muscle principal, classés par muscles principaux puis
// secondaires en commun ; à égalité, une machine ou du matériel passe
// devant le poids du corps (on est en salle pour s'en servir). Hors
// `excludedNames`.
export function findAvailableSubstitutes(exerciseName, gym, excludedNames = [], limit = 3) {
  const { primary, secondary } = getExerciseMuscles(exerciseName)
  if (primary.length === 0) return []
  const excluded = new Set(excludedNames.map(slugify))
  return Object.values(EXERCISE_MUSCLES)
    .filter((entry) => !excluded.has(slugify(entry.name)) && isExerciseAvailable(entry.name, gym))
    .filter((entry) => entry.primary.some((m) => primary.includes(m)))
    .map((entry) => ({
      name: entry.name,
      score:
        entry.primary.filter((m) => primary.includes(m)).length * 3 +
        entry.secondary.filter((m) => secondary.includes(m)).length +
        (getRequiredEquipment(entry.name).length > 0 ? 0.5 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.name)
}

export function findAvailableSubstitute(exerciseName, gym, excludedNames = []) {
  return findAvailableSubstitutes(exerciseName, gym, excludedNames, 1)[0] ?? null
}

// Adaptation des séances types existantes à la salle : pour chacune, ses
// exercices impossibles dans la salle, avec jusqu'à 3 remplaçants proposés
// (le premier par défaut). Rien n'est modifié ici : voir GymPage.jsx, où
// l'utilisateur choisit avant d'appliquer.
export function planGymAdaptation(templates, exercises, gym) {
  if (!gym) return []
  return templates
    .map((template) => {
      const names = template.exerciseIds.map((id) => exercises.find((e) => e.id === id)?.name).filter(Boolean)
      const swaps = template.exerciseIds
        .map((exerciseId) => exercises.find((e) => e.id === exerciseId))
        .filter((exercise) => exercise && !isExerciseAvailable(exercise.name, gym))
        .map((exercise) => ({
          exerciseId: exercise.id,
          fromName: exercise.name,
          options: findAvailableSubstitutes(exercise.name, gym, names),
        }))
      return { templateId: template.id, templateName: template.name, swaps }
    })
    .filter((plan) => plan.swaps.length > 0)
}

export function createGym(gyms, name) {
  const gym = { id: createId(), name: name.trim() || 'Ma salle', equipmentIds: [] }
  return { gym, gyms: [...gyms, gym] }
}

export function updateGym(gyms, gymId, changes) {
  return gyms.map((g) => (g.id === gymId ? { ...g, ...changes } : g))
}

export function toggleEquipment(gyms, gymId, equipmentId) {
  return gyms.map((g) => {
    if (g.id !== gymId) return g
    const has = g.equipmentIds.includes(equipmentId)
    return { ...g, equipmentIds: has ? g.equipmentIds.filter((id) => id !== equipmentId) : [...g.equipmentIds, equipmentId] }
  })
}

export function deleteGym(data, gymId) {
  return {
    ...data,
    gyms: data.gyms.filter((g) => g.id !== gymId),
    activeGymId: data.activeGymId === gymId ? null : data.activeGymId,
  }
}
