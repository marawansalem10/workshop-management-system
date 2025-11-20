import { useEffect, useMemo, useState } from 'react'
import Navigation from './components/Navigation.jsx'
import EntryForm from './components/EntryForm.jsx'
import Reports from './pages/Reports.jsx'
import './App.css'

function App() {
  const [status, setStatus] = useState('Checking server...')
  const [stages, setStages] = useState([])
  const [selectedStageId, setSelectedStageId] = useState('')
  const [stageError, setStageError] = useState('')
  const [loadingStages, setLoadingStages] = useState(true)

  useEffect(() => {
    async function checkHealth() {
      try {
        const res = await fetch('/api/health')
        if (!res.ok) {
          throw new Error('Server response not ok')
        }
        const data = await res.json()
        if (data.ok) {
          setStatus('Server OK')
        } else {
          setStatus('Server responded but not OK')
        }
      } catch (error) {
        console.error('Failed to reach server', error)
        setStatus('Server unavailable')
      }
    }

    checkHealth()
  }, [])

  useEffect(() => {
    async function loadStages() {
      try {
        setLoadingStages(true)
        const response = await fetch('/api/stages')
        if (!response.ok) {
          throw new Error('Failed to load stages')
        }
        const data = await response.json()
        setStages(data)
        if (!selectedStageId && data.length) {
          setSelectedStageId(data[0]._id)
        }
        setStageError('')
      } catch (error) {
        setStageError(error.message || 'Unable to load stages')
      } finally {
        setLoadingStages(false)
      }
    }

    loadStages()
  }, [])

  return (
    <div className="app">
      <Navigation />
      
      <div className="app-content">
        <header className="app-header">
          <div>
            <h1>Production Dashboard</h1>
            <p className="health-pill">{status}</p>
          </div>
        </header>

        <section className="stage-panel">
          <div className="stage-panel__header">
            <div>
              <h2>Stage Selection</h2>
              <p>Select a stage to log new entries</p>
            </div>
            <span className="stage-count">{stages.length} stages</span>
          </div>

          {stageError && <p className="error-text">{stageError}</p>}

          <label className="stage-select-label">
            Stage
            <select
              data-testid="stage-select"
              value={selectedStageId}
              disabled={loadingStages || stages.length === 0}
              onChange={(event) => setSelectedStageId(event.target.value)}
            >
              <option value="">Select a stage</option>
              {stages.map((stage) => (
                <option key={stage._id} value={stage._id}>
                  {stage.name} (order {stage.order})
                </option>
              ))}
            </select>
          </label>
        </section>

        <section className="form-panel" id="entry-form">
          {selectedStageId ? (
            <EntryForm key={selectedStageId} stageId={selectedStageId} />
          ) : (
            <div className="app-card">
              <p>Select a stage to load the entry form.</p>
            </div>
          )}
        </section>

        <section id="reports">
          <Reports />
        </section>
      </div>
    </div>
  )
}

export default App
