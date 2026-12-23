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
- **Protéines des aliments.** Table [Ciqual 2025](https://ciqual.anses.fr) de l'Anses, lue par `scripts/aliments/build.py`. Les portions sont des estimations de l'app, à corriger par la personne. Un aliment seulement reconnu dans le texte compte pour la portion médiane de sa famille. Une journée est jugée si midi et soir sont notés : suffisante dès 90 % du repère, à peu près dès 70 % (choix de l'app).
- **Protéines.** Le plafond varie de 1,3 à 1,6 g/kg selon l'analyse. L'app écrit "jusqu'à", jamais "il faut".
- **Étirements.** [Afonso 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8133317/) : pas d'effet visible sur les courbatures ni sur la récupération de force. L'app les propose, mais ne doit rien promettre.
- **Course et musculation.** [Schumann 2022, 43 études](https://pubmed.ncbi.nlm.nih.gov/34757594/) : compatibles pour le muscle et la force. Utile pour la suite avec la course.

## Quiz du repos (`src/domain/quiz.js`)

Le rôle de chaque muscle vient des fiches StatPearls du NCBI : [Pectoraux](https://www.ncbi.nlm.nih.gov/books/NBK545241/), [Dorsaux](https://www.ncbi.nlm.nih.gov/books/NBK448120/), [Trapèzes](https://www.ncbi.nlm.nih.gov/books/NBK482410/), [Deltoïdes](https://www.ncbi.nlm.nih.gov/books/NBK537056/), [Biceps](https://www.ncbi.nlm.nih.gov/books/NBK519538/), [Triceps](https://www.ncbi.nlm.nih.gov/books/NBK554420/), [Brachial](https://www.ncbi.nlm.nih.gov/books/NBK551630/), [Avant-bras](https://www.ncbi.nlm.nih.gov/books/NBK536975/), [Abdominaux](https://www.ncbi.nlm.nih.gov/books/NBK470334/), [Bas du dos](https://www.ncbi.nlm.nih.gov/books/NBK557616/), [Cuisse](https://www.ncbi.nlm.nih.gov/books/NBK482445/), [Ischio-jambiers](https://www.ncbi.nlm.nih.gov/books/NBK546688/), [Grand fessier](https://www.ncbi.nlm.nih.gov/books/NBK538193/), [Moyen fessier](https://www.ncbi.nlm.nih.gov/books/NBK557509/), [Mollets](https://www.ncbi.nlm.nih.gov/books/NBK459362/).
Fiches ajoutées : [triceps](https://www.ncbi.nlm.nih.gov/books/NBK536996/), [coiffe des rotateurs](https://www.ncbi.nlm.nih.gov/books/NBK441844/).
Les muscles visés par exercice viennent de la base de l'app, pas d'une étude.

Questions de technique et de santé :

| Question | Ce que dit la source | Confiance | Source |
|---|---|---|---|
| triceps2022 | Extensions bras au-dessus de la tête : environ 1,4 fois plus de volume du triceps que bras le long du corps. Petit essai. | moyen | [Maeo et coll., 2022](https://pubmed.ncbi.nlm.nih.gov/35819335/) |
| ischios2021 | Leg curl assis : +14 % de volume des ischio-jambiers, contre +9 % allongé. Petit essai. | moyen | [Maeo et coll., 2021](https://pubmed.ncbi.nlm.nih.gov/33009197/) |
| mollets2023 | Mollets debout : les jumeaux grossissent nettement plus qu'assis. Même résultat pour le soléaire. Petit essai. | moyen | [Kinoshita et coll., 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10753835) |
| excentrique2017 | Montée et descente font toutes les deux grossir le muscle. Léger avantage à la descente, non significatif. | moyen | [Schoenfeld et coll., 2017 (excentrique)](https://pubmed.ncbi.nlm.nih.gov/28486337/) |
| explosivite2016 | L'explosivité est la capacité à augmenter la force le plus vite possible. Elle s'entraîne. | solide | [Maffiuletti et coll., 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4875063/) |
| courbatures2018 | Les courbatures viennent d'efforts freinés ou inhabituels, avec un pic dans les jours qui suivent. | solide | [Hotfiel et coll., 2018](https://pubmed.ncbi.nlm.nih.gov/30537791/) |
| souffle1995 | À la presse, souffler lentement fait beaucoup moins monter la tension que bloquer sa respiration. | moyen | [Narloch et Brandstater, 1995](https://pubmed.ncbi.nlm.nih.gov/7741618/) |
| blessures2018 | Les programmes de force réduisent nettement les blessures chez des sportifs de 12 à 40 ans. | moyen | [Lauersen et coll., 2018 (6 essais)](https://pubmed.ncbi.nlm.nih.gov/30131332/) |
| squat2013 | Le squat profond n'abîme pas le genou si la technique est bonne et la charge progressive. Escamilla, 2001, préfère la parallèle. | débattu | [Hartmann et coll., 2013](https://pubmed.ncbi.nlm.nih.gov/23821469/) |
| dos2019 | Lombalgie commune : l'activité physique est le traitement principal et limite les récidives. | solide | [Haute Autorité de santé, 2019](https://www.has-sante.fr/jcms/c_2961499/fr/lombalgie-commune) |
| marche2024 | Programme de marche avec un kiné : 208 jours avant la récidive du mal de dos, contre 112 sans programme. | moyen | [Essai WalkBack, The Lancet, 2024](https://pubmed.ncbi.nlm.nih.gov/38908392/) |
| alerteDos | Perte de force ou troubles pour uriner ou aller à la selle : urgence. | solide | [Vidal, lombalgie aiguë](https://www.vidal.fr/recommandations/2699/lombalgie_aigue/la_maladie) |
| oms2020 | Adultes : 150 à 300 minutes d'activité modérée par semaine et du renforcement au moins 2 jours. | solide | [Organisation mondiale de la santé, 2020](https://www.who.int/europe/fr/publications/i/item/9789240014886) |

 Les délais de révision (4, 14, 45, 120 jours) sont un choix de l'app.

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

## Défis entre amis : ce qui part en ligne

Schéma et protections : `supabase/schema.sql`. L'app : `src/lib/challengesApi.js`.

- **En ligne :** un numéro de compte, le prénom choisi, les défis, les scores. Pas d'email.
- **Jamais en ligne :** poids, taille, sommeil, repas, forme, maladie, notes, détail des séances. Pas de défi sur ces sujets.
- **Effacement :** un défi 30 jours après sa fin, tout le reste avec « Supprimer mon compte ».
- **Sources :** [connexion sans email](https://supabase.com/docs/guides/auth/auth-anonymous), [limites d'envoi des emails](https://supabase.com/docs/guides/auth/auth-smtp), [protection des tables](https://supabase.com/docs/guides/database/postgres/row-level-security).
