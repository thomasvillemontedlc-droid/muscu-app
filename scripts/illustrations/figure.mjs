// Personnage articulé et accessoires, en SVG. Repère : sol à y = 0, y
// négatif vers le haut. Chaque fonction renvoie { svg, box, joints } ; `box`
// sert au cadrage automatique, `joints` aux cercles de zoom.
const INK = '#1a1d26'
const SKIN = '#f6c9a0'
const SKIN_FAR = '#e3ae82'
const SKIN_SHADE = '#e0a273'
const NAVY = '#1b3f86'
const NAVY_DARK = '#142f66'
const SHORTS = '#2c2d31'
const SHORTS_FAR = '#1f2023'
const HAIR = '#4a2f22'
const STEEL = '#9aa1ac'
const LINE = 3

export const LENGTH = { torso: 112, thigh: 94, shin: 88, upper: 62, fore: 60 }

const rad = (d) => (d * Math.PI) / 180
const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k]
const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
// Direction d'un membre : 0 = vers le bas, 90 = vers la droite, 180 = vers le haut.
const dir = (d) => [Math.sin(rad(d)), Math.cos(rad(d))]
const angleOf = (p, q) => (Math.atan2(q[0] - p[0], q[1] - p[1]) * 180) / Math.PI
const f = (n) => Math.round(n * 10) / 10

// Contour de deux cercles reliés par leurs tangentes (membre effilé).
function taper(p, q, r1, r2) {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1])
  if (d <= Math.abs(r1 - r2) + 0.01) {
    const [c, r] = r1 > r2 ? [p, r1] : [q, r2]
    return `M${f(c[0] - r)} ${f(c[1])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`
  }
  const base = Math.atan2(q[1] - p[1], q[0] - p[0])
  const off = Math.acos((r1 - r2) / d)
  const at = (c, r, a) => `${f(c[0] + r * Math.cos(a))} ${f(c[1] + r * Math.sin(a))}`
  return `M${at(p, r1, base + off)}A${r1} ${r1} 0 ${off < Math.PI / 2 ? 1 : 0} 1 ${at(p, r1, base - off)}L${at(q, r2, base - off)}A${r2} ${r2} 0 ${off < Math.PI / 2 ? 0 : 1} 1 ${at(q, r2, base + off)}z`
}

// Plusieurs formes soudées : contour commun, sans trait aux articulations.
function weld(paths, fill, extra = '') {
  const d = paths.join('')
  return `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${LINE * 2}" stroke-linejoin="round"/><path d="${d}" fill="${fill}"/>${extra}`
}

// Articulation intermédiaire : par angles, ou en visant un point (side = ±1
// choisit de quel côté plie le coude ou le genou).
function solve(origin, spec, l1, l2) {
  if (spec.a) {
    const mid = add(origin, dir(spec.a[0]), l1 * (spec.short ?? 1))
    return [mid, add(mid, dir(spec.a[1]), l2 * (spec.short2 ?? spec.short ?? 1))]
  }
  const [tx, ty] = spec.to
  const dx = tx - origin[0]
  const dy = ty - origin[1]
  const d = Math.max(Math.abs(l1 - l2) + 0.5, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5))
  const base = Math.atan2(dy, dx)
  const bend = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)) * (spec.side ?? 1)
  const mid = [origin[0] + l1 * Math.cos(base + bend), origin[1] + l1 * Math.sin(base + bend)]
  return [mid, [origin[0] + d * Math.cos(base), origin[1] + d * Math.sin(base)]]
}

function arm(shoulder, spec, far, name, joints) {
  const [elbow, wrist] = solve(shoulder, spec, LENGTH.upper, LENGTH.fore)
  const handDir = spec.hand ?? angleOf(elbow, wrist)
  const tip = add(wrist, dir(handDir), spec.open ? 19 : 10)
  Object.assign(joints, { [`shoulder${name}`]: shoulder, [`elbow${name}`]: elbow, [`hand${name}`]: tip })
  const skin = far ? SKIN_FAR : SKIN
  const shapes = [
    taper(shoulder, mix(shoulder, elbow, 0.45), 17, 15),
    taper(mix(shoulder, elbow, 0.45), elbow, 15, 11.5),
    taper(elbow, mix(elbow, wrist, 0.3), 11.5, 12.5),
    taper(mix(elbow, wrist, 0.3), wrist, 12.5, 7.5),
    spec.open ? taper(wrist, tip, 8, 5) : taper(wrist, tip, 8, 10.5),
  ]
  const shade = far
    ? ''
    : `<path d="${taper(add(mix(shoulder, elbow, 0.35), dir(angleOf(shoulder, elbow) - 90), 8), add(mix(shoulder, elbow, 0.85), dir(angleOf(shoulder, elbow) - 90), 7), 3, 1.5)}" fill="${SKIN_SHADE}" opacity="0.55"/><path d="${taper(add(mix(elbow, wrist, 0.15), dir(angleOf(elbow, wrist) - 90), 7), add(mix(elbow, wrist, 0.75), dir(angleOf(elbow, wrist) - 90), 4), 3, 1)}" fill="${SKIN_SHADE}" opacity="0.55"/>`
  return weld(shapes, skin, shade)
}

function shoeSide(ankle, angle, mirror, far) {
  const main = far ? NAVY_DARK : NAVY
  return `<g transform="translate(${f(ankle[0])} ${f(ankle[1])}) rotate(${f(-angle)}) scale(${mirror ? -1 : 1} 1)" stroke="${INK}" stroke-width="${LINE}" stroke-linejoin="round"><path d="M-10 -12L10 -12L11 -3L-11 -3z" fill="#fff"/><path d="M-13 -5C-17 4 -16 9 -14 12L42 12C44 5 36 1 27 -1C20 -3 15 -7 11 -7z" fill="${main}"/><path d="M-15 11L43 11C44 16 41 18 37 18L-11 18C-15 18 -16 15 -15 11z" fill="#fff"/><path d="M14 -3l5 6M20 -1l5 6" stroke="#fff" stroke-width="2.5" fill="none"/></g>`
}

function shoeFront(ankle, far) {
  const main = far ? NAVY_DARK : NAVY
  return `<g transform="translate(${f(ankle[0])} ${f(ankle[1])})" stroke="${INK}" stroke-width="${LINE}" stroke-linejoin="round"><path d="M-9 -12L9 -12L10 -3L-10 -3z" fill="#fff"/><path d="M-12 -4C-17 4 -17 10 -16 14L16 14C17 10 17 4 12 -4z" fill="${main}"/><path d="M-17 13L17 13C18 18 15 20 12 20L-12 20C-15 20 -18 18 -17 13z" fill="#fff"/><path d="M-5 1h10M-6 6h12" stroke="#fff" stroke-width="2.5"/></g>`
}

function leg(hip, spec, far, name, joints, view) {
  const [knee, ankle] = solve(hip, spec, LENGTH.thigh, LENGTH.shin)
  Object.assign(joints, { [`knee${name}`]: knee, [`foot${name}`]: ankle })
  const thighDir = angleOf(hip, knee)
  const shinDir = angleOf(knee, ankle)
  // Mollet bombé à l'arrière (profil) ou des deux côtés (face).
  const back = view === 'side' ? add([0, 0], dir(shinDir - 90), 4) : [0, 0]
  const skin = far ? SKIN_FAR : SKIN
  const calf = add(mix(knee, ankle, 0.3), back)
  const bare = weld(
    [
      taper(mix(hip, knee, 0.4), knee, 21, 15.5),
      taper(knee, calf, 15.5, 15.5),
      taper(calf, ankle, 15.5, 8.5),
    ],
    skin,
    far ? '' : `<path d="${taper(add(mix(knee, ankle, 0.12), dir(shinDir - 90), 10), add(mix(knee, ankle, 0.6), dir(shinDir - 90), 9), 3.5, 1)}" fill="${SKIN_SHADE}" opacity="0.55"/>`,
  )
  const hem = mix(hip, knee, 0.58)
  const cloth = weld([taper(hip, hem, view === 'side' ? 26 : 23, 23)], far ? SHORTS_FAR : SHORTS)
  const footAngle = spec.foot ?? 0
  const shoe =
    view === 'side' || spec.foot != null
      ? shoeSide(ankle, footAngle, spec.mirror, far)
      : shoeFront(ankle, far)
  return { bare: shoe + bare, cloth, thighDir }
}

function headSide(neck, angle) {
  // Origine : base du crâne ; profil tourné vers la droite.
  return `<g transform="translate(${f(neck[0])} ${f(neck[1])}) rotate(${f(angle)})" stroke-linejoin="round" stroke-linecap="round"><path d="M-13 -8C-22 -20 -20 -48 0 -52C16 -54 26 -44 26 -34L27 -29L33 -19C34 -17 32 -16 29 -16L30 -12L28 -10L29 -6C28 0 22 2 15 0L6 -3L4 4L-13 4z" fill="${SKIN}" stroke="${INK}" stroke-width="${LINE}"/><path d="M-14 -10C-26 -22 -25 -50 -8 -57C8 -65 30 -57 31 -44C30 -39 27 -38 25 -38C16 -42 10 -42 5 -40C5 -34 3 -30 0 -28C-6 -34 -12 -28 -8 -20C-9 -14 -11 -11 -14 -10z" fill="${HAIR}" stroke="${INK}" stroke-width="${LINE}"/><path d="M-3 -28C-10 -31 -12 -20 -5 -17C-1 -16 1 -22 -3 -28z" fill="${SKIN}" stroke="${INK}" stroke-width="2"/><path d="M17 -34L26 -35" stroke="${HAIR}" stroke-width="3.5"/><path d="M21 -29v5" stroke="${INK}" stroke-width="4"/><path d="M22 -10L29 -10" stroke="${INK}" stroke-width="2"/></g>`
}

function headFront(neck, tilt, turn = 0) {
  const t = turn * 7
  return `<g transform="translate(${f(neck[0])} ${f(neck[1])}) rotate(${f(tilt)})" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="-23" cy="-25" rx="5" ry="8" fill="${SKIN}" stroke="${INK}" stroke-width="${LINE}"/><ellipse cx="23" cy="-25" rx="5" ry="8" fill="${SKIN}" stroke="${INK}" stroke-width="${LINE}"/><path d="M-22 -38C-23 -14 -16 1 0 3C16 1 23 -14 22 -38C20 -56 -20 -56 -22 -38z" fill="${SKIN}" stroke="${INK}" stroke-width="${LINE}"/><path d="M-24 -28C-30 -50 -18 -64 2 -63C22 -63 29 -48 24 -28C21 -36 20 -40 17 -43C6 -40 -8 -41 -15 -45C-20 -41 -21 -35 -24 -28z" fill="${HAIR}" stroke="${INK}" stroke-width="${LINE}"/><g transform="translate(${t} 0)"><path d="M-14 -33L-5 -33M5 -33L14 -33" stroke="${HAIR}" stroke-width="3.5"/><path d="M-9 -27v4M9 -27v4" stroke="${INK}" stroke-width="4.5"/><path d="M0 -24L-2 -16L2 -15" fill="none" stroke="${SKIN_SHADE}" stroke-width="2.5"/><path d="M-6 -7Q0 -4 6 -7" fill="none" stroke="${INK}" stroke-width="2.5"/></g></g>`
}

function boxOf(joints, margin = 28) {
  const points = Object.values(joints)
  const xs = points.map((p) => p[0])
  const ys = points.map((p) => p[1])
  return [Math.min(...xs) - margin, Math.min(...ys) - margin, Math.max(...xs) + margin, Math.max(...ys) + margin]
}

/**
 * Vu de profil, tourné vers la droite.
 * hip [x, y] ; torso : inclinaison (0 droit, 90 couché sur le ventre, -90 sur
 * le dos) ; bend : arrondi du dos (+ rond, - creux) ; head : inclinaison de
 * la tête par rapport au buste ; armN/armF, legN/legF : membres proche et
 * lointain, { a: [angle, angle] } ou { to: [x, y], side }.
 */
export function side({ hip, torso = 0, bend = 0, head = 0, armN, armF, legN, legF, armBehind = false }) {
  const joints = { hip }
  const up = [Math.sin(rad(torso)), -Math.cos(rad(torso))]
  const back = [-Math.cos(rad(torso)), -Math.sin(rad(torso))]
  const top = add(hip, up, LENGTH.torso)
  const control = add(mix(hip, top, 0.55), back, bend)
  const spine = (t) => mix(mix(hip, control, t), mix(control, top, t), t)
  const radius = (t) => (t < 0.35 ? 25 - t * 8 : t < 0.75 ? 22.2 + (t - 0.35) * 14 : 27.8 - (t - 0.75) * 34)
  const slice = (from, to) => {
    const out = []
    for (let i = 0; i < 10; i += 1) {
      const a = from + ((to - from) * i) / 10
      const b = from + ((to - from) * (i + 1)) / 10
      out.push(taper(spine(a), spine(b), radius(a), radius(b)))
    }
    return out
  }
  const shoulder = spine(0.86)
  const slope = angleOf(spine(0.9), spine(1))
  const headAngle = 180 - slope + head
  const neckTop = add(spine(0.97), [Math.sin(rad(headAngle)), -Math.cos(rad(headAngle))], 26)
  Object.assign(joints, {
    chest: spine(0.7),
    back: spine(0.5),
    neck: neckTop,
    head: add(neckTop, [Math.sin(rad(headAngle)), -Math.cos(rad(headAngle))], 30),
  })
  const legFar = leg(hip, legF ?? legN, true, 'F', joints, 'side')
  const legNear = leg(hip, legN, false, 'N', joints, 'side')
  const far = arm(shoulder, armF ?? armN, true, 'F', joints)
  const near = arm(shoulder, armN, false, 'N', joints)
  const torsoSvg = weld(slice(0, 0.93), NAVY) + `<path d="${slice(0, 0.12).join('')}" fill="${SHORTS}"/>`
  const neck = weld([taper(spine(0.92), neckTop, 14, 12)], SKIN)
  const svg = [
    far,
    legFar.bare,
    legFar.cloth,
    armBehind ? near : '',
    neck,
    headSide(neckTop, headAngle),
    torsoSvg,
    legNear.bare,
    legNear.cloth,
    `<path d="${taper(hip, spine(0.1), 24, 23)}" fill="${SHORTS}"/>`,
    armBehind ? '' : near,
  ].join('')
  return { svg, box: boxOf(joints, 34), joints }
}

/**
 * Vu de face. L et R : gauche et droite DE L'IMAGE. lean : inclinaison du
 * buste vers la droite ; shrug : épaules montées ; twist (-1 à 1) : buste
 * tourné ; over : bras dessinés devant la tête et le buste ('L', 'R', 'LR').
 */
export function front({ hip, lean = 0, shrug = 0, twist = 0, tilt = 0, turn = 0, armL, armR, legL, legR, over = 'LR', drop = 0 }) {
  const joints = { hip }
  const up = [Math.sin(rad(lean)), -Math.cos(rad(lean))]
  const across = [Math.cos(rad(lean)), Math.sin(rad(lean))]
  const at = (h, w) => add(add(hip, up, h), across, w)
  const half = 42 * (1 - Math.abs(twist) * 0.38)
  const shift = twist * 8
  const height = LENGTH.torso * (1 - drop)
  const sL = add(at(height * 0.88, -half + shift), up, shrug)
  const sR = add(at(height * 0.88, half + shift), up, shrug)
  const p = (point) => `${f(point[0])} ${f(point[1])}`
  const neckBase = at(height * 0.98, shift)
  const neckTop = add(neckBase, [Math.sin(rad(lean + tilt * 0.5)), -Math.cos(rad(lean + tilt * 0.5))], 20)
  Object.assign(joints, {
    chest: at(height * 0.7, shift),
    back: at(height * 0.4, 0),
    neck: neckTop,
    head: add(neckTop, [Math.sin(rad(lean + tilt)), -Math.cos(rad(lean + tilt))], 30),
  })
  const legs = [
    leg(at(0, -17), legL, false, 'L', joints, 'front'),
    leg(at(0, 17), legR, false, 'R', joints, 'front'),
  ]
  const armSvgL = arm(sL, armL, false, 'L', joints)
  const armSvgR = arm(sR, armR, false, 'R', joints)
  const body = `<path d="M${p(at(-6, -34))}C${p(at(height * 0.3, -29))} ${p(at(height * 0.45, -30))} ${p(at(height * 0.66, -half + 2 + shift))}L${p(at(height * 0.98, -half * 0.52 + shift))}Q${p(at(height * 0.74, shift))} ${p(at(height * 0.98, half * 0.52 + shift))}L${p(at(height * 0.66, half - 2 + shift))}C${p(at(height * 0.45, 30))} ${p(at(height * 0.3, 29))} ${p(at(-6, 34))}z" fill="${NAVY}" stroke="${INK}" stroke-width="${LINE}" stroke-linejoin="round"/>`
  const trapeze = weld([taper(add(sL, across, 4), neckBase, 13, 15), taper(neckBase, add(sR, across, -4), 15, 13), taper(neckBase, neckTop, 14, 13), taper(neckBase, at(height * 0.8, shift), 15, 14)], SKIN)
  const shorts = `<path d="M${p(at(12, -33))}L${p(at(12, 33))}L${p(at(-18, 38))}L${p(at(-24, 0))}L${p(at(-18, -38))}z" fill="${SHORTS}"/><path d="M${p(at(12, -32))}L${p(at(12, 32))}" stroke="${INK}" stroke-width="${LINE}"/>`
  const svg = [
    over.includes('L') ? '' : armSvgL,
    over.includes('R') ? '' : armSvgR,
    ...legs.map((l) => l.bare),
    ...legs.map((l) => l.cloth),
    trapeze,
    body,
    shorts,
    headFront(neckTop, lean + tilt, turn),
    over.includes('L') ? armSvgL : '',
    over.includes('R') ? armSvgR : '',
  ].join('')
  return { svg, box: boxOf(joints, 34), joints }
}

// --- Accessoires ---------------------------------------------------------
const prop = (svg, x1, y1, x2, y2) => ({ svg, box: [Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2)], joints: {} })

export function bar(p, q, width = 14, color = STEEL) {
  return prop(
    `<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="${INK}" stroke-width="${width + LINE * 2}" stroke-linecap="round"/><path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`,
    ...p, ...q,
  )
}
export const pad = (p, q, width = 22) => bar(p, q, width, NAVY)
export const grip = (p, q) => bar(p, q, 8, '#33363f')
export const roller = ([x, y], r = 17) =>
  prop(`<circle cx="${x}" cy="${y}" r="${r}" fill="${NAVY}" stroke="${INK}" stroke-width="${LINE}"/><circle cx="${x}" cy="${y}" r="${r * 0.38}" fill="${STEEL}" stroke="${INK}" stroke-width="2"/>`, x - r, y - r, x + r, y + r)
export const plate = ([x, y], r = 28) =>
  prop(`<circle cx="${x}" cy="${y}" r="${r}" fill="#3a3f4a" stroke="${INK}" stroke-width="${LINE}"/><circle cx="${x}" cy="${y}" r="${r * 0.68}" fill="none" stroke="#5d6471" stroke-width="3"/><circle cx="${x}" cy="${y}" r="6" fill="#c9ced6" stroke="${INK}" stroke-width="2"/>`, x - r, y - r, x + r, y + r)
export const pivot = ([x, y]) => prop(`<circle cx="${x}" cy="${y}" r="9" fill="#c9ced6" stroke="${INK}" stroke-width="${LINE}"/>`, x - 9, y - 9, x + 9, y + 9)
export const block = (x, y, w, h, color = STEEL, radius = 4) =>
  prop(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${color}" stroke="${INK}" stroke-width="${LINE}"/>`, x, y, x + w, y + h)
export const mat = (x1, x2, y = 0) => block(x1, y, x2 - x1, 9, '#8fc4e8', 4)
export const wall = (x, height = 330, width = 18) => block(x, -height, width, height + 6, '#d5dae2', 1)
export const ground = (x1, x2) => prop(`<path d="M${x1} 6H${x2}" stroke="#b9c0cb" stroke-width="4" stroke-linecap="round"/>`, x1, 0, x2, 8)
export function stack(x, height = 230) {
  const plates = Array.from({ length: 8 }, (_, i) => `<rect x="${x + 7}" y="${-22 - i * 15}" width="34" height="13" rx="2" fill="${i > 4 ? '#6c737f' : '#4c525d'}" stroke="${INK}" stroke-width="2"/>`).join('')
  return prop(`<rect x="${x}" y="${-height}" width="48" height="${height + 4}" rx="5" fill="#eef1f5" stroke="${INK}" stroke-width="${LINE}"/><path d="M${x + 24} ${-height + 8}V-125" stroke="${INK}" stroke-width="3"/>${plates}`, x, -height, x + 48, 4)
}
// Flèche courbe (mouvement) : arc de centre c, de l'angle a1 à a2 (0 = droite, sens horaire).
export function turn(c, rx, ry, a1, a2) {
  const at = (a) => [c[0] + rx * Math.cos(rad(a)), c[1] + ry * Math.sin(rad(a))]
  const [p, q] = [at(a1), at(a2)]
  const cw = a2 > a1
  const before = at(a2 + (cw ? -14 : 14))
  const h = Math.atan2(q[1] - before[1], q[0] - before[0])
  const tip = (da, l) => `${f(q[0] + l * Math.cos(h + da))} ${f(q[1] + l * Math.sin(h + da))}`
  return prop(
    `<path d="M${f(p[0])} ${f(p[1])}A${rx} ${ry} 0 ${Math.abs(a2 - a1) > 180 ? 1 : 0} ${cw ? 1 : 0} ${f(q[0])} ${f(q[1])}" fill="none" stroke="#2f86e6" stroke-width="7" stroke-linecap="round"/><path d="M${tip(0, 15)}L${tip(2.1, 13)}L${tip(-2.1, 13)}z" fill="#2f86e6" stroke="#2f86e6" stroke-width="3" stroke-linejoin="round"/>`,
    c[0] - rx, c[1] - ry, c[0] + rx, c[1] + ry,
  )
}
export const arrow = (p, q) => {
  const h = Math.atan2(q[1] - p[1], q[0] - p[0])
  const tip = (da, l) => `${f(q[0] + l * Math.cos(h + da))} ${f(q[1] + l * Math.sin(h + da))}`
  return prop(`<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="#2f86e6" stroke-width="7" stroke-linecap="round"/><path d="M${tip(0, 16)}L${tip(2.1, 13)}L${tip(-2.1, 13)}z" fill="#2f86e6" stroke="#2f86e6" stroke-width="3" stroke-linejoin="round"/>`, ...p, ...q)
}
// Pivote un élément entier (ex. personnage vu de dessus, allongé).
export function rotate(item, angle) {
  const spin = ([x, y]) => [x * Math.cos(rad(angle)) - y * Math.sin(rad(angle)), x * Math.sin(rad(angle)) + y * Math.cos(rad(angle))]
  const joints = Object.fromEntries(Object.entries(item.joints).map(([k, v]) => [k, spin(v)]))
  return { svg: `<g transform="rotate(${angle})">${item.svg}</g>`, box: boxOf(joints, 34), joints }
}
