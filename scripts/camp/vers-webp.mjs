// Convertit les rendus de render.py en webp dans public/camp/.
//   node scripts/camp/vers-webp.mjs <dossier des png>
import { mkdir, readdir } from 'node:fs/promises'
import { basename, join } from 'node:path'
import sharp from 'sharp'

const [dir] = process.argv.slice(2)
const out = 'public/camp'
await mkdir(out, { recursive: true })
const files = (await readdir(dir)).filter((f) => f.endsWith('.png'))
await Promise.all(
  files.map((f) => sharp(join(dir, f)).webp({ quality: 82, alphaQuality: 90 }).toFile(join(out, `${basename(f, '.png')}.webp`))),
)
console.log(`${files.length} images dans ${out}`)
