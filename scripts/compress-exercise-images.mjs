// Compresse automatiquement les illustrations d'exercice : toute image
// raster (.png/.jpg/.jpeg) déposée dans public/exercices/ ou
// public/mouvements/ (échauffements et étirements) est convertie en
// .webp puis supprimée. Un .webp du même nom est remplacé : un fichier
// déposé est toujours la version la plus récente (c'est ainsi qu'on remplace
// un dessin provisoire). Lancé
// automatiquement avant `npm run dev` et `npm run build` (voir les scripts
// "predev"/"prebuild" dans package.json) : rien à faire manuellement en
// déposant de nouveaux fichiers. Les .svg ne sont pas concernés (déjà
// vectoriels, pas de gain à les rastériser).
import { readdir, unlink } from 'node:fs/promises'
import { extname, basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const DIRS = ['exercices', 'mouvements']
const RASTER_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg'])
const WEBP_QUALITY = 82

async function compressDir(name) {
  const DIR = fileURLToPath(new URL(`../public/${name}/`, import.meta.url))
  let entries
  try {
    entries = await readdir(DIR)
  } catch {
    return // dossier absent (pas encore d'illustrations) : rien à faire
  }

  let converted = 0

  for (const entry of entries) {
    const ext = extname(entry).toLowerCase()
    if (!RASTER_EXTENSIONS.has(ext)) continue

    const webpName = `${basename(entry, ext)}.webp`

    const sourcePath = join(DIR, entry)
    const destPath = join(DIR, webpName)

    await sharp(sourcePath).webp({ quality: WEBP_QUALITY }).toFile(destPath)
    await unlink(sourcePath)
    converted++
    console.log(`[${name}] ${entry} -> ${webpName}`)
  }

  if (converted > 0) console.log(`[${name}] ${converted} image(s) compressée(s) en WebP.`)
}

async function main() {
  for (const name of DIRS) await compressDir(name)
}

await main()
