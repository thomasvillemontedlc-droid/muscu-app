import { Component } from 'react'
import { Link } from 'react-router-dom'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import { isFeatureOn, TEST_FEATURES } from '../domain/testFeatures.js'

// Une erreur dans une fonction en test ne doit jamais empêcher de faire sa
// séance : le bloc disparaît, le reste de l'écran continue.
class ErrorGuard extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.error('Fonction en test désactivée après une erreur', error)
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

// Affiche `children` seulement si la fonction est allumée (éteignable dans Réglages
// domain/testFeatures.js). `page` : une route entière, qui explique alors
// comment l'allumer au lieu de rester vide.
export function TestFeature({ id, page = false, children }) {
  const { data } = useAppDataContext()
  const on = isFeatureOn(data, id)
  const message = (text) =>
    page ? (
      <div className="page">
        <Link to="/" className="back-link">
          ← Séances
        </Link>
        <p className="empty-state">{text}</p>
        <Link to="/settings" className="text-link">Ouvrir les réglages</Link>
      </div>
    ) : null
  if (!on) return message(`${TEST_FEATURES.find((f) => f.id === id).name} est éteint. Tu peux le rallumer dans Réglages.`)
  return <ErrorGuard fallback={message('Cette partie a rencontré un problème. Tes séances ne sont pas touchées.')}>{children}</ErrorGuard>
}
