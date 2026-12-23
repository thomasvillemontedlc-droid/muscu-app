// Met deux scènes en page comme les fiches d'exercices : titre, départ,
// flèche, arrivée, et 4 conseils illustrés par un zoom sur la scène.
const NAVY = '#12306b'
const FONT = 'font-family="Inter, sans-serif"'
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

function merge(items) {
  const box = items.reduce(
    (b, { box: c }) => [Math.min(b[0], c[0]), Math.min(b[1], c[1]), Math.max(b[2], c[2]), Math.max(b[3], c[3])],
    [Infinity, Infinity, -Infinity, -Infinity],
  )
  return { svg: items.map((i) => i.svg).join(''), box, joints: Object.assign({}, ...items.map((i) => i.joints)) }
}

function pill(cx, cy, text, size, height) {
  const width = text.length * size * 0.56 + height
  return `<rect x="${cx - width / 2}" y="${cy - height / 2}" width="${width}" height="${height}" rx="${height / 2}" fill="${NAVY}"/><text x="${cx}" y="${cy + size * 0.36}" ${FONT} font-size="${size}" font-weight="700" fill="#fff" text-anchor="middle">${esc(text)}</text>`
}

function wrap(text, max) {
  const lines = ['']
  for (const word of text.split(' ')) {
    if (lines.at(-1) && (lines.at(-1) + ' ' + word).length > max) lines.push(word)
    else lines[lines.length - 1] = (lines.at(-1) + ' ' + word).trim()
  }
  return lines
}

export function sheet({ title, labels, tips, a, b, zoom }) {
  const scenes = { a: merge(a), b: merge(b) }
  const area = { width: 610, height: 385, bottom: 500 }
  const size = (s) => [s.box[2] - s.box[0], s.box[3] - s.box[1]]
  const scale = Math.min(1.45, ...Object.values(scenes).flatMap((s) => [area.width / size(s)[0], area.height / size(s)[1]]))
  const place = (s, cx) => `<g transform="translate(${cx - ((s.box[0] + s.box[2]) / 2) * scale} ${area.bottom - s.box[3] * scale}) scale(${scale})">${s.svg}</g>`

  const circles = tips.map((tip, i) => {
    const cx = 201 + i * 378
    const cy = 730
    const [ref, factor = 1.4] = [].concat(zoom[i])
    const [key, joint] = ref.split('.')
    const point = scenes[key].joints[joint]
    if (!point) throw new Error(`${title} : articulation inconnue ${ref}`)
    const titleLines = wrap(tip.title, 20)
    const textLines = wrap(tip.text, 29)
    const y = 892
    return `<clipPath id="c${i}"><circle cx="${cx}" cy="${cy}" r="116"/></clipPath><circle cx="${cx}" cy="${cy}" r="116" fill="#fff"/><g clip-path="url(#c${i})"><g transform="translate(${cx} ${cy}) scale(${factor}) translate(${-point[0]} ${-point[1]})">${scenes[key].svg}</g></g><circle cx="${cx}" cy="${cy}" r="116" fill="none" stroke="${NAVY}" stroke-width="4"/><circle cx="${cx - 94}" cy="${cy - 88}" r="31" fill="${NAVY}"/><text x="${cx - 94}" y="${cy - 76}" ${FONT} font-size="34" font-weight="700" fill="#fff" text-anchor="middle">${i + 1}</text>${titleLines.map((l, n) => `<text x="${cx}" y="${y + n * 36}" ${FONT} font-size="32" font-weight="700" fill="${NAVY}" text-anchor="middle">${esc(l)}</text>`).join('')}${textLines.map((l, n) => `<text x="${cx}" y="${y + titleLines.length * 36 + 4 + n * 31}" ${FONT} font-size="25" fill="#2b2f38" text-anchor="middle">${esc(l)}</text>`).join('')}`
  })

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1024" viewBox="0 0 1536 1024"><rect width="1536" height="1024" fill="#fff"/>${pill(768, 62, title, Math.min(52, 1900 / title.length), 82)}${place(scenes.a, 370)}${place(scenes.b, 1166)}<path d="M718 290h64v-24l42 38l-42 38v-24h-64z" fill="#2f86e6"/>${pill(370, 554, labels[0], 34, 58)}${pill(1166, 554, labels[1], 34, 58)}${circles.join('')}</svg>`
}
