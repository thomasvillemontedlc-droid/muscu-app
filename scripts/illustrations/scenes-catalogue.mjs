// Suite de scenes.mjs : exercices du catalogue et alternatives
// d'échauffement, avec leurs textes (titre et conseils "Titre|phrase").
import { arrow, bar, block, front, ground, mat, pad, pivot, plate, roller, rotate, side, stack, turn, wall } from './figure.mjs'

const card = (title, tips, a, b, zoom, labels = ['Position de départ', 'Position finale']) => ({
  text: { title, labels, tips: tips.map((t) => ({ title: t.split('|')[0], text: t.split('|')[1] })) },
  a, b, zoom,
})
const ex = (...args) => ({ folder: 'exercices', ...card(...args) })

const legs = { legN: { to: [6, -18], side: -1 }, legF: { to: [-4, -18], side: -1 } }
const stand = { hip: [0, -196], ...legs }
const both = (leg) => ({ legN: leg, legF: leg })
const face = { hip: [0, -196], legL: { a: [-4, -2] }, legR: { a: [4, 2] } }
const wide = { legL: { a: [-10, -8] }, legR: { a: [10, 8] } }
const onHips = { armL: { to: [-40, -204], side: 1 }, armR: { to: [40, -204], side: -1 } }
const floor = ground(-95, 105)
const kneel = both({ a: [0, -90], foot: 180 })
const flat = both({ a: [90, 90], foot: 88 })
const bent = both({ to: [92, -18], side: -1 })
const supine = { hip: [0, -28], torso: -90 }

const rail = (x, h = 440) => [bar([x - 34, 2], [x + 34, 2], 9), bar([x, 0], [x, -h], 9)]
const db = ([x, y]) => [block(x - 25, y - 11, 13, 22, '#3a3f4a', 3), block(x + 12, y - 11, 13, 22, '#3a3f4a', 3), bar([x - 10, y], [x + 10, y], 5)]
const bell = ([x, y]) => [bar([x - 10, y], [x + 10, y], 5, '#3a3f4a'), plate([x, y + 24], 19)]
const barF = (y, w = 128) => [bar([-w, y], [w, y], 6), block(-w - 6, y - 30, 13, 60, '#3a3f4a', 3), block(w - 7, y - 30, 13, 60, '#3a3f4a', 3)]
const cable = (p, q) => bar(p, q, 2, '#3a3f4a')
const tower = (x, h = 430) => [bar([x - 26, 2], [x + 26, 2], 9), bar([x, 0], [x, -h], 13)]
const bench = (x1, x2, y) => [bar([x1 + 22, 0], [x1 + 22, y + 10], 10), bar([x2 - 22, 0], [x2 - 22, y + 10], 10), pad([x1 + 11, y], [x2 - 11, y], 20)]
const hangBar = [bar([-95, 2], [95, 2], 9), bar([82, 0], [82, -440]), bar([82, -440], [-30, -440], 9)]
const seat = (backrest = true) => [
  stack(-150), bar([-60, 0], [80, 0]), bar([-10, 0], [-10, -60]),
  ...(backrest ? [bar([-55, -70], [-75, -190]), pad([-42, -80], [-62, -215])] : []),
  pad([-30, -72], [72, -72]),
]
const sit = { hip: [0, -108], torso: -8, ...both({ a: [88, 0] }) }

// Squat, charnière de hanche, fente : positions communes.
const squat = { hip: [-52, -108], torso: 32, head: -22, ...legs }
const hinge = { hip: [-44, -186], torso: 72, head: -18, ...legs }
const lunge = { hip: [0, -116], legN: { to: [88, -18], side: -1 }, legF: { a: [-10, -110], foot: -78 } }
const backBar = (hip, torso) => {
  const r = (torso * Math.PI) / 180
  return [hip[0] + 100 * Math.sin(r) - 22 * Math.cos(r), hip[1] - 100 * Math.cos(r) - 22 * Math.sin(r)]
}
const withBackBar = (pose) => {
  const p = backBar(pose.hip, pose.torso ?? 0)
  return [side({ ...pose, armN: { to: [p[0] + 20, p[1] + 14], side: 1 } }), plate(p, 25)]
}
const bulgarian = (y) => ({ hip: [0, y], torso: 6, legN: { to: [46, -18], side: -1 }, legF: { to: [-100, -76], side: -1, foot: -140 } })
const hold = (pose, hand) => side({ ...pose, armN: { to: hand, side: 1 } })
const thrustA = { hip: [0, -54], torso: -48, head: 12, ...both({ to: [96, -18], side: -1 }) }
const thrustB = { hip: [6, -112], torso: -80, head: 26, ...both({ to: [96, -18], side: -1 }) }
const thrust = (title, tips, load, extra = []) => ex(title, tips,
  [...extra, ...bench(-168, -58, -92), side({ ...thrustA, armN: { to: [6, -92], side: 1 } }), ...load([10, -92])],
  [...extra, ...bench(-168, -58, -92), side({ ...thrustB, armN: { to: [14, -146], side: 1 } }), ...load([18, -148])],
  ['a.back', 'b.hip', 'b.kneeN', 'b.head'])
const thrustTips = ['Dos sur le banc|Appui sous les omoplates.', 'Bassin haut|Cuisses et buste alignés.', 'Tibias verticaux|Pieds à plat en haut.', 'Menton rentré|Sans cambrer le bas du dos.']
const plank = { hip: [0, -112], torso: 76, head: -20, armN: { a: [2, 0], hand: 90, open: 1 } }
const back = { a: [-66, -66], foot: -72 }
const hinges = (title, tips, extra = []) => ex(title, tips,
  [floor, ...extra, side({ ...stand, armN: { a: [10, 6] } }), plate([19, -166])],
  [ground(-110, 120), ...extra, side({ ...hinge, armN: { a: [-14, -12] } }), plate([20, -86])],
  ['b.back', 'b.hip', 'b.handN', 'b.kneeN'])
const calf = (title, tips, over, single) => {
  const other = single ? { legF: { a: [10, -80], foot: -80 } } : {}
  return ex(title, tips,
    [ground(-90, 130), block(-2, -46, 130, 46, '#c9ced6', 2), ...over(0, 'under'), side({ hip: [-8, -226], armN: { to: [28, -300], side: 1 }, ...both({ to: [-20, -47], side: -1, foot: 28 }), ...other }), ...over(0, 'over')],
    [ground(-90, 130), block(-2, -46, 130, 46, '#c9ced6', 2), ...over(-40, 'under'), side({ hip: [0, -266], armN: { to: [36, -340], side: 1 }, ...both({ to: [-10, -88], side: -1, foot: -34 }), ...other }), ...over(-40, 'over'), arrow([-68, -60], [-68, -104])],
    [['b.footN', 1.7], ['a.footN', 1.7], 'b.kneeN', 'b.back'])
}
const calfTips = ['Monte haut|Sur la pointe des pieds.', 'Descends bas|Talons sous la marche.', 'Jambes tendues|Sans verrouiller les genoux.', 'Corps droit|Mouvement lent et contrôlé.']
const press = (title, tips, { hip, torso, y, legTo = [84, -18], support }) => {
  const r = (torso * Math.PI) / 180
  const s = [hip[0] + 96 * Math.sin(r), hip[1] - 96 * Math.cos(r)]
  const pose = { hip, torso, ...both({ to: legTo, side: -1 }) }
  const top = [s[0] + 10, s[1] - 126]
  const low = [s[0] + 16, s[1] - y]
  return ex(title, tips,
    [...rail(top[0]), ...support, side({ ...pose, armN: { to: top, side: 1 } }), plate(top)],
    [...rail(top[0]), ...support, side({ ...pose, armN: { to: low, side: 1 } }), plate(low)],
    ['a.handN', 'b.elbowN', 'b.chest', 'a.footN'])
}
const pressTips = ['Pousse droit|La barre suit les rails.', 'Coudes sous la barre|Ni trop ouverts ni collés.', 'Descente lente|Jusqu\'au bas du mouvement.', 'Pieds au sol|Bien ancrés.']
const crunch = {
  a: [mat(-200, 130), side({ ...supine, armN: { to: [-136, -58], side: 1 }, ...bent })],
  b: [mat(-200, 130), side({ hip: [0, -28], torso: -62, bend: 18, head: 14, armN: { to: [-96, -122], side: 1 }, ...bent })],
}
const crunchTips = ['Décolle les épaules|Le bas du dos reste au sol.', 'Mains légères|Ne tire pas sur la nuque.', 'Expire|En montant.', 'Descente lente|Garde les abdos serrés.']
const overhead = (extra) => [floor, side({ ...stand, armN: { a: [176, 180] } }), ...extra([4, -424])]

export const CATALOGUE = {
  // --- Dos, épaules, bras ---
  'shrugs-a-la-barre-guidee': ex('Shrugs à la barre guidée', ['Bras tendus|Ils ne tirent pas.', 'Hausse les épaules|Droit vers les oreilles.', 'Pause en haut|Une seconde.', 'Descente lente|Sans rouler les épaules.'],
    [...rail(-104), ...rail(104), front({ ...face, armL: { a: [-10, -6] }, armR: { a: [10, 6] } }), ...barF(-164)],
    [...rail(-104), ...rail(104), front({ ...face, shrug: 15, armL: { a: [-10, -6] }, armR: { a: [10, 6] } }), ...barF(-179), arrow([-74, -330], [-74, -372]), arrow([74, -330], [74, -372])],
    ['a.handL', 'b.shoulderR', 'b.head', 'a.shoulderL']),
  'tirage-menton-rowing-vertical': ex('Tirage menton', ['Barre près du corps|Elle monte le long du buste.', 'Coudes d\'abord|Ils mènent le mouvement.', 'Pas trop haut|Coudes à hauteur d\'épaules.', 'Descente lente|Bras tendus en bas.'],
    [floor, front({ ...face, armL: { to: [-34, -170], side: 1 }, armR: { to: [34, -170], side: -1 } }), ...barF(-164)],
    [floor, front({ ...face, armL: { to: [-46, -262], side: 1 }, armR: { to: [46, -262], side: -1 } }), ...barF(-256)],
    ['a.handL', 'b.elbowL', 'b.chest', 'a.elbowR']),
  'farmers-walk': ex("Farmer's walk", ['Dos droit|Poitrine ouverte.', 'Charges le long du corps|Bras tendus.', 'Petits pas|Rapides et stables.', 'Gainage|Ne penche pas sur le côté.'],
    [floor, side({ hip: [0, -192], armN: { a: [0, 0] }, legN: { to: [44, -18], side: -1 }, legF: { to: [-46, -30], side: -1, foot: -28 } }), ...db([0, -160])],
    [floor, side({ hip: [0, -192], armN: { a: [0, 0] }, legF: { to: [44, -18], side: -1 }, legN: { to: [-46, -30], side: -1, foot: -28 } }), ...db([0, -160])],
    ['a.chest', 'a.handN', 'b.footF', 'b.back'], ['Un pas', 'Puis l\'autre']),
  'oiseau-a-la-poulie-vis-a-vis': ex('Oiseau à la poulie vis-à-vis', ['Câbles croisés|Chaque main tient le câble opposé.', 'Ouvre large|Jusqu\'à l\'alignement des épaules.', 'Coudes souples|Légèrement fléchis.', 'Retour lent|Garde la tension.'],
    [...tower(-190), ...tower(190), cable([190, -330], [-20, -285]), cable([-190, -330], [20, -285]), front({ ...face, armL: { a: [64, 74] }, armR: { a: [-64, -74] } })],
    [...tower(-190), ...tower(190), cable([190, -330], [-160, -290]), cable([-190, -330], [160, -290]), front({ ...face, armL: { a: [-82, -92] }, armR: { a: [82, 92] } })],
    ['a.chest', ['b.chest', 0.8], 'b.elbowL', 'b.handR']),
  'curl-araignee-spider-curl': ex('Curl araignée', ['Poitrine sur le banc|Buste incliné et calé.', 'Bras verticaux|Ils ne bougent pas.', 'Monte complètement|Contracte le biceps.', 'Descente lente|Bras tendus en bas.'],
    [ground(-120, 150), bar([10, 0], [40, -130]), pad([-20, -120], [82, -204]), side({ hip: [-34, -150], torso: 50, head: -12, armN: { a: [0, 2] }, legN: { to: [-92, -18], side: -1, foot: -10 }, legF: { to: [-70, -18], side: -1 } }), ...db([42, -80])],
    [ground(-120, 150), bar([10, 0], [40, -130]), pad([-20, -120], [82, -204]), side({ hip: [-34, -150], torso: 50, head: -12, armN: { a: [2, 128] }, legN: { to: [-92, -18], side: -1, foot: -10 }, legF: { to: [-70, -18], side: -1 } }), ...db([98, -194])],
    ['a.chest', 'a.elbowN', 'b.handN', 'a.handN']),
  'dips-sur-banc': ex('Dips sur banc', ['Mains au bord|Doigts vers l\'avant.', 'Coudes vers l\'arrière|Pas sur les côtés.', 'Descends à 90°|Pas plus bas.', 'Dos près du banc|Le bassin reste proche.'],
    [ground(-120, 190), ...bench(-120, -14, -62), side({ hip: [14, -92], armN: { to: [-30, -74], side: 1 }, ...both({ to: [160, -20], side: -1, foot: 62 }) })],
    [ground(-120, 190), ...bench(-120, -14, -62), side({ hip: [22, -48], armN: { to: [-30, -74], side: 1 }, ...both({ to: [160, -20], side: -1, foot: 62 }) })],
    ['a.handN', 'b.elbowN', 'b.shoulderN', 'b.back']),
  'curl-poignets-barre-flexion': ex('Curl poignets', ['Avant-bras calés|Posés sur les cuisses.', 'Paumes vers le haut|Seuls les poignets bougent.', 'Monte|Enroule vers toi.', 'Charge légère|Mouvement lent.'],
    [ground(-80, 150), ...bench(-70, 60, -72), side({ hip: [0, -104], torso: 24, armN: { to: [108, -134], side: 1, hand: 40 }, ...both({ a: [90, 0] }) }), plate([116, -122], 16)],
    [ground(-80, 150), ...bench(-70, 60, -72), side({ hip: [0, -104], torso: 24, armN: { to: [108, -134], side: 1, hand: 150 }, ...both({ a: [90, 0] }) }), plate([114, -150], 16)],
    ['a.elbowN', ['a.handN', 2], ['b.handN', 2], 'b.chest']),
  'curl-poignets-inverse-extension': ex('Curl poignets inversé', ['Avant-bras calés|Posés sur les cuisses.', 'Paumes vers le bas|Seuls les poignets bougent.', 'Relève les mains|Vers le plafond.', 'Charge légère|Plus légère que le curl.'],
    [ground(-80, 150), ...bench(-70, 60, -72), side({ hip: [0, -104], torso: 24, armN: { to: [108, -134], side: 1, hand: 30 }, ...both({ a: [90, 0] }) }), plate([114, -122], 14)],
    [ground(-80, 150), ...bench(-70, 60, -72), side({ hip: [0, -104], torso: 24, armN: { to: [108, -134], side: 1, hand: 140 }, ...both({ a: [90, 0] }) }), plate([116, -146], 14)],
    ['a.elbowN', ['a.handN', 2], ['b.handN', 2], 'b.chest']),
  'suspension-a-la-barre-dead-hang': ex('Suspension à la barre', ['Prise ferme|Largeur d\'épaules.', 'Bras tendus|Laisse le corps s\'allonger.', 'Épaules actives|Ne t\'écrase pas dedans.', 'Tiens la durée|Respire calmement.'],
    [bar([-95, 2], [95, 2], 8), bar([-95, 0], [-95, -430]), bar([95, 0], [95, -430]), bar([-95, -430], [95, -430], 9), front({ ...face, armL: { to: [-56, -420], side: -1 }, armR: { to: [56, -420], side: 1 } })],
    [bar([-95, 2], [95, 2], 8), bar([-95, 0], [-95, -430]), bar([95, 0], [95, -430]), bar([-95, -430], [95, -430], 9), front({ hip: [0, -200], shrug: 7, armL: { to: [-56, -420], side: -1 }, armR: { to: [56, -420], side: 1 }, legL: { a: [-4, 0], short: 1, short2: 0.55 }, legR: { a: [4, 0], short: 1, short2: 0.55 } })],
    ['a.handL', 'b.elbowR', 'b.shoulderL', 'b.head'], ['Mise en place', 'Position tenue']),

  // --- Abdos et lombaires ---
  'crunch-au-sol': ex('Crunch au sol', crunchTips, crunch.a, crunch.b, ['b.back', 'b.handN', 'b.head', 'a.chest']),
  'mini-crunchs-a-vide': card('Mini-crunchs', ['Petit mouvement|Décolle juste les épaules.', 'Mains légères|Ne tire pas sur la nuque.', 'Expire|En montant.', 'Rythme calme|C\'est un échauffement.'], crunch.a, crunch.b, ['b.back', 'b.handN', 'b.head', 'a.chest']),
  'sit-up': ex('Sit-up', ['Pieds au sol|Genoux fléchis.', 'Monte le buste|Jusqu\'aux cuisses.', 'Dos souple|Enroule en montant.', 'Descente lente|Vertèbre par vertèbre.'],
    crunch.a, [mat(-200, 130), side({ hip: [0, -28], torso: -4, bend: 16, head: 14, armN: { to: [10, -162], side: 1 }, ...bent })],
    ['a.footN', 'b.chest', 'b.back', 'a.head']),
  'crunch-a-la-poulie-haute': ex('Crunch à la poulie haute', ['À genoux|Face à la poulie.', 'Enroule le buste|Coudes vers les cuisses.', 'Bassin fixe|Ne t\'assieds pas.', 'Retour lent|Sans te faire tirer.'],
    [...tower(170), cable([164, -424], [52, -262]), side({ hip: [0, -112], torso: 14, armN: { to: [48, -256], side: 1 }, ...kneel }), mat(-130, 90)],
    [...tower(170), cable([164, -424], [122, -156]), side({ hip: [0, -112], torso: 60, bend: 26, head: 24, armN: { to: [118, -148], side: 1 }, ...kneel }), mat(-130, 90)],
    ['a.kneeN', 'b.back', 'b.hip', 'a.handN']),
  'releve-de-jambes-suspendu': ex('Relevé de jambes suspendu', ['Suspends-toi|Bras tendus.', 'Jambes tendues|Monte jusqu\'à l\'horizontale.', 'Sans élan|Ne te balance pas.', 'Descente lente|Garde les abdos serrés.'],
    [...hangBar, side({ hip: [0, -216], armN: { a: [178, 180] }, ...both({ a: [2, 0], foot: -20 }) })],
    [...hangBar, side({ hip: [0, -216], torso: -6, armN: { to: [-2, -434], side: 1 }, ...both({ a: [90, 92], foot: 82 }) })],
    ['a.handN', 'b.footN', 'b.hip', 'a.back']),
  'releve-de-genoux-suspendu': ex('Relevé de genoux suspendu', ['Suspends-toi|Bras tendus.', 'Genoux vers la poitrine|Monte au-dessus des hanches.', 'Sans élan|Ne te balance pas.', 'Descente lente|Garde les abdos serrés.'],
    [...hangBar, side({ hip: [0, -216], armN: { a: [178, 180] }, ...both({ a: [2, 0], foot: -20 }) })],
    [...hangBar, side({ hip: [0, -216], torso: -6, bend: 8, armN: { to: [-2, -434], side: 1 }, ...both({ a: [112, 8], foot: 0 }) })],
    ['a.handN', 'b.kneeN', 'b.hip', 'a.back']),
  'releve-de-jambes-au-sol': ex('Relevé de jambes au sol', ['Dos plaqué|Le bas du dos reste au sol.', 'Jambes tendues|Monte à la verticale.', 'Mains au sol|Pour la stabilité.', 'Descente lente|Sans poser les talons.'],
    [mat(-190, 235), side({ ...supine, armN: { a: [84, 88], open: 1 }, ...flat })],
    [mat(-190, 235), side({ ...supine, armN: { a: [84, 88], open: 1 }, ...both({ a: [172, 176], foot: 176 }) })],
    ['a.back', 'b.footN', 'b.handN', 'a.footN']),
  'gainage-lateral': ex('Gainage latéral', ['Coude sous l\'épaule|Avant-bras au sol.', 'Corps aligné|Des épaules aux pieds.', 'Bassin haut|Il ne descend pas.', 'Les deux côtés|Tiens la même durée.'],
    [mat(-190, 130, 70), rotate(front({ hip: [0, 0], armL: { a: [-64, -154] }, armR: { to: [42, -8], side: -1 }, legL: { a: [0, 0], short: 1, short2: 0.2 }, legR: { a: [4, 0], short: 1, short2: 0.2 } }), -64)],
    [mat(-190, 220, 84), rotate(front({ hip: [0, 0], armL: { a: [-72, -162] }, armR: { to: [42, -8], side: -1 }, legL: { a: [0, 0] }, legR: { a: [-6, -4] } }), -72)],
    ['b.elbowL', ['b.hip', 0.9], 'b.hip', 'a.chest'], ['Sur les genoux', 'Version complète']),
  'gainage-dorsal-planche-inversee': ex('Gainage dorsal', ['Mains sous les épaules|Bras tendus, dos vers le sol.', 'Pousse le bassin|Serre les fessiers.', 'Corps aligné|Des épaules aux talons.', 'Nuque longue|Regarde le plafond.'],
    [mat(-150, 220), side({ hip: [0, -28], torso: -30, armN: { to: [-92, -6], side: 1, open: 1 }, ...both({ a: [88, 90], foot: 88 }) })],
    [mat(-170, 220), side({ hip: [0, -84], torso: -66, head: 8, armN: { to: [-108, -6], side: 1, open: 1 }, ...both({ a: [66, 66], foot: 64 }) })],
    ['b.handN', 'b.hip', 'b.kneeN', 'b.head'], ['Position de départ', 'Tiens la position']),
  'russian-twist': ex('Russian twist', ['Buste incliné|Dos droit, abdos serrés.', 'Tourne les épaules|Pas seulement les bras.', 'Pieds décollés|Pose-les si c\'est trop dur.', 'Alterne|D\'un côté puis de l\'autre.'],
    [mat(-110, 110), front({ hip: [0, -30], drop: 0.12, armL: { to: [-8, -72], side: 1 }, armR: { to: [8, -72], side: -1 }, legL: { a: [-150, -8], short: 0.35, short2: 0.55 }, legR: { a: [150, 8], short: 0.35, short2: 0.55 } })],
    [mat(-110, 110), front({ hip: [0, -30], drop: 0.12, twist: 0.8, turn: 1.4, armL: { to: [58, -48], side: 1 }, armR: { to: [70, -44], side: -1 }, legL: { a: [-150, -8], short: 0.35, short2: 0.55 }, legR: { a: [150, 8], short: 0.35, short2: 0.55 } }), turn([4, -212], 70, 22, 160, 20)],
    ['a.chest', 'b.chest', 'a.footL', 'b.handR']),
  'rotations-a-la-poulie-wood-chop': ex('Wood chop à la poulie', ['Bras tendus|Ils suivent le buste.', 'Tourne le buste|De haut en bas, en diagonale.', 'Pieds ancrés|Le pied arrière pivote.', 'Les deux côtés|Autant de répétitions.'],
    [...tower(-180), cable([-174, -424], [-126, -372]), front({ ...face, ...wide, twist: -0.6, turn: -1.4, armL: { to: [-128, -368], side: 1 }, armR: { to: [-104, -356], side: 1 } })],
    [...tower(-180), cable([-174, -424], [88, -200]), front({ ...face, ...wide, twist: 0.6, turn: 1.4, armL: { to: [78, -206], side: 1 }, armR: { to: [98, -196], side: -1 } }), turn([0, -280], 128, 112, 250, 380)],
    ['a.handL', 'b.chest', 'b.footL', 'b.handR']),
  'roulette-abdominale-ab-wheel': ex('Roulette abdominale', ['À genoux|Mains sur la roulette.', 'Roule loin|Sans creuser le dos.', 'Ventre serré|Pendant tout le trajet.', 'Reviens|En tirant avec les abdos.'],
    [mat(-120, 340), side({ hip: [0, -112], torso: 62, bend: 10, armN: { to: [128, -30], side: 1 }, ...kneel }), roller([130, -24], 24)],
    [mat(-120, 340), side({ hip: [76, -68], torso: 80, bend: 6, armN: { to: [292, -30], side: -1 }, ...both({ a: [-58, -90], foot: 180 }) }), roller([296, -24], 24)],
    ['a.kneeN', 'b.handN', 'b.back', 'a.handN']),
  'mountain-climbers': ex('Mountain climbers', ['Mains sous les épaules|Bras tendus.', 'Genou vers la poitrine|Puis change de jambe.', 'Bassin bas|Corps aligné.', 'Rythme|Vite, mais contrôlé.'],
    [mat(-215, 150), side({ ...plank, legF: back, legN: { a: [92, -46], foot: -66 } })],
    [mat(-215, 150), side({ ...plank, legN: back, legF: { a: [92, -46], foot: -66 } })],
    ['a.handN', 'a.kneeN', 'b.hip', 'b.footN'], ['Une jambe', 'Puis l\'autre']),
  'extension-lombaire-au-banc': ex('Extension lombaire au banc', ['Hanches libres|Le coussin s\'arrête sous le pli.', 'Dos droit|En descendant et en montant.', 'Monte aligné|Sans cambrer en haut.', 'Chevilles calées|Sous les boudins.'],
    [ground(-170, 140), bar([-100, 0], [-20, -110]), bar([30, 0], [-10, -108]), pad([-34, -92], [16, -136], 22), side({ hip: [0, -166], torso: 118, head: -10, armN: { to: [62, -112], side: 1 }, ...both({ a: [-46, -46], foot: -44 }) }), roller([-134, -66], 14)],
    [ground(-170, 140), bar([-100, 0], [-20, -110]), bar([30, 0], [-10, -108]), pad([-34, -92], [16, -136], 22), side({ hip: [0, -166], torso: 46, armN: { to: [76, -196], side: 1 }, ...both({ a: [-46, -46], foot: -44 }) }), roller([-134, -66], 14)],
    ['a.hip', 'a.back', 'b.back', 'b.footN']),
  'good-morning-barre': ex('Good morning', ['Barre sur les trapèzes|Pas sur la nuque.', 'Hanches en arrière|Penche-toi depuis le bassin.', 'Dos plat|Du début à la fin.', 'Genoux souples|Légèrement fléchis.'],
    [floor, ...withBackBar(stand)], [ground(-110, 120), ...withBackBar({ ...hinge, torso: 66 })],
    ['a.shoulderN', 'b.hip', 'b.back', 'b.kneeN']),
  'superman-au-sol': ex('Superman au sol', ['À plat ventre|Bras tendus devant.', 'Décolle bras et jambes|En même temps.', 'Regard au sol|Nuque longue.', 'Tiens 2 secondes|Puis redescends.'],
    [mat(-215, 250), side({ hip: [0, -28], torso: 88, head: -4, armN: { a: [88, 90], open: 1 }, ...both({ a: [-89, -90], foot: 188 }) })],
    [mat(-215, 250), side({ hip: [0, -28], torso: 72, bend: -12, head: 4, armN: { a: [104, 104], open: 1 }, ...both({ a: [-101, -103], foot: 172 }) })],
    ['a.handN', 'b.footN', 'b.head', 'b.back']),

  // --- Jambes et fessiers ---
  'front-squat': ex('Front squat', ['Barre sur les épaules|Devant, contre le cou.', 'Coudes hauts|Ils pointent vers l\'avant.', 'Buste droit|Plus qu\'au squat classique.', 'Talons au sol|Genoux dans l\'axe.'],
    [floor, side({ ...stand, armN: { a: [84, 252] } }), plate([24, -304])],
    [ground(-110, 110), side({ ...squat, torso: 18, head: -10, armN: { a: [88, 256] } }), plate([2, -208])],
    ['a.shoulderN', 'b.elbowN', 'b.back', 'b.footN']),
  'squat-a-la-barre-guidee-smith-machine': ex('Squat à la barre guidée', ['Pieds devant|Un peu en avant de la barre.', 'Descends|Cuisses parallèles au sol.', 'Dos droit|Poitrine ouverte.', 'Talons au sol|Pousse dans le sol.'],
    [...rail(-22), ...withBackBar({ hip: [0, -194], ...both({ to: [30, -18], side: -1 }) })],
    [...rail(-22), ...withBackBar({ hip: [-38, -104], torso: 22, head: -14, ...both({ to: [30, -18], side: -1 }) })],
    ['a.footN', 'b.kneeN', 'b.back', 'b.footN']),
  'goblet-squat': ex('Goblet squat', ['Charge contre la poitrine|Tenue à deux mains.', 'Coudes vers le bas|Entre les genoux.', 'Dos droit|Regard devant.', 'Talons au sol|Genoux dans l\'axe.'],
    [floor, hold(stand, [34, -268]), ...bell([36, -278])],
    [ground(-110, 110), hold({ ...squat, torso: 18, head: -10 }, [8, -172]), ...bell([12, -182])],
    ['a.handN', 'b.elbowN', 'b.back', 'b.footN']),
  'hack-squat': ex('Hack squat', ['Dos collé|Contre le dossier.', 'Pieds devant|Largeur d\'épaules.', 'Descends à 90°|Genoux dans l\'axe.', 'Pousse|Sans verrouiller les genoux.'],
    [bar([-130, 2], [150, 2]), bar([-130, -330], [60, 0], 11), bar([70, 0], [130, -60], 12), pad([-84, -300], [-36, -176]), side({ hip: [-16, -190], torso: -24, armN: { to: [-28, -290], side: 1 }, ...both({ to: [82, -46], side: -1, foot: 22 }) })],
    [bar([-130, 2], [150, 2]), bar([-130, -330], [60, 0], 11), bar([70, 0], [130, -60], 12), pad([-56, -234], [-8, -110]), side({ hip: [12, -124], torso: -24, armN: { to: [0, -224], side: 1 }, ...both({ to: [82, -46], side: -1, foot: 22 }) })],
    ['a.back', 'a.footN', 'b.kneeN', 'b.hip']),
  'fentes-avant': ex('Fentes avant', ['Grand pas|Assez long pour fléchir à 90°.', 'Buste droit|Regard devant.', 'Genou avant|Au-dessus de la cheville.', 'Pousse du talon|Pour revenir.'],
    [floor, side({ ...stand, armN: { a: [0, 0] } }), ...db([0, -160])],
    [ground(-150, 145), side({ ...lunge, armN: { a: [0, 0] } }), ...db([0, -80])],
    ['b.kneeF', 'b.chest', 'b.kneeN', 'b.footN']),
  'fentes-a-la-barre-guidee-smith-machine': ex('Fentes à la barre guidée', ['Un pied devant|L\'autre loin derrière.', 'Descends droit|La barre suit les rails.', 'Genou avant|Au-dessus de la cheville.', 'Change de jambe|Autant de répétitions.'],
    [...rail(-22), ground(-150, 145), ...withBackBar({ hip: [0, -182], legN: { to: [70, -18], side: -1 }, legF: { to: [-76, -34], side: -1, foot: -40 } })],
    [...rail(-22), ground(-150, 145), ...withBackBar(lunge)],
    ['a.footN', 'b.chest', 'b.kneeN', 'b.kneeF']),
  'fentes-bulgares': ex('Fentes bulgares', ['Pied arrière surélevé|Posé sur le banc.', 'Descends droit|Genou arrière vers le sol.', 'Genou avant|Au-dessus de la cheville.', 'Pousse du talon|Jambe avant.'],
    [ground(-170, 110), ...bench(-168, -74, -52), side({ ...bulgarian(-190), armN: { a: [0, 0] } }), ...db([10, -156])],
    [ground(-170, 110), ...bench(-168, -74, -52), side({ ...bulgarian(-126), armN: { a: [0, 0] } }), ...db([10, -92])],
    ['a.footF', 'b.kneeF', 'b.kneeN', 'b.footN']),
  'squat-bulgare-a-la-barre-guidee-smith-machine': ex('Squat bulgare à la barre guidée', ['Pied arrière surélevé|Posé sur le banc.', 'Descends droit|La barre suit les rails.', 'Genou avant|Au-dessus de la cheville.', 'Change de jambe|Autant de répétitions.'],
    [...rail(-12), ground(-170, 110), ...bench(-168, -74, -52), ...withBackBar(bulgarian(-190))],
    [...rail(-12), ground(-170, 110), ...bench(-168, -74, -52), ...withBackBar(bulgarian(-126))],
    ['a.footF', 'b.chest', 'b.kneeN', 'b.kneeF']),
  'step-up-sur-banc': ex('Step-up sur banc', ['Pied entier|Bien à plat sur le banc.', 'Pousse du talon|Jambe du haut.', 'Sans élan|Le pied du bas ne pousse pas.', 'Descente lente|Contrôle le retour.'],
    [ground(-90, 170), block(36, -54, 120, 54, '#c9ced6', 3), side({ ...stand, torso: 8, armN: { a: [-8, 40] }, legN: { to: [68, -72], side: -1 } })],
    [ground(-90, 170), block(36, -54, 120, 54, '#c9ced6', 3), side({ hip: [74, -250], armN: { a: [-8, 40] }, ...both({ to: [76, -72], side: -1 }) })],
    ['a.footN', 'a.kneeN', 'a.footF', 'b.footN']),
  'montee-de-banc-lestee': ex('Montée de banc lestée', ['Pied entier|Bien à plat sur le banc.', 'Pousse du talon|Jambe du haut.', 'Charges immobiles|Bras le long du corps.', 'Descente lente|Contrôle le retour.'],
    [ground(-90, 170), block(36, -54, 120, 54, '#c9ced6', 3), side({ ...stand, torso: 8, armN: { a: [0, 0] }, legN: { to: [68, -72], side: -1 } }), ...db([14, -158])],
    [ground(-90, 170), block(36, -54, 120, 54, '#c9ced6', 3), side({ hip: [74, -250], armN: { a: [0, 0] }, ...both({ to: [76, -72], side: -1 }) }), ...db([74, -214])],
    ['a.footN', 'a.kneeN', 'b.handN', 'b.footN']),
  'sissy-squat': ex('Sissy squat', ['Tiens un appui|Pour l\'équilibre.', 'Genoux loin devant|Le buste part en arrière.', 'Corps aligné|Des genoux aux épaules.', 'Petite amplitude|Augmente peu à peu.'],
    [ground(-90, 150), bar([84, 0], [84, -270]), side({ ...stand, armN: { to: [80, -258], side: 1 } })],
    [ground(-90, 150), bar([84, 0], [84, -270]), side({ hip: [-4, -164], torso: -34, head: 14, armN: { to: [78, -252], side: 1 }, ...both({ a: [40, -46], foot: -36 }) })],
    ['a.handN', 'b.kneeN', 'b.back', 'b.footN']),
  'leg-curl-debout-unilateral': ex('Leg curl debout', ['Cuisse calée|Contre le coussin.', 'Talon vers la fesse|Monte complètement.', 'Bassin fixe|Ne cambre pas.', 'Retour lent|Puis change de jambe.'],
    [bar([-60, 2], [130, 2]), bar([112, 0], [112, -240]), bar([112, -130], [40, -130], 10), pad([36, -150], [36, -108], 18), side({ ...stand, torso: 8, armN: { to: [106, -236], side: 1 } }), bar([4, -106], [-14, -42], 9), pivot([4, -106]), roller([-16, -40], 14)],
    [bar([-60, 2], [130, 2]), bar([112, 0], [112, -240]), bar([112, -130], [40, -130], 10), pad([36, -150], [36, -108], 18), side({ ...stand, torso: 8, armN: { to: [106, -236], side: 1 }, legN: { a: [2, -104], foot: -100 } }), bar([4, -106], [-62, -148], 9), pivot([4, -106]), roller([-66, -148], 14)],
    ['a.kneeN', 'b.footN', 'b.hip', 'a.footN']),
  'souleve-de-terre-roumain': hinges('Soulevé de terre roumain', ['Dos plat|Du début à la fin.', 'Hanches en arrière|Sens l\'étirement derrière la cuisse.', 'Barre contre les jambes|Elle glisse le long.', 'Genoux souples|Légèrement fléchis.']),
  'souleve-de-terre-jambes-tendues': hinges('Soulevé de terre jambes tendues', ['Dos plat|Du début à la fin.', 'Hanches en arrière|Penche-toi depuis le bassin.', 'Descends la barre|Jusqu\'où le dos reste plat.', 'Jambes presque tendues|Sans verrouiller.']),
  'souleve-de-terre-roumain-a-la-barre-guidee-smith-machine': hinges('Soulevé de terre roumain à la barre guidée', ['Dos plat|Du début à la fin.', 'Hanches en arrière|Sens l\'étirement derrière la cuisse.', 'Barre guidée|Elle descend tout droit.', 'Genoux souples|Légèrement fléchis.'], rail(20)),
  'nordic-curl': ex('Nordic curl', ['Chevilles bloquées|Sous un appui solide.', 'Corps aligné|Des genoux à la tête.', 'Freine la descente|Le plus lentement possible.', 'Mains prêtes|Pour amortir l\'arrivée.'],
    [mat(-130, 200), side({ hip: [0, -112], armN: { a: [20, 95], open: 1 }, ...kneel }), roller([-74, -46], 15)],
    [mat(-130, 200), side({ hip: [70, -81], torso: 52, armN: { a: [30, 70], open: 1 }, ...both({ a: [-48, -90], foot: 180 }) }), roller([-74, -46], 15)],
    ['a.footN', 'b.back', 'b.hip', 'b.handN']),
  'hip-thrust': thrust('Hip thrust', thrustTips, () => []),
  'hip-thrust-barre': thrust('Hip thrust barre', thrustTips, (p) => [plate(p, 27)]),
  'hip-thrust-a-la-barre-guidee-smith-machine': thrust('Hip thrust à la barre guidée', thrustTips, (p) => [plate(p, 25)], rail(16, 300)),
  'hip-thrust-a-la-machine': thrust('Hip thrust à la machine', thrustTips, (p) => [bar([150, -70], [p[0], p[1]], 11), roller(p, 19), pivot([150, -70])], [bar([-170, 2], [170, 2]), bar([150, 0], [150, -70])]),
  'pont-fessier-au-sol': ex('Pont fessier au sol', ['Pieds à plat|Près des fesses.', 'Monte le bassin|Cuisses et buste alignés.', 'Serre les fessiers|Une seconde en haut.', 'Descente lente|Dos déroulé au sol.'],
    [mat(-190, 130), side({ ...supine, armN: { a: [84, 88], open: 1 }, ...bent })],
    [mat(-190, 130), side({ hip: [-16, -84], torso: -124, head: 34, armN: { to: [32, -14], side: 1, open: 1 }, ...bent })],
    ['a.footN', 'b.kneeN', 'b.hip', 'b.head']),
  'kickback-fessier-a-la-poulie': ex('Kickback fessier à la poulie', ['Tiens l\'appareil|Buste légèrement penché.', 'Pousse en arrière|Avec le fessier.', 'Dos immobile|Ne cambre pas.', 'Retour lent|Puis change de jambe.'],
    [...tower(150), cable([144, -30], [14, -36]), side({ ...stand, torso: 16, armN: { to: [142, -246], side: 1 }, legF: { to: [4, -18], side: -1 }, legN: { a: [8, -4] } })],
    [...tower(150), cable([144, -30], [-104, -64]), side({ ...stand, torso: 22, armN: { to: [142, -246], side: 1 }, legF: { to: [4, -18], side: -1 }, legN: { a: [-34, -42], foot: -36 } })],
    ['a.handN', 'b.hip', 'b.back', 'b.footN']),
  'kickback-fessier-a-la-machine': ex('Kickback fessier à la machine', ['Buste calé|Mains sur les poignées.', 'Pousse du talon|Vers l\'arrière.', 'Dos immobile|Ne cambre pas.', 'Retour lent|Puis change de jambe.'],
    [bar([-90, 2], [150, 2]), bar([130, 0], [130, -230]), pad([104, -238], [104, -186], 18), side({ ...stand, torso: 24, armN: { to: [126, -226], side: 1 }, legF: { to: [4, -18], side: -1 }, legN: { a: [58, -50], foot: -20 } }), bar([60, -230], [-24, -76], 10), pivot([60, -230])],
    [bar([-90, 2], [150, 2]), bar([130, 0], [130, -230]), pad([104, -238], [104, -186], 18), side({ ...stand, torso: 24, armN: { to: [126, -226], side: 1 }, legF: { to: [4, -18], side: -1 }, legN: { a: [-36, -44], foot: -36 } }), bar([60, -230], [-104, -84], 10), pivot([60, -230])],
    ['a.handN', 'b.footN', 'b.back', 'a.kneeN']),
  'squat-sumo': ex('Squat sumo', ['Pieds très écartés|Pointes vers l\'extérieur.', 'Genoux ouverts|Dans l\'axe des pieds.', 'Buste droit|Descends entre tes jambes.', 'Pousse des talons|Serre les fessiers en haut.'],
    [ground(-130, 130), front({ hip: [0, -178], armL: { to: [-8, -160], side: 1 }, armR: { to: [8, -160], side: -1 }, legL: { to: [-84, -20], side: 1 }, legR: { to: [84, -20], side: -1 } }), ...bell([0, -152])],
    [ground(-130, 130), front({ hip: [0, -112], armL: { to: [-8, -94], side: 1 }, armR: { to: [8, -94], side: -1 }, legL: { to: [-98, -20], side: 1 }, legR: { to: [98, -20], side: -1 } }), ...bell([0, -86])],
    ['a.footL', 'b.kneeR', 'b.chest', 'b.footR']),
  'souleve-de-terre-sumo': ex('Soulevé de terre sumo', ['Pieds très écartés|Mains entre les jambes.', 'Dos plat|Poitrine sortie.', 'Pousse dans le sol|Les genoux s\'ouvrent.', 'Verrouille en haut|Hanches et genoux tendus.'],
    [ground(-150, 150), front({ hip: [0, -118], drop: 0.2, armL: { to: [-22, -58], side: 1 }, armR: { to: [22, -58], side: -1 }, legL: { to: [-84, -20], side: 1 }, legR: { to: [84, -20], side: -1 } }), ...barF(-60, 146)],
    [ground(-150, 150), front({ hip: [0, -178], armL: { to: [-22, -146], side: 1 }, armR: { to: [22, -146], side: -1 }, legL: { to: [-84, -20], side: 1 }, legR: { to: [84, -20], side: -1 } }), ...barF(-140, 146)],
    ['a.handL', 'a.chest', 'a.kneeR', 'b.hip']),
  'fente-laterale': ex('Fente latérale', ['Grand pas de côté|Pointes vers l\'avant.', 'Fesses en arrière|Fléchis une seule jambe.', 'Autre jambe tendue|Pied à plat.', 'Pousse|Pour revenir au centre.'],
    [ground(-130, 130), front({ ...face, armL: { to: [-10, -252], side: 1 }, armR: { to: [10, -252], side: -1 } })],
    [ground(-130, 130), front({ hip: [-66, -120], lean: 6, armL: { to: [-62, -178], side: 1 }, armR: { to: [-44, -178], side: -1 }, legL: { to: [-98, -20], side: 1 }, legR: { to: [98, -20], side: -1 } })],
    ['b.footL', 'b.hip', 'b.footR', 'b.kneeL']),
  'marche-laterale-avec-elastique': ex('Marche latérale avec élastique', ['Élastique tendu|Autour des chevilles.', 'Genoux fléchis|Reste bas.', 'Pas de côté|Garde la tension.', 'Les deux sens|Autant de pas.'],
    [ground(-130, 130), front({ hip: [0, -176], ...{ armL: { to: [-40, -184], side: 1 }, armR: { to: [40, -184], side: -1 } }, legL: { to: [-40, -20], side: 1 }, legR: { to: [40, -20], side: -1 } }), bar([-34, -44], [34, -44], 7, '#c6ff3d')],
    [ground(-130, 150), front({ hip: [16, -172], armL: { to: [-24, -180], side: 1 }, armR: { to: [56, -180], side: -1 }, legL: { to: [-50, -20], side: 1 }, legR: { to: [96, -20], side: -1 } }), bar([-44, -44], [88, -44], 7, '#c6ff3d'), arrow([84, -120], [130, -120])],
    ['a.footL', 'a.kneeL', 'b.footR', 'b.hip']),
  'adduction-a-la-poulie-basse': ex('Adduction à la poulie basse', ['Sangle à la cheville|Côté machine.', 'Ramène la jambe|Devant l\'autre.', 'Buste droit|Tiens un appui.', 'Retour lent|Puis change de jambe.'],
    [...tower(-170), cable([-164, -30], [-84, -44]), ground(-60, 90), front({ ...face, armL: { a: [-64, -80] }, armR: { to: [40, -204], side: -1 }, legL: { a: [-26, -24] } })],
    [...tower(-170), cable([-164, -30], [14, -38]), ground(-60, 90), front({ ...face, armL: { a: [-64, -80] }, armR: { to: [40, -204], side: -1 }, legL: { a: [12, 14] } }), arrow([-70, -80], [-24, -72])],
    ['a.footL', 'b.footL', 'a.handL', 'b.kneeL']),
  'abduction-a-la-poulie-basse': ex('Abduction à la poulie basse', ['Sangle à la cheville|Jambe éloignée de la machine.', 'Écarte la jambe|Sur le côté, sans élan.', 'Buste droit|Tiens un appui.', 'Retour lent|Puis change de jambe.'],
    [...tower(-170), cable([-164, -30], [22, -40]), ground(-60, 130), front({ ...face, armL: { a: [-64, -80] }, armR: { to: [40, -204], side: -1 } })],
    [...tower(-170), cable([-164, -30], [92, -60]), ground(-60, 130), front({ ...face, armL: { a: [-64, -80] }, armR: { to: [40, -204], side: -1 }, legR: { a: [30, 30] } }), arrow([84, -110], [126, -100])],
    ['a.footR', 'b.footR', 'a.handL', 'b.hip']),
  'extension-mollets-debout-a-la-machine': calf('Mollets debout à la machine', calfTips, (dy, layer) => (layer === 'under' ? [bar([118, -46], [118, -400]), bar([118, -390], [20, -346 + dy], 10)] : [pad([-22, -346 + dy], [26, -346 + dy], 16)])),
  'extension-mollets-barre-guidee': calf('Mollets à la barre guidée', calfTips, (dy, layer) => (layer === 'under' ? rail(-24, 460) : [plate([-24, -322 + dy])])),
  'extension-mollets-un-pied-au-poids-du-corps': calf('Mollets sur un pied', ['Monte haut|Sur la pointe du pied.', 'Descends bas|Talon sous la marche.', 'Jambe tendue|L\'autre pied est décollé.', 'Tiens un appui|Pour l\'équilibre.'], (dy, layer) => (layer === 'under' ? [bar([62, -46], [62, -360], 9)] : []), true),
  'extension-mollets-a-la-presse': ex('Mollets à la presse', ['Avant du pied|Sur le bas de la plateforme.', 'Pousse la pointe|Contracte les mollets.', 'Jambes tendues|Sans verrouiller les genoux.', 'Retour lent|Étire en bas.'],
    [bar([-110, 2], [190, 2]), bar([-40, 0], [-20, -44]), pad([-96, -146], [-26, -50]), pad([-20, -44], [36, -44]), bar([160, 0], [120, -250], 12), side({ hip: [0, -78], torso: -42, armN: { to: [12, -58], side: 1 }, ...both({ a: [126, 126], foot: 142 }) }), pad([122, -224], [182, -146], 14)],
    [bar([-110, 2], [190, 2]), bar([-40, 0], [-20, -44]), pad([-96, -146], [-26, -50]), pad([-20, -44], [36, -44]), bar([160, 0], [120, -250], 12), side({ hip: [0, -78], torso: -42, armN: { to: [12, -58], side: 1 }, ...both({ a: [126, 126], foot: 96 }) }), pad([146, -250], [206, -172], 14)],
    [['a.footN', 1.7], ['b.footN', 1.7], 'b.kneeN', 'a.hip']),
  'marche-sur-la-pointe-des-pieds': ex('Marche sur la pointe des pieds', ['Talons hauts|Le plus haut possible.', 'Petits pas|Lents et stables.', 'Corps droit|Regard devant.', 'Sans poser le talon|Tout du long.'],
    [floor, side({ hip: [0, -210], armN: { a: [-12, 10] }, legN: { to: [36, -40], side: -1, foot: -36 }, legF: { to: [-36, -40], side: -1, foot: -36 } })],
    [floor, side({ hip: [0, -210], armN: { a: [14, 30] }, legF: { to: [36, -40], side: -1, foot: -36 }, legN: { to: [-36, -40], side: -1, foot: -36 } })],
    [['a.footN', 1.7], 'b.footF', 'a.chest', ['b.footN', 1.7]], ['Un pas', 'Puis l\'autre']),
  'marche-sur-les-talons': ex('Marche sur les talons', ['Pointes relevées|Vers les tibias.', 'Petits pas|Lents et stables.', 'Corps droit|Ne te penche pas en arrière.', 'Travail du tibia|Tu dois le sentir devant.'],
    [floor, side({ hip: [0, -194], armN: { a: [-12, 10] }, legN: { to: [36, -20], side: -1, foot: 28 }, legF: { to: [-36, -20], side: -1, foot: 28 } })],
    [floor, side({ hip: [0, -194], armN: { a: [14, 30] }, legF: { to: [36, -20], side: -1, foot: 28 }, legN: { to: [-36, -20], side: -1, foot: 28 } })],
    [['a.footN', 1.7], 'b.footF', 'a.chest', 'b.kneeN'], ['Un pas', 'Puis l\'autre']),

  // --- Barre guidée et machines, haut du corps ---
  'developpe-couche-a-la-barre-guidee-smith-machine': press('Développé couché à la barre guidée', pressTips, { hip: [0, -88], torso: -90, y: 46, support: bench(-190, 40, -52) }),
  'developpe-incline-a-la-barre-guidee-smith-machine': press('Développé incliné à la barre guidée', pressTips, { hip: [0, -92], torso: -48, y: 40, support: [bar([-60, 0], [-40, -90]), pad([-116, -150], [-32, -72]), ...bench(-46, 60, -56)] }),
  'developpe-decline-a-la-barre-guidee-smith-machine': press('Développé décliné à la barre guidée', pressTips, { hip: [0, -122], torso: -108, y: 46, legTo: [104, -50], support: [bar([-130, 0], [-130, -50]), bar([20, 0], [20, -90]), pad([-184, -36], [16, -92]), roller([92, -76], 13)] }),
  'developpe-militaire-a-la-barre-guidee-smith-machine': press('Développé militaire à la barre guidée', pressTips, { hip: [0, -104], torso: -6, y: 34, legTo: [92, -18], support: [bar([-50, 0], [-50, -90]), pad([-40, -84], [-52, -200]), ...bench(-46, 60, -72)] }),
  'rowing-a-la-barre-guidee-smith-machine': ex('Rowing à la barre guidée', ['Buste penché|Dos plat, genoux souples.', 'Tire vers le nombril|Coudes vers l\'arrière.', 'Serre les omoplates|En haut.', 'Descente lente|Bras tendus en bas.'],
    [...rail(40), ground(-110, 90), side({ ...hinge, torso: 60, armN: { a: [2, 0] } }), plate([40, -104])],
    [...rail(40), ground(-110, 90), side({ ...hinge, torso: 60, armN: { to: [32, -176], side: 1 } }), plate([38, -170])],
    ['a.back', 'b.elbowN', 'b.shoulderN', 'a.handN']),
  'developpe-incline-a-la-machine': ex('Développé incliné à la machine', ['Poignées en haut de poitrine|Règle le siège.', 'Pousse en diagonale|Vers le haut et l\'avant.', 'Dos collé|Omoplates serrées.', 'Retour lent|Garde la tension.'],
    [...seat(), bar([-72, -205], [-72, -320], 11), bar([-72, -320], [16, -248], 11), side({ ...sit, torso: -14, armN: { to: [18, -240], side: 1 } }), pivot([-72, -320])],
    [...seat(), bar([-72, -205], [-72, -320], 11), bar([-72, -320], [66, -290], 11), side({ ...sit, torso: -14, armN: { a: [130, 134] } }), pivot([-72, -320])],
    ['a.handN', 'b.handN', 'a.chest', 'a.elbowN']),
  'rowing-haut-a-la-machine-high-row': ex('Rowing haut à la machine', ['Poitrine calée|Contre le coussin.', 'Tire vers le bas|Coudes vers les hanches.', 'Serre les omoplates|En fin de mouvement.', 'Retour lent|Bras tendus en haut.'],
    [...seat(false), bar([130, 0], [130, -360]), bar([130, -350], [84, -290], 11), bar([130, -160], [40, -160], 10), pad([36, -192], [36, -132], 20), side({ ...sit, torso: 2, armN: { a: [136, 136] } }), pivot([130, -350])],
    [...seat(false), bar([130, 0], [130, -360]), bar([130, -350], [44, -214], 11), bar([130, -160], [40, -160], 10), pad([36, -192], [36, -132], 20), side({ ...sit, torso: 0, bend: -6, armN: { to: [40, -206], side: 1 } }), pivot([130, -350])],
    ['a.chest', 'b.elbowN', 'b.shoulderN', 'a.handN']),
  'pull-over-a-la-machine': ex('Pull-over à la machine', ['Dos collé|Contre le dossier.', 'Descends la barre|Du dessus de la tête aux cuisses.', 'Coudes souples|Tire avec le dos.', 'Retour lent|Étire en haut.'],
    [...seat(), bar([-40, -200], [30, -322], 11), side({ ...sit, armN: { a: [150, 166] } }), pivot([-40, -200]), roller([44, -328], 9)],
    [...seat(), bar([-40, -200], [66, -132], 11), side({ ...sit, armN: { a: [30, 74] } }), pivot([-40, -200]), turn([-10, -200], 132, 128, -60, 20)],
    ['a.back', 'b.handN', 'b.elbowN', 'a.handN']),
  'elevations-laterales-a-la-machine': ex('Élévations latérales à la machine', ['Bras contre les coussins|Coudes fléchis.', 'Écarte les coudes|Jusqu\'à hauteur d\'épaules.', 'Épaules basses|Sans hausser les trapèzes.', 'Retour lent|Garde la tension.'],
    [bar([0, 0], [0, -90]), bar([-55, 2], [55, 2]), pad([-42, -108], [42, -108], 26), front({ hip: [0, -128], armL: { a: [-10, 40], short: 1, short2: 0.6 }, armR: { a: [10, -40], short: 1, short2: 0.6 }, legL: { a: [-20, 0], short: 0.3, short2: 1 }, legR: { a: [20, 0], short: 0.3, short2: 1 } }), pad([-74, -196], [-70, -164], 14), pad([74, -196], [70, -164], 14)],
    [bar([0, 0], [0, -90]), bar([-55, 2], [55, 2]), pad([-42, -108], [42, -108], 26), front({ hip: [0, -128], armL: { a: [-84, -30], short: 1, short2: 0.6 }, armR: { a: [84, 30], short: 1, short2: 0.6 }, legL: { a: [-20, 0], short: 0.3, short2: 1 }, legR: { a: [20, 0], short: 0.3, short2: 1 } }), pad([-104, -248], [-76, -246], 14), pad([104, -248], [76, -246], 14)],
    ['a.elbowL', 'b.elbowR', 'b.head', 'a.chest']),
  'extension-triceps-a-la-machine': ex('Extension triceps à la machine', ['Coudes calés|Ils ne bougent pas.', 'Tends les bras|Contracte les triceps.', 'Dos collé|Épaules basses.', 'Retour lent|Garde la tension.'],
    [...seat(), bar([52, -72], [52, -170], 10), pad([24, -168], [66, -168], 16), side({ ...sit, armN: { a: [58, 158] } }), bar([42, -176], [62, -236], 9), pivot([42, -176])],
    [...seat(), bar([52, -72], [52, -170], 10), pad([24, -168], [66, -168], 16), side({ ...sit, armN: { a: [58, 72] } }), bar([42, -176], [104, -150], 9), pivot([42, -176])],
    ['a.elbowN', 'b.handN', 'a.chest', 'a.handN']),

  'face-pull-a-la-corde': ex('Face pull à la corde', ['Poulie haute|À hauteur du visage ou plus.', 'Tire vers le front|Écarte la corde.', 'Coudes hauts|À hauteur d\'épaules.', 'Retour lent|Bras tendus devant.'],
    [...tower(210), cable([204, -330], [122, -312]), side({ ...stand, armN: { a: [96, 100] } })],
    [...tower(210), cable([204, -330], [44, -334]), side({ ...stand, torso: -4, armN: { a: [84, 172], short: 0.6, short2: 0.75 } }), arrow([150, -372], [96, -372])],
    ['a.handN', 'b.handN', 'b.elbowN', 'a.shoulderN']),
  'squat-barre-nuque': ex('Squat barre', ['Barre sur les trapèzes|Pas sur la nuque.', 'Descends|Cuisses parallèles au sol.', 'Dos droit|Poitrine ouverte.', 'Talons au sol|Genoux dans l\'axe des pieds.'],
    [floor, ...withBackBar(stand)], [ground(-110, 110), ...withBackBar(squat)],
    ['a.shoulderN', 'b.kneeN', 'b.back', 'b.footN']),
  'abduction-hanche-a-la-machine': ex('Abduction hanche à la machine', ['Dos calé|Bassin au fond du siège.', 'Écarte les genoux|Pousse contre les coussins.', 'Pause ouverte|Une seconde.', 'Retour lent|Ne laisse pas claquer.'],
    [bar([0, 0], [0, -90]), bar([-55, 2], [55, 2]), pad([-42, -108], [42, -108], 26), front({ hip: [0, -128], armL: { to: [-46, -124], side: 1 }, armR: { to: [46, -124], side: -1 }, legL: { a: [-20, 0], short: 0.3, short2: 1 }, legR: { a: [20, 0], short: 0.3, short2: 1 } }), pad([-44, -112], [-44, -80], 14), pad([44, -112], [44, -80], 14)],
    [bar([0, 0], [0, -90]), bar([-55, 2], [55, 2]), pad([-42, -108], [42, -108], 26), front({ hip: [0, -128], armL: { to: [-46, -124], side: 1 }, armR: { to: [46, -124], side: -1 }, legL: { a: [-72, -8], short: 0.75, short2: 1 }, legR: { a: [72, 8], short: 0.75, short2: 1 } }), pad([-100, -118], [-104, -84], 14), pad([100, -118], [104, -84], 14), arrow([-120, -60], [-160, -60]), arrow([120, -60], [160, -60])],
    ['a.chest', 'b.kneeR', 'b.kneeL', 'a.kneeR']),

  // --- Corps entier et cardio ---
  'clean-and-press': ex('Clean and press', ['Départ au sol|Dos plat, barre près des tibias.', 'Tire et retourne|La barre arrive aux épaules.', 'Pousse au-dessus|Bras tendus.', 'Gainage|Ne cambre pas en haut.'],
    [ground(-110, 120), side({ hip: [-44, -120], torso: 52, head: -24, ...legs, armN: { a: [-2, 0] } }), plate([32, -46], 34)],
    overhead((p) => [plate(p, 30)]), ['a.handN', 'a.back', 'b.handN', 'b.back']),
  thruster: ex('Thruster', ['Squat complet|Barre devant les épaules.', 'Remonte fort|Pousse dans le sol.', 'Enchaîne|La barre part au-dessus de la tête.', 'Bras tendus|Sans cambrer.'],
    [ground(-110, 110), side({ ...squat, torso: 18, head: -10, armN: { a: [70, 220] } }), plate([10, -206])],
    overhead((p) => [plate(p, 26)]), ['a.hip', 'a.kneeN', 'b.handN', 'b.back']),
  burpees: ex('Burpees', ['Planche|Corps aligné, bras tendus.', 'Ramène les pieds|Sous les hanches.', 'Saute|Bras au-dessus de la tête.', 'Amortis|Genoux souples.'],
    [mat(-215, 150), side({ ...plank, ...both(back) })],
    [floor, side({ hip: [0, -238], ...both({ to: [-6, -66], side: -1, foot: -42 }), armN: { a: [172, 176], open: 1 } }), arrow([-62, -40], [-62, -96])],
    ['a.handN', 'a.footN', 'b.handN', 'b.footN'], ['Planche', 'Saut']),
  'kettlebell-swing': ex('Kettlebell swing', ['Charnière de hanche|Pas un squat.', 'Dos plat|Kettlebell entre les jambes.', 'Hanches explosives|Elles lancent la charge.', 'Hauteur de poitrine|Les bras ne tirent pas.'],
    [ground(-120, 120), side({ ...hinge, hip: [-40, -172], torso: 58, armN: { a: [-26, -30] } }), plate([-22, -118], 20)],
    [floor, side({ ...stand, armN: { a: [82, 86] } }), plate([146, -288], 20), turn([10, -200], 146, 128, 40, -20)],
    ['a.hip', 'a.back', 'b.hip', 'b.handN']),
  velo: ex('Vélo', ['Selle à hauteur de hanche|Jambe presque tendue en bas.', 'Dos droit|Épaules relâchées.', 'Pédale rond|Pousse et tire.', 'Rythme régulier|Tu dois pouvoir parler.'],
    [bar([-90, 0], [130, 0]), bar([-20, 0], [-10, -170]), bar([90, 0], [104, -220]), bar([-14, -90], [94, -90]), plate([36, -56], 34), pad([-28, -178], [8, -178], 16), side({ hip: [-6, -206], torso: 28, head: -16, armN: { to: [108, -232], side: 1 }, legN: { to: [38, -44], side: -1 }, legF: { to: [38, -96], side: -1 } })],
    [bar([-90, 0], [130, 0]), bar([-20, 0], [-10, -170]), bar([90, 0], [104, -220]), bar([-14, -90], [94, -90]), plate([36, -56], 34), pad([-28, -178], [8, -178], 16), side({ hip: [-6, -206], torso: 28, head: -16, armN: { to: [108, -232], side: 1 }, legF: { to: [38, -44], side: -1 }, legN: { to: [38, -96], side: -1 } })],
    ['a.kneeN', 'a.back', 'b.footN', 'b.handN'], ['Une jambe', 'Puis l\'autre']),
  elliptique: ex('Elliptique', ['Pieds à plat|Sur les pédales.', 'Buste droit|Ne t\'appuie pas sur les bras.', 'Pousse et tire|Bras et jambes ensemble.', 'Rythme régulier|Tu dois pouvoir parler.'],
    [bar([-120, 0], [150, 0]), bar([124, 0], [124, -260]), bar([-90, -26], [110, -40], 9), side({ hip: [0, -222], torso: 4, armN: { to: [70, -300], side: 1 }, armF: { to: [112, -280], side: 1 }, legN: { to: [54, -56], side: -1 }, legF: { to: [-54, -56], side: -1, foot: -14 } }), bar([70, -300], [104, -60], 8)],
    [bar([-120, 0], [150, 0]), bar([124, 0], [124, -260]), bar([-90, -26], [110, -40], 9), side({ hip: [0, -222], torso: 4, armN: { to: [112, -290], side: 1 }, armF: { to: [66, -300], side: 1 }, legF: { to: [54, -56], side: -1 }, legN: { to: [-54, -56], side: -1, foot: -14 } }), bar([112, -290], [104, -60], 8)],
    ['a.footN', 'a.chest', 'b.handN', 'b.kneeN'], ['Une jambe', 'Puis l\'autre']),
  'tapis-de-course': ex('Tapis de course', ['Regard devant|Pas sur tes pieds.', 'Foulée courte|Pose le pied sous toi.', 'Bras souples|Coudes à 90°.', 'Progressif|Commence en marchant.'],
    [bar([-130, 2], [140, 2], 18, '#4c525d'), bar([124, 0], [140, -230]), bar([140, -230], [100, -236], 12), side({ hip: [0, -216], torso: 6, armN: { a: [-46, 44] }, armF: { a: [34, 124] }, legN: { a: [48, -8], foot: 8 }, legF: { a: [-14, -62], foot: -62 } })],
    [bar([-130, 2], [140, 2], 18, '#4c525d'), bar([124, 0], [140, -230]), bar([140, -230], [100, -236], 12), side({ hip: [0, -216], torso: 6, armF: { a: [-46, 44] }, armN: { a: [34, 124] }, legF: { a: [48, -8], foot: 8 }, legN: { a: [-14, -62], foot: -62 } })],
    ['a.head', 'a.footN', 'b.handN', 'b.kneeN'], ['Une foulée', 'Puis l\'autre']),
  'etirements-complets': ex('Étirements complets', ['Grandis-toi|Bras vers le plafond.', 'Enroule vers le bas|Relâche la tête.', 'Genoux souples|Sans forcer.', 'Respire|Expire en descendant.'],
    [floor, side({ ...stand, armBehind: true, armN: { a: [174, 178], open: 1 } })],
    [ground(-110, 120), side({ hip: [-34, -188], torso: 112, bend: 16, head: 26, armN: { a: [4, 0], open: 1 }, ...legs })],
    ['a.handN', 'b.head', 'b.kneeN', 'b.back']),

  // --- Alternatives d'échauffement ---
  'ouvertures-de-bras-swings-horizontaux': card('Ouvertures de bras', ['Bras à l\'horizontale|Hauteur d\'épaules.', 'Ouvre grand|Poitrine ouverte.', 'Croise devant|Alterne le bras du dessus.', 'Rythme souple|Sans à-coups.'],
    [floor, front({ ...face, armL: { a: [-88, -90], open: 1 }, armR: { a: [88, 90], open: 1 } })],
    [floor, front({ ...face, armL: { a: [70, 80], open: 1 }, armR: { a: [-70, -80], open: 1 } })],
    ['a.handL', ['a.chest', 0.8], 'b.chest', 'b.handR'], ['Bras ouverts', 'Bras croisés']),
  'pompes-contre-un-mur': card('Pompes contre un mur', ['Mains au mur|Hauteur d\'épaules.', 'Corps aligné|De la tête aux pieds.', 'Fléchis les coudes|Approche la poitrine.', 'Repousse|Bras tendus.'],
    [ground(-90, 160), wall(160), side({ hip: [16, -192], torso: 12, armN: { to: [144, -292], side: 1, hand: 178, open: 1 }, ...both({ to: [-26, -18], side: -1 }) })],
    [ground(-90, 160), wall(160), side({ hip: [46, -184], torso: 20, armN: { to: [144, -276], side: 1, hand: 178, open: 1 }, ...both({ to: [-26, -22], side: -1, foot: -10 }) })],
    ['a.handN', 'b.hip', 'b.elbowN', 'a.shoulderN']),
  'tirage-elastique-leger': card('Tirage élastique', ['Bras tendus|Élastique devant toi.', 'Écarte les mains|Jusqu\'à la poitrine.', 'Serre les omoplates|Une seconde.', 'Retour lent|Garde la tension.'],
    [floor, front({ ...face, armL: { a: [-34, 40], short: 0.7 }, armR: { a: [34, -40], short: 0.7 } }), bar([-34, -226], [34, -226], 6, '#c6ff3d')],
    [floor, front({ ...face, armL: { a: [-84, -92] }, armR: { a: [84, 92] } }), bar([-170, -286], [170, -286], 6, '#c6ff3d')],
    ['a.handL', ['b.chest', 0.8], 'b.shoulderR', 'b.handR']),
  'rotations-douces-de-la-nuque': card('Rotations de la nuque', ['Tout doucement|Sans forcer.', 'D\'une épaule à l\'autre|En passant par l\'avant.', 'Épaules basses|Bras relâchés.', 'Jamais en arrière|Évite de casser la nuque.'],
    [floor, front({ ...face, tilt: -20, armL: { a: [-7, -4] }, armR: { a: [7, 4] } })],
    [floor, front({ ...face, tilt: 20, armL: { a: [-7, -4] }, armR: { a: [7, 4] } }), turn([0, -350], 58, 44, 205, 335)],
    ['a.head', 'b.head', 'b.shoulderL', 'a.neck'], ['D\'un côté', 'De l\'autre']),
  'elevations-laterales-a-vide': card('Élévations latérales à vide', ['Sans charge|C\'est un échauffement.', 'Monte à l\'horizontale|Pas plus haut.', 'Épaules basses|Loin des oreilles.', 'Descente lente|Contrôle le retour.'],
    [floor, front({ ...face, armL: { a: [-7, -4] }, armR: { a: [7, 4] } })],
    [floor, front({ ...face, armL: { a: [-84, -88], open: 1 }, armR: { a: [84, 88], open: 1 } }), turn([-42, -294], 146, 146, 125, 165), turn([42, -294], 146, 146, 55, 15)],
    ['a.handL', 'b.elbowR', 'b.head', 'b.handL']),
  'rotations-des-avant-bras': card('Rotations des avant-bras', ['Coudes au corps|Pliés à 90°.', 'Paume vers le haut|Puis vers le bas.', 'Mouvement lent|Va jusqu\'au bout.', 'Épaules relâchées|Seul l\'avant-bras tourne.'],
    [floor, side({ ...stand, armN: { a: [2, 90], open: 1 } })],
    [floor, side({ ...stand, armN: { a: [2, 90], open: 1 } }), turn([54, -230], 12, 28, -120, 140)],
    ['a.elbowN', ['a.handN', 1.9], ['b.handN', 1.6], 'a.shoulderN'], ['Paume en haut', 'Paume en bas']),
  'flexions-laterales-du-buste': card('Flexions latérales du buste', ['Mains aux hanches|Pieds écartés.', 'Penche sur le côté|Pas en avant.', 'Bassin fixe|Seul le buste bouge.', 'Alterne|Un côté puis l\'autre.'],
    [floor, front({ ...face, ...wide, ...onHips })],
    [ground(-95, 150), front({ ...face, ...wide, lean: 26, armL: { to: [-34, -222], side: 1 }, armR: { to: [46, -186], side: -1 } }), turn([0, -196], 176, 192, 262, 306)],
    ['a.handL', ['b.chest', 1.1], 'b.hip', 'b.head']),
  'balancements-de-jambe': card('Balancements de jambe', ['Tiens un appui|Pour l\'équilibre.', 'Vers l\'avant|Jambe souple.', 'Vers l\'arrière|Sans cambrer.', 'Amplitude progressive|Puis change de jambe.'],
    [ground(-120, 150), wall(150), side({ ...stand, armN: { a: [0, 6] }, armF: { to: [138, -286], side: 1 }, legN: { a: [42, 36], foot: 26 } })],
    [ground(-120, 150), wall(150), side({ ...stand, torso: 8, armN: { a: [0, 6] }, armF: { to: [138, -286], side: 1 }, legN: { a: [-30, -48], foot: -40 } }), turn([0, -196], 200, 200, 70, 112)],
    ['a.handF', 'a.footN', 'b.footN', 'b.hip'], ['Vers l\'avant', 'Vers l\'arrière']),
  'pont-fessier-a-vide': card('Pont fessier', ['Pieds à plat|Près des fesses.', 'Monte le bassin|Cuisses et buste alignés.', 'Serre les fessiers|Une seconde en haut.', 'Descente lente|Dos déroulé au sol.'],
    [mat(-190, 130), side({ ...supine, armN: { a: [84, 88], open: 1 }, ...bent })],
    [mat(-190, 130), side({ hip: [-16, -84], torso: -124, head: 34, armN: { to: [32, -14], side: 1, open: 1 }, ...bent })],
    ['a.footN', 'b.kneeN', 'b.hip', 'b.head']),
  'sautillements-legers': card('Sautillements légers', ['Petits sauts|À peine décollés du sol.', 'Avant du pied|Réception silencieuse.', 'Genoux souples|Ils amortissent.', 'Relâché|Bras et épaules détendus.'],
    [floor, side({ hip: [0, -190], armN: { a: [-14, 60] }, ...legs })],
    [floor, side({ hip: [0, -222], armN: { a: [-14, 60] }, ...both({ to: [0, -50], side: -1, foot: -34 }) }), arrow([-58, -20], [-58, -66])],
    ['b.footN', ['b.footF', 1.7], 'a.kneeN', 'a.chest']),
  'fentes-laterales-a-vide': card('Fentes latérales', ['Grand pas de côté|Pointes vers l\'avant.', 'Fesses en arrière|Fléchis une seule jambe.', 'Autre jambe tendue|Pied à plat.', 'Alterne|Un côté puis l\'autre.'],
    [ground(-130, 130), front({ ...face, armL: { to: [-10, -252], side: 1 }, armR: { to: [10, -252], side: -1 } })],
    [ground(-130, 130), front({ hip: [-66, -120], lean: 6, armL: { to: [-62, -178], side: 1 }, armR: { to: [-44, -178], side: -1 }, legL: { to: [-98, -20], side: 1 }, legR: { to: [98, -20], side: -1 } })],
    ['b.footL', 'b.hip', 'b.footR', 'b.kneeL']),
  'marche-laterale-pas-chasses': card('Pas chassés', ['Genoux fléchis|Reste bas.', 'Pas de côté|Les pieds ne se croisent pas.', 'Buste droit|Regard devant.', 'Les deux sens|Autant de pas.'],
    [ground(-130, 130), front({ hip: [0, -176], armL: { to: [-10, -230], side: 1 }, armR: { to: [10, -230], side: -1 }, legL: { to: [-34, -20], side: 1 }, legR: { to: [34, -20], side: -1 } })],
    [ground(-130, 150), front({ hip: [16, -170], armL: { to: [6, -224], side: 1 }, armR: { to: [26, -224], side: -1 }, legL: { to: [-56, -20], side: 1 }, legR: { to: [98, -20], side: -1 } }), arrow([84, -120], [130, -120])],
    ['a.kneeL', 'b.footR', 'b.chest', 'b.hip'], ['Pieds rapprochés', 'Pas de côté']),
  'jumping-jacks-ou-marche-sur-place': card('Jumping jacks', ['Saute|Pieds écartés, bras en haut.', 'Reviens|Pieds joints, bras en bas.', 'Réception souple|Sur l\'avant du pied.', 'Trop dur ?|Marche sur place.'],
    [floor, front({ ...face, armL: { a: [-7, -4] }, armR: { a: [7, 4] } })],
    [ground(-130, 130), front({ hip: [0, -186], armL: { a: [-146, -158], open: 1 }, armR: { a: [146, 158], open: 1 }, legL: { a: [-22, -20] }, legR: { a: [22, 20] } })],
    [['b.chest', 0.7], 'a.footL', 'b.footR', 'a.kneeL'], ['Pieds joints', 'Pieds écartés']),
  'corde-a-sauter-legere': card('Corde à sauter', ['Poignets actifs|Ils font tourner la corde.', 'Petits sauts|Juste sous la semelle.', 'Coudes au corps|Épaules relâchées.', 'Avant du pied|Genoux souples.'],
    [floor, front({ ...face, armL: { a: [-10, -46] }, armR: { a: [10, 46] } }), rope(-104, 30)],
    [floor, front({ hip: [0, -218], armL: { a: [-10, -46] }, armR: { a: [10, 46] }, legL: { a: [-4, 0], short: 1, short2: 0.9 }, legR: { a: [4, 0], short: 1, short2: 0.9 } }), rope(-126, 0)],
    ['a.handL', 'b.footR', 'a.elbowR', 'b.footL']),
}

// Corde : des deux mains (x = ±92, hauteur y0) au sol en passant devant.
function rope(y0, lift) {
  const y = y0 - 116
  return { svg: `<path d="M-94 ${y}C-150 ${-60 - lift} -70 ${2 - lift} 0 ${2 - lift}S150 ${-60 - lift} 94 ${y}" fill="none" stroke="#2f86e6" stroke-width="5" stroke-linecap="round"/>`, box: [-130, y, 130, 4], joints: {} }
}
