import { useEffect, useState } from 'react'
import { getSummary } from '../services/api'
import type { StatusSummary } from '../types'

interface StatusSummaryCardProps {
  /** Bump this to trigger a refresh from outside */
  refreshKey?: number
}

export function StatusSummaryPanel({ refreshKey = 0 }: StatusSummaryCardProps) {
  const [summary, setSummary] = useState<StatusSummary | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getSummary()
      .then(setSummary)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [refreshKey])

  return (
    <section className="summary-panel" aria-label="Issue status summary">
      <h2 className="summary-panel__title">Summary</h2>
      {loading && <p className="state-loading">Loading summary…</p>}
      {error && (
        <p className="state-error" role="alert">
          Failed to load summary: {error}
        </p>
      )}
      {!loading && !error && summary && (
        <ul className="summary-cards">
          <li className="summary-card summary-card--open">
            <span className="summary-card__count">{summary.open}</span>
            <span className="summary-card__label">Open</span>
          </li>
          <li className="summary-card summary-card--in_progress">
            <span className="summary-card__count">{summary.in_progress}</span>
            <span className="summary-card__label">In Progress</span>
          </li>
          <li className="summary-card summary-card--done">
            <span className="summary-card__count">{summary.done}</span>
            <span className="summary-card__label">Done</span>
          </li>
        </ul>
      )}
    </section>
  )
}
