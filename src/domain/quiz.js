import { EXERCISE_MUSCLES, resolveExerciseCanonicalKey } from './muscleGroups.js'
import { SOURCES } from './sources.js'

// Quiz oui / non pendant le repos : une question par exercice et par séance,
// sur l'exercice affiché ou, une fois sur trois, un conseil sourcé. Chaque carte existe en
// version vraie et en version fausse. Rien d'aléatoire : la question en cours
// reste la même, même écran rouvert.

const NAMES = {
  pectoraux: 'les pectoraux',
  dorsaux: 'les dorsaux',
  trapezes: 'les trapèzes',
  deltoides: 'les épaules',
  biceps: 'les biceps',
  triceps: 'les triceps',
  'avant-bras': 'les avant-bras',
  brachial: 'le brachial',
  'abdos-haut': 'le haut des abdos',
  'abdos-bas': 'le bas des abdos',
  'abdos-profonds': 'les abdos profonds',
  obliques: 'les obliques',
  lombaires: 'le bas du dos',
  quadriceps: 'les quadriceps',
  'ischio-jambiers': "l'arrière des cuisses",
  fessiers: 'les fessiers',
  mollets: 'les mollets',
  adducteurs: "l'intérieur des cuisses",
  abducteurs: "l'extérieur des hanches",
}

// Muscle nettement différent, pour la version fausse.
const OPPOSITE = {
  pectoraux: 'dorsaux',
  dorsaux: 'pectoraux',
  trapezes: 'pectoraux',
  deltoides: 'biceps',
  biceps: 'triceps',
  triceps: 'biceps',
  'avant-bras': 'triceps',
  brachial: 'triceps',
  'abdos-haut': 'lombaires',
  'abdos-bas': 'lombaires',
  'abdos-profonds': 'biceps',
  obliques: 'pectoraux',
  lombaires: 'pectoraux',
  quadriceps: 'mollets',
  'ischio-jambiers': 'quadriceps',
  fessiers: 'mollets',
  mollets: 'quadriceps',
  adducteurs: 'abducteurs',
  abducteurs: 'adducteurs',
}

// À quoi sert le muscle : [vrai, faux, explication, fiche StatPearls (NCBI)].
// Liens dans recherche.md.
const ABS = [
  "Le haut et le bas des abdos, c'est un seul et même muscle.",
  'Le haut et le bas des abdos sont deux muscles séparés.',
  "C'est le grand droit. Il court des côtes au bassin et plie le buste vers l'avant.",
  'NBK470334',
]
const ROLES = {
  pectoraux: ['Les pectoraux ramènent le bras devant le buste.', 'Les pectoraux écartent le bras sur le côté.', "Ils ramènent le bras vers l'intérieur. L'écarter, c'est le travail de l'épaule.", 'NBK545241'],
  dorsaux: ['Les dorsaux ramènent le bras vers le corps.', 'Les dorsaux lèvent le bras sur le côté.', "Bras levé, ils le ramènent vers le corps et vers l'arrière. C'est le geste du tirage.", 'NBK448120'],
  trapezes: ["Les trapèzes haussent les épaules et les tirent vers l'arrière.", "Les trapèzes ne servent qu'à hausser les épaules.", "Ils haussent les épaules, et tirent aussi les omoplates vers l'arrière.", 'NBK482410'],
  deltoides: ["Le muscle de l'épaule a trois parties : avant, côté, arrière.", "Le muscle de l'épaule est d'un seul bloc : un exercice suffit pour tout travailler pareil.", "Le deltoïde a trois parties. Celle du côté lève le bras sur le côté.", 'NBK537056'],
  biceps: ['Le biceps plie le coude et tourne la paume vers le haut.', 'Le biceps tend le coude.', "Il plie le coude et tourne la paume vers le haut. C'est le triceps qui tend le coude.", 'NBK519538'],
  triceps: ['Le triceps tend le coude.', 'Le triceps plie le coude.', "Il tend le coude. C'est le biceps qui le plie.", 'NBK554420'],
  'avant-bras': ["Les muscles de l'avant-bras plient et tendent les doigts.", "Les muscles de l'avant-bras ne servent pas à serrer la barre.", "Une partie des muscles qui bougent les doigts est dans l'avant-bras. Ils servent à serrer la barre.", 'NBK536975'],
  brachial: ['Le brachial plie le coude, quelle que soit la position de la main.', 'Le brachial tourne la paume vers le haut.', "Il plie le coude, rien d'autre. Tourner la paume, c'est notamment le biceps.", 'NBK551630'],
  'abdos-haut': ABS,
  'abdos-bas': ABS,
  'abdos-profonds': ["Le muscle profond du ventre serre le ventre comme une ceinture.", 'Le muscle profond du ventre sert surtout à plier le buste.', "Le transverse comprime le ventre. C'est le grand droit qui plie le buste.", 'NBK470334'],
  obliques: ["Les obliques tournent le buste et l'inclinent sur le côté.", 'Les obliques servent à lever les bras.', "Ils tournent le buste et l'inclinent sur le côté.", 'NBK470334'],
  lombaires: ['Les muscles du bas du dos redressent le buste.', "Les muscles du bas du dos plient le buste vers l'avant.", "Ils redressent le dos. Plier vers l'avant, c'est le travail des abdos.", 'NBK557616'],
  quadriceps: ['Le quadriceps tend le genou.', 'Le quadriceps plie le genou.', "Il tend le genou. L'arrière de la cuisse le plie.", 'NBK482445'],
  'ischio-jambiers': ["L'arrière de la cuisse plie le genou et tend la hanche.", "L'arrière de la cuisse tend le genou.", 'Il plie le genou et tend la hanche. Le quadriceps tend le genou.', 'NBK546688'],
  fessiers: ['Le grand fessier est le principal muscle qui tend la hanche.', "Le grand fessier sert surtout à lever le genou vers l'avant.", 'Il tend la hanche : se relever, monter une marche, pousser le bassin.', 'NBK538193'],
  mollets: ['Les mollets poussent la pointe du pied vers le bas.', 'Les mollets relèvent la pointe du pied.', "Ils poussent la pointe vers le bas : c'est ce qui te met sur la pointe des pieds.", 'NBK459362'],
  adducteurs: ["Les adducteurs ramènent la jambe vers l'intérieur.", "Les adducteurs écartent la jambe sur le côté.", "Ils la ramènent vers l'intérieur. Un muscle de la hanche, le moyen fessier, l'écarte.", 'NBK482445'],
  abducteurs: ['Le moyen fessier écarte la jambe sur le côté.', "Le moyen fessier ramène la jambe vers l'intérieur.", "Il écarte la jambe. Les adducteurs la ramènent vers l'intérieur.", 'NBK557509'],
}

// Détails d'anatomie et de technique, liés aux muscles visés par l'exercice :
// [muscle, source (sources.js ou fiche StatPearls), vrai, faux, explication].
const FACTS = {
  'triceps-faisceaux': ['triceps', 'NBK536996', 'Le triceps a trois faisceaux : long, latéral (extérieur) et médial (intérieur).', "Le triceps n'a que deux faisceaux : un intérieur et un extérieur.", "Trois : long, latéral et médial. C'est de là que vient son nom."],
  'triceps-omoplate': ['triceps', 'NBK536996', "Le long faisceau du triceps s'attache sur l'omoplate.", "Les trois faisceaux du triceps s'attachent tous sur l'os du bras.", "Seul le long part de l'omoplate. Les deux autres partent de l'os du bras."],
  'triceps-bras-leve': ['triceps', 'triceps2022', 'Bras au-dessus de la tête, le triceps a plus grossi que bras le long du corps, dans un essai.', 'Il est prouvé que la position du bras ne change rien pour le triceps.', "Environ 1,4 fois plus de gain bras levés dans cet essai. Un autre, plus ancien, n'a pas vu de différence."],
  'ischios-assis': ['ischio-jambiers', 'ischios2021', "Au leg curl, la version assise a plus développé l'arrière des cuisses que la version allongée, dans un essai.", "Il est prouvé que le leg curl allongé développe plus l'arrière des cuisses que l'assis.", 'Plus 14 % de volume assis, contre 9 % allongé. Assis, le muscle travaille plus étiré.'],
  'mollets-debout': ['mollets', 'mollets2023', 'Mollets debout, jambes tendues : les jumeaux grossissent plus que mollets assis.', 'Mollets assis ou debout : les jumeaux grossissent pareil.', "Dans un essai de 12 semaines, l'écart est net pour les jumeaux. Pour le soléaire, dessous, pas de différence."],
  coiffe: ['deltoides', 'NBK441844', "La coiffe des rotateurs, ce sont quatre petits muscles qui stabilisent l'épaule.", "La coiffe des rotateurs est un os de l'épaule.", "Ces quatre muscles gardent la tête de l'os du bras bien centrée quand tu bouges."],
  'squat-genoux': ['quadriceps', 'squat2013', "Bien exécuté et sur un genou sain, le squat profond n'est pas forcément mauvais.", 'Le squat profond abîme forcément les genoux.', "Une revue juge cette crainte infondée si la technique est bonne et la charge progressive. Une autre, plus ancienne, préfère s'arrêter cuisses à l'horizontale."],
}

// Conseils : [source (sources.js), vrai, faux, explication].
const ADVICE = {
  regularite: ['acsm2026', 'Être régulier compte plus que trouver le programme parfait.', "Sans programme parfait, on ne progresse pas.", 'Le plus gros gain vient de la régularité.'],
  materiel: ['acsm2026', 'Machines ou poids libres : on progresse avec les deux.', 'Les poids libres font toujours plus progresser que les machines.', "Les études ne trouvent pas de différence régulière entre les deux."],
  volume: ['volume2017', "Dans l'ensemble, plus de séries par semaine aide à prendre du muscle.", "Au-delà de 10 séries par semaine, il est prouvé que ça ne sert plus à rien.", "Plus de séries, plus de muscle. L'analyse s'arrête vers 10 séries faute de données, pas parce que l'effet s'arrête."],
  echec: ['echec2023', "On peut prendre du muscle sans aller jusqu'à l'échec.", "Sans aller à l'échec à chaque série, on ne prend pas de muscle.", "L'échec total ne donne pas plus de muscle que s'arrêter un peu avant."],
  charge: ['charge2017', 'On peut prendre du muscle avec des charges légères ou lourdes.', 'Pour prendre du muscle, il faut forcément porter lourd.', 'Le muscle grossit de façon comparable. Pour la force maximale, le lourd gagne.'],
  repos: ['repos2024', "Se reposer plus d'une minute entre les séries donne un petit avantage pour le muscle.", 'Plus le repos est court, plus le muscle grossit.', 'Petit avantage au-dessus de 60 secondes. Au-delà de 90, pas de différence nette.'],
  pause: ['pause2024', "Une semaine d'arrêt ne fait pas fondre le muscle.", "Une semaine d'arrêt suffit à perdre tout le muscle gagné.", "Dans un essai de 9 semaines, une semaine d'arrêt n'a rien changé au muscle. Les jambes ont gagné un peu moins de force."],
  sommeil: ['sommeil2015', 'Un adulte devrait dormir au moins 7 heures par nuit.', '5 heures de sommeil suffisent à la plupart des adultes.', 'Le repère des spécialistes : 7 heures ou plus, régulièrement.'],
  nuit: ['sommeil2022', 'Une mauvaise nuit baisse un peu la performance.', "Une mauvaise nuit rend la séance inutile.", "L'effet sur la force est petit : environ 3 % sur le bas du corps, incertain sur le haut."],
  proteines: ['proteines2018', "Au-delà d'environ 1,6 g de protéines par kilo et par jour, on ne prend pas plus de muscle, en moyenne.", 'Plus on mange de protéines, plus on prend de muscle, sans limite.', "Les protéines aident un peu, jusqu'à environ 1,6 g par kilo et par jour."],
  priorite: ['proteines2022', "Pour prendre du muscle, l'entraînement compte plus que les protéines.", 'Pour prendre du muscle, les protéines comptent plus que la séance.', "Le gain dû aux protéines est réel mais petit. L'entraînement fait l'essentiel."],
  feculents: ['pnns2019', 'Un féculent complet par jour fait partie des repères officiels.', 'Les repères officiels conseillent de supprimer les féculents.', 'Pain complet, pâtes ou riz complets : un par jour est conseillé.'],
  ressenti: ['ressenti2016', "Ton ressenti est un bon indicateur de ta charge d'entraînement.", 'Le ressenti ne vaut rien, seules les mesures comptent.', "Chez des sportifs, le ressenti suit la charge mieux que les mesures courantes. Pas étudié en salle de musculation."],
  etirements: ['etirements2021', "S'étirer après la séance n'enlève pas vraiment les courbatures.", "S'étirer après la séance évite les courbatures.", "Pas d'effet visible sur les courbatures. Rien n'empêche de s'étirer si ça te fait du bien."],
  concentrique: ['excentrique2017', 'Quand tu montes la charge, le muscle se raccourcit : phase concentrique.', 'La phase concentrique, c\'est quand tu freines la descente.', "Concentrique : tu pousses ou tu tires, le muscle se raccourcit. Freiner la descente, c'est l'excentrique."],
  excentrique: ['excentrique2017', 'La descente contrôlée fait aussi grossir le muscle.', 'Seule la montée de la charge fait grossir le muscle.', 'Montée et descente marchent toutes les deux. Freine la charge au lieu de la lâcher.'],
  explosivite: ['explosivite2016', "L'explosivité, c'est produire de la force le plus vite possible.", "L'explosivité, c'est tenir un effort le plus longtemps possible.", "C'est la vitesse à laquelle la force monte. Elle se travaille. Tenir longtemps, c'est l'endurance."],
  courbatures: ['courbatures2018', 'Les courbatures sont souvent au plus fort 1 à 3 jours après la séance.', "Les courbatures viennent de l'acide lactique resté dans le muscle.", "Elles viennent surtout de petites lésions, après un effort inhabituel ou freiné. L'acide lactique est parti bien avant."],
  souffle: ['souffle1995', 'Souffler pendant la poussée fait moins monter la tension que bloquer sa respiration.', 'Bloquer sa respiration fait baisser la tension pendant une charge lourde.', 'Bloquer aide à gainer le tronc, mais la tension grimpe plus. Tension ou cœur fragile : demande à ton médecin.', true],
  blessures: ['blessures2018', 'Dans les études sur des sportifs, la musculation réduit les blessures.', 'Dans les études sur des sportifs, la musculation augmente les blessures.', "Six essais, chez des 12 à 40 ans : nettement moins de blessures avec un programme de force encadré."],
  dos: ['dos2019', 'Mal au bas du dos sans signe grave : bouger est conseillé.', "Mal au bas du dos : il faut rester au lit jusqu'à ce que ça passe.", "L'activité physique est le traitement principal et limite les récidives. Adapte à ta douleur.", true],
  marche: ['marche2024', 'Marcher régulièrement peut retarder le retour du mal de dos.', 'Après un mal de dos, marcher le fait revenir plus vite.', 'Dans un essai sur 701 personnes, avec un kiné : 208 jours avant la récidive, contre 112 sans programme.', true],
  alerte: ['alerteDos', "Mal de dos avec une jambe qui perd sa force : il faut consulter en urgence.", 'Mal de dos avec une jambe qui perd sa force : inutile de consulter, ça passe tout seul.', "Perte de force dans une jambe, ou problème pour uriner ou aller à la selle : c'est une urgence.", true],
  renforcement: ['oms2020', "L'OMS conseille du renforcement musculaire au moins 2 jours par semaine.", "L'OMS ne conseille que le cardio, pas le renforcement musculaire.", 'Au moins 2 jours de renforcement, plus 150 à 300 minutes par semaine de cardio modéré.'],
  bienfaits: ['oms2020', "Bouger régulièrement peut aussi réduire l'anxiété et les symptômes de dépression.", "Le sport agit sur le corps, pas sur le moral.", "L'OMS cite aussi la prévention des maladies du cœur, du diabète de type 2 et de cancers."],
  course: ['course2022', 'On peut courir et faire de la musculation sans perdre ses gains de muscle.', 'Courir empêche de prendre du muscle.', 'Les deux sont compatibles, pour le muscle comme pour la force maximale.'],
}

const APP_BASE = "Base d'exercices de l'app"
const DAY = 86400000
// Délai avant de revoir une carte, selon le nombre de bonnes réponses de suite.
const REVIEW_DAYS = [4, 14, 45, 120]
const XP_PER_ANSWER = 2
const MAX_PAID_PER_SESSION = 5
export const QUESTIONS_PER_EXERCISE = 1
// La base range cet exercice dans les mollets : trop approximatif pour en
// faire une question.
const EXCLUDED = new Set(['marche-sur-les-talons'])

const list = (muscles) => {
  const names = muscles.map((m) => NAMES[m])
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} et ${names.at(-1)}` : names[0]
}

const getSourceLabel = (id) => SOURCES[id]?.label ?? `StatPearls, fiche ${id}`

export function getExerciseCards(exerciseName) {
  const key = resolveExerciseCanonicalKey(exerciseName)
  const muscles = EXERCISE_MUSCLES[key]
  if (!muscles?.primary.length || EXCLUDED.has(key)) return []
  const { name, primary, secondary } = muscles
  const why = `Surtout ${list(primary)}${secondary.length ? `, avec l'aide d'autres muscles : ${list(secondary)}` : ''}.`
  const opposite = OPPOSITE[primary[0]]
  const cards = [
    {
      id: `cible:${key}`,
      yes: `« ${name} » travaille surtout ${list(primary)}.`,
      no: [...primary, ...secondary].includes(opposite) ? null : `« ${name} » travaille surtout ${NAMES[opposite]}.`,
      why,
      source: APP_BASE,
    },
  ]
  if (secondary.length) {
    cards.push({
      id: `aide:${key}`,
      yes: `« ${name} » fait aussi travailler ${NAMES[secondary[0]]}.`,
      no: `« ${name} » travaille ${list(primary)}, et rien d'autre.`,
      why,
      source: APP_BASE,
    })
  }
  for (const muscle of new Set([...primary, ...secondary].map((m) => (m === 'abdos-bas' ? 'abdos-haut' : m)))) {
    const [yes, no, roleWhy, ref] = ROLES[muscle]
    cards.push({ id: `role:${muscle}`, yes, no, why: roleWhy, source: getSourceLabel(ref) })
  }
  for (const [id, [muscle, source, yes, no, factWhy]] of Object.entries(FACTS)) {
    if (primary.includes(muscle)) cards.push({ id: `detail:${id}`, yes, no, why: factWhy, source: getSourceLabel(source) })
  }
  return cards
}

export function getAdviceCards() {
  return Object.entries(ADVICE).map(([id, [source, yes, no, why, health]]) => ({
    id: `conseil:${id}`,
    yes,
    no,
    why,
    // Santé : rappeler que ça ne remplace pas un avis.
    source: `${getSourceLabel(source)}${health ? '. Repère général, pas un avis médical' : ''}`,
  }))
}

function hash(text) {
  let h = 2166136261
  for (const char of text) h = Math.imul(h ^ char.codePointAt(0), 16777619)
  h ^= h >>> 15
  return Math.imul(h, 2246822507) >>> 0
}

// 0 = ratée à revoir, 1 = jamais vue, 2 = réussie à revoir, 3 = vue récemment
// (seulement s'il ne reste rien d'autre).
function getPriority(seen, now) {
  if (!seen) return 1
  const days = REVIEW_DAYS[Math.min(seen.streak, REVIEW_DAYS.length - 1)]
  if (now - seen.at < days * DAY) return 3
  return seen.ok ? 2 : 0
}

// Réponses de cette séance, par exercice : { [exerciseId]: [{ card, answer }] }.
// Seule la dernière séance est gardée en détail.
function getSessionAnswers(data, sessionId) {
  const round = data.quiz?.round
  return round?.sessionId === sessionId ? round.answers : {}
}

export function getAnswers(data, sessionId, exerciseId) {
  return getSessionAnswers(data, sessionId)[exerciseId] ?? []
}

// Prochaine question pour cet exercice : { id, text, truth, why, source }, ou
// null si c'est déjà fait (ou s'il n'y a plus de carte neuve à poser dans
// cette séance).
export function getNextCard(data, session, { exerciseId, exerciseName }) {
  const index = getAnswers(data, session.id, exerciseId).length
  if (index >= QUESTIONS_PER_EXERCISE) return null
  const asked = new Set(Object.values(getSessionAnswers(data, session.id)).flat().map((a) => a.card.id))
  const seenCards = data.quiz?.cards ?? {}
  const seed = `${session.id}|${exerciseId}|${index}`
  const now = Date.parse(session.date)
  const pick = (cards) =>
    cards
      .filter((card) => !asked.has(card.id))
      .map((card) => ({ card, priority: getPriority(seenCards[card.id], now), order: hash(`${card.id}|${seed}`) }))
      .sort((a, b) => a.priority - b.priority || a.order - b.order)[0]?.card
  const pools = [getExerciseCards(exerciseName), getAdviceCards()]
  if (hash(`tirage|${seed}`) % 3 === 0) pools.reverse()
  const card = pick(pools[0]) ?? pick(pools[1])
  if (!card) return null
  const truth = !card.no || hash(`vrai|${seed}`) % 2 === 0
  return { id: card.id, text: truth ? card.yes : card.no, truth, why: card.why, source: card.source }
}

export function answerCard(data, { sessionId, exerciseId, card, answer }, now = Date.now()) {
  const all = getSessionAnswers(data, sessionId)
  const mine = all[exerciseId] ?? []
  // Double appui ou geste répété : une question ne compte qu'une fois.
  if (mine.some((a) => a.card.id === card.id)) return data
  const quiz = data.quiz ?? {}
  const ok = answer === card.truth
  const before = quiz.cards?.[card.id]
  return {
    ...data,
    quiz: {
      cards: {
        ...quiz.cards,
        [card.id]: { ok, at: now, streak: ok ? (before?.streak ?? 0) + 1 : 0, seen: (before?.seen ?? 0) + 1 },
      },
      sessions: { ...quiz.sessions, [sessionId]: (quiz.sessions?.[sessionId] ?? 0) + 1 },
      right: (quiz.right ?? 0) + (ok ? 1 : 0),
      round: { sessionId, answers: { ...all, [exerciseId]: [...mine, { card, answer }] } },
    },
  }
}

// Répondre rapporte, juste ou faux : c'est apprendre qui compte. Plafonné
// pour ne jamais donner envie d'allonger ses repos.
export function getQuizXp(data) {
  return Object.values(data.quiz?.sessions ?? {}).reduce(
    (sum, count) => sum + Math.min(count, MAX_PAID_PER_SESSION) * XP_PER_ANSWER,
    0,
  )
}

export function getQuizStats(data) {
  const answered = Object.values(data.quiz?.sessions ?? {}).reduce((sum, count) => sum + count, 0)
  return { answered, right: data.quiz?.right ?? 0 }
}
