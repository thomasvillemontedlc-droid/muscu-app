import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDataContext } from '../hooks/AppDataContext.jsx'
import { useThemeContext } from '../hooks/ThemeContext.jsx'
import { filterSessionsByScope } from '../domain/sessions.js'
import { seedDefaultExercises } from '../domain/exercises.js'
import { parseImportedData } from '../storage/storage.js'
import { recordBackup } from '../domain/backup.js'
import { isFeatureOn, setFeature, TEST_FEATURES } from '../domain/testFeatures.js'
import { getActiveGym } from '../domain/gym.js'
import { downloadJson, getExportFilename } from '../lib/downloadJson.js'
import { resetTour } from '../storage/tour.js'
import { OfflineStatus } from '../components/OfflineStatus.jsx'
import { BigButton } from '../components/BigButton.jsx'
import { ConfirmDialog } from '../components/ConfirmDialog.jsx'
import { AlertDialog } from '../components/AlertDialog.jsx'
import { TestReport } from '../components/TestReport.jsx'
import { TourStep } from '../components/TourStep.jsx'

const SCOPE_LABELS = {
  last: 'La séance la plus récente',
  '7days': 'Les 7 derniers jours',
  month: 'Le mois en cours',
  all: 'Toutes les séances',
  custom: 'Sélection précise ci-dessous',
}

const THEME_LABELS = {
  system: 'Suivre le système',
  dark: 'Sombre',
  light: 'Clair',
}

export function SettingsPage() {
  const { data, setData } = useAppDataContext()
  const { theme, setTheme } = useThemeContext()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [scope, setScope] = useState('all')
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [pendingImport, setPendingImport] = useState(null)
  const [importError, setImportError] = useState(null)
  const [catalogResetMessage, setCatalogResetMessage] = useState(null)

  const sortedSessions = [...data.sessions].sort((a, b) => b.date.localeCompare(a.date))

  function getScopedSessions() {
    if (scope === 'custom') return data.sessions.filter((s) => selectedIds.has(s.id))
    return filterSessionsByScope(data.sessions, scope)
  }

  function toggleSession(sessionId) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(sessionId)) next.delete(sessionId)
      else next.add(sessionId)
      return next
    })
  }

  // Un export de toutes les séances compte comme sauvegarde (rappel
  // domain/backup.js), pas un export partiel.
  function exportScoped() {
    const scopedData = { ...data, sessions: getScopedSessions() }
    downloadJson(scopedData, getExportFilename())
    if (scope === 'all') setData((current) => recordBackup(current))
  }

  function handleExport() {
    exportScoped()
  }

  function handleSendTo(url) {
    exportScoped()
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  function handleImportClick() {
    fileInputRef.current?.click()
  }

  function handlePrint() {
    navigate('/print', { state: { sessionIds: getScopedSessions().map((s) => s.id) } })
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    try {
      const text = await file.text()
      setPendingImport(parseImportedData(text))
    } catch (err) {
      setImportError(err.message)
    }
  }

  function confirmImport() {
    setData(pendingImport)
    setPendingImport(null)
  }

  // Recomplète le catalogue depuis la base fournie (exercices-musculation.md,
  // voir domain/muscleGroups.js) à la demande : utile si le semis automatique
  // n'a pas encore tourné sur cet appareil (ex. ancien bundle en cache).
  // Purement additif comme seedDefaultExercises : aucun exercice existant ni
  // aucune séance n'est touché.
  function handleResetCatalog() {
    const exercises = seedDefaultExercises(data.exercises)
    const added = exercises.length - data.exercises.length
    setData({ ...data, exercises })
    setCatalogResetMessage(
      added > 0
        ? `${added} exercice${added > 1 ? 's' : ''} ajouté${added > 1 ? 's' : ''} au catalogue.`
        : 'Le catalogue était déjà complet, rien à ajouter.',
    )
  }

  // Oublie les étapes ignorées manuellement (voir storage/tour.js) et
  // repart de l'accueil : le parcours guidé reprend au premier point encore
  // pertinent (voir domain/tour.js), pas forcément la toute première étape
  // si certaines sont déjà accomplies dans les faits.
  function handleReplayTutorial() {
    resetTour()
    navigate('/')
  }

  return (
    <div className="page">
      <h1>Réglages</h1>

      <section className="settings-section">
        <h2>Apparence</h2>
        <label className="prep-field">
          <span>Thème</span>
          <select className="prep-field__select" value={theme} onChange={(e) => setTheme(e.target.value)}>
            {Object.entries(THEME_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="settings-section">
        <h2>Ma salle</h2>
        <p>
          {getActiveGym(data)
            ? `${getActiveGym(data).name} : ${getActiveGym(data).equipmentIds.length} équipements cochés.`
            : 'Indique le matériel de ta salle pour ne voir que les exercices faisables.'}
        </p>
        <BigButton variant="secondary" onClick={() => navigate('/gym')}>
          Configurer ma salle
        </BigButton>
      </section>

      <section className="settings-section">
        <h2>En test</h2>
        <p>Tout est allumé d'office. Éteins ce qui te gêne : l'app reste centrée sur tes séances, et tu ne perds rien.</p>
        {TEST_FEATURES.map((feature) => (
          <label key={feature.id} className="test-feature">
            <input
              type="checkbox"
              role="switch"
              checked={isFeatureOn(data, feature.id)}
              onChange={(e) => setData(setFeature(data, feature.id, e.target.checked))}
            />
            <span>
              <strong>{feature.name}</strong>
              <span>{feature.text}</span>
            </span>
          </label>
        ))}
      </section>

      <TestReport />

      <section className="settings-section">
        <h2>Sauvegarde</h2>
        <p>
          Toutes tes données restent uniquement sur ce téléphone (localStorage). Exporte
          régulièrement pour ne rien perdre, surtout avant de vider le cache du navigateur.
        </p>
        <p className="settings-section__hint">
          {data.settings?.lastBackupAt
            ? `Dernière sauvegarde complète : ${new Date(data.settings.lastBackupAt).toLocaleDateString('fr-FR')}`
            : 'Aucune sauvegarde complète pour l’instant.'}
        </p>

        <label className="prep-field">
          <span>Contenu à exporter / envoyer</span>
          <select className="prep-field__select" value={scope} onChange={(e) => setScope(e.target.value)}>
            {Object.entries(SCOPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        {scope === 'custom' && (
          <ul className="session-checklist">
            {sortedSessions.length === 0 && <li className="session-checklist__empty">Aucune séance enregistrée.</li>}
            {sortedSessions.map((session) => (
              <li key={session.id}>
                <label className="session-checklist__row">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(session.id)}
                    onChange={() => toggleSession(session.id)}
                  />
                  <span>
                    {session.templateName} — {new Date(session.date).toLocaleDateString('fr-FR')}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}

        <BigButton id="tip-settings-export" onClick={handleExport}>
          Exporter (JSON)
        </BigButton>
        <BigButton variant="secondary" onClick={handleImportClick}>
          Importer
        </BigButton>
        <BigButton variant="secondary" onClick={handlePrint}>
          Imprimer / Exporter en PDF
        </BigButton>
        <input
          type="file"
          accept="application/json"
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </section>

      <section className="settings-section">
        <h2>Catalogue d'exercices</h2>
        <p>
          Complète le catalogue avec tous les exercices de la base intégrée à l'app, sans toucher à tes
          exercices personnels ni à ton historique de séances. À utiliser si des exercices semblent manquants
          (filtre par muscle incomplet, par exemple) après une mise à jour de l'app.
        </p>
        <BigButton variant="secondary" onClick={handleResetCatalog}>
          Mettre à jour le catalogue d'exercices
        </BigButton>
      </section>

      <section className="settings-section">
        <h2>Envoyer à une IA</h2>
        <p>Utilise le même contenu sélectionné ci-dessus.</p>

        <BigButton variant="secondary" onClick={() => handleSendTo('https://claude.ai')}>
          Envoyer à Claude
        </BigButton>
        <BigButton variant="secondary" onClick={() => handleSendTo('https://chatgpt.com')}>
          Envoyer à ChatGPT
        </BigButton>
        <p className="settings-section__hint">
          Le fichier est téléchargé puis un nouvel onglet s'ouvre : glisse-le manuellement dans la
          conversation une fois là-bas, ce n'est pas automatique.
        </p>
      </section>

      <OfflineStatus />

      <section className="settings-section">
        <h2>Aide</h2>
        <BigButton variant="secondary" onClick={handleReplayTutorial}>
          Revoir le tutoriel
        </BigButton>
      </section>

      <TourStep
        id="settings-export"
        selector="#tip-settings-export"
        text="Exporte tes séances en JSON, ou en PDF juste en dessous."
      />

      <ConfirmDialog
        open={pendingImport != null}
        title="Importer ce fichier ?"
        message="Cela remplacera toutes les données actuelles."
        confirmLabel="Importer"
        danger
        onConfirm={confirmImport}
        onCancel={() => setPendingImport(null)}
      />
      <AlertDialog title="Import impossible" message={importError} open={importError != null} onClose={() => setImportError(null)} />
      <AlertDialog
        title="Catalogue d'exercices"
        message={catalogResetMessage}
        open={catalogResetMessage != null}
        onClose={() => setCatalogResetMessage(null)}
      />
    </div>
  )
}
