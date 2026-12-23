import { slugify } from '../lib/slugify.js'

// Liste des groupes musculaires suivis par l'app, dans l'ordre où ils
// doivent apparaître dans les listes (récupération, muscles négligés,
// filtre du sélecteur d'exercice). Inclut avant-bras, brachial et obliques
// en plus des 14 groupes "principaux" d'origine, pour rester fidèle à la
// base d'exercices fournie (exercices-musculation.md) qui les distingue.
// Deux muscles très ponctuels de cette base (fléchisseurs de hanche,
// tibial antérieur - une seule mention chacun) sont repliés respectivement
// sur abdos bas et mollets plutôt que d'ajouter deux groupes de plus pour
// un seul exercice chacun.
// Les abdominaux sont découpés en trois zones d'accent : le grand droit
// est un seul muscle (on ne l'isole pas), mais crunchs et relevés de jambes
// ne le sollicitent pas de la même façon, et le gainage vise surtout le
// transverse (sangle profonde). Haut = crunchs, bas = relevés de jambes,
// profonds = gainage/anti-extension, et tout le travail de stabilisation
// des exercices polyarticulaires (squat, développé militaire...).
export const MUSCLE_GROUPS = [
  'pectoraux',
  'dorsaux',
  'trapezes',
  'deltoides',
  'biceps',
  'triceps',
  'avant-bras',
  'brachial',
  'abdos-haut',
  'abdos-bas',
  'abdos-profonds',
  'obliques',
  'lombaires',
  'quadriceps',
  'ischio-jambiers',
  'fessiers',
  'mollets',
  'adducteurs',
  'abducteurs',
]

const MUSCLE_LABELS = {
  pectoraux: 'Pectoraux',
  dorsaux: 'Dorsaux',
  trapezes: 'Trapèzes',
  deltoides: 'Deltoïdes',
  biceps: 'Biceps',
  triceps: 'Triceps',
  'avant-bras': 'Avant-bras',
  brachial: 'Brachial',
  'abdos-haut': 'Abdos haut',
  'abdos-bas': 'Abdos bas',
  'abdos-profonds': 'Abdos profonds',
  obliques: 'Obliques',
  lombaires: 'Lombaires',
  quadriceps: 'Quadriceps',
  'ischio-jambiers': 'Ischio-jambiers',
  fessiers: 'Fessiers',
  mollets: 'Mollets',
  adducteurs: 'Adducteurs',
  abducteurs: 'Abducteurs',
}

export function getMuscleLabel(muscleId) {
  return MUSCLE_LABELS[muscleId] ?? muscleId
}

// Base d'exercices fournie par l'utilisateur (exercices-musculation.md,
// ~130 exercices classés par groupe musculaire avec muscle principal /
// muscles secondaires). Clé = nom d'exercice slugifié, "name" = libellé
// affiché tel quel (sert aussi à peupler le catalogue, voir
// domain/exercises.js#seedDefaultExercises). Un exercice listé dans
// plusieurs sections de la source (polyarticulaires) est fusionné en une
// seule entrée avec plusieurs muscles principaux plutôt que dupliqué.
export const EXERCISE_MUSCLES = {
  // Pectoraux
  'developpe-couche-barre': { name: 'Développé couché barre', primary: ['pectoraux'], secondary: ['triceps', 'deltoides'] },
  'developpe-couche-halteres': { name: 'Développé couché haltères', primary: ['pectoraux'], secondary: ['triceps', 'deltoides'] },
  'developpe-incline-barre': { name: 'Développé incliné barre', primary: ['pectoraux'], secondary: ['deltoides', 'triceps'] },
  'developpe-incline-halteres': { name: 'Développé incliné haltères', primary: ['pectoraux'], secondary: ['deltoides', 'triceps'] },
  'developpe-decline-barre': { name: 'Développé décliné barre', primary: ['pectoraux'], secondary: ['triceps'] },
  'developpe-a-la-machine-convergente': { name: 'Développé à la machine convergente', primary: ['pectoraux'], secondary: ['triceps', 'deltoides'] },
  'ecarte-couche-halteres': { name: 'Écarté couché haltères', primary: ['pectoraux'], secondary: ['deltoides'] },
  'ecarte-incline-halteres': { name: 'Écarté incliné haltères', primary: ['pectoraux'], secondary: ['deltoides'] },
  'ecarte-a-la-poulie-vis-a-vis': { name: 'Écarté à la poulie vis-à-vis', primary: ['pectoraux'], secondary: ['deltoides'] },
  // Mêmes écartés, une entrée par hauteur de poulie : on peut en enchaîner
  // plusieurs dans une même séance, chacun avec son propre historique
  // (hauteur fixée par le nom, voir domain/exercises.js#getFixedPulleyHeight).
  'ecarte-a-la-poulie-vis-a-vis-haute': { name: 'Écarté à la poulie vis-à-vis (haute)', primary: ['pectoraux'], secondary: ['deltoides'] },
  'ecarte-a-la-poulie-vis-a-vis-moyenne': { name: 'Écarté à la poulie vis-à-vis (moyenne)', primary: ['pectoraux'], secondary: ['deltoides'] },
  'ecarte-a-la-poulie-vis-a-vis-basse': { name: 'Écarté à la poulie vis-à-vis (basse)', primary: ['pectoraux'], secondary: ['deltoides'] },
  'pec-deck-butterfly': { name: 'Pec deck (butterfly)', primary: ['pectoraux'], secondary: ['deltoides'] },
  pompes: { name: 'Pompes', primary: ['pectoraux'], secondary: ['triceps', 'deltoides', 'abdos-profonds'] },
  'pompes-declinees': { name: 'Pompes déclinées', primary: ['pectoraux'], secondary: ['triceps', 'deltoides'] },
  'pompes-diamant': { name: 'Pompes diamant', primary: ['triceps'], secondary: ['pectoraux', 'deltoides'] },
  'dips-sur-barres-paralleles-buste-penche': { name: 'Dips sur barres parallèles (buste penché)', primary: ['pectoraux'], secondary: ['triceps', 'deltoides'] },
  'pull-over-haltere': { name: 'Pull-over haltère', primary: ['pectoraux'], secondary: ['dorsaux', 'triceps'] },

  // Dorsaux
  'tractions-pronation': { name: 'Tractions pronation', primary: ['dorsaux'], secondary: ['biceps', 'trapezes', 'avant-bras'] },
  'tractions-supination': { name: 'Tractions supination', primary: ['dorsaux'], secondary: ['biceps', 'avant-bras'] },
  'tractions-prise-neutre': { name: 'Tractions prise neutre', primary: ['dorsaux'], secondary: ['biceps', 'avant-bras'] },
  'tractions-prise-serree': { name: 'Tractions prise serrée', primary: ['dorsaux'], secondary: ['biceps', 'avant-bras'] },
  'tirage-vertical-poulie-haute-pronation': { name: 'Tirage vertical poulie haute (pronation)', primary: ['dorsaux'], secondary: ['biceps', 'trapezes'] },
  'tirage-vertical-poulie-haute-supination': { name: 'Tirage vertical poulie haute (supination)', primary: ['dorsaux'], secondary: ['biceps'] },
  'tirage-vertical-prise-neutre': { name: 'Tirage vertical prise neutre', primary: ['dorsaux'], secondary: ['biceps'] },
  'tirage-horizontal-poulie-basse': { name: 'Tirage horizontal poulie basse', primary: ['dorsaux'], secondary: ['trapezes', 'biceps', 'lombaires'] },
  'rowing-barre-buste-penche': { name: 'Rowing barre buste penché', primary: ['dorsaux'], secondary: ['trapezes', 'biceps', 'lombaires'] },
  'rowing-haltere-unilateral': { name: 'Rowing haltère unilatéral', primary: ['dorsaux'], secondary: ['trapezes', 'biceps'] },
  'rowing-t-bar': { name: 'Rowing T-bar', primary: ['dorsaux'], secondary: ['trapezes', 'biceps'] },
  'rowing-a-la-machine-assis': { name: 'Rowing à la machine assis', primary: ['dorsaux'], secondary: ['trapezes', 'biceps'] },
  'pull-over-a-la-poulie-haute-bras-tendus': { name: 'Pull-over à la poulie haute (bras tendus)', primary: ['dorsaux'], secondary: ['triceps', 'abdos-profonds'] },
  'face-pull': { name: 'Face pull', primary: ['trapezes'], secondary: ['deltoides', 'dorsaux'] },

  // Trapèzes
  'shrugs-barre': { name: 'Shrugs barre', primary: ['trapezes'], secondary: ['avant-bras'] },
  'shrugs-halteres': { name: 'Shrugs haltères', primary: ['trapezes'], secondary: ['avant-bras'] },
  'shrugs-a-la-barre-guidee': { name: 'Shrugs à la barre guidée', primary: ['trapezes'], secondary: ['avant-bras'] },
  'tirage-menton-rowing-vertical': { name: 'Tirage menton (rowing vertical)', primary: ['trapezes'], secondary: ['deltoides', 'biceps'] },
  'face-pull-a-la-corde': { name: 'Face pull à la corde', primary: ['trapezes'], secondary: ['deltoides'] },
  'farmers-walk': { name: "Farmer's walk", primary: ['trapezes', 'avant-bras'], secondary: ['abdos-profonds', 'quadriceps'] },

  // Deltoïdes
  'developpe-militaire-barre-debout': { name: 'Développé militaire barre debout', primary: ['deltoides'], secondary: ['triceps', 'trapezes'] },
  'developpe-militaire-assis-barre': { name: 'Développé militaire assis barre', primary: ['deltoides'], secondary: ['triceps'] },
  'developpe-halteres-assis': { name: 'Développé haltères assis', primary: ['deltoides'], secondary: ['triceps'] },
  'developpe-arnold': { name: 'Développé Arnold', primary: ['deltoides'], secondary: ['triceps'] },
  'developpe-epaules-a-la-machine': { name: 'Développé épaules à la machine', primary: ['deltoides'], secondary: ['triceps'] },
  'elevations-laterales-halteres': { name: 'Élévations latérales haltères', primary: ['deltoides'], secondary: ['trapezes'] },
  'elevations-laterales-a-la-poulie': { name: 'Élévations latérales à la poulie', primary: ['deltoides'], secondary: ['trapezes'] },
  'elevations-frontales-halteres': { name: 'Élévations frontales haltères', primary: ['deltoides'], secondary: ['pectoraux'] },
  'elevations-frontales-barre': { name: 'Élévations frontales barre', primary: ['deltoides'], secondary: ['pectoraux'] },
  'oiseau-halteres-buste-penche': { name: 'Oiseau haltères (buste penché)', primary: ['deltoides'], secondary: ['trapezes', 'dorsaux'] },
  'oiseau-a-la-poulie-vis-a-vis': { name: 'Oiseau à la poulie vis-à-vis', primary: ['deltoides'], secondary: ['trapezes'] },
  'reverse-pec-deck': { name: 'Reverse pec deck', primary: ['deltoides'], secondary: ['trapezes'] },

  // Biceps
  'curl-barre-droite': { name: 'Curl barre droite', primary: ['biceps'], secondary: ['avant-bras'] },
  'curl-barre-ez': { name: 'Curl barre EZ', primary: ['biceps'], secondary: ['avant-bras'] },
  'curl-halteres-alternes': { name: 'Curl haltères alternés', primary: ['biceps'], secondary: ['avant-bras'] },
  'curl-halteres-simultanes': { name: 'Curl haltères simultanés', primary: ['biceps'], secondary: ['avant-bras'] },
  'curl-marteau': { name: 'Curl marteau haltères', primary: ['biceps', 'brachial'], secondary: ['avant-bras'] },
  'curl-incline-halteres': { name: 'Curl incliné haltères', primary: ['biceps'], secondary: ['avant-bras'] },
  'curl-pupitre-larry-scott': { name: 'Curl pupitre (Larry Scott)', primary: ['biceps'], secondary: ['avant-bras'] },
  'curl-a-la-poulie-basse': { name: 'Curl à la poulie basse', primary: ['biceps'], secondary: ['avant-bras'] },
  'curl-a-la-machine': { name: 'Curl à la machine', primary: ['biceps'], secondary: ['avant-bras'] },
  'curl-concentre': { name: 'Curl concentré', primary: ['biceps'], secondary: ['avant-bras'] },
  'curl-araignee-spider-curl': { name: 'Curl araignée (spider curl)', primary: ['biceps'], secondary: ['avant-bras'] },

  // Triceps
  'extension-triceps-a-la-poulie-haute-barre': { name: 'Extension triceps à la poulie haute (barre)', primary: ['triceps'], secondary: [] },
  'extension-triceps-a-la-poulie-haute-corde': { name: 'Extension triceps à la poulie haute (corde)', primary: ['triceps'], secondary: [] },
  'extension-triceps-a-la-poulie-prise-inversee': { name: 'Extension triceps à la poulie (prise inversée)', primary: ['triceps'], secondary: [] },
  'barre-au-front-skull-crusher': { name: 'Barre au front (skull crusher)', primary: ['triceps'], secondary: [] },
  'extension-nuque-haltere': { name: 'Extension nuque haltère', primary: ['triceps'], secondary: [] },
  'extension-nuque-a-la-poulie': { name: 'Extension nuque à la poulie', primary: ['triceps'], secondary: [] },
  'kickback-haltere': { name: 'Kickback haltère', primary: ['triceps'], secondary: [] },
  'dips-machine': { name: 'Dips machine', primary: ['triceps'], secondary: ['pectoraux', 'deltoides'] },
  'dips-sur-barres-paralleles-buste-droit': { name: 'Dips sur barres parallèles (buste droit)', primary: ['triceps'], secondary: ['pectoraux', 'deltoides'] },
  'dips-sur-banc': { name: 'Dips sur banc', primary: ['triceps'], secondary: ['deltoides'] },
  'developpe-couche-prise-serree': { name: 'Développé couché prise serrée', primary: ['triceps'], secondary: ['pectoraux', 'deltoides'] },

  // Avant-bras
  'curl-poignets-barre-flexion': { name: 'Curl poignets barre (flexion)', primary: ['avant-bras'], secondary: [] },
  'curl-poignets-inverse-extension': { name: 'Curl poignets inversé (extension)', primary: ['avant-bras'], secondary: [] },
  'suspension-a-la-barre-dead-hang': { name: 'Suspension à la barre (dead hang)', primary: ['avant-bras'], secondary: ['dorsaux'] },

  // Abdominaux
  'crunch-au-sol': { name: 'Crunch au sol', primary: ['abdos-haut'], secondary: [] },
  'crunch-a-la-poulie-haute': { name: 'Crunch à la poulie haute', primary: ['abdos-haut'], secondary: [] },
  'crunch-a-la-machine': { name: 'Crunch à la machine', primary: ['abdos-haut'], secondary: [] },
  'releve-de-jambes-suspendu': { name: 'Relevé de jambes suspendu', primary: ['abdos-bas'], secondary: [] },
  'releve-de-genoux-suspendu': { name: 'Relevé de genoux suspendu', primary: ['abdos-bas'], secondary: [] },
  'releve-de-jambes-au-sol': { name: 'Relevé de jambes au sol', primary: ['abdos-bas'], secondary: [] },
  'gainage-planche': { name: 'Gainage planche', primary: ['abdos-profonds'], secondary: ['lombaires', 'deltoides'] },
  'gainage-lateral': { name: 'Gainage latéral', primary: ['obliques'], secondary: ['abdos-profonds'] },
  'gainage-dorsal-planche-inversee': { name: 'Gainage dorsal (planche inversée)', primary: ['lombaires', 'fessiers'], secondary: ['ischio-jambiers', 'deltoides'] },
  'russian-twist': { name: 'Russian twist', primary: ['obliques'], secondary: ['abdos-profonds'] },
  'rotations-a-la-poulie-wood-chop': { name: 'Rotations à la poulie (wood chop)', primary: ['obliques'], secondary: ['abdos-profonds'] },
  'roulette-abdominale-ab-wheel': { name: 'Roulette abdominale (ab wheel)', primary: ['abdos-profonds'], secondary: ['abdos-haut', 'lombaires', 'dorsaux'] },
  'mountain-climbers': { name: 'Mountain climbers', primary: ['abdos-profonds'], secondary: ['abdos-bas', 'deltoides', 'quadriceps'] },
  'sit-up': { name: 'Sit-up', primary: ['abdos-haut'], secondary: ['abdos-bas'] },

  // Lombaires
  'extension-lombaire-au-banc': { name: 'Extension lombaire au banc', primary: ['lombaires'], secondary: ['fessiers', 'ischio-jambiers'] },
  'extension-lombaire-a-la-machine': { name: 'Extension lombaire à la machine', primary: ['lombaires'], secondary: [] },
  'good-morning-barre': { name: 'Good morning barre', primary: ['lombaires', 'ischio-jambiers'], secondary: ['fessiers'] },
  'souleve-de-terre-jambes-tendues': { name: 'Soulevé de terre jambes tendues', primary: ['ischio-jambiers'], secondary: ['lombaires', 'fessiers'] },
  'superman-au-sol': { name: 'Superman au sol', primary: ['lombaires'], secondary: ['fessiers'] },
  'hip-thrust': { name: 'Hip thrust', primary: ['fessiers'], secondary: ['ischio-jambiers', 'lombaires'] },

  // Quadriceps
  'squat-barre-nuque': { name: 'Squat barre (nuque)', primary: ['quadriceps'], secondary: ['fessiers', 'lombaires', 'ischio-jambiers'] },
  'front-squat': { name: 'Front squat', primary: ['quadriceps'], secondary: ['fessiers', 'abdos-profonds'] },
  'squat-a-la-barre-guidee-smith-machine': { name: 'Squat à la barre guidée (Smith machine)', primary: ['quadriceps'], secondary: ['fessiers'] },
  'goblet-squat': { name: 'Goblet squat', primary: ['quadriceps'], secondary: ['fessiers', 'abdos-profonds'] },
  'presse-a-cuisses': { name: 'Presse à cuisses', primary: ['quadriceps'], secondary: ['fessiers', 'ischio-jambiers'] },
  'hack-squat': { name: 'Hack squat', primary: ['quadriceps'], secondary: ['fessiers'] },
  'leg-extension': { name: 'Leg extension', primary: ['quadriceps'], secondary: [] },
  'fentes-avant': { name: 'Fentes avant', primary: ['quadriceps'], secondary: ['fessiers', 'ischio-jambiers'] },
  'fentes-marchees': { name: 'Fentes marchées', primary: ['quadriceps'], secondary: ['fessiers', 'ischio-jambiers'] },
  'fentes-bulgares': { name: 'Fentes bulgares', primary: ['quadriceps', 'fessiers'], secondary: [] },
  'step-up-sur-banc': { name: 'Step-up sur banc', primary: ['quadriceps'], secondary: ['fessiers'] },
  'sissy-squat': { name: 'Sissy squat', primary: ['quadriceps'], secondary: [] },

  // Ischio-jambiers
  'leg-curl-allonge': { name: 'Leg curl allongé', primary: ['ischio-jambiers'], secondary: ['mollets'] },
  'leg-curl-assis': { name: 'Leg curl assis', primary: ['ischio-jambiers'], secondary: [] },
  'leg-curl-debout-unilateral': { name: 'Leg curl debout (unilatéral)', primary: ['ischio-jambiers'], secondary: [] },
  'souleve-de-terre-roumain': { name: 'Soulevé de terre roumain', primary: ['ischio-jambiers'], secondary: ['fessiers', 'lombaires'] },
  'nordic-curl': { name: 'Nordic curl', primary: ['ischio-jambiers'], secondary: ['fessiers'] },

  // Fessiers
  'hip-thrust-barre': { name: 'Hip thrust barre', primary: ['fessiers'], secondary: ['ischio-jambiers', 'quadriceps'] },
  'pont-fessier-au-sol': { name: 'Pont fessier au sol', primary: ['fessiers'], secondary: ['ischio-jambiers'] },
  'kickback-fessier-a-la-poulie': { name: 'Kickback fessier à la poulie', primary: ['fessiers'], secondary: ['ischio-jambiers'] },
  'abduction-hanche-a-la-machine': { name: 'Abduction hanche à la machine', primary: ['fessiers'], secondary: ['abducteurs'] },
  'squat-sumo': { name: 'Squat sumo', primary: ['fessiers', 'adducteurs'], secondary: ['quadriceps'] },
  'souleve-de-terre-sumo': { name: 'Soulevé de terre sumo', primary: ['fessiers'], secondary: ['quadriceps', 'lombaires', 'ischio-jambiers'] },
  'montee-de-banc-lestee': { name: 'Montée de banc lestée', primary: ['fessiers'], secondary: ['quadriceps'] },

  // Mollets
  'extension-mollets-debout-a-la-machine': { name: 'Extension mollets debout à la machine', primary: ['mollets'], secondary: [] },
  'extension-mollets-assis': { name: 'Extension mollets assis', primary: ['mollets'], secondary: [] },
  'extension-mollets-a-la-presse': { name: 'Extension mollets à la presse', primary: ['mollets'], secondary: [] },
  'extension-mollets-barre-guidee': { name: 'Extension mollets barre guidée', primary: ['mollets'], secondary: [] },
  'extension-mollets-un-pied-au-poids-du-corps': { name: 'Extension mollets un pied (au poids du corps)', primary: ['mollets'], secondary: [] },
  'marche-sur-la-pointe-des-pieds': { name: 'Marche sur la pointe des pieds', primary: ['mollets'], secondary: [] },
  'marche-sur-les-talons': { name: 'Marche sur les talons', primary: ['mollets'], secondary: [] },

  // Adducteurs et abducteurs
  'machine-adducteurs-serrer': { name: 'Machine adducteurs (serrer)', primary: ['adducteurs'], secondary: [] },
  'machine-abducteurs-ecarter': { name: 'Machine abducteurs (écarter)', primary: ['abducteurs'], secondary: ['fessiers'] },
  'adduction-a-la-poulie-basse': { name: 'Adduction à la poulie basse', primary: ['adducteurs'], secondary: [] },
  'abduction-a-la-poulie-basse': { name: 'Abduction à la poulie basse', primary: ['abducteurs'], secondary: ['fessiers'] },
  'fente-laterale': { name: 'Fente latérale', primary: ['adducteurs'], secondary: ['quadriceps', 'fessiers'] },
  'marche-laterale-avec-elastique': { name: 'Marche latérale avec élastique', primary: ['abducteurs'], secondary: ['fessiers'] },

  // Barre guidée (Smith machine) : même convention de nom que le squat
  // ci-dessus. Le squat, les shrugs et les mollets à la barre guidée sont
  // rangés avec leur groupe musculaire.
  'developpe-couche-a-la-barre-guidee-smith-machine': { name: 'Développé couché à la barre guidée (Smith machine)', primary: ['pectoraux'], secondary: ['triceps', 'deltoides'] },
  'developpe-incline-a-la-barre-guidee-smith-machine': { name: 'Développé incliné à la barre guidée (Smith machine)', primary: ['pectoraux'], secondary: ['deltoides', 'triceps'] },
  'developpe-decline-a-la-barre-guidee-smith-machine': { name: 'Développé décliné à la barre guidée (Smith machine)', primary: ['pectoraux'], secondary: ['triceps'] },
  'developpe-militaire-a-la-barre-guidee-smith-machine': { name: 'Développé militaire à la barre guidée (Smith machine)', primary: ['deltoides'], secondary: ['triceps'] },
  'fentes-a-la-barre-guidee-smith-machine': { name: 'Fentes à la barre guidée (Smith machine)', primary: ['quadriceps', 'fessiers'], secondary: ['ischio-jambiers'] },
  'squat-bulgare-a-la-barre-guidee-smith-machine': { name: 'Squat bulgare à la barre guidée (Smith machine)', primary: ['quadriceps', 'fessiers'], secondary: ['ischio-jambiers'] },
  'hip-thrust-a-la-barre-guidee-smith-machine': { name: 'Hip thrust à la barre guidée (Smith machine)', primary: ['fessiers'], secondary: ['ischio-jambiers'] },
  'souleve-de-terre-roumain-a-la-barre-guidee-smith-machine': { name: 'Soulevé de terre roumain à la barre guidée (Smith machine)', primary: ['ischio-jambiers'], secondary: ['fessiers', 'lombaires'] },
  'rowing-a-la-barre-guidee-smith-machine': { name: 'Rowing à la barre guidée (Smith machine)', primary: ['dorsaux'], secondary: ['biceps', 'trapezes'] },

  // Machines guidées courantes en salle, absentes jusque-là.
  'developpe-couche-a-la-machine-chest-press': { name: 'Développé couché à la machine (chest press)', primary: ['pectoraux'], secondary: ['triceps', 'deltoides'] },
  'developpe-incline-a-la-machine': { name: 'Développé incliné à la machine', primary: ['pectoraux'], secondary: ['deltoides', 'triceps'] },
  'tirage-vertical-a-la-machine': { name: 'Tirage vertical à la machine', primary: ['dorsaux'], secondary: ['biceps', 'trapezes'] },
  'rowing-haut-a-la-machine-high-row': { name: 'Rowing haut à la machine (high row)', primary: ['dorsaux'], secondary: ['trapezes', 'biceps'] },
  'pull-over-a-la-machine': { name: 'Pull-over à la machine', primary: ['dorsaux'], secondary: ['pectoraux', 'triceps'] },
  'tractions-assistees-a-la-machine': { name: 'Tractions assistées à la machine', primary: ['dorsaux'], secondary: ['biceps', 'trapezes'] },
  'dips-assistes-a-la-machine': { name: 'Dips assistés à la machine', primary: ['pectoraux', 'triceps'], secondary: ['deltoides'] },
  'elevations-laterales-a-la-machine': { name: 'Élévations latérales à la machine', primary: ['deltoides'], secondary: ['trapezes'] },
  'extension-triceps-a-la-machine': { name: 'Extension triceps à la machine', primary: ['triceps'], secondary: [] },
  'kickback-fessier-a-la-machine': { name: 'Kickback fessier à la machine', primary: ['fessiers'], secondary: ['ischio-jambiers'] },
  'hip-thrust-a-la-machine': { name: 'Hip thrust à la machine', primary: ['fessiers'], secondary: ['ischio-jambiers'] },
  'rotation-du-buste-a-la-machine': { name: 'Rotation du buste à la machine', primary: ['obliques'], secondary: ['abdos-profonds'] },
  // Machines vues en salle (étiquettes Technogym) sans équivalent exact.
  'total-abdominal-a-la-machine': { name: 'Total abdominal à la machine', primary: ['abdos-haut', 'abdos-bas'], secondary: ['obliques'] },
  'pulldown-a-la-machine': { name: 'Pulldown à la machine', primary: ['dorsaux'], secondary: ['biceps', 'trapezes'] },
  'upper-back-a-la-machine-haut-du-dos': { name: 'Upper back à la machine (haut du dos)', primary: ['trapezes', 'deltoides'], secondary: ['dorsaux'] },

  // Exercices polyarticulaires (noms génériques, distincts des variantes ci-dessus)
  'souleve-de-terre': {
    name: 'Soulevé de terre',
    primary: ['dorsaux', 'lombaires', 'fessiers', 'ischio-jambiers'],
    secondary: ['trapezes', 'quadriceps', 'avant-bras'],
  },
  'squat-barre': { name: 'Squat barre', primary: ['quadriceps', 'fessiers'], secondary: ['lombaires', 'ischio-jambiers', 'abdos-profonds'] },
  'developpe-couche': { name: 'Développé couché', primary: ['pectoraux'], secondary: ['triceps', 'deltoides'] },
  tractions: { name: 'Tractions', primary: ['dorsaux'], secondary: ['biceps', 'trapezes', 'avant-bras'] },
  'developpe-militaire': { name: 'Développé militaire', primary: ['deltoides'], secondary: ['triceps', 'trapezes', 'abdos-profonds'] },
  dips: { name: 'Dips', primary: ['pectoraux', 'triceps'], secondary: ['deltoides'] },
  'clean-and-press': { name: 'Clean and press', primary: ['deltoides', 'quadriceps', 'fessiers'], secondary: ['trapezes', 'lombaires', 'triceps'] },
  thruster: { name: 'Thruster', primary: ['quadriceps', 'deltoides'], secondary: ['fessiers', 'triceps'] },
  burpees: { name: 'Burpees', primary: ['quadriceps', 'pectoraux'], secondary: ['abdos-profonds', 'deltoides', 'triceps'] },
  'kettlebell-swing': { name: 'Kettlebell swing', primary: ['fessiers', 'ischio-jambiers'], secondary: ['lombaires', 'deltoides', 'abdos-profonds'] },

  // Cardio (pas de groupe musculaire de musculation ciblé : primary/secondary
  // vides plutôt qu'un 18e groupe rien que pour lui, voir MUSCLE_GROUPS).
  rameur: { name: 'Rameur', primary: [], secondary: [] },
  velo: { name: 'Vélo', primary: [], secondary: [] },
  elliptique: { name: 'Elliptique', primary: [], secondary: [] },
  'tapis-de-course': { name: 'Tapis de course', primary: [], secondary: [] },
  // Bloc d'étirements suivi comme un exercice au temps à part entière (ex.
  // jour "Cardio léger & mobilité" de la Structure H), plutôt que la
  // suggestion automatique en fin de séance (domain/stretches.js) qui ne
  // détecterait aucun muscle sur une séance purement cardio.
  'etirements-complets': { name: 'Étirements complets', primary: [], secondary: [] },
}

// Alias : noms courts/génériques que l'utilisateur est susceptible d'avoir
// déjà saisis, ne correspondant à aucune clé exacte ci-dessus. Pointent
// vers l'entrée la plus proche pour la RECHERCHE de muscles uniquement -
// contrairement à EXERCISE_MUSCLES, ces clés ne sont jamais semées comme
// exercices du catalogue (elles feraient doublon avec l'entrée qu'elles
// visent).
const EXERCISE_ALIASES = {
  squat: 'squat-barre',
  'squat-bulgare': 'fentes-bulgares',
  fentes: 'fentes-avant',
  'leg-curl': 'leg-curl-allonge',
  'mollets-debout': 'extension-mollets-debout-a-la-machine',
  'mollets-assis': 'extension-mollets-assis',
  'tirage-vertical': 'tirage-vertical-poulie-haute-pronation',
  'tirage-horizontal': 'tirage-horizontal-poulie-basse',
  'rowing-barre': 'rowing-barre-buste-penche',
  'rowing-haltere': 'rowing-haltere-unilateral',
  shrugs: 'shrugs-barre',
  oiseau: 'oiseau-halteres-buste-penche',
  'elevations-laterales': 'elevations-laterales-halteres',
  'elevations-frontales': 'elevations-frontales-halteres',
  'curl-biceps': 'curl-barre-droite',
  // Alias vers sa propre clé : son `name` canonique a changé ("Curl
  // marteau" -> "Curl marteau haltères", pour que WeightField.jsx le
  // reconnaisse comme exercice aux haltères) sans que la clé 'curl-marteau'
  // ne bouge - sans cet alias, le nouveau nom slugifié ne correspondrait
  // plus à aucune clé et perdrait sa résolution de muscles.
  'curl-marteau-halteres': 'curl-marteau',
  'extension-triceps': 'extension-triceps-a-la-poulie-haute-barre',
  'extension-triceps-poulie': 'extension-triceps-a-la-poulie-haute-barre',
  gainage: 'gainage-planche',
  'gainage-dorsal': 'gainage-dorsal-planche-inversee',
  'gainage-sur-le-dos': 'gainage-dorsal-planche-inversee',
  'planche-inversee': 'gainage-dorsal-planche-inversee',
  planche: 'gainage-planche',
  crunch: 'crunch-au-sol',
  'releve-de-jambes': 'releve-de-jambes-au-sol',
  'adducteurs-machine': 'machine-adducteurs-serrer',
  'abducteurs-machine': 'machine-abducteurs-ecarter',
  'curl-poignets': 'curl-poignets-barre-flexion',
  'dead-hang': 'suspension-a-la-barre-dead-hang',
  // Noms des modèles de séance (domain/templateModels.js) sans entrée exacte :
  // sans ces alias, la couverture musculaire les ignorait (ex. aucun biceps
  // dans un Pull contenant deux curls).
  'developpe-militaire-halteres-assis': 'developpe-militaire',
  'developpe-militaire-halteres': 'developpe-militaire',
  'tirage-vertical-poulie-haute-prise-neutre': 'tirage-vertical-prise-neutre',
  'tirage-vertical-poulie-haute': 'tirage-vertical-poulie-haute-pronation',
  'oiseau-halteres': 'oiseau-halteres-buste-penche',
  'curl-marteau-haltere-ou-machine': 'curl-marteau',
  'curl-biceps-a-la-poulie-basse': 'curl-a-la-poulie-basse',
  'tirage-horizontal-serre': 'tirage-horizontal-poulie-basse',
  'curl-biceps-poulie-basse': 'curl-a-la-poulie-basse',
  'extension-triceps-a-la-poulie-haute': 'extension-triceps-a-la-poulie-haute-barre',
  // Barre guidée (Smith machine) : noms courts courants.
  'squat-smith': 'squat-a-la-barre-guidee-smith-machine',
  'smith-squat': 'squat-a-la-barre-guidee-smith-machine',
  'developpe-couche-smith': 'developpe-couche-a-la-barre-guidee-smith-machine',
  'smith-developpe-couche': 'developpe-couche-a-la-barre-guidee-smith-machine',
  'smith-couche': 'developpe-couche-a-la-barre-guidee-smith-machine',
  'developpe-incline-smith': 'developpe-incline-a-la-barre-guidee-smith-machine',
  'smith-developpe-incline': 'developpe-incline-a-la-barre-guidee-smith-machine',
  'smith-incline': 'developpe-incline-a-la-barre-guidee-smith-machine',
  'developpe-decline-smith': 'developpe-decline-a-la-barre-guidee-smith-machine',
  'smith-developpe-decline': 'developpe-decline-a-la-barre-guidee-smith-machine',
  'smith-decline': 'developpe-decline-a-la-barre-guidee-smith-machine',
  'developpe-militaire-smith': 'developpe-militaire-a-la-barre-guidee-smith-machine',
  'smith-developpe-militaire': 'developpe-militaire-a-la-barre-guidee-smith-machine',
  'smith-militaire': 'developpe-militaire-a-la-barre-guidee-smith-machine',
  'fentes-smith': 'fentes-a-la-barre-guidee-smith-machine',
  'smith-fentes': 'fentes-a-la-barre-guidee-smith-machine',
  'squat-bulgare-smith': 'squat-bulgare-a-la-barre-guidee-smith-machine',
  'fentes-bulgares-smith': 'squat-bulgare-a-la-barre-guidee-smith-machine',
  'smith-squat-bulgare': 'squat-bulgare-a-la-barre-guidee-smith-machine',
  'hip-thrust-smith': 'hip-thrust-a-la-barre-guidee-smith-machine',
  'smith-hip-thrust': 'hip-thrust-a-la-barre-guidee-smith-machine',
  'souleve-de-terre-roumain-smith': 'souleve-de-terre-roumain-a-la-barre-guidee-smith-machine',
  'smith-souleve-de-terre-roumain': 'souleve-de-terre-roumain-a-la-barre-guidee-smith-machine',
  'rdl-smith': 'souleve-de-terre-roumain-a-la-barre-guidee-smith-machine',
  'smith-rdl': 'souleve-de-terre-roumain-a-la-barre-guidee-smith-machine',
  'rowing-smith': 'rowing-a-la-barre-guidee-smith-machine',
  'smith-rowing': 'rowing-a-la-barre-guidee-smith-machine',
}

// Autres noms d'un même exercice (anglais de salle, raccourcis courants),
// pour la RECHERCHE (on tape "reverse fly", on trouve "Reverse pec deck")
// et pour reconnaître les muscles d'un exercice saisi sous l'un de ces noms.
const EXERCISE_SYNONYMS = {
  'reverse-pec-deck': ['reverse fly', 'reverse fly machine', 'rear delt fly', 'oiseau à la machine', 'pec deck inversé', 'butterfly inversé'],
  'pec-deck-butterfly': ['pec deck', 'butterfly', 'pectoral', 'pectoral machine', 'chest fly', 'écarté à la machine', 'fly machine'],
  'developpe-couche-a-la-machine-chest-press': ['chest press', 'chest press machine', 'développé machine'],
  'developpe-a-la-machine-convergente': ['converging chest press', 'chest press convergente'],
  'developpe-incline-a-la-machine': ['incline chest press', 'incline press machine'],
  'developpe-couche-barre': ['bench press', 'bench'],
  'developpe-militaire-barre-debout': ['overhead press', 'military press', 'ohp'],
  'developpe-epaules-a-la-machine': ['shoulder press', 'développé militaire machine'],
  'elevations-laterales-halteres': ['lateral raise'],
  'elevations-laterales-a-la-machine': ['lateral raise machine'],
  'ecarte-a-la-poulie-vis-a-vis': ['cable crossover', 'cable fly', 'croisé poulie'],
  'oiseau-a-la-poulie-vis-a-vis': ['cable reverse fly', 'rear delt cable'],
  'tirage-vertical-poulie-haute-pronation': ['lat pulldown', 'tirage poitrine'],
  'tirage-vertical-a-la-machine': ['vertical traction', 'lat pulldown machine'],
  'pulldown-a-la-machine': ['pulldown', 'pulldown machine'],
  'upper-back-a-la-machine-haut-du-dos': ['upper back', 'rear delt row'],
  'total-abdominal-a-la-machine': ['total abdominal', 'abdominal machine total'],
  'tirage-horizontal-poulie-basse': ['seated row', 'cable row', 'rowing poulie', 'low row'],
  'rowing-a-la-machine-assis': ['low row', 'seated row machine', 'row machine'],
  'rowing-haut-a-la-machine-high-row': ['high row'],
  'rowing-barre-buste-penche': ['barbell row', 'bent over row'],
  'rowing-haltere-unilateral': ['dumbbell row', 'one arm row'],
  'pull-over-a-la-machine': ['pullover machine'],
  tractions: ['pull up', 'chin up'],
  'tractions-assistees-a-la-machine': ['assisted pull up', 'tractions assistées', 'easy chin dip', 'kneeling easy chin dip', 'chin dip'],
  'dips-assistes-a-la-machine': ['assisted dips', 'easy dip', 'kneeling dip'],
  'extension-triceps-a-la-poulie-haute-barre': ['triceps pushdown', 'pushdown'],
  'extension-triceps-a-la-poulie-haute-corde': ['rope pushdown', 'triceps corde'],
  'extension-triceps-a-la-machine': ['triceps machine', 'triceps extension machine'],
  'curl-barre-droite': ['biceps curl', 'bicep curl'],
  'curl-a-la-machine': ['arm curl', 'biceps machine', 'preacher curl machine'],
  'presse-a-cuisses': ['leg press'],
  'leg-extension': ['extension quadriceps', 'quadriceps machine'],
  'leg-curl-allonge': ['prone leg curl', 'lying leg curl'],
  'leg-curl-assis': ['leg curl machine', 'seated leg curl'],
  'squat-barre': ['back squat'],
  'fentes-avant': ['lunge', 'lunges'],
  'fentes-bulgares': ['bulgarian split squat'],
  'souleve-de-terre': ['deadlift'],
  'souleve-de-terre-roumain': ['rdl', 'romanian deadlift'],
  'hip-thrust-barre': ['barbell hip thrust'],
  'hip-thrust-a-la-machine': ['glute drive', 'hip thrust machine'],
  'kickback-fessier-a-la-machine': ['glute kickback', 'glute machine'],
  'extension-mollets-debout-a-la-machine': ['calf raise', 'mollets machine'],
  'extension-mollets-assis': ['seated calf raise'],
  'machine-adducteurs-serrer': ['adductor', 'adducteurs'],
  'machine-abducteurs-ecarter': ['abductor', 'abducteurs'],
  'crunch-a-la-machine': ['abdominal crunch', 'ab crunch machine', 'abdominal machine'],
  'rotation-du-buste-a-la-machine': ['torso rotation', 'rotary torso'],
  'extension-lombaire-a-la-machine': ['lower back', 'back extension', 'lower back machine'],
  'gainage-planche': ['plank'],
  'shrugs-halteres': ['shrug', 'shrugs'],
}

// Nom slugifié de chaque synonyme -> clé canonique.
const SYNONYM_KEYS = Object.fromEntries(
  Object.entries(EXERCISE_SYNONYMS).flatMap(([key, names]) => names.map((name) => [slugify(name), key])),
)

const EMPTY_MUSCLES = { primary: [], secondary: [] }

// Clé canonique (dans EXERCISE_MUSCLES) correspondant à un nom d'exercice,
// en résolvant d'abord une correspondance exacte puis un alias. Sert à la
// fois à retrouver les muscles d'un exercice et à savoir, côté semis du
// catalogue, si un exercice existant "couvre" déjà une entrée canonique
// même sous un nom différent (ex. le "Gainage" de l'utilisateur couvre la
// même clé que notre "Gainage planche" via l'alias gainage -> gainage-planche).
// En dernier recours, pour un nom saisi à la main : le même nom sans sa
// précision entre parenthèses ("Curl marteau (haltère ou machine)" ->
// "Curl marteau"), puis la première entrée qui commence par ce nom
// ("Oiseau haltères" -> "Oiseau haltères (buste penché)"), à partir de
// deux mots.
const CANONICAL_KEYS = Object.keys(EXERCISE_MUSCLES)

function resolveSlug(slug) {
  if (!slug) return null
  if (EXERCISE_MUSCLES[slug]) return slug
  if (EXERCISE_ALIASES[slug]) return EXERCISE_ALIASES[slug]
  if (SYNONYM_KEYS[slug]) return SYNONYM_KEYS[slug]
  // Au moins deux mots : un mot seul ("Pull") est trop vague pour deviner.
  if (!slug.includes('-')) return null
  return CANONICAL_KEYS.find((key) => key.startsWith(`${slug}-`)) ?? null
}

function resolveExerciseKey(exerciseName) {
  const name = exerciseName ?? ''
  return resolveSlug(slugify(name)) ?? resolveSlug(slugify(name.replace(/\([^)]*\)/g, '')))
}

export function getExerciseMuscles(exerciseName) {
  const key = resolveExerciseKey(exerciseName)
  if (!key) return EMPTY_MUSCLES
  const { primary, secondary } = EXERCISE_MUSCLES[key]
  return { primary, secondary }
}

// Exercices mesurés en durée (secondes tenues) plutôt qu'en nombre de
// répétitions : gainage, suspension, marches... Résolu par clé canonique
// (comme les alias ci-dessus) pour couvrir aussi les noms équivalents
// saisis par l'utilisateur (ex. "Gainage" -> gainage-planche).
const TIME_BASED_EXERCISE_KEYS = new Set([
  'gainage-planche',
  'gainage-lateral',
  'gainage-dorsal-planche-inversee',
  'suspension-a-la-barre-dead-hang',
  'marche-sur-la-pointe-des-pieds',
  'marche-sur-les-talons',
  'marche-laterale-avec-elastique',
  'rameur',
  'velo',
  'elliptique',
  'tapis-de-course',
  'etirements-complets',
])

// Exercices au poids du corps : une charge de 0 veut dire "au poids du
// corps" (affiché PDC), une charge positive est un lest ("PDC + 10 kg"),
// voir lib/formatSet.js#formatWeight.
const BODYWEIGHT_EXERCISE_KEYS = new Set([
  'tractions',
  'tractions-pronation',
  'tractions-supination',
  'tractions-prise-neutre',
  'tractions-prise-serree',
  'dips',
  'dips-sur-barres-paralleles-buste-penche',
  'dips-sur-barres-paralleles-buste-droit',
  'dips-sur-banc',
  'pompes',
  'pompes-declinees',
  'pompes-diamant',
  'releve-de-jambes-suspendu',
  'releve-de-genoux-suspendu',
  'releve-de-jambes-au-sol',
  'crunch-au-sol',
  'superman-au-sol',
  'nordic-curl',
  'sissy-squat',
  'pont-fessier-au-sol',
  'burpees',
])

export function isBodyweightExercise(exerciseName) {
  const key = resolveExerciseKey(exerciseName)
  return key != null && BODYWEIGHT_EXERCISE_KEYS.has(key)
}

export function getExerciseUnit(exerciseName) {
  const key = resolveExerciseKey(exerciseName)
  return key != null && TIME_BASED_EXERCISE_KEYS.has(key) ? 'time' : 'reps'
}

// {key, name} de toutes les entrées "canoniques" (hors alias) : sert à
// peupler le catalogue d'exercices, voir
// domain/exercises.js#seedDefaultExercises.
export function getSeedExercises() {
  return Object.entries(EXERCISE_MUSCLES).map(([key, entry]) => ({ key, name: entry.name }))
}

// Exposé pour le semis (voir domain/exercises.js#seedDefaultExercises) : ne
// pas semer une entrée canonique déjà couverte par un exercice existant,
// même sous un autre nom.
export function resolveExerciseCanonicalKey(exerciseName) {
  return resolveExerciseKey(exerciseName)
}

// Exercices du catalogue qui travaillent un muscle donné, pour la fiche
// muscle de la carte (Progression) : ceux où il est muscle PRINCIPAL
// d'abord, puis ceux où il n'est que secondaire. À rang égal, les exercices
// déjà utilisés dans les séances de l'utilisateur passent devant (il les
// connaît et a déjà son matériel). Renvoie {name, isPrimary, isInLibrary}.
export function getExercisesForMuscle(muscleId, userExercises = [], limit = 4) {
  const userKeys = new Set(userExercises.map((e) => resolveExerciseKey(e.name)).filter(Boolean))
  const rank = (entries) =>
    entries.sort(([keyA], [keyB]) => Number(userKeys.has(keyB)) - Number(userKeys.has(keyA)))
  const all = Object.entries(EXERCISE_MUSCLES)
  const primary = rank(all.filter(([, e]) => e.primary.includes(muscleId)))
  const secondary = rank(all.filter(([, e]) => !e.primary.includes(muscleId) && e.secondary.includes(muscleId)))

  return [...primary, ...secondary].slice(0, limit).map(([key, e]) => ({
    name: e.name,
    isPrimary: e.primary.includes(muscleId),
    isInLibrary: userKeys.has(key),
  }))
}

// Texte de recherche d'un exercice (voir components/ExercisePicker.jsx) : son
// nom, plus les synonymes et alias de l'exercice canonique auquel il
// correspond, le tout sans accents. Une recherche "reverse fly" trouve donc
// "Reverse pec deck", et "ecarte" trouve "Écarté".
export function getExerciseSearchText(exerciseName) {
  const key = resolveExerciseKey(exerciseName)
  const parts = [slugify(exerciseName ?? '')]
  if (key) {
    parts.push(key, ...(EXERCISE_SYNONYMS[key] ?? []).map(slugify))
    for (const [alias, target] of Object.entries(EXERCISE_ALIASES)) if (target === key) parts.push(alias)
  }
  return parts.join(' ')
}

// Vrai si tous les mots de la recherche se retrouvent dans le texte de
// recherche de l'exercice, dans n'importe quel ordre.
export function matchesExerciseSearch(exerciseName, query) {
  const words = slugify(query ?? '').split('-').filter(Boolean)
  if (words.length === 0) return true
  const text = getExerciseSearchText(exerciseName)
  return words.every((word) => text.includes(word))
}
