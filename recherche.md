# Recherche derrière le bilan

Faite le 23 décembre 2026. Elle alimente `src/domain/coach.js` (les règles) et `src/domain/sources.js` (les sources affichées dans l'app).

**Limite à connaître :** lecture des résumés et des extraits trouvés en ligne, pas des articles complets. Les chiffres repris sont ceux des résumés. Avant une vente de l'app, une relecture par un professionnel (coach diplômé, diététicien, médecin du sport) est nécessaire.

## Ce que disent les publications

| Sujet | Conclusion retenue | Confiance | Sources |
|---|---|---|---|
| Régularité | Le plus gros gain vient du fait de s'entraîner, peu importe le programme exact | Solide | [ACSM 2026, 137 revues](https://acsm.org/resistance-training-guidelines-update-2026/) |
| Séries par muscle et par semaine | Repère autour de 10. Plus de séries donne plus de muscle, avec un gain qui diminue | Solide sur le sens, moyen sur le chiffre | [ACSM 2026](https://acsm.org/resistance-training-guidelines-update-2026/), [Schoenfeld 2017](https://pubmed.ncbi.nlm.nih.gov/27433992/), [Pelland, prépublication](https://sportrxiv.org/index.php/server/preprint/view/460) |
| Fréquence par muscle | 2 fois par semaine en repère | Débattu | [2016](https://pubmed.ncbi.nlm.nih.gov/27102172/), [2019](https://pubmed.ncbi.nlm.nih.gov/30558493/) |
| Lourd ou léger | Même muscle, plus de force avec du lourd | Solide | [Schoenfeld 2017](https://pubmed.ncbi.nlm.nih.gov/28834797/), [réseau 2021](https://pubmed.ncbi.nlm.nih.gov/33433148/) |
| Aller à l'échec | Pas nécessaire. S'en approcher aide le volume musculaire | Débattu | [Refalo 2023](https://pubmed.ncbi.nlm.nih.gov/36334240/), [Robinson 2024](https://sportrxiv.org/index.php/server/preprint/view/295) |
| Repos entre séries | Plus de 60 s, peu d'intérêt pour le muscle au-delà de 90 s | Moyen | [Singer 2024](https://pubmed.ncbi.nlm.nih.gov/39205815/) |
| Semaine d'arrêt | Pas de gain, un peu de force perdue aux jambes | Moyen (un essai) | [Coleman 2024](https://pubmed.ncbi.nlm.nih.gov/38274324/) |
| Durée de sommeil | 7 heures ou plus | Solide | [Consensus 2015](https://pubmed.ncbi.nlm.nih.gov/25979105/) |
| Sommeil et force | Effet réel mais petit sur une nuit | Moyen | [Craven 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9584849/), [revue 2018](https://pubmed.ncbi.nlm.nih.gov/29422383/) |
| Horaires réguliers | Associés à une mortalité plus basse | Moyen (association) | [Windred 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10782501/) |
| Protéines | Jusqu'à environ 1,6 g/kg/jour. Effet petit à côté de l'entraînement | Solide | [Morton 2018](https://pubmed.ncbi.nlm.nih.gov/28698222/), [74 essais, 2022](https://pubmed.ncbi.nlm.nih.gov/35187864/) |
| Quoi manger | Repères Santé publique France | Solide | [Recommandations adultes](https://www.santepubliquefrance.fr/determinants-de-sante/nutrition-et-activite-physique/documents/rapport-synthese/recommandations-relatives-a-l-alimentation-a-l-activite-physique-et-a-la-sedentarite-pour-les-adultes), [viande](https://www.sante.fr/limiter-la-viande-pour-preserver-sa-sante), [charcuterie](https://www.sante.fr/limiter-la-charcuterie-pour-preserver-sa-sante) |
| Ressenti | Suit bien la charge d'entraînement | Moyen (sportifs, pas la musculation) | [Saw 2016, 56 études](https://pmc.ncbi.nlm.nih.gov/articles/PMC4789708/) |

## Là où les études se contredisent

- **Fréquence.** 2016 donne l'avantage à 2 fois par semaine. 2019 ne trouve pas de différence à volume égal. L'app donne donc le conseil en dernier, et le dit.
- **Échec.** 2023 : l'échec total n'est pas meilleur. 2024 : plus on s'en approche, plus le muscle répond. Les deux s'accordent sur un point : finir dur, sans aller jusqu'à l'échec.
- **Repère de protéines par personne.** Base : 0,83 g/kg/jour ([Anses](https://www.anses.fr/fr/content/proteines-role-sources-et-apports-recommandes)). Plafond utile : 1,6 g/kg/jour (Morton 2018). Entre les deux, l'app monte progressivement jusqu'à 3 séances par semaine. Cette progression est un choix de l'app, pas un résultat d'étude. Avec la taille, le poids retenu est plafonné à un IMC de 30 (choix de l'app aussi).
- **Protéines des aliments.** Table [Ciqual 2025](https://ciqual.anses.fr) de l'Anses, lue par `scripts/aliments/build.py`. Les portions sont des estimations de l'app, à corriger par la personne.
- **Protéines.** Le plafond varie de 1,3 à 1,6 g/kg selon l'analyse. L'app écrit "jusqu'à", jamais "il faut".
- **Étirements.** [Afonso 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8133317/) : pas d'effet visible sur les courbatures ni sur la récupération de force. L'app les propose, mais ne doit rien promettre.
- **Course et musculation.** [Schumann 2022, 43 études](https://pubmed.ncbi.nlm.nih.gov/34757594/) : compatibles pour le muscle et la force. Utile pour la suite avec la course.

## Quiz du repos (`src/domain/quiz.js`)

Le rôle de chaque muscle vient des fiches StatPearls du NCBI : [Pectoraux](https://www.ncbi.nlm.nih.gov/books/NBK545241/), [Dorsaux](https://www.ncbi.nlm.nih.gov/books/NBK448120/), [Trapèzes](https://www.ncbi.nlm.nih.gov/books/NBK482410/), [Deltoïdes](https://www.ncbi.nlm.nih.gov/books/NBK537056/), [Biceps](https://www.ncbi.nlm.nih.gov/books/NBK519538/), [Triceps](https://www.ncbi.nlm.nih.gov/books/NBK554420/), [Brachial](https://www.ncbi.nlm.nih.gov/books/NBK551630/), [Avant-bras](https://www.ncbi.nlm.nih.gov/books/NBK536975/), [Abdominaux](https://www.ncbi.nlm.nih.gov/books/NBK470334/), [Bas du dos](https://www.ncbi.nlm.nih.gov/books/NBK557616/), [Cuisse](https://www.ncbi.nlm.nih.gov/books/NBK482445/), [Ischio-jambiers](https://www.ncbi.nlm.nih.gov/books/NBK546688/), [Grand fessier](https://www.ncbi.nlm.nih.gov/books/NBK538193/), [Moyen fessier](https://www.ncbi.nlm.nih.gov/books/NBK557509/), [Mollets](https://www.ncbi.nlm.nih.gov/books/NBK459362/).
Les muscles visés par exercice viennent de la base de l'app, pas d'une étude. Les délais de révision (4, 14, 45, 120 jours) sont un choix de l'app.

## Ce qui est inventé par l'app (pas de la science)

- Seuil "peu de séries" à 5 par semaine.
- Progression : +2,5 % en 8 semaines. Baisse : -5 %.
- Horaires irréguliers au-delà de 60 minutes d'écart.
- Alerte charcuterie à 3 jours et viande à 5 jours : on compte des jours, pas des grammes.
- La "semaine légère" : une série de moins par exercice. Aucune étude trouvée ne fixe ce dosage.

## Idées reprises des applications

| Application | Ce qui est repris |
|---|---|
| Hevy, Strong | Saisie rapide d'abord, l'analyse ne gêne jamais la séance |
| RP Hypertrophy | Le ressenti ajuste la charge et le volume |
| Fitbod | Tenir compte de la récupération et du matériel disponible |
| [WHOOP](https://www.whoop.com/us/fr/thelocker/the-whoop-journal/) | Pas de lien annoncé sans 5 mesures de chaque côté |
| Yazio, Cronometer, MacroFactor | Écartés pour l'instant : peser et scanner demande trop d'effort. L'app compte des familles d'aliments |

Les comparatifs d'applications trouvés sont souvent écrits par les éditeurs eux-mêmes. Leurs classements sont à prendre avec recul.
