import { createId } from '../storage/ids.js'
import { getExerciseById } from './exercises.js'
import { getLastPerformance } from './history.js'
import { getExerciseUnit } from './muscleGroups.js'
import { getGoalDefaultReps } from './trainingGoal.js'
import { getFirstWorkSetIndex, getWorkSets, isWarmupSet } from './setKinds.js'

// Fige la répétition pré-remplie comme objectif de LA SÉRIE À VENIR
// (targetReps), écrasant un éventuel targetReps hérité de la source (`set`
// vient de la dernière performance ou d'un modèle : son propre targetReps,
// s'il en a un, appartient à SA séance, pas à celle-ci). `reps` restera
// modifiable pour noter ce qui a été réellement fait, targetReps ne bouge
// plus — c'est ce qui permet à domain/chargeSuggestion.js de comparer
// objectif et réalisé après coup, une fois `reps` écrasé.
export function withTarget(set) {
  return { ...set, targetReps: set.reps }
}

// Double une liste de séries "par défaut" (vierges, jamais faites) en
// paires droit/gauche consécutives pour un exercice unilatéral - voir
// domain/exercises.js#setExerciseUnilateral. N'est JAMAIS appliqué à un
// historique réel (last.sets) : s'il existait déjà, il est déjà
// correctement pairé puisqu'il a été produit la même façon la fois d'avant.
export function expandForSides(sets, unilateral) {
  if (!unilateral) return sets
  return sets.flatMap((set) => [
    { ...set, side: 'droit' },
    { ...set, side: 'gauche' },
  ])
}

// Met les séries encore à faire au format de l'exercice : par paires
// droit/gauche s'il se fait un côté après l'autre, sans côté sinon. Les
// `doneCount` premières, déjà faites, ne bougent pas.
export function fitSides(sets, doneCount, unilateral) {
  const done = sets.slice(0, doneCount)
  const rest = sets.slice(doneCount)
  if (unilateral) return [...done, ...rest.flatMap((set) => (set.side || isWarmupSet(set) ? set : expandForSides([set], true)))]
  // Une paire = une série. Paire entamée (un seul côté restant) : elle compte
  // déjà dans les séries faites.
  const sided = rest.filter((set) => set.side)
  const skipped = sided.length % 2
  const merged = sided.filter((_, i) => (i - skipped) % 2 === 0).map(({ side: _side, ...set }) => set)
  return [...done, ...rest.filter((set) => !set.side), ...merged]
}

// Objectif de durée choisi pour un exercice au temps (exercise.holdTarget) :
// il remplace la durée tenue la dernière fois.
export function applyHoldTarget(sets, exercise, doneCount = 0) {
  if (!exercise?.holdTarget || getExerciseUnit(exercise.name) !== 'time') return sets
  return sets.map((set, i) => (i < doneCount || isWarmupSet(set) ? set : { ...set, reps: exercise.holdTarget }))
}

// Choisit cet objectif : retenu pour les prochaines séances, appliqué tout de
// suite aux séries encore à faire.
export function setHoldTarget(data, sessionId, exerciseId, seconds) {
  const exercises = data.exercises.map((e) => (e.id === exerciseId ? { ...e, holdTarget: seconds } : e))
  const exercise = exercises.find((e) => e.id === exerciseId)
  const sessions = mapEntry(data.sessions, sessionId, exerciseId, (entry) => {
    const doneCount = entry.doneSetCount ?? 0
    const sets = applyHoldTarget(entry.sets, exercise, doneCount)
    return { ...entry, sets: sets.map((set, i) => (i < doneCount ? set : withTarget(set))) }
  })
  return { ...data, exercises, sessions }
}

// Côté de la série en cours. Première fois : l'exercice passe en
// droite/gauche, et une série déjà faite est comptée pour l'autre côté.
// Ensuite : inverse l'ordre de cette paire et des suivantes ; sans effet au
// milieu d'une paire (il ne reste que l'autre côté).
export function setCurrentSide(data, sessionId, exerciseId, side) {
  const other = side === 'droit' ? 'gauche' : 'droit'
  const session = data.sessions.find((s) => s.id === sessionId)
  const exercises = data.exercises.map((e) => (e.id === exerciseId ? { ...e, unilateral: true } : e))
  const sessions = mapEntry(data.sessions, sessionId, exerciseId, (entry) => {
    const { sets } = entry
    const index = session.currentSetIndex
    if (sets[index].side) {
      if (sets[index].side === side || isMidPair(sets, index)) return entry
      const flip = (set) => (set.side ? { ...set, side: set.side === 'droit' ? 'gauche' : 'droit' } : set)
      return { ...entry, sets: sets.map((set, i) => (i < index ? set : flip(set))) }
    }
    const warmups = sets.filter(isWarmupSet)
    const work = getWorkSets(sets)
    const done = index - warmups.length
    if (done < 0) return entry
    const paired = Array.from({ length: work.length * 2 }, (_, i) => ({
      ...(work[i < done ? i : done + Math.floor((i - done) / 2)] ?? work.at(-1)),
      side: (i - done) % 2 === 0 ? side : other,
    }))
    return { ...entry, sets: [...warmups, ...paired] }
  })
  return { ...data, exercises, sessions }
}

// Deuxième côté d'une paire dont le premier est derrière nous.
export function isMidPair(sets, index) {
  return Boolean(sets[index]?.side) && getWorkSets(sets.slice(0, index)).filter((set) => set.side).length % 2 === 1
}

// Crée une nouvelle séance à partir d'un template, en pré-remplissant chaque
// exercice avec les poids/reps de la dernière fois (moins de saisie =
// mieux) ; à défaut (jamais fait), les séries/répétitions par défaut du
// modèle d'origine si le template en a mémorisé (voir
// domain/templateModels.js#createTemplateFromModel — un template créé
// vide ou à la main n'a pas de defaultSets, on retombe alors sur une
// série vide comme avant). Exception : des séries/répétitions par défaut
// redéfinies depuis la dernière performance (defaultSetsUpdatedAt plus
// récent) l'emportent sur elle pour le nombre de séries et les répétitions,
// les charges restant celles de la dernière fois (voir withLastWeights).
// La séance démarre en phase "prep" (écran de préparation), voir domain/sessionRunner.js pour la suite du déroulé guidé.
export function startSessionFromTemplate(sessions, template, exercises) {
  // Objectif force/endurance : repris de la dernière séance qui en avait un,
  // pour le choisir une fois et pas à chaque séance.
  const goal = getDefaultGoal(sessions)
  const goalReps = getGoalDefaultReps(goal)
  const entries = template.exerciseIds.map((exerciseId) => {
    const exercise = getExerciseById(exercises, exerciseId)
    const last = getLastPerformance(sessions, exerciseId)
    const defaultSets = template.defaultSets?.[exerciseId]
    const fallbackSets = expandForSides(defaultSets ?? [{ weight: 0, reps: 0 }], exercise?.unilateral)
    const defaultsUpdatedAt = template.defaultSetsUpdatedAt?.[exerciseId]

    let sets
    if (!last) {
      const useGoalReps = goalReps != null && getExerciseUnit(exercise?.name) !== 'time'
      sets = useGoalReps ? fallbackSets.map((set) => ({ ...set, reps: goalReps })) : fallbackSets
    } else if (defaultSets && defaultsUpdatedAt && defaultsUpdatedAt > last.date) {
      sets = withLastWeights(fallbackSets, last.sets)
    } else sets = applyHoldTarget(last.sets, exercise)
    if (!last) sets = applyHoldTarget(sets, exercise)
    // Côtés manquants ou de trop : exercice changé de format en route.
    if (exercise?.unilateral || (sets.some((set) => set.side) && !sets.every((set) => set.side))) {
      sets = fitSides(sets, 0, exercise?.unilateral)
    }

    return {
      exerciseId,
      exerciseName: exercise?.name ?? 'Exercice supprimé',
      sets: sets.map(withTarget),
    }
  })

  const session = {
    id: createId(),
    templateId: template.id,
    templateName: template.name,
    date: new Date().toISOString(),
    entries,
    goal,
    phase: 'prep',
    startedAt: null,
    finishedAt: null,
    restSeconds: getDefaultRestSeconds(sessions),
    restUntil: null,
    restStartedAt: null,
    pendingRestExerciseId: null,
    pendingRestSetIndex: null,
    currentExerciseId: null,
    currentSetIndex: 0,
    completedExerciseIds: [],
  }

  return { session, sessions: [...sessions, session] }
}

// Séries/répétitions par défaut modifiées APRÈS la dernière performance
// (voir domain/templates.js#setDefaultSetsInTemplates) : on prend leur
// nombre de séries et leurs répétitions, mais les charges de la dernière
// fois, série par série. Au-delà du nombre de séries d'alors, la dernière
// charge connue est répétée (par côté si l'historique était déjà pairé
// droit/gauche).
function withLastWeights(targetSets, lastSets) {
  const paired = lastSets.length >= 2 && lastSets.some((set) => set.side != null)
  return targetSets.map((set, i) => {
    const fallbackIndex = paired ? lastSets.length - 2 + (i % 2) : lastSets.length - 1
    const source = lastSets[i] ?? lastSets[fallbackIndex]
    return { ...set, weight: source.weight }
  })
}

// La dernière séance COMMENCÉE décide : repasser sur "aucun objectif" est
// donc retenu aussi.
function getDefaultGoal(sessions) {
  const started = sessions.filter((s) => s.startedAt != null)
  if (started.length === 0) return null
  return started.reduce((latest, s) => (s.date > latest.date ? s : latest)).goal ?? null
}

// Reprend le dernier temps de repos choisi par l'utilisateur, pour éviter de
// le ressaisir à chaque séance (moins de saisie = mieux).
function getDefaultRestSeconds(sessions) {
  for (let i = sessions.length - 1; i >= 0; i--) {
    if (typeof sessions[i].restSeconds === 'number') return sessions[i].restSeconds
  }
  return 90
}

export function getSessionById(sessions, sessionId) {
  return sessions.find((s) => s.id === sessionId)
}

// Statut dérivé (jamais stocké) : évite un champ à garder synchronisé et
// gère pour "gratuit" le cas où l'utilisateur ferme l'app en plein milieu
// d'une séance sans jamais cliquer un bouton de fin.
// - 'done'      : phase 'finished' et tous les exercices prévus complétés
// - 'partial'   : arrêtée via "Terminer la séance", ou abandonnée après au
//                 moins un exercice entièrement fait
// - 'not-done'  : jamais démarrée, ou abandonnée avant d'avoir fini le tout
//                 premier exercice
export function getSessionStatus(session) {
  const completedCount = session.completedExerciseIds?.length ?? 0
  const totalCount = session.entries.length

  if (session.phase === 'finished') {
    return completedCount >= totalCount ? 'done' : 'partial'
  }
  if (!session.phase || session.phase === 'prep') {
    // Séances créées avant l'introduction des phases (repli sur l'ancien champ)
    return session.done ? 'done' : 'not-done'
  }
  return completedCount > 0 ? 'partial' : 'not-done'
}

// Séance "en cours" pour l'écran d'accueil (bloc "Reprendre ma séance") :
// démarrée (startedAt posé par domain/sessionRunner.js#startSession) mais
// pas encore terminée. Une séance en phase 'prep' jamais vraiment
// commencée (juste créée via "Lancer" puis abandonnée sans y toucher) ne
// compte pas : sinon revenir en arrière depuis l'écran de préparation sans
// rien faire ferait apparaître un faux "reprendre" pour une séance vide.
// S'il y en a plusieurs (cas limite), la plus récemment démarrée gagne.
export function getInProgressSession(sessions) {
  const active = sessions.filter((s) => s.phase && s.phase !== 'finished' && s.startedAt != null)
  if (active.length === 0) return null
  return active.reduce((latest, s) => (s.startedAt > latest.startedAt ? s : latest))
}

// Filtre les séances pour l'export ciblé vers une IA (Réglages). "last" =
// la plus récente séance (peu importe son statut), pas forcément celle
// juste terminée si l'utilisateur navigue plus tard.
export function filterSessionsByScope(sessions, scope, now = new Date()) {
  if (scope === 'last') {
    const latest = [...sessions].sort((a, b) => b.date.localeCompare(a.date))[0]
    return latest ? [latest] : []
  }
  if (scope === '7days') {
    const cutoff = new Date(now)
    cutoff.setDate(cutoff.getDate() - 7)
    return sessions.filter((s) => new Date(s.date) >= cutoff)
  }
  if (scope === 'month') {
    const year = now.getFullYear()
    const month = now.getMonth()
    return sessions.filter((s) => {
      const d = new Date(s.date)
      return d.getFullYear() === year && d.getMonth() === month
    })
  }
  return sessions
}

export function updateSession(sessions, sessionId, changes) {
  return sessions.map((s) => (s.id === sessionId ? { ...s, ...changes } : s))
}

export function deleteSession(sessions, sessionId) {
  return sessions.filter((s) => s.id !== sessionId)
}

// `sets` accepte une ou plusieurs séries d'un coup (une paire droit/gauche
// pour un exercice unilatéral, voir domain/exercises.js#setExerciseUnilateral),
// toujours ajoutées ensemble en fin de liste.
export function addSet(sessions, sessionId, exerciseId, sets = [{ weight: 0, reps: 0, targetReps: 0 }]) {
  return mapEntry(sessions, sessionId, exerciseId, (entry) => ({
    ...entry,
    sets: [...entry.sets, ...sets.map((set) => ({ ...set }))],
  }))
}

export function removeSet(sessions, sessionId, exerciseId, setIndex) {
  return mapEntry(sessions, sessionId, exerciseId, (entry) => ({
    ...entry,
    sets: entry.sets.filter((_, i) => i !== setIndex),
    // Une série validée retirée : une de moins dans la progression mémorisée
    // (voir domain/sessionRunner.js#validateCurrentSet).
    ...(setIndex < entry.doneSetCount && { doneSetCount: entry.doneSetCount - 1 }),
  }))
}

// Ajuste directement le nombre de séries d'un exercice à `count` (au lieu de
// cliquer +Ajouter une série / ✕ un coup à la fois) : complète en dupliquant
// la dernière série (comme addSet), ou retire depuis la fin. Toujours au
// moins une série (count est forcé à 1 minimum par l'appelant/le champ UI).
// `count` est toujours NOMINAL (ce que l'utilisateur voit) : pour un
// exercice unilatéral, `unilateral=true` fait compter/compléter par PAIRES
// droit/gauche (count=3 -> 6 séries réellement stockées), jamais une série
// orpheline d'un seul côté. Ne compte et ne touche que les séries de
// travail : les séries d'échauffement (toujours en tête, voir
// addWarmupSet) restent telles quelles.
export function setSetCount(sessions, sessionId, exerciseId, count, unilateral = false) {
  return mapEntry(sessions, sessionId, exerciseId, (entry) => {
    const warmups = entry.sets.filter(isWarmupSet)
    const work = getWorkSets(entry.sets)
    const single = unilateral ? work.filter((set) => !set.side).length : 0
    const targetLength = unilateral ? Math.max(single, single + (count - single) * 2) : count
    if (targetLength === work.length) return entry
    if (targetLength < work.length) return { ...entry, sets: [...warmups, ...work.slice(0, targetLength)] }

    const lastSet = work[work.length - 1] ?? { weight: 0, reps: 0 }
    const { side: _lastSide, ...lastSetWithoutSide } = lastSet
    const toAdd = targetLength - work.length

    const added = unilateral
      ? Array.from({ length: Math.ceil(toAdd / 2) }, () => [
          { ...lastSetWithoutSide, side: 'droit' },
          { ...lastSetWithoutSide, side: 'gauche' },
        ]).flat()
      : Array.from({ length: toAdd }, () => ({ ...lastSet }))

    return { ...entry, sets: [...warmups, ...[...work, ...added].slice(0, targetLength)] }
  })
}

// Bascule l'exercice en unilatéral (double chaque série existante en paire
// droit/gauche, clonée) ou l'en sort (fusionne chaque paire en gardant le
// côté droit - le gauche est perdu, c'est la règle acceptée pour ce geste).
// N'est effectif que si l'état actuel diffère (évite de re-doubler ou de
// fusionner une entrée déjà dans le bon état).
// Nombre de séries affiché ("Nombre de séries") : séries de travail
// seulement, comptées par paire pour un exercice unilatéral.
export function getDisplayedSetCount(sets, unilateral = false) {
  const work = getWorkSets(sets)
  if (!unilateral) return work.length
  // Séries sans côté dans un exercice passé en droite/gauche en route.
  const single = work.filter((set) => !set.side).length
  return single + (work.length - single) / 2
}

export function setEntryUnilateral(sessions, sessionId, exerciseId, unilateral) {
  return mapEntry(sessions, sessionId, exerciseId, (entry) => {
    const alreadyPaired = entry.sets.some((set) => set.side != null)
    if (unilateral === alreadyPaired) return entry

    if (unilateral) {
      return { ...entry, sets: expandForSides(entry.sets, true) }
    }

    const merged = []
    for (let i = 0; i < entry.sets.length; i += 2) {
      const { side: _side, ...rest } = entry.sets[i]
      merged.push(rest)
    }
    return { ...entry, sets: merged }
  })
}

// Aligne les séries de travail encore à faire sur la dernière validée : la
// série suivante propose ce qu'on vient de faire, pas ce qu'on avait fait à
// la même série la fois d'avant. Côté par côté pour un exercice unilatéral
// (la gauche suit la gauche). Les échauffements sont exclus dans les deux
// sens : la première série de travail garde donc les valeurs de la première
// série de la dernière fois. Au temps, seul le poids suit : la durée reste
// l'objectif, pas le chrono de la série d'avant. targetReps ne bouge pas,
// voir withTarget.
export function alignRemainingSets(entry) {
  const doneCount = entry.doneSetCount ?? 0
  const isTimeBased = getExerciseUnit(entry.exerciseName) === 'time'
  const done = getWorkSets(entry.sets.slice(0, doneCount))
  if (done.length === 0) return entry
  return {
    ...entry,
    sets: entry.sets.map((set, i) => {
      if (i < doneCount || isWarmupSet(set)) return set
      const source = done.findLast((d) => d.side === set.side)
      if (!source) return set
      return { ...set, weight: source.weight, ...(!isTimeBased && { reps: source.reps }) }
    }),
  }
}

// Modifie une série ET toutes celles qui suivent dans le même exercice, qui
// n'ont pas encore été faites (les séries validées avant setIndex ne sont
// jamais touchées, puisqu'on ne modifie que la série en cours et le futur).
// Ça évite de garder le pré-remplissage de la séance précédente sur les
// séries suivantes une fois qu'on a corrigé la charge en cours de séance.
// Un échauffement ne propage rien (chacun a sa charge, choisie à l'ajout),
// sauf du côté droit au côté gauche d'une même paire.
// `doneSetCount` (optionnel) : les séries suivantes déjà validées (voir
// sessionRunner.js#validateCurrentSet) ne sont jamais écrasées, seulement
// celles encore à faire. Sert quand on corrige une série déjà faite
// (retour à la série précédente).
export function updateSet(sessions, sessionId, exerciseId, setIndex, changes, doneSetCount = 0) {
  return mapEntry(sessions, sessionId, exerciseId, (entry) => {
    const warmup = isWarmupSet(entry.sets[setIndex])
    return {
      ...entry,
      sets: entry.sets.map((set, i) => {
        if (i === setIndex) return { ...set, ...changes }
        if (i < setIndex || i < doneSetCount || isWarmupSet(set) !== warmup) return set
        const samePair = i === setIndex + 1 && set.side === 'gauche'
        return warmup && !samePair ? set : { ...set, ...changes }
      }),
    }
  })
}

// Valeurs proposées pour un échauffement : moitié de la charge de la première
// série de travail (arrondie au pas `weightStep`), mêmes répétitions.
export function getWarmupDefaults(entry, weightStep = 1) {
  const firstWork = entry.sets[getFirstWorkSetIndex(entry.sets)] ?? { weight: 0, reps: 0 }
  const weight = Math.round(firstWork.weight / 2 / weightStep) * weightStep
  return { weight: Math.round(weight * 100) / 100, reps: firstWork.reps }
}

// Insère une série d'échauffement (warmup: true, voir domain/setKinds.js)
// juste avant la première série de travail. Le curseur ne bouge pas : s'il
// était sur la 1re série de travail, il tombe sur le nouvel échauffement
// (la série à faire maintenant) ; s'il était sur un échauffement pas encore
// fait, celui-ci reste à faire en premier. Une paire droit/gauche pour un
// exercice unilatéral.
export function addWarmupSet(sessions, sessionId, exerciseId, { weight, reps, unilateral = false }) {
  return sessions.map((s) => {
    if (s.id !== sessionId) return s
    let insertIndex = 0
    const entries = s.entries.map((entry) => {
      if (entry.exerciseId !== exerciseId) return entry
      insertIndex = getFirstWorkSetIndex(entry.sets)
      const base = { weight, reps, targetReps: reps, warmup: true }
      const added = expandForSides([base], unilateral)
      const next = { ...entry, sets: [...entry.sets.slice(0, insertIndex), ...added, ...entry.sets.slice(insertIndex)] }
      // Progression mémorisée (voir domain/sessionRunner.js#validateCurrentSet)
      // au-delà du point d'insertion : décalée comme les séries.
      if (entry.doneSetCount > insertIndex) next.doneSetCount = entry.doneSetCount + added.length
      return next
    })
    const insertedCount = unilateral ? 2 : 1
    // Index déjà au-delà du point d'insertion (série de travail entamée, ou
    // repos en cours qui se clôture sur sa série d'origine par index, voir
    // domain/sessionRunner.js#closeOutPendingRest) : décalés d'autant.
    const shiftsCursor = s.currentExerciseId === exerciseId && s.currentSetIndex > insertIndex
    const shiftsPendingRest = s.pendingRestExerciseId === exerciseId && s.pendingRestSetIndex >= insertIndex
    return {
      ...s,
      entries,
      ...(shiftsCursor && { currentSetIndex: s.currentSetIndex + insertedCount }),
      ...(shiftsPendingRest && { pendingRestSetIndex: s.pendingRestSetIndex + insertedCount }),
    }
  })
}

// Comme updateSet, mais ne touche QUE la série visée — pas de propagation
// aux suivantes. Sert à corriger une série précise depuis un écran qui
// n'est pas le déroulé guidé (ex. "Modifier ma séance" pendant le repos,
// voir ExerciseView.jsx) : là, les séries suivantes peuvent déjà avoir été
// faites avec des valeurs différentes, qu'il ne faut surtout pas écraser.
// Exception : corriger une série validée d'une séance en cours réaligne
// celles qui restent à faire (voir alignRemainingSets).
export function updateSingleSet(sessions, sessionId, exerciseId, setIndex, changes) {
  const isLive = getSessionById(sessions, sessionId)?.phase !== 'finished'
  return mapEntry(sessions, sessionId, exerciseId, (entry) => {
    const next = { ...entry, sets: entry.sets.map((set, i) => (i === setIndex ? { ...set, ...changes } : set)) }
    return isLive && setIndex < (entry.doneSetCount ?? 0) ? alignRemainingSets(next) : next
  })
}

// Ressenti optionnel sur un exercice complété : { value: 'difficile' | 'ok'
// | 'facile' | null, note: string }. feeling peut être null pour l'effacer.
export function setEntryFeeling(sessions, sessionId, exerciseId, feeling) {
  return mapEntry(sessions, sessionId, exerciseId, (entry) => ({ ...entry, feeling }))
}

// Marque la suggestion de hausse de charge (domain/chargeSuggestion.js)
// comme traitée pour cet exercice, qu'elle ait été acceptée ou refusée —
// pour ne plus la reproposer si on navigue entre exercices dans la même
// séance (elle est réévaluée à neuf sur chaque nouvelle séance).
export function markChargeSuggestionResolved(sessions, sessionId, exerciseId) {
  return mapEntry(sessions, sessionId, exerciseId, (entry) => ({ ...entry, chargeSuggestionResolved: true }))
}

function mapEntry(sessions, sessionId, exerciseId, transform) {
  return sessions.map((s) => {
    if (s.id !== sessionId) return s
    return {
      ...s,
      entries: s.entries.map((entry) => (entry.exerciseId === exerciseId ? transform(entry) : entry)),
    }
  })
}
