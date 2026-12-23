// Envoie un texte : partage du téléphone, sinon copie. Rien ne part sans un
// geste de la personne. Renvoie 'shared', 'cancelled', 'copied' ou 'failed'.
export async function shareText(text) {
  if (navigator.share) {
    try {
      await navigator.share({ text })
      return 'shared'
    } catch (error) {
      if (error.name === 'AbortError') return 'cancelled'
    }
  }
  return copyText(text)
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}

// iPhone, hors app installée : le navigateur et l'app de l'écran d'accueil ont
// chacun leurs données. Ce qu'on fait dans l'un n'apparaît pas dans l'autre.
export function isIosBrowser() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
  return ios && !navigator.standalone && !window.matchMedia('(display-mode: standalone)').matches
}
