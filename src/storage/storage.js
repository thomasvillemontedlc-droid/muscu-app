import { createEmptyData, SCHEMA_VERSION } from './schema.js'
import { migratePulleyLevel, seedDefaultExercises } from '../domain/exercises.js'

const STORAGE_KEY = 'muscu-app-data'

// Un nouvel utilisateur (pas de données du tout) part directement avec le
// catalogue complet plutôt que de passer par migrate() : ce n'est pas une
// migration de données existantes, juste l'état de départ normal.
export function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return { ...createEmptyData(), exercises: seedDefaultExercises([]) }

  try {
    return migrate(JSON.parse(raw))
  } catch {
    return { ...createEmptyData(), exercises: seedDefaultExercises([]) }
  }
}

export function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function parseImportedData(jsonText) {
  const parsed = JSON.parse(jsonText)
  if (!Array.isArray(parsed.exercises) || !Array.isArray(parsed.templates) || !Array.isArray(parsed.sessions)) {
    throw new Error('Fichier invalide : structure inattendue.')
  }
  return migrate(parsed)
}

function migrate(data) {
  const previousVersion = data.version ?? 0
  let migrated = previousVersion === SCHEMA_VERSION ? data : { ...createEmptyData(), ...data, version: SCHEMA_VERSION }

  // v1 -> v2 : complète le catalogue avec les exercices de la base fournie
  // (exercices-musculation.md, voir domain/muscleGroups.js) qui n'y sont pas
  // déjà, sans toucher aux exercices existants ni à l'historique. Gardé
  // derrière le numéro de version pour ne le faire qu'une fois par
  // utilisateur plutôt qu'à chaque chargement une fois le catalogue complet
  // (voir aussi le bouton "Réinitialiser le catalogue d'exercices" dans
  // Réglages, pour forcer un nouveau passage à la demande).
  if (previousVersion < 2) {
    migrated = { ...migrated, exercises: seedDefaultExercises(migrated.exercises) }
  }

  // v2 -> v3 : ajoute le programme hebdomadaire (vide) et ses réglages de
  // rotation, absents des données existantes. Les deux sont remplacés à
  // l'étape v3 -> v4 ci-dessous ; gardé pour migrer correctement des
  // données restées bloquées en v2 (import d'un ancien export, par ex.).
  if (previousVersion < 3) {
    migrated = {
      ...migrated,
      weeklyProgram: migrated.weeklyProgram ?? { templateIds: [], blockStartDate: null },
      settings: { rotationWeeks: 4, ...migrated.settings },
    }
  }

  // v3 -> v4 : remplace le programme hebdomadaire tournant unique
  // (weeklyProgram + rotation réglable) par deux programmes qui alternent
  // (voir domain/program.js) - l'existant devient le "Programme 1", le
  // second reste à composer. rotationWeeks n'a plus de sens (remplacé par
  // alternation.periodWeeks, à régler une fois le 2e programme créé).
  if (previousVersion < 4) {
    const { rotationWeeks: _rotationWeeks, ...settingsRest } = migrated.settings ?? {}
    migrated = {
      ...migrated,
      programs: [{ templateIds: migrated.weeklyProgram?.templateIds ?? [] }, null],
      alternation: { periodWeeks: 4, startDate: null },
      settings: settingsRest,
    }
    delete migrated.weeklyProgram
  }

  // v4 -> v5 : l'alternance devient optionnelle (alternation.enabled),
  // désactivée par défaut même si un programme 2 existait déjà - rien
  // d'automatique, l'utilisateur la réactive explicitement (voir
  // pages/ProgramPage.jsx). startDate/periodWeeks ne sont pas touchés :
  // ils sont ignorés tant qu'enabled reste false (voir
  // domain/program.js#getActiveProgramIndex), et repris sans surprise si
  // l'alternance est réactivée.
  if (previousVersion < 5) {
    migrated = { ...migrated, alternation: { ...migrated.alternation, enabled: false } }
  }

  // v5 -> v6 : le réglage de poulie unique (pulleyLevel, texte libre) est
  // séparé en hauteur (pulleyHeight) et cran (pulleyNotch), voir
  // domain/exercises.js#migratePulleyLevel.
  if (previousVersion < 6) {
    migrated = { ...migrated, exercises: migrated.exercises.map(migratePulleyLevel) }
  }

  // v6 -> v7 : nouveaux exercices à la barre guidée (Smith machine, voir
  // domain/muscleGroups.js). Le catalogue n'étant semé qu'une fois (v1 ->
  // v2), on repasse seedDefaultExercises, qui n'ajoute que les entrées
  // canoniques encore absentes : exercices existants et historique
  // intacts.
  if (previousVersion < 7) {
    migrated = { ...migrated, exercises: seedDefaultExercises(migrated.exercises) }
  }

  // v7 -> v8 : écarté à la poulie vis-à-vis décliné en haute / moyenne /
  // basse. Même principe : seules les entrées manquantes sont ajoutées.
  if (previousVersion < 8) {
    migrated = { ...migrated, exercises: seedDefaultExercises(migrated.exercises) }
  }

  // v8 -> v9 : les séances types créées depuis les modèles "Pull (réel)",
  // "Push (réel)", "Jambes (réel)" perdent ce suffixe (une note interne,
  // pas un nom). Renommées avec leurs séances passées (rapprochées par
  // templateName pour l'historique), sauf si le nom court est déjà pris.
  if (previousVersion < 9) {
    migrated = stripRealSuffix(migrated)
  }

  // v9 -> v10 : machines guidées ajoutées au catalogue (chest press, tirage
  // vertical machine, élévations latérales machine...). Seules les entrées
  // manquantes sont ajoutées.
  if (previousVersion < 10) {
    migrated = { ...migrated, exercises: seedDefaultExercises(migrated.exercises) }
  }

  // v10 -> v11 : machines vues en salle (total abdominal, pulldown, upper
  // back). Seules les entrées manquantes sont ajoutées.
  if (previousVersion < 11) {
    migrated = { ...migrated, exercises: seedDefaultExercises(migrated.exercises) }
  }

  // v12 -> v13 : journal quotidien (domain/journal.js), vide au départ.
  if (previousVersion < 13) {
    migrated = { ...migrated, journal: migrated.journal ?? {} }
  }

  // v13 -> v14 : un exercice ajouté deux fois à une séance y créait une copie
  // (voir domain/sessionRunner.js#addExerciseEntryToSession). On garde la
  // première, la seule que le déroulé de séance remplissait.
  if (previousVersion < 14) {
    migrated = {
      ...migrated,
      sessions: migrated.sessions.map((session) => {
        const ids = session.entries.map((e) => e.exerciseId)
        const entries = session.entries.filter((e, i) => ids.indexOf(e.exerciseId) === i)
        return entries.length === ids.length ? session : { ...session, entries }
      }),
    }
  }

  // v11 -> v12 : "Ma salle" (domain/gym.js), aucune salle au départ.
  if (previousVersion < 12) {
    migrated = { ...migrated, gyms: migrated.gyms ?? [], activeGymId: migrated.activeGymId ?? null }
  }

  return migrated
}

const REAL_SUFFIX = ' (réel)'

function stripRealSuffix(data) {
  const taken = new Set(data.templates.map((t) => t.name))
  const renamed = new Map()
  const templates = data.templates.map((t) => {
    if (!t.name.endsWith(REAL_SUFFIX)) return t
    const name = t.name.slice(0, -REAL_SUFFIX.length)
    if (taken.has(name)) return t
    taken.add(name)
    renamed.set(t.name, name)
    return { ...t, name }
  })
  if (renamed.size === 0) return data
  const sessions = data.sessions.map((s) =>
    renamed.has(s.templateName) ? { ...s, templateName: renamed.get(s.templateName) } : s,
  )
  return { ...data, templates, sessions }
}
