// Les deux positions de chaque mouvement (a : départ, b : arrivée) et les
// quatre zooms, un par conseil : 'a.kneeN' = le genou proche sur la scène a.
// Repère et angles : voir figure.mjs.
import { arrow, bar, block, front, grip, ground, mat, pad, pivot, roller, rotate, side, stack, turn, wall } from './figure.mjs'

const legs = { legN: { to: [6, -18], side: -1 }, legF: { to: [-4, -18], side: -1 } }
const stand = { hip: [0, -196], ...legs }
const face = { hip: [0, -196], legL: { a: [-4, -2] }, legR: { a: [4, 2] } }
const hang = { armL: { a: [-7, -4] }, armR: { a: [7, 4] } }
const onHips = { armL: { to: [-40, -204], side: 1 }, armR: { to: [40, -204], side: -1 } }
const atChest = { armL: { to: [-8, -252], side: 1 }, armR: { to: [8, -252], side: -1 } }
const floor = ground(-95, 105)

// Siège de machine vu de profil, avec ou sans dossier.
const seat = (backrest = true) => [
  stack(-150),
  bar([-60, 0], [80, 0]),
  bar([-10, 0], [-10, -60]),
  ...(backrest ? [bar([-55, -70], [-75, -190]), pad([-42, -80], [-62, -215])] : []),
  pad([-30, -72], [72, -72]),
]
const sit = { hip: [0, -108], torso: -8, legN: { a: [88, 0] }, legF: { a: [88, 0] } }
const thighPad = [bar([66, -142], [112, -142], 10), bar([112, -142], [112, 0], 10), pad([48, -144], [74, -144], 18)]

// Siège vu de face.
const seatFront = [bar([0, 0], [0, -90]), bar([-55, 2], [55, 2]), pad([-26, -245], [26, -245], 40), pad([-26, -200], [26, -200], 40), pad([-42, -108], [42, -108], 26)]
const sitFront = { hip: [0, -128], legL: { a: [-20, 0], short: 0.3, short2: 1 }, legR: { a: [20, 0], short: 0.3, short2: 1 } }

const fours = (bend, head) => side({ hip: [0, -112], torso: 79, bend, head, armN: { to: [96, -10], side: 1, hand: 90, open: 1 }, legN: { a: [0, -90], foot: 180 } })
const supine = { hip: [0, -28], torso: -90 }
const flat = { a: [90, 90], foot: 88 }

const handStretch = (hand) => ({
  a: [floor, side({ ...stand, armN: { a: [90, 90], hand: 90, open: 1 }, armF: { a: [0, 4] } })],
  b: [floor, side({ ...stand, armN: { a: [90, 90], hand, open: 1 }, armF: { to: [112, -272], side: 1 } })],
})
const armOnWall = {
  a: [wall(-196), ground(-196, 95), front({ ...face, armL: { a: [-90, -90], open: 1 }, armR: { a: [7, 4] } })],
  b: [wall(-182), ground(-182, 95), front({ ...face, twist: 0.9, turn: 1.4, armL: { a: [-90, -90], open: 1 }, armR: { a: [7, 4] } }), turn([14, -240], 62, 16, 150, 20)],
}
const behindHead = (push) => ({
  a: [floor, front({ ...face, armL: { a: [-168, 25] }, armR: { a: [7, 4] }, over: 'R' })],
  b: [floor, front({ ...face, armL: { a: [push, 30] }, armR: { to: [-34, -360], side: 1 }, over: '' })],
})
const machineTop = [bar([130, 0], [130, -372]), bar([130, -372], [20, -372])]

export const SCENES = {
  // --- Machines ---
  'leg-curl-assis': {
    folder: 'exercices',
    a: [...seat(), side({ ...sit, armN: { to: [18, -80], side: 1 }, legN: { a: [90, 86], foot: 82 }, legF: { a: [90, 86], foot: 82 } }), bar([86, -100], [168, -74], 11), pivot([86, -100]), roller([168, -74]), pad([50, -146], [76, -146], 18)],
    b: [...seat(), side({ ...sit, armN: { to: [18, -80], side: 1 }, legN: { a: [90, -24], foot: -24 }, legF: { a: [90, -24], foot: -24 } }), bar([86, -100], [40, -44], 11), pivot([86, -100]), roller([40, -44]), pad([50, -146], [76, -146], 18)],
    zoom: ['a.kneeN', 'b.kneeN', 'b.footN', 'a.footN'],
  },
  'machine-abducteurs-ecarter': {
    folder: 'exercices',
    a: [...seatFront, front({ ...sitFront, armL: { to: [-46, -118], side: 1 }, armR: { to: [46, -118], side: -1 } }), pad([-52, -112], [-52, -78], 18), pad([52, -112], [52, -78], 18)],
    b: [...seatFront, front({ ...sitFront, armL: { to: [-46, -118], side: 1 }, armR: { to: [46, -118], side: -1 }, legL: { a: [-72, -8], short: 0.8, short2: 1 }, legR: { a: [72, 8], short: 0.8, short2: 1 } }), pad([-112, -126], [-112, -84], 18), pad([112, -126], [112, -84], 18), arrow([-138, -105], [-160, -105]), arrow([138, -105], [160, -105])],
    zoom: ['a.chest', 'b.kneeL', 'b.hip', 'b.kneeR'],
  },
  'leg-extension': {
    folder: 'exercices',
    a: [...seat(), side({ ...sit, armN: { to: [18, -80], side: 1 }, legN: { a: [88, -8] }, legF: { a: [88, -8] } }), bar([86, -100], [104, -34], 11), pivot([86, -100]), roller([106, -36])],
    b: [...seat(), side({ ...sit, armN: { to: [18, -80], side: 1 }, legN: { a: [90, 92], foot: 82 }, legF: { a: [90, 92], foot: 82 } }), bar([86, -98], [160, -134], 11), pivot([86, -98]), roller([164, -136])],
    zoom: ['a.kneeN', 'b.kneeN', 'b.footN', 'a.footN'],
  },
  'crunch-a-la-machine': {
    folder: 'exercices',
    a: [...seat(), bar([-72, -205], [-52, -275], 11), bar([-52, -275], [36, -240], 11), side({ ...sit, armN: { to: [32, -234], side: 1 } }), pivot([-72, -205])],
    b: [...seat(), bar([-72, -205], [20, -262], 11), bar([20, -262], [128, -196], 11), side({ ...sit, torso: 34, bend: 20, head: 18, armN: { to: [124, -190], side: 1 } }), pivot([-72, -205])],
    zoom: ['b.back', 'b.handN', 'b.head', 'a.chest'],
  },
  'extension-lombaire-a-la-machine': {
    folder: 'exercices',
    a: [...seat(false), bar([-20, -90], [18, -205], 11), side({ ...sit, torso: 42, armN: { to: [78, -165], side: 1 }, legN: { a: [82, 12] }, legF: { a: [82, 12] } }), roller([22, -210], 20), pivot([-20, -90])],
    b: [...seat(false), bar([-20, -90], [-68, -200], 11), side({ ...sit, torso: -10, armN: { to: [22, -180], side: 1 }, legN: { a: [82, 12] }, legF: { a: [82, 12] } }), roller([-60, -200], 20), pivot([-20, -90]), turn([-10, -200], 118, 100, -30, -80)],
    zoom: ['a.footN', 'b.back', 'b.chest', 'a.back'],
  },
  'total-abdominal-a-la-machine': {
    folder: 'exercices',
    a: [...seat(), bar([-72, -205], [-52, -275], 11), bar([-52, -275], [36, -240], 11), side({ ...sit, armN: { to: [32, -234], side: 1 }, legN: { a: [86, 4] }, legF: { a: [86, 4] } }), pivot([-72, -205]), roller([118, -42])],
    b: [...seat(), bar([-72, -205], [20, -262], 11), bar([20, -262], [124, -204], 11), side({ ...sit, torso: 30, bend: 20, head: 18, armN: { to: [120, -198], side: 1 }, legN: { a: [122, 12] }, legF: { a: [122, 12] } }), pivot([-72, -205]), roller([112, -92])],
    zoom: ['b.back', 'b.chest', 'b.head', 'a.kneeN'],
  },
  'rotation-du-buste-a-la-machine': {
    folder: 'exercices',
    a: [...seatFront, front({ ...sitFront, armL: { to: [-34, -196], side: 1 }, armR: { to: [34, -196], side: -1 } }), bar([-36, -178], [36, -178], 18, '#6c737f')],
    b: [...seatFront, front({ ...sitFront, twist: 0.9, turn: 1.4, armL: { to: [-8, -192], side: 1 }, armR: { to: [44, -196], side: -1 } }), bar([-12, -178], [48, -178], 18, '#6c737f'), turn([8, -372], 70, 26, 160, 20)],
    zoom: ['b.hip', 'b.chest', 'b.head', 'a.chest'],
  },
  'reverse-pec-deck': {
    folder: 'exercices',
    a: [...seatFront.slice(0, 2), pad([-42, -108], [42, -108], 26), front({ ...sitFront, armL: { a: [-60, 60], short: 0.55 }, armR: { a: [60, -60], short: 0.55 } }), bar([0, -205], [0, -160], 34, '#6c737f')],
    b: [...seatFront.slice(0, 2), pad([-42, -108], [42, -108], 26), front({ ...sitFront, armL: { a: [-84, -98] }, armR: { a: [84, 98] } }), bar([0, -205], [0, -160], 34, '#6c737f'), arrow([-66, -278], [-120, -278]), arrow([66, -278], [120, -278])],
    zoom: ['a.chest', 'b.elbowL', ['b.chest', 0.8], 'a.handL'],
  },
  'developpe-couche-a-la-machine-chest-press': {
    folder: 'exercices',
    a: [...seat(), bar([-70, -200], [-70, -300], 11), bar([-70, -300], [30, -300], 11), bar([30, -300], [36, -190], 11), side({ ...sit, armN: { to: [34, -186], side: 1 } }), pivot([30, -300])],
    b: [...seat(), bar([-70, -200], [-70, -300], 11), bar([-70, -300], [30, -300], 11), bar([30, -300], [112, -204], 11), side({ ...sit, armN: { a: [84, 90] } }), pivot([30, -300])],
    zoom: ['a.handN', 'a.chest', 'b.handN', 'a.elbowN'],
  },
  'tirage-vertical-a-la-machine': {
    folder: 'exercices',
    a: [...seat(false), ...machineTop, bar([24, -372], [24, -330], 5), side({ ...sit, torso: -4, armN: { to: [22, -318], side: 1 } }), grip([4, -326], [42, -326]), ...thighPad],
    b: [...seat(false), ...machineTop, bar([24, -372], [28, -214], 5), side({ ...sit, torso: -12, armN: { to: [28, -206], side: 1 } }), grip([10, -214], [48, -214]), ...thighPad],
    zoom: ['a.kneeN', 'b.elbowN', 'b.chest', 'a.handN'],
  },
  'pulldown-a-la-machine': {
    folder: 'exercices',
    a: [...seat(false), ...machineTop, pivot([30, -372]), bar([30, -372], [26, -326], 11), side({ ...sit, torso: -4, armN: { to: [24, -318], side: 1 } }), ...thighPad],
    b: [...seat(false), ...machineTop, pivot([30, -372]), bar([30, -372], [40, -212], 11), side({ ...sit, torso: -14, bend: -6, armN: { to: [36, -200], side: 1 } }), ...thighPad],
    zoom: ['a.kneeN', 'b.elbowN', 'b.back', 'a.handN'],
  },
  'upper-back-a-la-machine-haut-du-dos': {
    folder: 'exercices',
    a: [...seat(false), bar([118, 0], [118, -250], 11), bar([118, -180], [40, -180], 11), pad([36, -210], [36, -150], 20), side({ ...sit, torso: 2, armN: { a: [88, 90] } }), grip([124, -226], [124, -188])],
    b: [...seat(false), bar([118, 0], [118, -250], 11), bar([118, -180], [40, -180], 11), pad([36, -210], [36, -150], 20), side({ ...sit, torso: 0, bend: -6, armN: { a: [-82, 84] } }), arrow([-78, -244], [-128, -244])],
    zoom: ['a.chest', 'a.handN', 'b.elbowN', 'b.shoulderN'],
  },
  'tractions-assistees-a-la-machine': {
    folder: 'exercices',
    a: [bar([-120, 0], [130, 0]), bar([120, 0], [120, -440]), bar([120, -440], [20, -440]), bar([120, -96], [-70, -96], 11), pad([-70, -108], [22, -108], 18), side({ hip: [0, -230], armN: { to: [18, -432], side: 1 }, legN: { a: [0, -90], foot: 180 }, legF: { a: [0, -90], foot: 180 } }), grip([-6, -440], [44, -440])],
    b: [bar([-120, 0], [130, 0]), bar([120, 0], [120, -440]), bar([120, -440], [20, -440]), bar([120, -96], [-70, -184], 11), pad([-70, -184], [22, -184], 18), side({ hip: [-14, -306], armN: { to: [34, -432], side: 1 }, legN: { a: [4, -90], foot: 180 }, legF: { a: [4, -90], foot: 180 } }), grip([10, -440], [58, -440]), arrow([-100, -230], [-100, -290])],
    zoom: ['a.kneeN', 'b.footN', 'b.head', 'a.handN'],
  },
  'dips-assistes-a-la-machine': {
    folder: 'exercices',
    a: [bar([-120, 0], [130, 0]), bar([110, 0], [110, -224]), bar([110, -224], [-20, -224], 11), bar([110, -90], [-70, -118], 11), pad([-70, -128], [22, -128], 18), side({ hip: [0, -250], torso: 4, armN: { to: [12, -234], side: 1 }, legN: { a: [0, -90], foot: 180 }, legF: { a: [0, -90], foot: 180 } })],
    b: [bar([-120, 0], [130, 0]), bar([110, 0], [110, -224]), bar([110, -224], [-20, -224], 11), bar([110, -90], [-70, -66], 11), pad([-76, -70], [16, -70], 18), side({ hip: [-10, -192], torso: 20, head: -14, armN: { to: [24, -234], side: 1 }, legN: { a: [0, -90], foot: 180 }, legF: { a: [0, -90], foot: 180 } })],
    zoom: ['a.kneeN', 'b.kneeN', 'b.elbowN', 'a.handN'],
  },

  // --- Échauffements ---
  'rotations-des-epaules': {
    a: [floor, front({ ...face, ...hang })],
    b: [floor, front({ ...face, ...hang, shrug: 12 }), turn([-74, -318], 24, 24, 60, -200), turn([74, -318], 24, 24, 120, 380)],
    zoom: ['b.shoulderL', 'a.handL', 'b.shoulderR', 'a.chest'],
  },
  'rotations-des-poignets-et-des-coudes': {
    a: [floor, side({ ...stand, armN: { a: [90, 90] } })],
    b: [floor, side({ ...stand, armN: { a: [82, 140] } }), turn([112, -342], 26, 26, 120, 380), turn([64, -286], 36, 36, 10, 170)],
    zoom: ['b.handN', 'b.elbowN', 'a.shoulderN', 'a.handN'],
  },
  'extensions-legeres-des-bras-au-dessus-de-la-tete': {
    a: [floor, side({ ...stand, armBehind: true, armN: { a: [172, 178], open: 1 } })],
    b: [floor, side({ ...stand, armBehind: true, armN: { a: [168, 312] } }), turn([-14, -372], 66, 66, 250, 200)],
    zoom: ['a.handN', 'b.elbowN', 'a.back', 'b.head'],
  },
  'rotations-des-poignets': {
    a: [floor, front({ ...face, ...atChest })],
    b: [floor, front({ ...face, ...atChest }), turn([0, -246], 30, 30, 130, 400)],
    zoom: [['a.handL', 2], ['b.handL', 1.8], 'b.elbowR', 'a.shoulderL'],
  },
  'flexions-legeres-des-coudes': {
    a: [floor, side({ ...stand, armN: { a: [0, 6] } })],
    b: [floor, side({ ...stand, armN: { a: [2, 148] } }), turn([14, -236], 62, 62, 50, -30)],
    zoom: ['a.handN', 'b.elbowN', 'b.handN', 'b.chest'],
  },
  'enroulements-du-buste-a-vide': {
    a: [floor, side({ ...stand, armN: { to: [8, -206], side: 1 } })],
    b: [floor, side({ hip: [-16, -192], torso: 62, bend: 26, head: 32, armN: { a: [8, 4] }, ...legs })],
    zoom: ['b.back', 'b.hip', 'a.back', 'b.kneeN'],
  },
  'montees-de-genoux': {
    a: [floor, side({ ...stand, armN: { a: [-8, 80] }, armF: { a: [12, 95] } })],
    b: [floor, side({ hip: [0, -200], armN: { a: [-38, 48] }, armF: { a: [42, 128] }, legN: { a: [92, 2], foot: 0 }, legF: { to: [0, -20], side: -1, foot: -8 } })],
    zoom: ['b.kneeN', 'b.handF', 'b.back', 'b.footF'],
  },
  'rotations-du-buste': {
    a: [floor, front({ ...face, ...atChest, legL: { a: [-10, -8] }, legR: { a: [10, 8] } })],
    b: [floor, front({ ...face, twist: 0.9, turn: 1.4, armL: { to: [12, -252], side: 1 }, armR: { to: [26, -250], side: -1 }, legL: { a: [-10, -8] }, legR: { a: [10, 8] } }), turn([4, -238], 84, 22, 160, 20)],
    zoom: ['b.hip', 'b.head', 'b.chest', 'a.back'],
  },
  'chat-vache-mobilite-du-dos': {
    a: [mat(-120, 170), fours(30, 30)],
    b: [mat(-120, 170), fours(-22, -34)],
    zoom: ['a.handN', 'a.back', 'b.back', 'b.head'],
  },
  'squats-a-vide': {
    a: [floor, side({ ...stand, armN: { a: [88, 90], open: 1 } })],
    b: [ground(-110, 130), side({ hip: [-62, -108], torso: 38, head: -28, armN: { a: [88, 88], open: 1 }, ...legs })],
    zoom: ['b.hip', 'b.kneeN', 'b.footN', 'b.chest'],
  },
  'fentes-avant-a-vide': {
    a: [floor, side({ ...stand, armN: { to: [8, -206], side: 1 } })],
    b: [ground(-150, 145), side({ hip: [0, -116], armN: { to: [8, -126], side: 1 }, legN: { to: [88, -18], side: -1 }, legF: { a: [-10, -110], foot: -78 } })],
    zoom: ['b.footN', 'b.chest', 'b.kneeN', 'b.kneeF'],
  },
  'montees-sur-pointes-de-pieds': {
    a: [ground(-70, 135), wall(135), side({ ...stand, armN: { to: [118, -286], side: 1, hand: 178, open: 1 } })],
    b: [ground(-70, 135), wall(135), side({ hip: [0, -216], armN: { to: [118, -292], side: 1, hand: 178, open: 1 }, legN: { to: [4, -40], side: -1, foot: -36 }, legF: { to: [-4, -40], side: -1, foot: -36 } }), arrow([-52, -30], [-52, -72])],
    zoom: ['b.footN', ['b.footF', 1.8], 'a.footN', 'b.back'],
  },
  'cercles-de-hanches': {
    a: [floor, front({ ...face, ...onHips, legL: { a: [-10, -8] }, legR: { a: [10, 8] } })],
    b: [floor, front({ hip: [22, -194], lean: -9, armL: { to: [-20, -204], side: 1 }, armR: { to: [60, -200], side: -1 }, legL: { to: [-45, -18] }, legR: { to: [47, -18] } }), turn([6, -178], 92, 24, 170, -160)],
    zoom: ['a.handL', 'b.hip', 'b.handR', 'a.chest'],
  },

  // --- Étirements : haut du corps ---
  'bras-tendu-contre-un-mur-buste-tourne-a-l-oppose': { ...armOnWall, zoom: ['a.handL', 'b.chest', 'b.shoulderL', 'a.shoulderL'] },
  'bras-tendu-paume-au-mur-buste-tourne-a-l-oppose': { ...armOnWall, zoom: ['a.handL', 'b.elbowL', 'b.chest', 'a.elbowL'] },
  'avant-bras-pose-sur-l-encadrement-d-une-porte-leger-pas-en-avant': {
    a: [ground(-80, 130), block(48, -384, 26, 390, '#d5dae2', 1), side({ ...stand, armN: { a: [90, 180], open: 1 }, armF: { a: [0, 4] } })],
    b: [ground(-60, 150), block(48, -384, 26, 390, '#d5dae2', 1), side({ hip: [66, -192], torso: 6, armN: { a: [-90, 180], short: 0.28, short2: 1, open: 1 }, armF: { a: [0, 4] }, legN: { to: [112, -18], side: -1 }, legF: { to: [28, -18], side: -1 } })],
    zoom: ['a.elbowN', 'b.footN', 'b.shoulderN', 'a.handN'],
  },
  'bras-tendus-mains-jointes-derriere-le-dos-tirees-vers-le-haut': {
    a: [floor, side({ ...stand, armN: { a: [-14, -12] } })],
    b: [ground(-130, 105), side({ ...stand, torso: -3, bend: -8, armN: { a: [-56, -54] } }), turn([0, -292], 142, 142, 112, 150)],
    zoom: ['a.handN', 'b.handN', 'b.chest', 'b.head'],
  },
  'bras-tendus-mains-jointes-derriere-le-dos-legerement-leves': {
    a: [floor, side({ ...stand, armN: { a: [-12, -10] } })],
    b: [ground(-110, 105), side({ ...stand, torso: -3, bend: -6, armN: { a: [-34, -32] } }), turn([0, -292], 146, 146, 104, 124)],
    zoom: ['a.handN', 'b.elbowN', 'b.handN', 'b.chest'],
  },
  'bras-tendus-devant-soi-dos-rond-mains-tirees-vers-l-avant-bas': {
    a: [ground(-80, 140), side({ ...stand, armN: { a: [90, 90] } })],
    b: [ground(-80, 160), side({ hip: [-10, -195], torso: 20, bend: 26, head: 30, armN: { a: [66, 68] }, ...legs })],
    zoom: ['b.back', 'b.handN', 'b.shoulderN', 'b.head'],
  },
  'a-quatre-pattes-dos-rond-puis-creux-etirement-du-chat': {
    a: [mat(-120, 170), fours(30, 30)],
    b: [mat(-120, 170), fours(-22, -34)],
    zoom: ['a.handN', 'a.back', 'b.back', 'b.kneeN'],
  },
  'suspension-passive-a-une-barre-corps-relache': {
    a: [bar([-95, 0], [95, 0], 8), bar([-95, 0], [-95, -430]), bar([95, 0], [95, -430]), bar([-95, -430], [95, -430], 9), front({ ...face, armL: { to: [-58, -420], side: -1 }, armR: { to: [58, -420], side: 1 }, over: 'LR' })],
    b: [bar([-95, 0], [95, 0], 8), bar([-95, 0], [-95, -430]), bar([95, 0], [95, -430]), bar([-95, -430], [95, -430], 9), front({ hip: [0, -200], shrug: 7, armL: { to: [-58, -420], side: -1 }, armR: { to: [58, -420], side: 1 }, legL: { a: [-4, 0], short: 1, short2: 0.55 }, legR: { a: [4, 0], short: 1, short2: 0.55 } })],
    zoom: ['a.handL', 'b.back', 'b.shoulderL', 'b.footR'],
  },
  'main-sur-la-tete-tirer-doucement-sur-le-cote': {
    a: [floor, front({ ...face, armL: { to: [12, -386], side: -1 }, armR: { a: [7, 4] } })],
    b: [floor, front({ ...face, tilt: -24, armL: { to: [-10, -382], side: -1 }, armR: { a: [7, 4] } }), arrow([64, -330], [64, -296])],
    zoom: ['b.head', 'b.shoulderR', 'b.neck', 'a.head'],
  },
  'tete-inclinee-bras-oppose-tenu-dans-le-dos': {
    a: [floor, front({ ...face, armL: { to: [-4, -210], side: 1 }, armR: { to: [6, -212], side: -1 }, over: '' })],
    b: [floor, front({ ...face, tilt: -24, armL: { to: [-8, -206], side: 1 }, armR: { to: [2, -206], side: -1 }, over: '' }), arrow([66, -330], [66, -296])],
    zoom: ['a.elbowR', 'b.shoulderR', 'b.head', 'a.head'],
  },
  'bras-tendu-devant-la-poitrine-tire-avec-l-autre-bras': {
    a: [floor, front({ ...face, armL: { a: [84, 90] }, armR: { a: [7, 4] }, over: 'LR' })],
    b: [floor, front({ ...face, armL: { a: [84, 92] }, armR: { to: [12, -300], side: -1 } })],
    zoom: ['a.handL', 'b.handR', 'b.shoulderL', 'a.elbowL'],
  },
  'bras-plie-derriere-la-tete-main-sur-le-coude-poussee-legere': { ...behindHead(-184), zoom: ['a.elbowL', 'b.handR', 'b.back', 'a.head'] },
  'coude-plie-main-dans-le-dos-poussee-legere-avec-l-autre-main': { ...behindHead(-192), zoom: ['a.elbowL', 'b.head', 'b.handR', 'a.shoulderL'] },
  'bras-tendu-paume-vers-le-haut-doigts-tires-vers-soi': { ...handStretch(8), zoom: [['a.handN', 2], ['b.handN', 2.2], 'b.elbowN', 'a.shoulderN'] },
  'bras-tendu-paume-vers-le-bas-doigts-tires-vers-soi': { ...handStretch(-12), zoom: [['a.handN', 2], ['b.handN', 2.2], 'b.shoulderN', 'a.elbowN'] },
  'bras-tendu-paume-vers-le-bas-poignet-flechi-vers-le-sol': { ...handStretch(0), zoom: ['a.elbowN', ['b.handN', 2.2], 'b.handF', 'a.shoulderN'] },

  // --- Étirements : tronc ---
  'allonge-sur-le-ventre-buste-releve-en-appui-sur-les-avant-bras-cobra': {
    a: [mat(-215, 200), side({ hip: [0, -28], torso: 84, head: -8, armN: { a: [68, 90], open: 1 }, legN: { a: [-88, -90], foot: 188 }, legF: { a: [-88, -90], foot: 188 } })],
    b: [mat(-215, 190), side({ hip: [0, -28], torso: 52, bend: -16, head: -48, armN: { a: [2, 89], open: 1 }, legN: { a: [-88, -90], foot: 188 }, legF: { a: [-88, -90], foot: 188 } })],
    zoom: ['b.elbowN', 'b.hip', 'b.chest', 'b.head'],
  },
  'debout-mains-dans-le-bas-du-dos-legere-extension-arriere': {
    a: [floor, side({ ...stand, armN: { to: [-24, -214], side: 1 } })],
    b: [floor, side({ hip: [16, -193], torso: -20, bend: -14, head: -6, armN: { to: [-22, -212], side: 1 }, ...legs })],
    zoom: ['a.handN', 'b.chest', 'b.kneeN', 'b.head'],
  },
  'debout-bras-leve-buste-incline-sur-le-cote': {
    a: [floor, front({ ...face, armL: { a: [-176, -180], open: 1 }, armR: { a: [8, 5] }, legL: { a: [-10, -8] }, legR: { a: [10, 8] } })],
    b: [ground(-95, 190), front({ ...face, lean: 36, tilt: 4, armL: { a: [-208, -224], open: 1 }, armR: { a: [2, -6], open: 1 }, legL: { a: [-10, -8] }, legR: { a: [10, 8] } }), turn([0, -196], 178, 205, 250, 292)],
    zoom: [['a.handL', 1.1], ['b.chest', 1], ['b.hip', 1.2], ['b.head', 1.1]],
  },
  'allonge-ramener-les-deux-genoux-vers-la-poitrine': {
    a: [mat(-190, 170), side({ ...supine, armN: { a: [84, 88], open: 1 }, legN: { to: [92, -18], side: -1 }, legF: { to: [92, -18], side: -1 } })],
    b: [mat(-190, 130), side({ ...supine, armN: { to: [8, -100], side: 1 }, legN: { a: [212, 100], foot: 40 }, legF: { a: [212, 100], foot: 40 } })],
    zoom: ['a.head', 'b.kneeN', 'b.back', 'b.chest'],
  },
  'allonge-genoux-plies-bascules-d-un-cote-bras-en-croix-torsion': {
    a: [block(-215, -165, 380, 330, '#8fc4e8', 10), rotate(front({ hip: [0, 0], armL: { a: [-90, -90], open: 1 }, armR: { a: [90, 90], open: 1 }, legL: { a: [-6, 0], short: 0.7, short2: 0.5 }, legR: { a: [6, 0], short: 0.7, short2: 0.5 } }), -90)],
    b: [block(-215, -165, 380, 330, '#8fc4e8', 10), rotate(front({ hip: [0, 0], turn: 1.6, armL: { a: [-90, -90], open: 1 }, armR: { a: [90, 90], open: 1 }, legL: { a: [-78, -4] }, legR: { a: [-66, -4] } }), -90)],
    zoom: ['a.shoulderL', 'b.kneeR', 'b.head', 'b.hip'],
  },
  'a-genoux-buste-pose-vers-l-avant-bras-tendus-posture-de-l-enfant': {
    a: [mat(-80, 170), side({ hip: [0, -56], armN: { to: [62, -72], side: 1, open: 1 }, legN: { a: [70, -92], foot: 180 }, legF: { a: [70, -92], foot: 180 } })],
    b: [mat(-80, 260), side({ hip: [0, -58], torso: 78, bend: 16, head: 26, armN: { to: [205, -14], side: -1, open: 1 }, legN: { a: [70, -92], foot: 180 }, legF: { a: [70, -92], foot: 180 } })],
    zoom: ['a.footN', 'b.handN', 'b.back', 'b.head'],
  },

  // --- Étirements : bas du corps ---
  'debout-talon-vers-la-fesse-genoux-joints': {
    a: [ground(-70, 140), wall(140), side({ ...stand, armN: { a: [0, 4] }, armF: { a: [90, 90], open: 1 } })],
    b: [ground(-70, 140), wall(140), side({ ...stand, armN: { to: [-50, -178], side: 1 }, armF: { a: [90, 90], open: 1 }, legN: { a: [-2, -143], foot: 125 } })],
    zoom: ['a.handF', 'b.footN', 'b.kneeN', 'a.hip'],
  },
  'allonge-sur-le-cote-meme-mouvement-utile-si-l-equilibre-est-difficile': {
    a: [block(-235, -75, 480, 150, '#8fc4e8', 10), rotate(side({ hip: [0, 0], armN: { a: [6, 4] }, armF: { a: [176, 178], open: 1 }, legN: { a: [2, 0], foot: -30 }, legF: { a: [-2, 0], foot: -30 } }), -90)],
    b: [block(-235, -75, 480, 150, '#8fc4e8', 10), rotate(side({ hip: [0, 0], armN: { to: [-50, 18], side: 1 }, armF: { a: [176, 178], open: 1 }, legN: { a: [-2, -143], foot: 125 }, legF: { a: [0, 0], foot: -30 } }), -90)],
    zoom: ['a.head', 'b.footN', 'b.kneeN', 'a.hip'],
  },
  'assis-jambe-tendue-buste-penche-vers-l-avant': {
    a: [mat(-60, 235), side({ hip: [0, -28], torso: -2, armN: { to: [50, -62], side: 1 }, legN: flat, legF: { a: [112, -58], short: 0.62 } })],
    b: [mat(-60, 235), side({ hip: [0, -28], torso: 48, head: -14, armN: { to: [172, -56], side: 1, open: 1 }, legN: flat, legF: { a: [112, -58], short: 0.62 } })],
    zoom: ['a.footN', 'b.back', 'b.handN', 'a.kneeN'],
  },
  'debout-jambe-posee-sur-un-support-bas-buste-penche-vers-l-avant': {
    a: [ground(-70, 190), pad([110, -52], [180, -52], 20), bar([125, -36], [125, 0], 10), bar([168, -36], [168, 0], 10), side({ ...stand, armN: { to: [8, -206], side: 1 }, legN: { to: [140, -82], side: -1, foot: 72 } })],
    b: [ground(-70, 190), pad([110, -52], [180, -52], 20), bar([125, -36], [125, 0], 10), bar([168, -36], [168, 0], 10), side({ hip: [-8, -192], torso: 50, head: -18, armN: { to: [82, -150], side: 1 }, legN: { to: [140, -82], side: -1, foot: 72 }, legF: { to: [-4, -18], side: -1 } })],
    zoom: ['a.footN', 'b.back', 'b.kneeF', 'b.kneeN'],
  },
  'allonge-jambe-tendue-vers-le-plafond-mains-derriere-la-cuisse': {
    a: [mat(-190, 235), side({ ...supine, armN: { a: [84, 88], open: 1 }, legN: flat, legF: flat })],
    b: [mat(-190, 235), side({ ...supine, armN: { to: [14, -92], side: 1 }, legN: { a: [176, 180], foot: 180 }, legF: flat })],
    zoom: ['a.head', 'b.footN', 'b.handN', 'b.footF'],
  },
  'assis-cheville-sur-le-genou-oppose-buste-penche-figure-4': {
    a: [block(-62, -108, 124, 16, '#c79a63'), bar([-50, -92], [-50, 0], 9, '#a97c48'), bar([50, -92], [50, 0], 9, '#a97c48'), front({ hip: [0, -130], armL: { to: [-66, -124], side: 1 }, armR: { to: [14, -108], side: -1 }, legR: { a: [22, 0], short: 0.3, short2: 1 }, legL: { a: [-76, 80], short: 0.72, short2: 0.95, foot: 10 } })],
    b: [block(-62, -108, 124, 16, '#c79a63'), bar([-50, -92], [-50, 0], 9, '#a97c48'), bar([50, -92], [50, 0], 9, '#a97c48'), front({ hip: [0, -130], drop: 0.34, armL: { to: [-66, -118], side: 1 }, armR: { to: [18, -106], side: -1 }, legR: { a: [22, 0], short: 0.3, short2: 1 }, legL: { a: [-76, 80], short: 0.72, short2: 0.95, foot: 10 } }), arrow([96, -262], [96, -212])],
    zoom: ['a.footL', 'b.chest', 'a.kneeL', 'b.hip'],
  },
  'allonge-sur-le-dos-genou-ramene-vers-l-epaule-opposee': {
    a: [mat(-190, 235), side({ ...supine, armN: { a: [84, 88], open: 1 }, legN: flat, legF: flat })],
    b: [mat(-190, 235), side({ ...supine, armN: { to: [-22, -104], side: 1 }, legN: { a: [206, 104], foot: 40 }, legF: flat })],
    zoom: ['a.head', 'b.kneeN', 'b.handN', 'b.footF'],
  },
  'jambe-avant-pliee-jambe-arriere-tendue-buste-penche-pigeon': {
    a: [mat(-225, 150), side({ hip: [0, -40], torso: 4, armN: { to: [66, -14], side: 1, hand: 90, open: 1 }, legN: { a: [80, -84], short: 0.95, short2: 0.6, foot: 180 }, legF: { a: [-82, -90], foot: 180 } })],
    b: [mat(-225, 200), side({ hip: [0, -40], torso: 62, head: -4, armN: { a: [16, 88], open: 1 }, legN: { a: [80, -84], short: 0.95, short2: 0.6, foot: 180 }, legF: { a: [-82, -90], foot: 180 } })],
    zoom: ['a.kneeN', 'a.kneeF', 'b.handN', 'b.back'],
  },
  'mains-au-mur-jambe-arriere-tendue-talon-au-sol': {
    a: [ground(-110, 152), wall(152), side({ hip: [0, -192], torso: 8, armN: { to: [136, -290], side: 1, hand: 178, open: 1 }, legN: { to: [-46, -18], side: -1 }, legF: { to: [52, -18], side: -1 } })],
    b: [ground(-110, 152), wall(152), side({ hip: [34, -180], torso: 10, armN: { to: [136, -280], side: 1, hand: 178, open: 1 }, legN: { to: [-50, -18], side: -1 }, legF: { to: [66, -18], side: -1 } })],
    zoom: ['a.handN', 'b.footN', 'b.kneeF', 'b.kneeN'],
  },
  'talon-dans-le-vide-sur-une-marche-poids-du-corps-vers-l-avant': {
    a: [ground(-90, 130), block(-2, -46, 130, 46, '#c9ced6', 2), bar([108, -46], [108, -240], 9), side({ hip: [-8, -242], armN: { to: [102, -250], side: 1 }, legN: { to: [-20, -64], side: -1 }, legF: { to: [-24, -64], side: -1 } })],
    b: [ground(-90, 130), block(-2, -46, 130, 46, '#c9ced6', 2), bar([108, -46], [108, -240], 9), side({ hip: [-8, -226], armN: { to: [102, -250], side: 1 }, legN: { to: [-20, -47], side: -1, foot: 28 }, legF: { to: [-24, -47], side: -1, foot: 28 } }), arrow([-66, -80], [-66, -36])],
    zoom: [['a.footN', 1.8], ['b.footN', 1.8], 'a.handN', 'b.kneeN'],
  },
  'assis-plantes-de-pieds-jointes-genoux-pousses-vers-le-sol-papillon': {
    a: [mat(-145, 145), front({ hip: [0, -28], armL: { to: [-18, -36], side: 1 }, armR: { to: [18, -36], side: -1 }, legL: { a: [-118, 62] }, legR: { a: [118, -62] } })],
    b: [mat(-145, 145), front({ hip: [0, -28], armL: { to: [-24, -36], side: 1 }, armR: { to: [24, -36], side: -1 }, legL: { a: [-94, 84] }, legR: { a: [94, -84] } }), arrow([-120, -84], [-120, -56]), arrow([120, -84], [120, -56])],
    zoom: ['a.footL', 'a.chest', 'b.kneeL', 'b.kneeR'],
  },
  'fente-laterale-poids-sur-une-jambe': {
    a: [ground(-130, 130), front({ hip: [0, -182], ...{ armL: { to: [-40, -190], side: 1 }, armR: { to: [40, -190], side: -1 } }, legL: { to: [-98, -20] }, legR: { to: [98, -20] } })],
    b: [ground(-130, 130), front({ hip: [-66, -120], lean: 6, armL: { to: [-106, -126], side: 1 }, armR: { to: [-24, -124], side: -1 }, legL: { to: [-98, -20], side: 1 }, legR: { to: [98, -20], side: -1 } })],
    zoom: ['a.footL', 'b.kneeL', 'b.chest', 'b.kneeR'],
  },
  'debout-une-jambe-croisee-devant-l-autre-buste-penche-sur-le-cote': {
    a: [floor, front({ ...face, ...onHips, legL: { to: [22, -18] }, legR: { to: [-22, -18] } })],
    b: [ground(-95, 125), front({ hip: [-20, -194], lean: 20, tilt: 6, armL: { a: [-192, -232], open: 1 }, armR: { to: [28, -190], side: -1 }, legL: { to: [22, -18] }, legR: { to: [-22, -18] } }), arrow([-52, -190], [-86, -190])],
    zoom: ['a.footL', 'b.hip', 'b.chest', 'a.kneeR'],
  },
}
