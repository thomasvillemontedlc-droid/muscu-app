import { getProfile, getProteinStatus, getProteinTarget, getSportDaysPerWeek } from './meals.js'
import { getFoodWeek } from './foods.js'
import { getWeekStreak, isCounted, NO_RECORD_KEYS } from './game.js'
import { getActiveGym, isExerciseAvailable } from './gym.js'
import { dayKeyToDate, formatSleep, getDayKey, getSleepMinutes, shiftDayKey } from './journal.js'
import {
  getExerciseMuscles,
  getExercisesForMuscle,
  getExerciseUnit,
  getMuscleLabel,
  resolveExerciseCanonicalKey,
} from './muscleGroups.js'
import { getWorkSets } from './setKinds.js'
import { countSickDays, getRecovery, isSickNow } from './sickBreaks.js'

// Le bilan : règles simples et lisibles sur les 4 dernières semaines. Chaque
// constat cite ses sources (domain/sources.js), et rien n'est conclu sans
// assez de données : mieux vaut "pas assez de recul" qu'un faux conseil.
const DAY_MS = 24 * 60 * 60 * 1000
const PERIOD_DAYS = 28
const TREND_DAYS = 56

export const FORM_OPTIONS = [
  { value: 'good', label: '😄 Bien' },
  { value: 'ok', label: '😐 Moyen' },
  { value: 'bad', label: '😩 Fatigué' },
]

// Grands muscles suivis pour le volume (acsm2026). Les petits sont déjà
// travaillés en secondaire.
const MAIN_MUSCLES = ['pectoraux', 'dorsaux', 'deltoides', 'biceps', 'triceps', 'quadriceps', 'ischio-jambiers', 'fessiers']
export const TARGET_SETS = 10
const LOW_SETS = 5
const TARGET_SLEEP = 7 * 60

const average = (list) => list.reduce((sum, x) => sum + x, 0) / list.length

function getDoneEntries(session) {
  return session.entries.filter((e) => session.completedExerciseIds?.includes(e.exerciseId) ?? true)
}

// Séries de travail réellement faites (droite + gauche = une série).
function countSets(entry) {
  const sets = getWorkSets(entry.sets).filter((s) => s.reps > 0)
  return sets.some((s) => s.side) ? sets.length / 2 : sets.length
}

function getRecentSessions(data, now, days) {
  const from = now.getTime() - days * DAY_MS
  return data.sessions
    .filter((s) => isCounted(s) && new Date(s.date).getTime() >= from && new Date(s.date) <= now)
    .sort((a, b) => a.date.localeCompare(b.date))
}

// Semaines où l'on pouvait s'entraîner sur les 4 dernières : sans les jours
// d'avant la première séance, ni les jours de maladie.
function getActiveWeeks(data, now) {
  const today = getDayKey(now)
  const first = data.sessions.filter(isCounted).map((s) => getDayKey(new Date(s.date))).sort()[0]
  const start = shiftDayKey(today, 1 - PERIOD_DAYS)
  const from = first > start ? first : start
  const days = Math.round((dayKeyToDate(today) - dayKeyToDate(from)) / DAY_MS) + 1
  return (days - countSickDays(data, from, today)) / 7
}

// Séries par semaine et jours par semaine pour chaque grand muscle. Un muscle
// secondaire compte pour une demi-série (volume2025).
export function getMuscleWeeklySets(data, now = new Date()) {
  const sessions = getRecentSessions(data, now, PERIOD_DAYS)
  if (sessions.length === 0) return []
  const weeks = Math.max(1, getActiveWeeks(data, now))
  const sets = {}
  const days = {}
  for (const session of sessions) {
    for (const entry of getDoneEntries(session)) {
      const n = countSets(entry)
      if (n === 0) continue
      const { primary, secondary } = getExerciseMuscles(entry.exerciseName)
      for (const id of primary) {
        sets[id] = (sets[id] ?? 0) + n
        days[id] = (days[id] ?? new Set()).add(getDayKey(new Date(session.date)))
      }
      for (const id of secondary) sets[id] = (sets[id] ?? 0) + n / 2
    }
  }
  return MAIN_MUSCLES.map((id) => ({
    id,
    label: getMuscleLabel(id),
    sets: Math.round(((sets[id] ?? 0) / weeks) * 2) / 2,
    days: (days[id]?.size ?? 0) / weeks,
  }))
}

// Une note comparable d'une séance à l'autre : charge et répétitions
// combinées (formule d'Epley, plafonnée à 15 répétitions où elle devient
// fausse), sinon répétitions ou secondes.
function getScore(entry, weighted) {
  const sets = getWorkSets(entry.sets).filter((s) => s.reps > 0)
  if (!weighted) return Math.max(0, ...sets.map((s) => s.reps))
  return Math.max(0, ...sets.filter((s) => s.weight > 0).map((s) => s.weight * (1 + Math.min(s.reps, 15) / 30)))
}

function getScoresByExercise(sessions) {
  const byExercise = new Map()
  for (const session of sessions) {
    for (const entry of getDoneEntries(session)) {
      if (NO_RECORD_KEYS.has(resolveExerciseCanonicalKey(entry.exerciseName))) continue
      if (!byExercise.has(entry.exerciseId)) byExercise.set(entry.exerciseId, [])
      byExercise.get(entry.exerciseId).push({ session, entry })
    }
  }
  return [...byExercise.values()].map((list) => {
    const name = list.at(-1).entry.exerciseName
    const weighted = getExerciseUnit(name) !== 'time' && list.some(({ entry }) => entry.sets.some((s) => s.weight > 0))
    const points = list
      .map(({ session, entry }) => ({ session, feeling: entry.feeling?.value ?? null, score: getScore(entry, weighted) }))
      .filter((p) => p.score > 0)
    return { name, points }
  })
}

// Tendance de chaque exercice sur 8 semaines : moyenne des 2 premières fois
// contre les 2 dernières. Il faut 4 fois, étalées sur 3 semaines au moins.
export function getExerciseTrends(data, now = new Date()) {
  return getScoresByExercise(getRecentSessions(data, now, TREND_DAYS))
    .filter(({ points }) => {
      if (points.length < 4) return false
      return new Date(points.at(-1).session.date) - new Date(points[0].session.date) >= 21 * DAY_MS
    })
    .map(({ name, points }) => {
      const scores = points.map((p) => p.score)
      const change = Math.round((average(scores.slice(-2)) / average(scores.slice(0, 2)) - 1) * 1000) / 10
      const status = change >= 2.5 ? 'up' : change <= -5 ? 'down' : 'flat'
      return { name, change, status, feeling: points.at(-1).feeling, times: points.length }
    })
    .sort((a, b) => b.change - a.change)
}

export function getSleepStats(data, now = new Date()) {
  const nights = []
  for (let i = 0; i < PERIOD_DAYS; i += 1) {
    const entry = data.journal?.[shiftDayKey(getDayKey(now), -i)]
    const minutes = getSleepMinutes(entry)
    if (minutes == null) continue
    const [h, m] = entry.bedTime.split(':').map(Number)
    // Heure de coucher comptée depuis midi : minuit ne coupe plus la nuit.
    nights.push({ minutes, middle: ((h * 60 + m + 720) % 1440) + minutes / 2 })
  }
  if (nights.length === 0) return { count: 0 }
  const middle = average(nights.map((n) => n.middle))
  return {
    count: nights.length,
    average: Math.round(average(nights.map((n) => n.minutes))),
    short: nights.filter((n) => n.minutes < TARGET_SLEEP).length,
    spread: Math.round(Math.sqrt(average(nights.map((n) => (n.middle - middle) ** 2)))),
  }
}

// Différence entre deux groupes, retenue seulement si elle dépasse nettement
// le hasard (test de Welch, |t| >= 2,5) avec 5 mesures de chaque côté.
const MIN_GROUP = 5
export function compareGroups(a, b) {
  if (a.length < MIN_GROUP || b.length < MIN_GROUP) return { ready: false, missing: [MIN_GROUP - a.length, MIN_GROUP - b.length] }
  const variance = (list, m) => list.reduce((sum, x) => sum + (x - m) ** 2, 0) / (list.length - 1)
  const [ma, mb] = [average(a), average(b)]
  const error = Math.sqrt(variance(a, ma) / a.length + variance(b, mb) / b.length)
  const diff = mb - ma
  return { ready: true, diff, clear: error === 0 ? diff !== 0 : Math.abs(diff / error) >= 2.5 }
}

// Tes données entre elles : performance après une nuit courte ou non. Chaque
// exercice est comparé à ses propres séances juste avant et juste après, pour
// que les progrès normaux ne faussent pas le résultat.
export function getSleepLink(data, now = new Date()) {
  const perSession = new Map()
  for (const { points } of getScoresByExercise(getRecentSessions(data, now, 180))) {
    points.slice(1, -1).forEach((p, i) => {
      const around = (points[i].score + points[i + 2].score) / 2
      const list = perSession.get(p.session) ?? []
      list.push((p.score / around - 1) * 100)
      perSession.set(p.session, list)
    })
  }
  const short = []
  const long = []
  for (const [session, list] of perSession) {
    const minutes = getSleepMinutes(data.journal?.[getDayKey(new Date(session.date))])
    if (minutes != null) (minutes < TARGET_SLEEP ? short : long).push(average(list))
  }
  return { ...compareGroups(short, long), short: short.length, long: long.length }
}

function pickExercise(data, muscleId, templateIds) {
  const gym = getActiveGym(data)
  const used = new Set(data.templates.filter((t) => !templateIds || templateIds.has(t.id)).flatMap((t) => t.exerciseIds))
  const own = data.exercises.find(
    (e) => used.has(e.id) && getExerciseMuscles(e.name).primary.includes(muscleId) && isExerciseAvailable(e.name, gym),
  )
  if (own) return own.name
  return getExercisesForMuscle(muscleId, [], Infinity).find((e) => e.isPrimary && isExerciseAvailable(e.name, gym))?.name
}

const PAIN = /douleur|\bmal (au|a la|a l|aux|dans|en)\b|blessure|tendinite|pincement/
const NO_PAIN = /(pas|plus|aucune|sans)( de| d)? ?(douleur|mal|blessure)/

function getPainNotes(sessions, now) {
  const names = new Set()
  for (const session of sessions) {
    if (now - new Date(session.date) > 14 * DAY_MS) continue
    for (const entry of session.entries) {
      const note = (entry.feeling?.note ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/'/g, ' ')
      if (PAIN.test(note) && !NO_PAIN.test(note)) names.add(entry.exerciseName)
    }
  }
  return [...names]
}

const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`
const list = (names) => names.join(', ')
const decimal = (n) => String(Math.round(n * 10) / 10).replace('.', ',')

function checkSport(data, now, add) {
  const sessions = getRecentSessions(data, now, PERIOD_DAYS)
  if (sessions.length === 0) return

  const pain = getPainNotes(sessions, now)
  if (pain.length > 0) {
    add({
      id: 'pain', kind: 'fix', domain: 'sport', priority: 100,
      title: 'Tu as noté une douleur',
      text: `Sur : ${list(pain)}.`,
      action: "Ne force pas dessus : remplace l'exercice ou baisse la charge. Si ça dure ou si ça empire, montre-le à un médecin ou à un kiné.",
      sources: [],
    })
  }

  // Malade ou en reprise : on ne juge ni la régularité ni le volume.
  const sick = isSickNow(data, now)
  const recovery = getRecovery(data, now)
  if (recovery) {
    add({
      id: 'recovery', kind: 'fix', domain: 'form', priority: 95,
      title: 'Tu reprends après une maladie',
      text: `Semaine ${recovery.week} sur 2. Dosage prudent choisi par l'app, pas tiré d'une étude.`,
      action:
        recovery.week === 1
          ? "2 séances cette semaine, 2 séries par exercice, 10 à 15 % sous tes charges d'avant. Essoufflement anormal, douleur dans la poitrine, palpitations ou vertiges : arrête et vois un médecin."
          : "2 séances cette semaine, 3 séries par exercice. Remonte vers tes charges d'avant seulement si tu récupères bien.",
      sources: [],
    })
  }

  // Régularité : il faut au moins une semaine sans maladie pour juger.
  const { target } = getWeekStreak(data, now)
  const weeks = getActiveWeeks(data, now)
  const perWeek = !sick && !recovery && weeks >= 1 ? sessions.length / weeks : null
  const regular = perWeek != null && perWeek >= target * 0.8
  if (perWeek != null && regular) {
    add({ id: 'regular', kind: 'good', domain: 'sport', title: 'Tu es régulier', text: `${decimal(perWeek)} séances par semaine pour ${target} prévue${target > 1 ? 's' : ''}. C'est ce qui compte le plus.`, sources: ['acsm2026'] })
  } else if (perWeek != null) {
    add({
      id: 'regular', kind: 'fix', domain: 'sport', priority: 90,
      title: 'La régularité passe avant tout',
      text: `${decimal(perWeek)} séance${perWeek >= 2 ? 's' : ''} par semaine en moyenne pour ${target} prévues.`,
      action: `Vise ${plural(Math.min(target, Math.floor(perWeek) + 1), 'séance')} cette semaine. Si c'est toujours trop, réduis le programme : un petit programme tenu vaut mieux.`,
      sources: ['acsm2026'],
    })
  }

  // Volume : inutile d'ajouter des séries à quelqu'un qui saute des séances.
  const muscles = getMuscleWeeklySets(data, now)
  const enough = muscles.filter((m) => m.sets >= TARGET_SETS)
  if (enough.length > 0) {
    add({ id: 'volume-ok', kind: 'good', domain: 'sport', title: 'Assez de séries', text: `${list(enough.map((m) => m.label))} : ${TARGET_SETS} séries par semaine ou plus.`, sources: ['acsm2026', 'volume2017'] })
  }
  const low = muscles.filter((m) => m.sets < LOW_SETS).sort((a, b) => a.sets - b.sets)
  if (perWeek != null && regular && low.length > 0) {
    const name = pickExercise(data, low[0].id)
    add({
      id: 'volume-low', kind: 'fix', domain: 'sport', priority: 60,
      title: `Peu de séries : ${list(low.map((m) => m.label.toLowerCase()))}`,
      text: `Moins de ${LOW_SETS} séries par semaine. Le repère est autour de ${TARGET_SETS} pour prendre du muscle.`,
      action: name ? `Ajoute 2 à 3 séries par semaine pour : ${low[0].label.toLowerCase()}. Par exemple ${name}.` : null,
      sources: ['acsm2026', 'volume2017', 'volume2025'],
    })
  }
  const once = muscles.filter((m) => m.sets >= LOW_SETS && m.days > 0 && m.days < 1.5)
  if (regular && once.length > 0) {
    add({
      id: 'frequency', kind: 'fix', domain: 'sport', priority: 25,
      title: `Travaillés une fois par semaine : ${list(once.map((m) => m.label.toLowerCase()))}`,
      text: 'Le repère est 2 fois. À nombre de séries égal, la différence est faible : à faire seulement si ça rentre dans ton programme.',
      action: 'Répartis les séries de ces muscles sur 2 séances, sans en ajouter.',
      sources: ['acsm2026', 'frequence2019'],
    })
  }

  // Progression par exercice.
  const trends = getExerciseTrends(data, now)
  const up = trends.filter((t) => t.status === 'up')
  if (up.length > 0) {
    add({ id: 'progress', kind: 'good', domain: 'sport', title: `Tu progresses sur ${plural(up.length, 'exercice')}`, text: list(up.slice(0, 4).map((t) => `${t.name} +${decimal(t.change)} %`)), sources: [] })
  }
  const stuck = trends.filter((t) => t.status !== 'up')
  if (stuck.length > 0) {
    const worst = stuck.at(-1)
    const more = getExerciseUnit(worst.name) === 'time' ? 'tiens 5 secondes de plus' : 'vise 1 répétition de plus'
    const advice = {
      facile: `${worst.name} te paraît facile : monte la charge d'un cran.`,
      difficile: `${worst.name} est difficile et ne bouge plus : garde la charge et ${more}, ou baisse d'un cran pendant une semaine.`,
    }
    add({
      id: 'plateau', kind: 'fix', domain: 'sport', priority: 50,
      title: `${plural(stuck.length, 'exercice')} ne progresse${stuck.length > 1 ? 'nt' : ''} plus`,
      text: list(stuck.slice(-4).map((t) => `${t.name} (${t.change > 0 ? '+' : ''}${decimal(t.change)} % en 8 semaines)`)),
      action: advice[worst.feeling] ?? `Sur ${worst.name}, ${more} à la même charge.`,
      sources: ['echec2024', 'charge2017'],
    })
  }

  // Ressenti par exercice sur 14 jours.
  const feelings = sessions
    .filter((s) => now - new Date(s.date) <= 14 * DAY_MS)
    .flatMap((s) => getDoneEntries(s).map((e) => e.feeling?.value))
    .filter(Boolean)
  const share = (value) => feelings.filter((f) => f === value).length / feelings.length
  if (feelings.length >= 6 && share('difficile') >= 0.6) {
    add({
      id: 'hard', kind: 'fix', domain: 'form', priority: 70,
      title: 'Presque tout te paraît difficile',
      text: `${Math.round(share('difficile') * 100)} % de tes exercices notés difficiles en 2 semaines.`,
      action: "Arrête tes séries 1 à 2 répétitions avant l'échec. L'échec total n'apporte pas plus de muscle.",
      sources: ['echec2023', 'ressenti2016'],
    })
  } else if (feelings.length >= 6 && share('facile') >= 0.6) {
    add({
      id: 'easy', kind: 'fix', domain: 'sport', priority: 65,
      title: 'Tes séances sont trop faciles',
      text: `${Math.round(share('facile') * 100)} % de tes exercices notés faciles en 2 semaines.`,
      action: 'Monte la charge ou les répétitions : tes dernières répétitions doivent être dures.',
      sources: ['echec2024'],
    })
  }

  // Repos entre les séries (médiane des repos chronométrés).
  const rests = sessions
    .flatMap((s) => getDoneEntries(s).flatMap((e) => getWorkSets(e.sets).map((set) => set.restTakenSeconds)))
    .filter((r) => r != null)
    .sort((a, b) => a - b)
  const rest = rests[Math.floor(rests.length / 2)]
  if (rests.length >= 10 && rest < 60) {
    add({
      id: 'rest', kind: 'fix', domain: 'sport', priority: 40,
      title: 'Tes repos sont courts',
      text: `${rest} secondes entre tes séries, en médiane.`,
      action: 'Règle ton repos sur 60 à 90 secondes, un peu plus sur les gros exercices.',
      sources: ['repos2024'],
    })
  }
}

function checkSleep(data, now, add) {
  const sleep = getSleepStats(data, now)
  if (sleep.count >= 5) {
    if (sleep.average >= TARGET_SLEEP) {
      add({ id: 'sleep-ok', kind: 'good', domain: 'sleep', title: 'Tu dors assez', text: `${formatSleep(sleep.average)} en moyenne sur ${sleep.count} nuits.`, sources: ['sommeil2015'] })
    } else {
      const gap = TARGET_SLEEP - sleep.average
      add({
        id: 'sleep-short', kind: 'fix', domain: 'sleep', priority: gap >= 45 ? 80 : 55,
        title: 'Tu dors moins de 7 heures',
        text: `${formatSleep(sleep.average)} en moyenne, ${plural(sleep.short, 'nuit')} trop courte${sleep.short > 1 ? 's' : ''} sur ${sleep.count}.`,
        action: `Couche-toi ${Math.min(30, Math.max(10, Math.ceil(gap / 5) * 5))} minutes plus tôt cette semaine.`,
        sources: ['sommeil2015', 'sommeil2022'],
      })
    }
  }
  if (sleep.count >= 7 && sleep.spread > 60) {
    add({
      id: 'sleep-spread', kind: 'fix', domain: 'sleep', priority: 45,
      title: 'Tes horaires de sommeil bougent beaucoup',
      text: `Environ ${Math.round(sleep.spread / 5) * 5} minutes d'écart d'une nuit à l'autre.`,
      action: 'Garde la même heure de réveil, week-end compris.',
      sources: ['regularite2024'],
    })
  }
}

function checkFood(data, now, add) {
  const today = getDayKey(now)
  const target = getProteinTarget(getProfile(data), getSportDaysPerWeek(data, now).value)
  const goal = target ? ` Ton repère : jusqu'à ${target.grams} g par jour.` : ''
  const answers = Array.from({ length: 14 }, (_, i) => getProteinStatus(data, data.journal?.[shiftDayKey(today, -i)], target)).filter(Boolean)
  const no = answers.filter((a) => a === 'no').length
  const yes = answers.filter((a) => a === 'yes').length
  if (answers.length >= 4 && no >= answers.length / 2) {
    add({
      id: 'protein', kind: 'fix', domain: 'food', priority: 58,
      title: 'Pas assez de protéines, la plupart du temps',
      text: `${plural(no, 'jour')} sur ${answers.length} notés, estimation d'après tes repas.${goal}`,
      action: 'Mets une source de protéines à chaque repas : œufs, volaille, poisson, lentilles, pois chiches, fromage blanc.',
      sources: ['proteines2018', 'proteines2022', 'proteinesAnses'],
    })
  } else if (answers.length >= 4 && yes >= answers.length / 2) {
    add({ id: 'protein', kind: 'good', domain: 'food', title: 'Protéines en place', text: `${plural(yes, 'jour')} sur ${answers.length} notés, estimation d'après tes repas.${goal}`, sources: ['proteines2018'] })
  }

  const { counts, noted } = getFoodWeek(data.journal, today)
  if (noted < 5) return
  const missing = [
    counts.veg < noted - 1 && { weight: 5, name: 'fruits et légumes', text: `notés ${plural(counts.veg, 'jour')} sur ${noted}`, action: 'Ajoute un fruit ou un légume à chaque repas, surgelés compris.' },
    counts.pulses < 2 && { weight: 4, name: 'légumes secs', text: `${counts.pulses} fois, repère 2`, action: 'Prévois 2 repas avec des lentilles, des pois chiches ou des haricots rouges. Pas cher, avec des fibres et des protéines.' },
    counts.fish < 2 && { weight: 3, name: 'poisson', text: `${counts.fish} fois, repère 2 dont un gras`, action: 'Ajoute un repas avec des sardines ou du maquereau en boîte.' },
    counts.grains < noted / 2 && { weight: 2, name: 'céréales complètes', text: `${plural(counts.grains, 'jour')} sur ${noted}`, action: 'Remplace tes pâtes, ton riz ou ton pain par la version complète.' },
    counts.nuts < noted / 2 && { weight: 1, name: 'noix et amandes', text: `${plural(counts.nuts, 'jour')} sur ${noted}`, action: 'Prends une petite poignée de noix non salées en collation.' },
  ].filter(Boolean)
  if (missing.length > 0) {
    add({
      id: 'food-more', kind: 'fix', domain: 'food', priority: 48,
      title: 'À manger plus souvent',
      text: `${list(missing.map((m) => `${m.name} (${m.text})`))}.`,
      action: missing[0].action,
      sources: ['pnns2019'],
    })
  } else {
    add({ id: 'food-ok', kind: 'good', domain: 'food', title: 'Assiette variée', text: `Tous les repères sont là sur ${plural(noted, 'jour')} noté${noted > 1 ? 's' : ''}.`, sources: ['pnns2019'] })
  }
  const less = [counts.cured >= 3 && `charcuterie ${counts.cured} jours`, counts.meat >= 5 && `viande hors volaille ${counts.meat} jours`].filter(Boolean)
  if (less.length > 0) {
    add({
      id: 'food-less', kind: 'fix', domain: 'food', priority: 46,
      title: 'À manger moins souvent',
      text: `${list(less)} cette semaine. Repères : 150 g de charcuterie et 500 g de viande hors volaille maximum par semaine.`,
      action: 'Remplace-en une partie par de la volaille, des œufs ou des légumes secs.',
      sources: ['pnns2019'],
    })
  }
}

function checkForm(data, now, add) {
  const today = getDayKey(now)
  const form = Array.from({ length: 7 }, (_, i) => data.journal?.[shiftDayKey(today, -i)]?.form).filter(Boolean)
  const bad = form.filter((f) => f === 'bad').length
  if (form.length >= 4 && bad >= 3) {
    add({
      id: 'tired', kind: 'fix', domain: 'form', priority: 85,
      title: 'Tu es fatigué en ce moment',
      text: `${bad} jours sur ${form.length} notés cette semaine.`,
      action: "Fais une semaine légère : garde tes séances, mais une série de moins par exercice et une charge un peu plus basse. N'arrête pas tout. Si la fatigue dure, parles-en à un médecin.",
      sources: ['ressenti2016', 'pause2024'],
    })
  } else if (form.length >= 4 && form.filter((f) => f === 'good').length >= form.length / 2) {
    add({ id: 'form-ok', kind: 'good', domain: 'form', title: 'Tu es en forme', text: `La plupart de tes ${form.length} jours notés cette semaine.`, sources: ['ressenti2016'] })
  }
}

// Ce qui manque pour en dire plus. Rien n'est obligatoire.
function getMissingData(data, now) {
  const today = getDayKey(now)
  const missing = []
  const nights = getSleepStats(data, now).count
  if (getRecentSessions(data, now, PERIOD_DAYS).length === 0) missing.push('Une séance terminée ces 4 dernières semaines.')
  if (nights < 5) missing.push(`Sommeil : ${plural(5 - nights, 'nuit')} de plus dans le journal.`)
  const { noted } = getFoodWeek(data.journal, today)
  if (noted < 5) missing.push(`Repas : ${plural(5 - noted, 'jour')} de plus cette semaine.`)
  const form = Array.from({ length: 7 }, (_, i) => data.journal?.[shiftDayKey(today, -i)]?.form).filter(Boolean).length
  if (form < 4) missing.push(`Forme du jour : ${plural(4 - form, 'jour')} de plus cette semaine.`)
  return missing
}

const MAX_ACTIONS = 3

export function getCoachReport(data, now = new Date()) {
  const findings = []
  const add = (finding) => findings.push(finding)
  const sick = isSickNow(data, now)
  if (sick) {
    add({
      id: 'sick', kind: 'fix', domain: 'form', priority: 110,
      title: 'Tu es malade',
      text: 'Ces jours ne comptent ni dans ton bilan ni contre ta série.',
      action: "Repose-toi, ne t'entraîne pas. Forte fièvre, gêne pour respirer ou douleur dans la poitrine : appelle un médecin.",
      sources: [],
    })
  }
  checkSport(data, now, add)
  checkSleep(data, now, add)
  checkFood(data, now, add)
  checkForm(data, now, add)

  const fixes = findings.filter((f) => f.kind === 'fix').sort((a, b) => b.priority - a.priority)
  // Fatigué ou douloureux : on n'ajoute ni séries ni charge en même temps.
  const slowDown = fixes.some((f) => ['tired', 'hard', 'pain', 'recovery'].includes(f.id))
  const actions = fixes
    // Malade : se reposer, rien d'autre à faire en salle. En reprise, la
    // consigne de reprise remplace celle de fatigue.
    .filter((f) => !(sick && ((f.domain === 'sport' && f.id !== 'pain') || f.id === 'tired' || f.id === 'hard')))
    .filter((f) => !(f.id === 'tired' && fixes.some((other) => other.id === 'recovery')))
    .filter((f) => f.action && !(slowDown && ['volume-low', 'easy', 'plateau', 'frequency'].includes(f.id)))
    .slice(0, MAX_ACTIONS)
  return {
    sessions: getRecentSessions(data, now, PERIOD_DAYS).length,
    sleep: getSleepStats(data, now),
    actions,
    good: findings.filter((f) => f.kind === 'good'),
    fixes,
    muscles: getMuscleWeeklySets(data, now),
    trends: getExerciseTrends(data, now),
    sleepLink: getSleepLink(data, now),
    missing: getMissingData(data, now),
  }
}

export function describeSleepLink(link) {
  if (!link.ready) {
    return `Pas encore assez de recul : ${link.short} séance${link.short > 1 ? 's' : ''} après une nuit de moins de 7 h, ${link.long} après une nuit plus longue. Il en faut ${MIN_GROUP} de chaque.`
  }
  if (!link.clear) return 'Pas de lien net pour le moment entre tes nuits et tes performances.'
  return link.diff > 0
    ? `Après une nuit de 7 h ou plus, tu fais environ ${decimal(link.diff)} % de mieux.`
    : `Tes nuits courtes ne te coûtent rien de visible en séance (${decimal(-link.diff)} % de mieux après une nuit courte).`
}

// Le bilan en texte, à coller dans un assistant ou à garder.
export function buildCoachText(report, now = new Date()) {
  const lines = [`Mon bilan du ${now.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} (4 semaines)`]
  lines.push(`Séances : ${report.sessions}`)
  if (report.sleep.count) lines.push(`Sommeil : ${formatSleep(report.sleep.average)} en moyenne (${report.sleep.count} nuits)`)
  const section = (title, items) => items.length && lines.push('', title, ...items.map((i) => `- ${i}`))
  section('À faire cette semaine', report.actions.map((f) => f.action))
  section('Ce qui va bien', report.good.map((f) => `${f.title} : ${f.text}`))
  section('À corriger', report.fixes.map((f) => `${f.title} : ${f.text}`))
  section('Séries par semaine', report.muscles.map((m) => `${m.label} : ${decimal(m.sets)}`))
  return lines.join('\n')
}
