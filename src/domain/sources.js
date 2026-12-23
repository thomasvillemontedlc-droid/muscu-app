// Publications derrière les conseils du bilan (domain/coach.js). Détail,
// contradictions et limites dans recherche.md. `trust` : solide = plusieurs
// synthèses vont dans le même sens ; moyen = résultat présent mais fragile
// ou indirect ; débattu = les synthèses se contredisent.
export const SOURCES = {
  acsm2026: {
    label: 'ACSM, prise de position 2026 (137 revues)',
    says: "Le plus gros gain vient de la régularité. Repères : chaque grand muscle 2 fois par semaine, environ 10 séries par muscle et par semaine pour le volume. Machines ou poids libres : pas de différence régulière.",
    trust: 'solide',
    url: 'https://acsm.org/resistance-training-guidelines-update-2026/',
  },
  volume2017: {
    label: 'Schoenfeld et coll., 2017 (15 études)',
    says: "Plus de séries par semaine, plus de muscle. L'analyse ne va pas au-delà de 10 séries : c'est la limite des données, pas un optimum prouvé.",
    trust: 'solide',
    url: 'https://pubmed.ncbi.nlm.nih.gov/27433992/',
  },
  volume2025: {
    label: 'Pelland et coll. (67 études, prépublication)',
    says: "Compter une demi-série pour un muscle secondaire prédit le mieux les progrès. Le gain par série ajoutée diminue, surtout pour la force.",
    trust: 'moyen',
    url: 'https://sportrxiv.org/index.php/server/preprint/view/460',
  },
  frequence2019: {
    label: 'Fréquence à volume égal, 2019 (25 études)',
    says: "À nombre de séries égal, la fréquence change peu la prise de muscle. Une analyse de 2016 donnait l'avantage à 2 fois par semaine.",
    trust: 'débattu',
    url: 'https://pubmed.ncbi.nlm.nih.gov/30558493/',
  },
  echec2023: {
    label: 'Refalo et coll., 2023 (15 études)',
    says: "Aller jusqu'à l'échec total ne donne pas plus de muscle que s'arrêter avant.",
    trust: 'moyen',
    url: 'https://pubmed.ncbi.nlm.nih.gov/36334240/',
  },
  echec2024: {
    label: 'Robinson et coll., 2024',
    says: "Finir ses séries plus près de l'échec aide le volume musculaire, pas clairement la force.",
    trust: 'débattu',
    url: 'https://sportrxiv.org/index.php/server/preprint/view/295',
  },
  charge2017: {
    label: 'Schoenfeld et coll., 2017 (charges)',
    says: "Lourd ou léger, le muscle grossit de façon comparable. Pour la force maximale, le lourd gagne.",
    trust: 'solide',
    url: 'https://pubmed.ncbi.nlm.nih.gov/28834797/',
  },
  repos2024: {
    label: 'Singer et coll., 2024',
    says: "Petit avantage à se reposer plus de 60 secondes entre les séries. Au-delà de 90 secondes, pas de différence nette pour le muscle.",
    trust: 'moyen',
    url: 'https://pubmed.ncbi.nlm.nih.gov/39205815/',
  },
  pause2024: {
    label: 'Coleman et coll., 2024',
    says: "Une semaine d'arrêt complet au milieu de 9 semaines : même muscle, mais un peu moins de force dans les jambes. Alléger vaut mieux que tout arrêter.",
    trust: 'moyen',
    url: 'https://pubmed.ncbi.nlm.nih.gov/38274324/',
  },
  ressenti2016: {
    label: 'Saw et coll., 2016 (56 études)',
    says: "Le ressenti déclaré suit la charge d'entraînement mieux que les mesures objectives courantes. Étudié chez des sportifs, pas en salle de musculation.",
    trust: 'moyen',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4789708/',
  },
  sommeil2015: {
    label: 'Consensus AASM et SRS, 2015',
    says: 'Un adulte devrait dormir au moins 7 heures par nuit, régulièrement.',
    trust: 'solide',
    url: 'https://pubmed.ncbi.nlm.nih.gov/25979105/',
  },
  sommeil2022: {
    label: 'Craven et coll., 2022',
    says: "Mal dormir baisse la performance physique. En force l'effet est petit : environ 3 % sur le bas du corps, incertain sur le haut.",
    trust: 'moyen',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9584849/',
  },
  regularite2024: {
    label: 'Windred et coll., 2024 (60 977 personnes)',
    says: "Des horaires de sommeil réguliers sont associés à une mortalité plus basse, plus fortement que la durée. C'est une association, pas une preuve de cause.",
    trust: 'moyen',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10782501/',
  },
  proteinesAnses: {
    label: 'Anses, protéines',
    says: "0,83 g par kilo et par jour couvre le besoin d'un adulte en bonne santé.",
    trust: 'solide',
    url: 'https://www.anses.fr/fr/content/proteines-role-sources-et-apports-recommandes',
  },
  proteines2018: {
    label: 'Morton et coll., 2018 (49 essais)',
    says: "Plus de protéines aide un peu à prendre du muscle, jusqu'à environ 1,6 g par kilo et par jour. Au-delà, pas de gain net.",
    trust: 'solide',
    url: 'https://pubmed.ncbi.nlm.nih.gov/28698222/',
  },
  proteines2022: {
    label: 'Synthèse de 74 essais, 2022',
    says: "Le gain dû aux protéines est réel mais petit. L'entraînement fait l'essentiel.",
    trust: 'solide',
    url: 'https://pubmed.ncbi.nlm.nih.gov/35187864/',
  },
  pnns2019: {
    label: 'Santé publique France, repères adultes',
    says: "5 fruits et légumes par jour, un féculent complet par jour, une poignée de fruits à coque par jour, légumes secs et poisson 2 fois par semaine. Maximum par semaine : 500 g de viande hors volaille, 150 g de charcuterie.",
    trust: 'solide',
    url: 'https://www.santepubliquefrance.fr/determinants-de-sante/nutrition-et-activite-physique/documents/rapport-synthese/recommandations-relatives-a-l-alimentation-a-l-activite-physique-et-a-la-sedentarite-pour-les-adultes',
  },
  etirements2021: {
    label: 'Afonso et coll., 2021',
    says: "S'étirer après l'effort : pas d'effet visible sur les courbatures ni sur la récupération de force.",
    trust: 'moyen',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8133317/',
  },
  course2022: {
    label: 'Schumann et coll., 2022 (43 études)',
    says: "Ajouter de l'endurance à la musculation ne freine ni le muscle ni la force maximale.",
    trust: 'solide',
    url: 'https://pubmed.ncbi.nlm.nih.gov/34757594/',
  },
}
