import { useEffect, useMemo, useState } from 'react'
import './EntryForm.css'

const API_BASE_URL = import.meta.env.DEV ? 'http://localhost:5000' : ''

const createEmptyRow = () => ({
  batchNumber: '',
  weightBefore: '',
  weightAfter: '',
})

const getId = (value) => {
  if (!value) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'object') {
    return value._id || value.id || ''
  }
  return ''
}

const computeWasteValue = (row) => {
  const before = parseFloat(row.weightBefore)
  const after = parseFloat(row.weightAfter)

  if (Number.isNaN(before) || Number.isNaN(after)) {
    return ''
  }

  const difference = before - after
  return Number.isFinite(difference)
    ? (Math.round(difference * 100) / 100).toFixed(2)
    : ''
}

export default function EntryForm({ stageId }) {
  const [rows, setRows] = useState([createEmptyRow()])
  const [technicians, setTechnicians] = useState([])
  const [machines, setMachines] = useState([])
  const [selectedTechnician, setSelectedTechnician] = useState('')
  const [selectedMachine, setSelectedMachine] = useState('')
  const [status, setStatus] = useState({ type: '', message: '' })
  const [loadingOptions, setLoadingOptions] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let isMounted = true
    async function loadOptions() {
      try {
        setLoadingOptions(true)
        const [techRes, machineRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/technicians`),
          fetch(`${API_BASE_URL}/api/machines`),
        ])

        if (!techRes.ok || !machineRes.ok) {
          throw new Error('Failed to load technicians or machines')
        }

        const [techData, machineData] = await Promise.all([
          techRes.json(),
          machineRes.json(),
        ])

        if (isMounted) {
          setTechnicians(techData)
          setMachines(machineData)
        }
      } catch (error) {
        if (isMounted) {
          setStatus({
            type: 'error',
            message: error.message || 'Unable to load technicians/machines',
          })
        }
      } finally {
        if (isMounted) {
          setLoadingOptions(false)
        }
      }
    }

    loadOptions()
    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    setRows([createEmptyRow()])
    setSelectedMachine('')
    setSelectedTechnician('')
    setStatus({ type: '', message: '' })
  }, [stageId])

  const machinesForStage = useMemo(() => {
    if (!stageId) return []
    return machines.filter((machine) => {
      const machineStageId = getId(machine.stageId)
      return machineStageId === stageId
    })
  }, [machines, stageId])

  const machineIdsForStage = useMemo(() => {
    return new Set(machinesForStage.map((machine) => getId(machine._id)))
  }, [machinesForStage])

  const techniciansForStage = useMemo(() => {
    if (machineIdsForStage.size === 0) {
      return technicians
    }

    return technicians.filter((technician) => {
      if (!Array.isArray(technician.machineIds)) {
        return false
      }
      return technician.machineIds.some((machineRef) =>
        machineIdsForStage.has(getId(machineRef))
      )
    })
  }, [technicians, machineIdsForStage])

  useEffect(() => {
    if (!selectedMachine && machinesForStage.length > 0) {
      const defaultMachineId = getId(machinesForStage[0]._id)
      setSelectedMachine(defaultMachineId)
    }
  }, [machinesForStage, selectedMachine])

  useEffect(() => {
    if (!selectedTechnician && techniciansForStage.length > 0) {
      setSelectedTechnician(getId(techniciansForStage[0]._id))
    }
  }, [techniciansForStage, selectedTechnician])

  const handleRowChange = (index, field, value) => {
    setRows((prev) =>
      prev.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row
      )
    )
  }

  const handleAddRow = () => {
    setRows((prev) => [...prev, createEmptyRow()])
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!stageId) {
      setStatus({ type: 'error', message: 'Please select a stage first.' })
      return
    }

    if (!selectedTechnician || !selectedMachine) {
      setStatus({
        type: 'error',
        message: 'Please pick both a technician and a machine.',
      })
      return
    }

    const invalidRows = rows.filter(
      (row) =>
        !row.batchNumber.trim() ||
        row.weightBefore === '' ||
        row.weightAfter === ''
    )

    if (invalidRows.length) {
      setStatus({
        type: 'error',
        message: 'All batch rows must include batch number and weights.',
      })
      return
    }

    const payloads = rows.map((row) => ({
      stageId,
      technicianId: selectedTechnician,
      machineId: selectedMachine,
      batchNumber: row.batchNumber.trim(),
      weightBefore: Number(row.weightBefore),
      weightAfter: Number(row.weightAfter),
      date: new Date().toISOString(),
    }))

    const hasInvalidNumber = payloads.some(
      (payload) =>
        Number.isNaN(payload.weightBefore) || Number.isNaN(payload.weightAfter)
    )

    if (hasInvalidNumber) {
      setStatus({
        type: 'error',
        message: 'Weight values must be valid numbers.',
      })
      return
    }

    try {
      setSubmitting(true)
      setStatus({ type: '', message: '' })

      await Promise.all(
        payloads.map(async (payload) => {
          const response = await fetch(`${API_BASE_URL}/api/entries`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
          })

          if (!response.ok) {
            const errorBody = await response.json().catch(() => ({}))
            throw new Error(
              errorBody.message || 'Failed to submit one of the entries.'
            )
          }
        })
      )

      setStatus({
        type: 'success',
        message: `Entries submitted successfully (${payloads.length})`,
      })
      setRows([createEmptyRow()])
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message || 'Unable to submit entries.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="entry-form-card">
      <h2>Daily Entry Form</h2>
      <p className="form-caption">
        Stage ID <code>{stageId}</code>
      </p>

      {status.message && (
        <div
          className={`form-status ${
            status.type === 'error' ? 'error' : 'success'
          }`}
          role="status"
        >
          {status.message}
        </div>
      )}

      <form className="entry-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            Technician
            <select
              data-testid="technician-select"
              value={selectedTechnician}
              onChange={(event) => setSelectedTechnician(event.target.value)}
              disabled={
                loadingOptions || techniciansForStage.length === 0 || submitting
              }
            >
              <option value="">Select a technician</option>
              {techniciansForStage.map((tech) => (
                <option key={tech._id} value={tech._id}>
                  {tech.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Machine
            <select
              data-testid="machine-select"
              value={selectedMachine}
              onChange={(event) => setSelectedMachine(event.target.value)}
              disabled={
                loadingOptions || machinesForStage.length === 0 || submitting
              }
            >
              <option value="">Select a machine</option>
              {machinesForStage.map((machine) => (
                <option key={machine._id} value={machine._id}>
                  {machine.name} ({machine.code})
                </option>
              ))}
            </select>
          </label>
        </div>

        {machinesForStage.length === 0 && (
          <p className="helper-text">
            No machines exist for this stage yet. Create one to log entries.
          </p>
        )}

        <div className="batch-rows">
          {rows.map((row, index) => (
            <div
              key={`batch-row-${index}`}
              className="batch-row"
              data-testid={`batch-row-${index}`}
            >
              <div className="batch-field">
                <label htmlFor={`batchNumber-${index}`}>Batch Number</label>
                <input
                  id={`batchNumber-${index}`}
                  data-testid={`batch-input-${index}`}
                  type="text"
                  value={row.batchNumber}
                  onChange={(event) =>
                    handleRowChange(index, 'batchNumber', event.target.value)
                  }
                  placeholder="e.g. BATCH-001"
                />
              </div>

              <div className="batch-field">
                <label htmlFor={`weightBefore-${index}`}>Weight Before</label>
                <input
                  id={`weightBefore-${index}`}
                  data-testid={`before-input-${index}`}
                  type="number"
                  step="0.01"
                  value={row.weightBefore}
                  onChange={(event) =>
                    handleRowChange(index, 'weightBefore', event.target.value)
                  }
                  placeholder="0.00"
                />
              </div>

              <div className="batch-field">
                <label htmlFor={`weightAfter-${index}`}>Weight After</label>
                <input
                  id={`weightAfter-${index}`}
                  data-testid={`after-input-${index}`}
                  type="number"
                  step="0.01"
                  value={row.weightAfter}
                  onChange={(event) =>
                    handleRowChange(index, 'weightAfter', event.target.value)
                  }
                  placeholder="0.00"
                />
              </div>

              <div className="batch-field waste-field">
                <span>Waste</span>
                <strong data-testid={`waste-display-${index}`}>
                  {computeWasteValue(row) || '—'}
                </strong>
              </div>
            </div>
          ))}
        </div>

        <div className="form-actions">
          <button
            type="button"
            data-testid="add-row"
            onClick={handleAddRow}
            disabled={submitting}
          >
            Add Batch Row
          </button>
          <button
            type="submit"
            className="primary"
            data-testid="submit-entries"
            disabled={
              submitting ||
              loadingOptions ||
              machinesForStage.length === 0 ||
              techniciansForStage.length === 0
            }
          >
            {submitting ? 'Submitting…' : 'Submit Entries'}
          </button>
        </div>
      </form>
    </div>
  )
}

