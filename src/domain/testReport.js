import { getDayKey, shiftDayKey } from './journal.js'
import { getQuizStats } from './quiz.js'
import { isFeatureOn, TEST_FEATURES } from './testFeatures.js'
import { getWeekKey, isCounted } from './weeks.js'

const formatDay = (date) => new Date(date).toLocaleDateString('fr-FR')
const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`

// Bilan qu'un testeur envoie lui-même : seulement des comptages. Jamais de
// poids, de repas, d'heures de sommeil, de notes ni de noms de séances.
export function buildTestReport(data, comment = '', now = new Date()) {
  const today = getDayKey(now)
  const dates = data.sessions.filter(isCounted).map((s) => s.date).sort()
  const weeks = [21, 14, 7, 0].map((days) => {
    const week = getWeekKey(new Date(now.getTime() - days * 86400000))
    return dates.filter((date) => getWeekKey(new Date(date)) === week).length
  })
  const from = shiftDayKey(today, -27)
  const recent = (day) => day >= from && day <= today
  const journalDays = Object.entries(data.journal ?? {}).filter(
    ([day, entry]) => recent(day) && entry && Object.keys(entry).length > 0,
  ).length
  const activities = (data.activities ?? []).filter((a) => recent(a.day)).length
  const features = TEST_FEATURES.filter((f) => isFeatureOn(data, f.id)).map((f) => f.name)
  const quiz = getQuizStats(data)

  return [
    `Bilan de test du ${formatDay(now)}`,
    dates.length
      ? `Séances : ${dates.length} au total, de la première le ${formatDay(dates[0])} à la dernière le ${formatDay(dates.at(-1))}`
      : 'Séances : aucune pour le moment',
    `Séances par semaine, sur 4 semaines : ${weeks.join(', ')} (la dernière est en cours)`,
    `Journal : ${plural(journalDays, 'jour')} sur les 28 derniers`,
    `Autres sports : ${plural(activities, 'sortie')} sur les 28 derniers jours`,
    `Défis entre amis : ${(data.challenges ?? []).length}`,
    `Fonctions en test allumées : ${features.length ? features.join(', ') : 'aucune'}`,
    quiz.answered > 0 && `Quiz : ${plural(quiz.answered, 'réponse')}, dont ${quiz.right} juste${quiz.right > 1 ? 's' : ''}`,
    comment.trim() && `\nMon avis :\n${comment.trim()}`,
  ]
    .filter(Boolean)
    .join('\n')
}
