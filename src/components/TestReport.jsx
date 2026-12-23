import { useState } from 'react'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import { buildTestReport } from '../domain/testReport.js'
import { BigButton } from './BigButton.jsx'

// Rien ne part tout seul : la personne lit le texte, puis choisit elle-même à
// qui l'envoyer (partage du téléphone, ou copie).
export function TestReport() {
  const { data } = useAppDataContext()
  const [comment, setComment] = useState('')
  const [notice, setNotice] = useState(null)
  const report = buildTestReport(data, comment)

  async function handleSend() {
    setNotice(null)
    if (navigator.share) {
      try {
        await navigator.share({ text: report })
        return
      } catch (error) {
        // Partage refermé par la personne : rien à signaler.
        if (error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(report)
      setNotice('Bilan copié. Colle-le dans un message.')
    } catch {
      setNotice("L'envoi n'a pas marché. Sélectionne le texte ci-dessus et copie-le.")
    }
  }

  return (
    <section className="settings-section">
      <h2>Bilan de test</h2>
      <p>
        Tu testes l'app pour quelqu'un ? Envoie-lui ce résumé. Il ne contient ni ton poids, ni tes repas, ni ton
        sommeil, ni tes notes. Rien ne part sans toi.
      </p>
      <label className="test-report__comment">
        <span>Ce qui t'énerve, ce qui manque (facultatif)</span>
        <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
      </label>
      <pre className="test-report__text">{report}</pre>
      <BigButton variant="secondary" onClick={handleSend}>
        Envoyer mon bilan de test
      </BigButton>
      {notice && (
        <p className="settings-section__hint" role="status">
          {notice}
        </p>
      )}
    </section>
  )
}
