import { useEffect, useMemo, useState, useCallback } from 'react'
import './Reports.css'

const API_BASE_URL = import.meta.env.DEV ? 'http://localhost:5000' : ''

const formatNumber = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '0.00'
  }
  return Number(value).toFixed(2)
}

const convertDateInputToISO = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString()
}

const buildQueryString = ({ from, to, technicianId, stageId }) => {
  const params = new URLSearchParams()
  if (from) params.append('from', convertDateInputToISO(from))
  if (to) params.append('to', convertDateInputToISO(to))
  if (technicianId) params.append('technicianId', technicianId)
  if (stageId) params.append('stageId', stageId)
  const query = params.toString()
  return query ? `?${query}` : ''
}

const exportToCsv = (filename, rows) => {
  if (!rows.length) {
    alert('Nothing to export yet.')
    return
  }

  const headers = Object.keys(rows[0])
  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((header) => {
          const cell = row[header] ?? ''
          if (typeof cell === 'string' && cell.includes(',')) {
            return `"${cell.replace(/"/g, '""')}"`
          }
          return cell
        })
        .join(',')
    ),
  ]

  const blob = new Blob([csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export default function Reports() {
  const [filters, setFilters] = useState({
    from: '',
    to: '',
    technicianId: '',
    stageId: '',
  })
  const [technicians, setTechnicians] = useState([])
  const [stages, setStages] = useState([])
  const [techReport, setTechReport] = useState([])
  const [stageReport, setStageReport] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true
    async function loadOptions() {
      try {
        const [techResponse, stageResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/api/technicians`),
          fetch(`${API_BASE_URL}/api/stages`),
        ])
        if (!techResponse.ok || !stageResponse.ok) {
          throw new Error('Failed to load dropdown data')
        }
        const [techData, stageData] = await Promise.all([
          techResponse.json(),
          stageResponse.json(),
        ])
        if (isMounted) {
          setTechnicians(techData)
          setStages(stageData)
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load dropdown data')
        }
      }
    }
    loadOptions()
    return () => {
      isMounted = false
    }
  }, [])

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }))
  }

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const query = buildQueryString(filters)

      const [techResponse, stageResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/reports/technician-production${query}`),
        fetch(`${API_BASE_URL}/api/reports/stage-production${query}`),
      ])

      if (!techResponse.ok || !stageResponse.ok) {
        throw new Error('One of the report requests failed')
      }

      const [techData, stageData] = await Promise.all([
        techResponse.json(),
        stageResponse.json(),
      ])

      setTechReport(Array.isArray(techData) ? techData : [])
      setStageReport(Array.isArray(stageData) ? stageData : [])
    } catch (err) {
      setError(err.message || 'Failed to load reports')
      setTechReport([])
      setStageReport([])
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchReports()
  }, [fetchReports])

  const technicianOptions = useMemo(
    () =>
      technicians.map((tech) => ({
        id: tech._id,
        label: tech.name,
      })),
    [technicians]
  )

  const stageOptions = useMemo(
    () =>
      stages.map((stage) => ({
        id: stage._id,
        label: `${stage.name} (order ${stage.order})`,
      })),
    [stages]
  )

  const handleDownloadCsv = (type) => {
    if (type === 'technician') {
      exportToCsv('technician_report.csv', techReport)
    } else if (type === 'stage') {
      exportToCsv('stage_report.csv', stageReport)
    } else if (type === 'waste') {
      const wasteRows = techReport.map((item) => ({
        technicianId: item.technicianId,
        technicianName: item.technicianName,
        totalWaste: item.totalWaste,
        countEntries: item.countEntries,
      }))
      exportToCsv('technician_waste.csv', wasteRows)
    }
  }

  return (
    <section className="reports-section">
      <div className="reports-header">
        <div>
          <h2>Production Reports</h2>
          <p>Analyze production and waste with live Mongo data.</p>
        </div>
        <button
          type="button"
          className="secondary"
          onClick={() => fetchReports()}
          disabled={loading}
          data-testid="refresh-reports"
        >
          {loading ? 'Loading…' : 'Run Reports'}
        </button>
      </div>

      <div className="reports-filters">
        <label>
          From
          <input
            type="date"
            data-testid="from-input"
            value={filters.from}
            onChange={(event) =>
              handleFilterChange('from', event.target.value)
            }
          />
        </label>
        <label>
          To
          <input
            type="date"
            data-testid="to-input"
            value={filters.to}
            onChange={(event) => handleFilterChange('to', event.target.value)}
          />
        </label>
        <label>
          Technician
          <select
            data-testid="technician-filter"
            value={filters.technicianId}
            onChange={(event) =>
              handleFilterChange('technicianId', event.target.value)
            }
          >
            <option value="">All</option>
            {technicianOptions.map((tech) => (
              <option key={tech.id} value={tech.id}>
                {tech.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Stage
          <select
            data-testid="stage-filter"
            value={filters.stageId}
            onChange={(event) =>
              handleFilterChange('stageId', event.target.value)
            }
          >
            <option value="">All</option>
            {stageOptions.map((stage) => (
              <option key={stage.id} value={stage.id}>
                {stage.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <div className="reports-status error" role="status">
          {error}
        </div>
      )}

      <div className="reports-grid">
        <div className="report-card">
          <div className="report-card__header">
            <h3>Technician Production Report</h3>
            <button
              type="button"
              className="link"
              onClick={() => handleDownloadCsv('technician')}
              data-testid="download-tech-csv"
            >
              Download CSV
            </button>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Technician</th>
                  <th>Total Produced</th>
                  <th>Total Waste</th>
                  <th>Entries</th>
                </tr>
              </thead>
              <tbody>
                {techReport.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="empty-cell">
                      No data yet
                    </td>
                  </tr>
                ) : (
                  techReport.map((row) => (
                    <tr key={`${row.technicianId}-${row.countEntries}`}>
                      <td>{row.technicianName || 'Unknown'}</td>
                      <td>{formatNumber(row.totalProduced)}</td>
                      <td>{formatNumber(row.totalWaste)}</td>
                      <td>{row.countEntries}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="report-card">
          <div className="report-card__header">
            <h3>Stage Production Report</h3>
            <button
              type="button"
              className="link"
              onClick={() => handleDownloadCsv('stage')}
              data-testid="download-stage-csv"
            >
              Download CSV
            </button>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Stage</th>
                  <th>Total Produced</th>
                  <th>Total Waste</th>
                </tr>
              </thead>
              <tbody>
                {stageReport.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="empty-cell">
                      No data yet
                    </td>
                  </tr>
                ) : (
                  stageReport.map((row) => (
                    <tr key={`${row.stageId}-${row.totalProduced}`}>
                      <td>{row.stageName || 'Unknown'}</td>
                      <td>{formatNumber(row.totalProduced)}</td>
                      <td>{formatNumber(row.totalWaste)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="report-card">
          <div className="report-card__header">
            <h3>Technician Waste Table</h3>
            <button
              type="button"
              className="link"
              onClick={() => handleDownloadCsv('waste')}
              data-testid="download-waste-csv"
            >
              Download CSV
            </button>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Technician</th>
                  <th>Total Waste</th>
                  <th>Entries</th>
                </tr>
              </thead>
              <tbody>
                {techReport.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="empty-cell">
                      No data yet
                    </td>
                  </tr>
                ) : (
                  techReport.map((row) => (
                    <tr key={`${row.technicianId}-waste`}>
                      <td>{row.technicianName || 'Unknown'}</td>
                      <td>{formatNumber(row.totalWaste)}</td>
                      <td>{row.countEntries}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}

