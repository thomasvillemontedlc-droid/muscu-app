// Dessine en vectoriel les mouvements décrits dans scenes.mjs, avec les
// titres et conseils de images-mouvements.md (scenes-catalogue.mjs porte
// les siens), et les écrit en WebP dans
// public/. N'écrase jamais une image existante, sauf avec --force.
//   node scripts/illustrations/dessiner.mjs [--force] [slug...]
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { SCENES } from './scenes.mjs'
import { CATALOGUE } from './scenes-catalogue.mjs'
import { sheet } from './sheet.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')
const args = process.argv.slice(2)
const force = args.includes('--force')
const only = args.filter((a) => !a.startsWith('--'))
const outDir = process.env.OUT_DIR

const doc = readFileSync(join(root, 'images-mouvements.md'), 'utf8')
const texts = {}
for (const section of doc.split(/^### /m).slice(1)) {
  const slug = section.match(/Fichier : `(.*?)\.\w+`/)?.[1]
  const prompt = section.match(/```\n([\s\S]*?)\n```/)?.[1]
  if (!slug || !prompt) continue
  const labels = prompt.match(/étiquette bleu marine « (.*?) » ; sous celui de droite, « (.*?) »/)
  texts[slug] = {
    title: prompt.match(/titre en blanc : « (.*?) »/)[1],
    labels: [labels[1], labels[2]],
    tips: [...prompt.matchAll(/\d\. « (.*?) » : « (.*?) »/g)].map((m) => ({ title: m[1], text: m[2] })),
  }
}

for (const [slug, { folder = 'mouvements', text = texts[slug], ...scene }] of Object.entries({ ...SCENES, ...CATALOGUE })) {
  if (only.length && !only.includes(slug)) continue
  const target = outDir ? join(outDir, `${slug}.webp`) : join(root, 'public', folder, `${slug}.webp`)
  if (existsSync(target) && !force) continue
  if (!text) throw new Error(`Textes introuvables pour ${slug}`)
  await sharp(Buffer.from(sheet({ ...text, ...scene }))).webp({ quality: 86 }).toFile(target)
  console.log(slug)
}
