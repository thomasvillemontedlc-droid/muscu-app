# Images à générer : exercices, échauffements, étirements

> **État au 23 décembre 2026 :** chaque exercice du catalogue et chaque mouvement a une image. La plupart
> sont des dessins provisoires faits par `scripts/illustrations/`. Pour en remplacer un, dépose
> une meilleure image avec le même nom de fichier (`.png` ou `.webp`) : elle passe devant au prochain build.
> Relancer le script n'écrase jamais une image existante, sauf avec `--force`.

L'app affiche une illustration pour chaque exercice, échauffement et étirement, si le fichier existe. Sans fichier, rien ne s'affiche.

## Comment faire

1. Copie le prompt d'un mouvement dans ton outil d'image (celui qui a fait tes illustrations d'exercices).
2. Vérifie l'image : bonne posture, textes sans faute. Régénère si besoin.
3. Nomme le fichier **exactement** comme indiqué (PNG ou JPG).
4. Dépose-le dans `public/exercices/` (exercices) ou `public/mouvements/` (échauffements et étirements). Il est converti en WebP automatiquement au build.

Les prompts reprennent le style de tes images d'exercices : bandeau titre bleu marine, personnage en débardeur marine, deux positions avec une flèche, 4 conseils numérotés.
Pour les étirements d'un seul côté, l'image montre le côté droit ; le dernier conseil rappelle de changer de côté.

## Tes exercices sans image (20 images, à faire en premier)

Les 7 exercices de tes séances réelles qui n'ont pas encore d'image, puis les 13 machines de ta salle. Dossier : `public/exercices/`.

### Presse à cuisses
Fichier : `presse-a-cuisses.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Presse à cuisses ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis sur la presse inclinée, dos collé au dossier, pieds largeur d'épaules sur la plateforme, jambes presque tendues. À droite, genoux fléchis à 90°, la plateforme descendue vers la poitrine, bas du dos toujours collé au dossier. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Pieds à plat » : « Largeur d'épaules, au milieu de la plateforme. » ; 2. « Dos collé » : « Le bas du dos ne décolle pas. » ; 3. « Genoux alignés » : « Dans l'axe des pieds, sans rentrer. » ; 4. « Sans verrouiller » : « Ne tends pas les genoux à fond. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Fentes marchées
Fichier : `fentes-marchees.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Fentes marchées ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, un haltère dans chaque main, bras le long du corps. À droite, un grand pas en avant, les deux genoux fléchis à 90°, genou arrière près du sol, buste droit, haltères le long du corps. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Grand pas » : « Assez long pour fléchir à 90°. » ; 2. « Buste droit » : « Ne te penche pas en avant. » ; 3. « Genou avant » : « Il reste au-dessus de la cheville. » ; 4. « Enchaîne » : « Avance en alternant les jambes. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Leg curl assis
Fichier : `leg-curl-assis.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Leg curl assis ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis sur la machine leg curl, dos contre le dossier, jambes tendues devant, chevilles posées sur le boudin, cuisses bloquées par le coussin. À droite, les jambes fléchies, talons ramenés sous le siège, cuisses toujours bloquées. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Genoux alignés » : « Axe de la machine au niveau des genoux. » ; 2. « Cuisses bloquées » : « Le coussin les maintient. » ; 3. « Talons sous le siège » : « Fléchis complètement. » ; 4. « Retour lent » : « Remonte sans laisser tomber. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Extension des mollets assis
Fichier : `extension-mollets-assis.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Extension des mollets assis ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis sur la machine à mollets, genoux sous le coussin, avant des pieds sur la plateforme, talons descendus. À droite, les talons montés au maximum, sur la pointe des pieds, genoux toujours sous le coussin. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Avant du pied » : « Sur le bord de la plateforme. » ; 2. « Descends bas » : « Étire bien le mollet. » ; 3. « Monte haut » : « Pause d'1 seconde en haut. » ; 4. « Sans rebond » : « Mouvement lent et contrôlé. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Machine adducteurs
Fichier : `machine-adducteurs-serrer.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Machine adducteurs ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis sur la machine adducteurs, dos contre le dossier, jambes écartées, l'intérieur des genoux contre les coussins. À droite, les jambes serrées l'une contre l'autre, coussins rapprochés, dos toujours contre le dossier. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Dos calé » : « Contre le dossier, sans bouger. » ; 2. « Serre fort » : « Rapproche complètement les jambes. » ; 3. « Pause » : « Tiens 1 seconde jambes serrées. » ; 4. « Ouverture lente » : « Retiens le poids au retour. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Machine abducteurs
Fichier : `machine-abducteurs-ecarter.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Machine abducteurs ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis sur la machine abducteurs, dos contre le dossier, jambes serrées, l'extérieur des genoux contre les coussins. À droite, les jambes écartées au maximum, coussins poussés vers l'extérieur, dos toujours contre le dossier. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Dos calé » : « Contre le dossier. » ; 2. « Écarte loin » : « Pousse avec l'extérieur des cuisses. » ; 3. « Pause » : « Tiens 1 seconde jambes écartées. » ; 4. « Retour lent » : « Ne laisse pas claquer les charges. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Gainage planche
Fichier : `gainage-planche.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Gainage planche ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, à genoux, avant-bras au sol, coudes sous les épaules. À droite, en appui sur les avant-bras et la pointe des pieds, corps aligné de la tête aux talons. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Position tenue ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Coudes sous les épaules » : « Avant-bras parallèles. » ; 2. « Corps aligné » : « Ni fesses hautes ni dos creux. » ; 3. « Ventre serré » : « Contracte abdos et fessiers. » ; 4. « Respire » : « Souffle lentement, tiens la durée. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Leg curl allongé
Fichier : `leg-curl-allonge.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Leg curl allongé ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, allongé sur le ventre sur la machine leg curl, jambes tendues, chevilles sous le boudin, mains sur les poignées. À droite, les jambes fléchies, talons ramenés vers les fesses, bassin collé au banc. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Bassin collé » : « Il ne se soulève pas. » ; 2. « Genoux au bord » : « Juste après le banc. » ; 3. « Talons aux fesses » : « Fléchis au maximum. » ; 4. « Retour lent » : « Redescends en contrôlant. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Leg extension
Fichier : `leg-extension.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Leg extension ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis sur la machine leg extension, dos contre le dossier, genoux fléchis, chevilles derrière le boudin. À droite, les jambes tendues à l'horizontale, boudin levé, mains sur les poignées. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Genoux alignés » : « Axe de la machine au niveau des genoux. » ; 2. « Tends complètement » : « Contracte les quadriceps en haut. » ; 3. « Pause d'1 s » : « Jambes tendues. » ; 4. « Descente lente » : « Sans laisser tomber la charge. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Abdominal crunch à la machine
Fichier : `crunch-a-la-machine.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Abdominal crunch à la machine ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis sur la machine abdominal crunch, dos contre le dossier, mains sur les poignées au-dessus des épaules. À droite, le buste enroulé vers l'avant, poitrine vers les genoux, poignées tirées vers le bas. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Enroule le buste » : « Rapproche la poitrine du bassin. » ; 2. « Abdos d'abord » : « Ne tire pas avec les bras. » ; 3. « Expire » : « En descendant. » ; 4. « Retour lent » : « Déroule sans à-coups. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Lower back (lombaires machine)
Fichier : `extension-lombaire-a-la-machine.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Lower back (lombaires machine) ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis sur la machine lower back, buste penché en avant, haut du dos contre le coussin, pieds calés. À droite, le buste redressé en arrière contre le coussin, dos droit. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Pieds calés » : « Sur les repose-pieds. » ; 2. « Redresse-toi » : « Pousse avec le bas du dos. » ; 3. « Sans cambrer » : « Arrête-toi buste droit. » ; 4. « Mouvement lent » : « Contrôle la descente. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Total abdominal
Fichier : `total-abdominal-a-la-machine.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Total abdominal ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis sur la machine total abdominal, dos droit, mains sur les poignées, pieds calés. À droite, le buste enroulé vers l'avant et les genoux remontés vers la poitrine. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Enroule » : « Rapproche buste et genoux. » ; 2. « Abdos serrés » : « Pendant tout le mouvement. » ; 3. « Expire » : « En fermant le corps. » ; 4. « Retour lent » : « Sans laisser retomber. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Rotary torso
Fichier : `rotation-du-buste-a-la-machine.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Rotary torso ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis sur la machine rotary torso, buste face à l'avant, bras appuyés sur les coussins de poitrine. À droite, le buste tourné sur le côté, bassin et jambes immobiles face à l'avant. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Bassin fixe » : « Les jambes restent bloquées. » ; 2. « Tourne le buste » : « Avec les obliques. » ; 3. « Amplitude moyenne » : « Sans forcer en fin de rotation. » ; 4. « Les deux côtés » : « Fais autant de répétitions. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Reverse fly à la machine
Fichier : `reverse-pec-deck.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Reverse fly à la machine ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis face au dossier de la machine, poitrine contre le coussin, bras tendus devant tenant les poignées. À droite, les bras écartés sur les côtés à hauteur d'épaules, omoplates serrées. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Poitrine collée » : « Contre le coussin. » ; 2. « Bras presque tendus » : « Coudes légèrement fléchis. » ; 3. « Ouvre large » : « Jusqu'à l'alignement des épaules. » ; 4. « Retour lent » : « Ne laisse pas claquer. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Chest press
Fichier : `developpe-couche-a-la-machine-chest-press.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Chest press ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis sur la machine chest press, dos contre le dossier, poignées à hauteur de poitrine, coudes fléchis. À droite, les bras tendus devant, poignées poussées vers l'avant, dos toujours contre le dossier. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Poignées à la poitrine » : « Règle le siège en conséquence. » ; 2. « Dos collé » : « Omoplates serrées. » ; 3. « Pousse droit » : « Sans verrouiller les coudes. » ; 4. « Retour lent » : « Garde la tension. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Vertical traction
Fichier : `tirage-vertical-a-la-machine.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Vertical traction ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis sur la machine, cuisses calées, bras tendus vers le haut tenant les poignées. À droite, les poignées tirées vers le bas jusqu'aux épaules, coudes le long du corps, poitrine sortie. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Cuisses calées » : « Sous les coussins. » ; 2. « Tire avec le dos » : « Coudes vers les hanches. » ; 3. « Poitrine sortie » : « Ne t'arrondis pas. » ; 4. « Remontée lente » : « Bras tendus en haut. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Pulldown
Fichier : `pulldown-a-la-machine.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Pulldown ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis sur la machine pulldown, cuisses calées, bras tendus vers le haut tenant les poignées. À droite, les poignées tirées jusqu'au haut de la poitrine, coudes vers le bas, omoplates serrées. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Bien calé » : « Cuisses sous les coussins. » ; 2. « Coudes vers le bas » : « Tire avec les dorsaux. » ; 3. « Omoplates serrées » : « En bas du mouvement. » ; 4. « Contrôle » : « Remonte lentement. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Upper back
Fichier : `upper-back-a-la-machine-haut-du-dos.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Upper back ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis face à la machine upper back, poitrine contre le coussin, bras tendus devant, coudes à hauteur d'épaules sur les appuis. À droite, les coudes tirés vers l'arrière à hauteur d'épaules, omoplates serrées. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Poitrine collée » : « Contre le coussin. » ; 2. « Coudes hauts » : « À hauteur d'épaules. » ; 3. « Serre les omoplates » : « En fin de mouvement. » ; 4. « Retour lent » : « Bras de nouveau tendus. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Tractions assistées
Fichier : `tractions-assistees-a-la-machine.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Tractions assistées ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, à genoux sur le coussin de la machine d'assistance, bras tendus tenant les poignées hautes. À droite, le corps monté, menton au-dessus des poignées, genoux toujours sur le coussin. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Genoux sur le coussin » : « Il pousse pour t'aider. » ; 2. « Plus de poids = plus facile » : « Réduis l'aide avec le temps. » ; 3. « Menton au-dessus » : « Monte complètement. » ; 4. « Descente lente » : « Bras tendus en bas. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Dips assistés
Fichier : `dips-assistes-a-la-machine.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Dips assistés ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, à genoux sur le coussin de la machine d'assistance, bras tendus en appui sur les poignées parallèles. À droite, les coudes fléchis à 90°, le corps descendu entre les poignées, buste légèrement penché. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Genoux sur le coussin » : « Il soulage ton poids. » ; 2. « Plus de poids = plus facile » : « Réduis l'aide avec le temps. » ; 3. « Coudes à 90° » : « Pas plus bas. » ; 4. « Pousse fort » : « Remonte bras tendus. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

## Échauffement proposé par défaut (17 images)

### Rameur
Fichier : `rameur.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Rameur ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis sur le rameur, jambes fléchies, bras tendus vers la poignée, dos droit. À droite, jambes tendues, buste légèrement en arrière, poignée tirée sous la poitrine, coudes près du corps. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Jambes d'abord » : « Pousse avec les jambes avant de tirer. » ; 2. « Dos droit » : « Garde le dos gainé, sans t'arrondir. » ; 3. « Poignée basse » : « Tire la poignée sous la poitrine. » ; 4. « Rythme léger » : « 5 minutes à allure facile. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Grands cercles de bras
Fichier : `rotations-des-bras-grands-cercles.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Grands cercles de bras ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, pieds écartés largeur du bassin, bras tendus sur les côtés à hauteur d'épaules. À droite, les bras décrivent de grands cercles vers l'arrière, flèches circulaires autour des épaules. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Bras tendus » : « Garde les coudes presque tendus. » ; 2. « Grande amplitude » : « Fais des cercles de plus en plus grands. » ; 3. « Les deux sens » : « Alterne vers l'avant et vers l'arrière. » ; 4. « Buste fixe » : « Le tronc ne bouge pas. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Rotations et tirage élastique
Fichier : `rotations-des-bras-et-tirage-elastique-leger.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Rotations et tirage élastique ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, bras tendus devant à hauteur d'épaules, un élastique léger tenu à deux mains. À droite, l'élastique étiré en écartant les bras sur les côtés, omoplates serrées. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Élastique léger » : « Choisis une résistance faible. » ; 2. « Omoplates serrées » : « Rapproche-les en fin de mouvement. » ; 3. « Bras tendus » : « Garde les coudes presque tendus. » ; 4. « Retour contrôlé » : « Reviens lentement devant toi. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Haussements d'épaules
Fichier : `haussements-d-epaules.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Haussements d'épaules ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, bras le long du corps, épaules relâchées. À droite, les épaules montées vers les oreilles, bras toujours tendus. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Monte haut » : « Remonte les épaules vers les oreilles. » ; 2. « Pause d'1 s » : « Marque un temps en haut. » ; 3. « Descente lente » : « Relâche sans à-coups. » ; 4. « Nuque neutre » : « Regarde droit devant. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Rotations des épaules
Fichier : `rotations-des-epaules.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Rotations des épaules ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, bras le long du corps, épaules basses. À droite, les épaules font des cercles : montées, tirées en arrière puis redescendues, flèches circulaires. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Cercles amples » : « Monte, recule puis descends les épaules. » ; 2. « Bras relâchés » : « Laisse les bras pendre. » ; 3. « Les deux sens » : « Alterne vers l'avant et l'arrière. » ; 4. « Respire » : « Garde une respiration calme. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Rotations poignets et coudes
Fichier : `rotations-des-poignets-et-des-coudes.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Rotations poignets et coudes ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, bras tendus devant à hauteur d'épaules, poings fermés. À droite, les avant-bras tournent en cercles autour des coudes et les poignets tournent, flèches circulaires. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Poignets souples » : « Fais tourner les poings dans les deux sens. » ; 2. « Coudes ensuite » : « Décris des cercles avec les avant-bras. » ; 3. « Épaules basses » : « Ne crispe pas les épaules. » ; 4. « Sans douleur » : « Reste dans une amplitude confortable. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Extensions au-dessus de la tête
Fichier : `extensions-legeres-des-bras-au-dessus-de-la-tete.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Extensions au-dessus de la tête ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, bras tendus au-dessus de la tête, doigts croisés, paumes vers le haut. À droite, les coudes fléchis, mains descendues derrière la tête, puis bras de nouveau tendus vers le haut. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Grandis-toi » : « Pousse les mains vers le plafond. » ; 2. « Coudes près » : « Garde les coudes proches de la tête. » ; 3. « Dos droit » : « Évite de cambrer le bas du dos. » ; 4. « Mouvement doux » : « Enchaîne sans forcer. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Rotations des poignets
Fichier : `rotations-des-poignets.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Rotations des poignets ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, bras fléchis devant la poitrine, doigts entrelacés. À droite, les poignets décrivent des cercles, mains toujours entrelacées, flèches circulaires. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Doigts croisés » : « Entrelace les doigts devant toi. » ; 2. « Cercles lents » : « Fais tourner les poignets en continu. » ; 3. « Les deux sens » : « Change de sens à mi-temps. » ; 4. « Épaules relâchées » : « Garde les coudes bas. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Flexions des coudes à vide
Fichier : `flexions-legeres-des-coudes.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Flexions des coudes à vide ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, bras le long du corps, paumes vers l'avant, sans charge. À droite, les avant-bras remontés vers les épaules comme un curl sans poids. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Sans charge » : « Fais le geste du curl à vide. » ; 2. « Coudes fixes » : « Garde les coudes collés au corps. » ; 3. « Montée complète » : « Monte jusqu'aux épaules. » ; 4. « Rythme régulier » : « Enchaîne sans à-coups. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Enroulements du buste
Fichier : `enroulements-du-buste-a-vide.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Enroulements du buste ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, mains sur les hanches, dos droit. À droite, le buste enroulé vers l'avant, menton vers la poitrine, dos arrondi vertèbre par vertèbre. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Enroule lentement » : « Arrondis le dos vertèbre par vertèbre. » ; 2. « Rentre le ventre » : « Contracte les abdos en descendant. » ; 3. « Déroule » : « Remonte en redressant le dos. » ; 4. « Genoux souples » : « Ne verrouille pas les genoux. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Montées de genoux
Fichier : `montees-de-genoux.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Montées de genoux ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, bras fléchis, prêt à marcher sur place. À droite, un genou monté à hauteur de hanche, bras opposé en avant, sur place. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Genou à la hanche » : « Monte le genou à hauteur de hanche. » ; 2. « Bras actifs » : « Le bras opposé accompagne. » ; 3. « Ventre gainé » : « Garde le buste droit. » ; 4. « Sur l'avant du pied » : « Reste léger sur les appuis. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Rotations du buste
Fichier : `rotations-du-buste.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Rotations du buste ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, pieds écartés, bras fléchis devant la poitrine. À droite, le buste tourné sur le côté, hanches face à l'avant, flèche de rotation. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Hanches fixes » : « Seul le buste tourne. » ; 2. « Regard suit » : « Tourne la tête avec les épaules. » ; 3. « Alterne » : « Va d'un côté puis de l'autre. » ; 4. « Gainage » : « Garde le ventre rentré. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Chat-vache
Fichier : `chat-vache-mobilite-du-dos.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Chat-vache ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, à quatre pattes, mains sous les épaules, genoux sous les hanches, dos arrondi vers le plafond, tête baissée. À droite, à quatre pattes, dos creusé, poitrine vers l'avant, regard légèrement vers le haut. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Dos rond (chat) » ; sous celui de droite, « Dos creux (vache) ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Appuis alignés » : « Mains sous les épaules, genoux sous les hanches. » ; 2. « Expire en rond » : « Arrondis le dos en expirant. » ; 3. « Inspire en creux » : « Creuse le dos en inspirant. » ; 4. « Lentement » : « Enchaîne sans à-coups. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Squat à vide
Fichier : `squats-a-vide.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Squat à vide ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, pieds largeur d'épaules, bras tendus devant. À droite, accroupi, cuisses parallèles au sol, dos droit, genoux dans l'axe des pieds. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Fesses en arrière » : « Descends comme pour t'asseoir. » ; 2. « Genoux alignés » : « Dans l'axe des pointes de pieds. » ; 3. « Talons au sol » : « Garde les talons posés. » ; 4. « Dos droit » : « Poitrine ouverte, regard devant. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Fente avant à vide
Fichier : `fentes-avant-a-vide.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Fente avant à vide ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, pieds joints, mains sur les hanches. À droite, grand pas en avant, les deux genoux fléchis à 90°, genou arrière près du sol. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Grand pas » : « Avance assez pour fléchir à 90°. » ; 2. « Buste droit » : « Ne te penche pas en avant. » ; 3. « Genou avant » : « Il reste au-dessus de la cheville. » ; 4. « Change de côté » : « Alterne jambe droite et gauche. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Montées sur la pointe des pieds
Fichier : `montees-sur-pointes-de-pieds.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Montées sur la pointe des pieds ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, pieds largeur du bassin, talons au sol, mains contre un mur pour l'équilibre. À droite, sur la pointe des pieds, talons levés au maximum, corps droit. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Monte haut » : « Lève les talons au maximum. » ; 2. « Pause en haut » : « Tiens 1 seconde. » ; 3. « Descente lente » : « Repose les talons en douceur. » ; 4. « Corps droit » : « Ne te penche pas en avant. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Cercles de hanches
Fichier : `cercles-de-hanches.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Cercles de hanches ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, pieds écartés largeur d'épaules, mains sur les hanches. À droite, le bassin décrit un grand cercle horizontal, flèche circulaire autour des hanches. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Position de départ » ; sous celui de droite, « Position finale ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Mains aux hanches » : « Elles guident le mouvement. » ; 2. « Grands cercles » : « Dessine un cercle avec le bassin. » ; 3. « Les deux sens » : « Change de sens à mi-temps. » ; 4. « Épaules fixes » : « Le haut du corps reste stable. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

## Étirements de fin de séance (35 images)

### Étirement pectoral au mur
Fichier : `bras-tendu-contre-un-mur-buste-tourne-a-l-oppose.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement pectoral au mur ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout de profil à un mur, bras droit tendu en arrière, paume posée sur le mur à hauteur d'épaule. À droite, le buste tourné à l'opposé du mur, le bras reste tendu contre le mur, étirement devant l'épaule et la poitrine. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Bras à l'horizontale » : « Paume au mur, hauteur d'épaule. » ; 2. « Tourne le buste » : « Pivote doucement à l'opposé. » ; 3. « Tiens 25 s » : « Respire, sans à-coups. » ; 4. « Change de côté » : « Puis l'autre bras. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement pectoral dans un cadre de porte
Fichier : `avant-bras-pose-sur-l-encadrement-d-une-porte-leger-pas-en-avant.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement pectoral dans un cadre de porte ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout dans un encadrement de porte, avant-bras droit posé verticalement contre le montant, coude à hauteur d'épaule. À droite, un petit pas en avant, la poitrine passe devant le montant, l'avant-bras reste en appui. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Coude à 90° » : « Avant-bras vertical sur le montant. » ; 2. « Petit pas » : « Avance juste assez pour sentir l'étirement. » ; 3. « Tiens 25 s » : « Sans hausser l'épaule. » ; 4. « Change de côté » : « Puis l'autre bras. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Mains jointes derrière le dos
Fichier : `bras-tendus-mains-jointes-derriere-le-dos-tirees-vers-le-haut.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Mains jointes derrière le dos ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, mains jointes derrière le dos, bras tendus. À droite, les bras tendus remontés vers le haut derrière le dos, poitrine ouverte, buste droit. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Doigts croisés » : « Mains jointes derrière toi. » ; 2. « Monte les bras » : « Sans te pencher en avant. » ; 3. « Poitrine ouverte » : « Épaules tirées en arrière. » ; 4. « Tiens 25 s » : « Respire calmement. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement du dos bras devant
Fichier : `bras-tendus-devant-soi-dos-rond-mains-tirees-vers-l-avant-bas.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement du dos bras devant ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, doigts croisés, bras tendus devant à hauteur d'épaules. À droite, le dos arrondi, mains poussées vers l'avant et vers le bas, tête entre les bras. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Dos rond » : « Arrondis le haut du dos. » ; 2. « Pousse les mains » : « Vers l'avant et le bas. » ; 3. « Écarte les omoplates » : « Sens l'étirement entre elles. » ; 4. « Tiens 25 s » : « Respire dans le dos. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement du chat
Fichier : `a-quatre-pattes-dos-rond-puis-creux-etirement-du-chat.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement du chat ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, à quatre pattes, dos arrondi vers le plafond, tête relâchée. À droite, à quatre pattes, dos creusé, poitrine vers l'avant. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Dos rond » ; sous celui de droite, « Dos creux ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Appuis alignés » : « Mains sous les épaules. » ; 2. « Arrondis » : « Expire en poussant le dos vers le haut. » ; 3. « Creuse » : « Inspire en relâchant le ventre. » ; 4. « 25 s » : « Enchaîne lentement. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Suspension passive
Fichier : `suspension-passive-a-une-barre-corps-relache.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Suspension passive ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout sous une barre de traction, mains en pronation largeur d'épaules. À droite, suspendu à la barre, bras tendus, corps relâché, pieds décollés du sol. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Prise large » : « Mains un peu plus larges que les épaules. » ; 2. « Relâche » : « Laisse le poids du corps étirer le dos. » ; 3. « Épaules actives » : « Ne t'écrase pas dans les épaules. » ; 4. « Tiens 18 s » : « Redescends en douceur. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement latéral de la nuque
Fichier : `main-sur-la-tete-tirer-doucement-sur-le-cote.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement latéral de la nuque ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis ou debout, dos droit, main droite posée sur le côté gauche de la tête. À droite, la tête inclinée vers l'épaule droite, tirée doucement par la main, épaule gauche basse. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Douceur » : « Tire très légèrement. » ; 2. « Épaule basse » : « L'autre épaule reste relâchée. » ; 3. « Tiens 18 s » : « Sans rotation de la tête. » ; 4. « Change de côté » : « Puis l'autre côté. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement des trapèzes
Fichier : `tete-inclinee-bras-oppose-tenu-dans-le-dos.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement des trapèzes ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, main droite tenant le poignet gauche derrière le dos. À droite, la tête inclinée vers la droite pendant que la main tire le bras gauche vers le bas derrière le dos. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Bras dans le dos » : « Tiens le poignet opposé. » ; 2. « Tire vers le bas » : « L'épaule descend. » ; 3. « Incline la tête » : « Du côté de la main qui tire. » ; 4. « Change de côté » : « Tiens 20 s de chaque côté. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement de l'épaule bras croisé
Fichier : `bras-tendu-devant-la-poitrine-tire-avec-l-autre-bras.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement de l'épaule bras croisé ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, bras droit tendu horizontalement devant la poitrine. À droite, l'avant-bras gauche plaque le bras droit contre la poitrine, étirement à l'arrière de l'épaule. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Bras horizontal » : « Hauteur d'épaule. » ; 2. « Tire vers toi » : « Avec l'avant-bras opposé. » ; 3. « Épaule basse » : « Ne la remonte pas. » ; 4. « Change de côté » : « Tiens 25 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement épaule et triceps derrière la tête
Fichier : `bras-plie-derriere-la-tete-main-sur-le-coude-poussee-legere.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement épaule et triceps derrière la tête ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, bras droit levé, coude plié, main droite derrière la nuque. À droite, la main gauche pousse doucement le coude droit vers l'arrière et vers la tête. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Coude vers le plafond » : « Main entre les omoplates. » ; 2. « Pousse doucement » : « Avec l'autre main. » ; 3. « Dos droit » : « Ne cambre pas. » ; 4. « Change de côté » : « Tiens 25 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement du biceps au mur
Fichier : `bras-tendu-paume-au-mur-buste-tourne-a-l-oppose.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement du biceps au mur ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout de profil à un mur, bras droit tendu en arrière, paume à plat sur le mur, doigts vers l'arrière, à hauteur d'épaule. À droite, le buste tourné à l'opposé, le bras reste tendu, étirement du biceps et de l'avant de l'épaule. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Paume à plat » : « Doigts tournés vers l'arrière. » ; 2. « Bras tendu » : « Coude verrouillé sans forcer. » ; 3. « Tourne le buste » : « Jusqu'à sentir le biceps. » ; 4. « Change de côté » : « Tiens 25 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement des biceps mains jointes
Fichier : `bras-tendus-mains-jointes-derriere-le-dos-legerement-leves.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement des biceps mains jointes ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, mains jointes derrière le dos, paumes vers le bas. À droite, bras tendus légèrement levés derrière le dos, poitrine ouverte. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Paumes vers le bas » : « Mains jointes derrière toi. » ; 2. « Bras tendus » : « Coudes droits. » ; 3. « Lève un peu » : « Sans te pencher en avant. » ; 4. « Tiens 25 s » : « Respire calmement. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement du triceps
Fichier : `coude-plie-main-dans-le-dos-poussee-legere-avec-l-autre-main.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement du triceps ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, bras droit levé, coude plié, main droite dans le haut du dos. À droite, la main gauche pousse doucement le coude droit vers le bas pour descendre la main dans le dos. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Coude en haut » : « Pointé vers le plafond. » ; 2. « Main dans le dos » : « Entre les omoplates. » ; 3. « Poussée légère » : « Sur le coude, sans douleur. » ; 4. « Change de côté » : « Tiens 25 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement des fléchisseurs du poignet
Fichier : `bras-tendu-paume-vers-le-haut-doigts-tires-vers-soi.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement des fléchisseurs du poignet ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, bras droit tendu devant, paume vers le haut. À droite, la main gauche tire les doigts de la main droite vers le bas et vers soi. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Bras tendu » : « Paume vers le plafond. » ; 2. « Tire les doigts » : « Vers le bas et vers toi. » ; 3. « Coude droit » : « Garde-le tendu. » ; 4. « Change de côté » : « Tiens 18 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement des extenseurs du poignet
Fichier : `bras-tendu-paume-vers-le-bas-doigts-tires-vers-soi.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement des extenseurs du poignet ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, bras droit tendu devant, paume vers le bas. À droite, la main gauche tire le dos de la main droite vers soi, poignet fléchi vers le bas. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Paume vers le sol » : « Bras tendu devant. » ; 2. « Tire la main » : « Doucement vers toi. » ; 3. « Épaule basse » : « Ne la remonte pas. » ; 4. « Change de côté » : « Tiens 18 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement de l'avant-bras poignet fléchi
Fichier : `bras-tendu-paume-vers-le-bas-poignet-flechi-vers-le-sol.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement de l'avant-bras poignet fléchi ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, bras droit tendu devant, paume vers le bas. À droite, le poignet droit fléchi vers le sol, la main gauche accentue doucement la flexion. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Bras tendu » : « Hauteur d'épaule. » ; 2. « Fléchis le poignet » : « Doigts vers le sol. » ; 3. « Appui léger » : « L'autre main accompagne. » ; 4. « Change de côté » : « Tiens 20 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Cobra sur les avant-bras
Fichier : `allonge-sur-le-ventre-buste-releve-en-appui-sur-les-avant-bras-cobra.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Cobra sur les avant-bras ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, allongé sur le ventre, avant-bras posés au sol sous les épaules. À droite, le buste relevé en appui sur les avant-bras, bassin au sol, regard devant. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Coudes sous les épaules » : « Avant-bras à plat. » ; 2. « Bassin au sol » : « Il ne décolle pas. » ; 3. « Ouvre la poitrine » : « Sans forcer sur le bas du dos. » ; 4. « Tiens 25 s » : « Respire par le ventre. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Extension arrière debout
Fichier : `debout-mains-dans-le-bas-du-dos-legere-extension-arriere.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Extension arrière debout ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, pieds largeur du bassin, mains posées dans le bas du dos. À droite, le buste légèrement penché en arrière, bassin poussé vers l'avant par les mains. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Mains au bas du dos » : « Elles soutiennent. » ; 2. « Légère extension » : « Penche-toi un peu en arrière. » ; 3. « Genoux souples » : « Ne les verrouille pas. » ; 4. « Tiens 18 s » : « Sans douleur. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Inclinaison latérale debout
Fichier : `debout-bras-leve-buste-incline-sur-le-cote.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Inclinaison latérale debout ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, pieds écartés, bras droit tendu au-dessus de la tête. À droite, le buste incliné vers la gauche, bras droit passé au-dessus de la tête, étirement du flanc droit. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Bras au-dessus » : « Grandis-toi d'abord. » ; 2. « Incline-toi » : « Sur le côté, pas en avant. » ; 3. « Bassin fixe » : « Il ne part pas sur le côté. » ; 4. « Change de côté » : « Tiens 20 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Genoux à la poitrine
Fichier : `allonge-ramener-les-deux-genoux-vers-la-poitrine.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Genoux à la poitrine ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, allongé sur le dos, jambes pliées, pieds au sol. À droite, les deux genoux ramenés vers la poitrine, mains sous les genoux, bas du dos au sol. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Sur le dos » : « Tête posée au sol. » ; 2. « Ramène les genoux » : « Avec les mains. » ; 3. « Bas du dos » : « Collé au sol. » ; 4. « Tiens 25 s » : « Respire lentement. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Torsion allongée
Fichier : `allonge-genoux-plies-bascules-d-un-cote-bras-en-croix-torsion.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Torsion allongée ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, allongé sur le dos, bras en croix, genoux pliés, pieds au sol. À droite, les genoux basculés ensemble vers la droite, épaules au sol, tête tournée vers la gauche. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Bras en croix » : « Épaules collées au sol. » ; 2. « Bascule les genoux » : « Ensemble, d'un côté. » ; 3. « Tête opposée » : « Regarde de l'autre côté. » ; 4. « Change de côté » : « Tiens 25 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Posture de l'enfant
Fichier : `a-genoux-buste-pose-vers-l-avant-bras-tendus-posture-de-l-enfant.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Posture de l'enfant ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, à genoux, assis sur les talons, buste droit. À droite, le buste posé sur les cuisses, bras tendus devant au sol, front vers le sol. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Fesses sur les talons » : « Genoux légèrement écartés. » ; 2. « Bras loin devant » : « Mains à plat au sol. » ; 3. « Relâche » : « Laisse le dos s'allonger. » ; 4. « Tiens 30 s » : « Respire profondément. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement du quadriceps debout
Fichier : `debout-talon-vers-la-fesse-genoux-joints.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement du quadriceps debout ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, main gauche contre un mur pour l'équilibre. À droite, la main droite tient la cheville droite, talon ramené vers la fesse, genoux joints. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Appui au mur » : « Pour l'équilibre. » ; 2. « Talon à la fesse » : « Tiens la cheville. » ; 3. « Genoux joints » : « Bassin légèrement en avant. » ; 4. « Change de côté » : « Tiens 25 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement du quadriceps allongé
Fichier : `allonge-sur-le-cote-meme-mouvement-utile-si-l-equilibre-est-difficile.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement du quadriceps allongé ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, allongé sur le côté gauche, tête posée sur le bras gauche, jambes tendues. À droite, la main droite tient la cheville droite, talon ramené vers la fesse, genoux alignés. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Sur le côté » : « Tête sur le bras. » ; 2. « Talon à la fesse » : « Tiens la cheville. » ; 3. « Genoux alignés » : « Le genou ne part pas en avant. » ; 4. « Change de côté » : « Tiens 25 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement des ischios assis
Fichier : `assis-jambe-tendue-buste-penche-vers-l-avant.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement des ischios assis ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis au sol, jambe droite tendue, jambe gauche pliée, pied contre l'intérieur de la cuisse droite. À droite, le buste penché vers l'avant, dos droit, mains vers le pied droit. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Jambe tendue » : « Pointe de pied vers le haut. » ; 2. « Dos droit » : « Penche-toi depuis les hanches. » ; 3. « Mains vers le pied » : « Sans forcer. » ; 4. « Change de côté » : « Tiens 25 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement des ischios debout
Fichier : `debout-jambe-posee-sur-un-support-bas-buste-penche-vers-l-avant.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement des ischios debout ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout face à un banc bas, talon droit posé dessus, jambe tendue. À droite, le buste penché vers l'avant, dos droit, mains sur la cuisse droite. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Talon sur le support » : « Pointe de pied vers le haut. » ; 2. « Penche-toi » : « Dos droit, depuis les hanches. » ; 3. « Jambe d'appui » : « Légèrement fléchie. » ; 4. « Change de côté » : « Tiens 25 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement des ischios allongé
Fichier : `allonge-jambe-tendue-vers-le-plafond-mains-derriere-la-cuisse.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement des ischios allongé ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, allongé sur le dos, jambes tendues au sol. À droite, la jambe droite levée tendue vers le plafond, mains derrière la cuisse, jambe gauche au sol. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Sur le dos » : « Tête au sol. » ; 2. « Jambe tendue » : « Vers le plafond. » ; 3. « Mains derrière la cuisse » : « Tire doucement. » ; 4. « Change de côté » : « Tiens 25 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement du fessier en figure 4
Fichier : `assis-cheville-sur-le-genou-oppose-buste-penche-figure-4.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement du fessier en figure 4 ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis sur une chaise ou un banc, cheville droite posée sur le genou gauche. À droite, le buste penché vers l'avant, dos droit, étirement dans la fesse droite. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Cheville sur le genou » : « La jambe forme un 4. » ; 2. « Dos droit » : « Penche-toi depuis les hanches. » ; 3. « Genou relâché » : « Laisse-le descendre. » ; 4. « Change de côté » : « Tiens 25 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Genou vers l'épaule opposée
Fichier : `allonge-sur-le-dos-genou-ramene-vers-l-epaule-opposee.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Genou vers l'épaule opposée ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, allongé sur le dos, jambes tendues. À droite, le genou droit ramené vers l'épaule gauche avec les deux mains, jambe gauche au sol. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Sur le dos » : « Épaules au sol. » ; 2. « Genou en diagonale » : « Vers l'épaule opposée. » ; 3. « Tire avec les mains » : « Doucement. » ; 4. « Change de côté » : « Tiens 25 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Posture du pigeon
Fichier : `jambe-avant-pliee-jambe-arriere-tendue-buste-penche-pigeon.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Posture du pigeon ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, au sol, jambe droite pliée devant, jambe gauche tendue derrière, mains au sol. À droite, le buste penché vers l'avant au-dessus de la jambe pliée, avant-bras au sol. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Jambe avant pliée » : « Tibia en travers. » ; 2. « Jambe arrière tendue » : « Hanche vers le sol. » ; 3. « Penche-toi » : « Sur les avant-bras. » ; 4. « Change de côté » : « Tiens 30 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement du mollet au mur
Fichier : `mains-au-mur-jambe-arriere-tendue-talon-au-sol.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement du mollet au mur ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout face à un mur, mains au mur, jambe droite reculée. À droite, la jambe arrière tendue, talon au sol, genou avant fléchi, bassin vers le mur. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Mains au mur » : « Hauteur d'épaules. » ; 2. « Talon au sol » : « Jambe arrière tendue. » ; 3. « Avance le bassin » : « Genou avant fléchi. » ; 4. « Change de côté » : « Tiens 25 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement du mollet sur une marche
Fichier : `talon-dans-le-vide-sur-une-marche-poids-du-corps-vers-l-avant.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement du mollet sur une marche ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout sur une marche, avant des pieds en appui, main sur une rampe. À droite, les talons descendus sous le niveau de la marche, corps droit. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Avant du pied » : « Sur le bord de la marche. » ; 2. « Talons dans le vide » : « Descends-les doucement. » ; 3. « Tiens la rampe » : « Pour l'équilibre. » ; 4. « Tiens 25 s » : « Sans rebonds. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Papillon
Fichier : `assis-plantes-de-pieds-jointes-genoux-pousses-vers-le-sol-papillon.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Papillon ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, assis au sol, plantes de pieds jointes, mains sur les chevilles. À droite, les genoux descendus vers le sol, coudes posés sur l'intérieur des genoux, dos droit. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Plantes jointes » : « Talons près du bassin. » ; 2. « Dos droit » : « Grandis-toi. » ; 3. « Coudes sur les genoux » : « Pousse doucement. » ; 4. « Tiens 25 s » : « Sans rebonds. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Fente latérale étirement
Fichier : `fente-laterale-poids-sur-une-jambe.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Fente latérale étirement ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, pieds très écartés, pointes vers l'avant. À droite, le poids sur la jambe droite fléchie, jambe gauche tendue, étirement à l'intérieur de la cuisse gauche. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Pieds écartés » : « Pointes vers l'avant. » ; 2. « Fléchis une jambe » : « L'autre reste tendue. » ; 3. « Dos droit » : « Fesses en arrière. » ; 4. « Change de côté » : « Tiens 25 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

### Étirement de l'abducteur debout
Fichier : `debout-une-jambe-croisee-devant-l-autre-buste-penche-sur-le-cote.png`

```
Crée une illustration pédagogique au format paysage 3:2, sur fond blanc, dans un style d'infographie vectorielle propre, identique à une fiche d'exercice de musculation. En haut au centre, un bandeau bleu marine aux coins arrondis avec le titre en blanc : « Étirement de l'abducteur debout ». Un homme brun en débardeur bleu marine, short noir et baskets bleu marine montre le mouvement. À gauche, debout, jambe droite croisée derrière la jambe gauche. À droite, le buste incliné vers la gauche, bassin poussé vers la droite, étirement à l'extérieur de la hanche droite. Une flèche bleue entre les deux. Sous le personnage de gauche, une étiquette bleu marine « Mise en place » ; sous celui de droite, « Étirement ». En bas, 4 cercles de zoom avec un fin contour bleu, numérotés 1 à 4 dans des pastilles bleu marine. Sous chaque cercle, un titre court en gras bleu marine et une phrase en gris foncé : 1. « Jambes croisées » : « Celle à étirer derrière. » ; 2. « Pousse la hanche » : « Vers l'extérieur. » ; 3. « Incline le buste » : « Du côté opposé. » ; 4. « Change de côté » : « Tiens 25 s chacun. ». Écris tous les textes exactement comme indiqué, en français, sans faute et sans aucun autre texte.
```

## Plus tard : alternatives d'échauffement (24 images)

Proposées seulement via « Ajouter un mouvement ». À faire en dernier, si tu les utilises.

| Mouvement | Fichier |
|---|---|
| Ouvertures de bras (swings horizontaux) | `ouvertures-de-bras-swings-horizontaux.png` |
| Pompes contre un mur | `pompes-contre-un-mur.png` |
| Tirage élastique léger | `tirage-elastique-leger.png` |
| Étirement actif 'chat-vache' | `etirement-actif-chat-vache.png` |
| Cercles des épaules | `cercles-des-epaules.png` |
| Rotations douces de la nuque | `rotations-douces-de-la-nuque.png` |
| Élévations latérales à vide | `elevations-laterales-a-vide.png` |
| Cercles de bras | `cercles-de-bras.png` |
| Flexions légères des coudes à vide | `flexions-legeres-des-coudes-a-vide.png` |
| Rotations des bras | `rotations-des-bras.png` |
| Étirements des poignets | `etirements-des-poignets.png` |
| Rotations des avant-bras | `rotations-des-avant-bras.png` |
| Mini-crunchs à vide | `mini-crunchs-a-vide.png` |
| Montées de genoux lentes | `montees-de-genoux-lentes.png` |
| Gainage léger (15s) | `gainage-leger-15s.png` |
| Flexions latérales du buste | `flexions-laterales-du-buste.png` |
| Rotations du bassin | `rotations-du-bassin.png` |
| Balancements de jambe | `balancements-de-jambe.png` |
| Pont fessier à vide | `pont-fessier-a-vide.png` |
| Sautillements légers | `sautillements-legers.png` |
| Fentes latérales à vide | `fentes-laterales-a-vide.png` |
| Marche latérale (pas chassés) | `marche-laterale-pas-chasses.png` |
| Jumping jacks ou marche sur place | `jumping-jacks-ou-marche-sur-place.png` |
| Corde à sauter légère | | `corde-a-sauter-legere.png` |
