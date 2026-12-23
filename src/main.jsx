import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Polices livrées avec l'app : rien à demander à un autre site, donc rien qui
// bloque l'ouverture sans réseau.
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/barlow-condensed/latin-800.css'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import './styles/global.css'
import App from './App.jsx'
import { prepareOffline } from './lib/offline.js'
import { installAudioUnlockListeners } from './lib/alarm.js'

// Tout toucher réactive l'audio s'il a été suspendu/interrompu (retour dans
// l'app sur iOS notamment), voir lib/alarm.js.
installAudioUnlockListeners()
prepareOffline()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
