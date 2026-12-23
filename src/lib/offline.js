/* global __OFFLINE_IMAGES__ */
// Images hors ligne. Le service worker (vite.config.js) garde l'app elle-même
// dès la première visite ; les illustrations, lourdes, sont téléchargées
// ensuite une par une, pour qu'une coupure n'empêche jamais l'app de marcher.
// Le même cache est relu par la règle runtimeCaching de vite.config.js.
const CACHE = 'images'
const START_DELAY_MS = 4000
const PARALLEL = 3

const getUrls = () => __OFFLINE_IMAGES__.map((path) => new URL(path, document.baseURI).href)

export async function getOfflineStatus() {
  if (!('serviceWorker' in navigator) || !('caches' in window)) return null
  const registration = await navigator.serviceWorker.getRegistration()
  const urls = getUrls()
  const saved = new Set((await (await caches.open(CACHE)).keys()).map((request) => request.url))
  return { app: Boolean(registration?.active), images: urls.filter((url) => saved.has(url)).length, total: urls.length }
}

async function saveMissingImages() {
  const cache = await caches.open(CACHE)
  const saved = new Set((await cache.keys()).map((request) => request.url))
  const queue = getUrls().filter((url) => !saved.has(url))
  async function work() {
    while (queue.length > 0 && navigator.onLine) {
      const url = queue.shift()
      // Une image ratée sera reprise à la prochaine ouverture.
      await cache.add(url).catch(() => {})
    }
  }
  await Promise.all(Array.from({ length: PARALLEL }, work))
}

export function prepareOffline() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || !('caches' in window)) return
  // Demande au téléphone de ne pas effacer les données de l'app (séances
  // comprises) quand il manque de place.
  navigator.storage?.persist?.().catch(() => {})
  let running = null
  const start = () => {
    running ??= saveMissingImages()
      .catch(() => {})
      .finally(() => {
        running = null
      })
  }
  setTimeout(start, START_DELAY_MS)
  window.addEventListener('online', start)
}
