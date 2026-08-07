import { useEffect, useState } from 'react'
import { listIssues } from '../services/api'
import type { Issue, IssueStatus } from '../types'
import { ALL_STATUSES, STATUS_LABELS } from '../types'
import { StatusBadge } from './StatusBadge'

interface IssueListProps {
  /** Bump this to force a reload (e.g. after creating an issue) */
  refreshKey?: number
  onSelectIssue: (issue: Issue) => void
}

export function IssueList({ refreshKey = 0, onSelectIssue }: IssueListProps) {
  const [issues, setIssues] = useState<Issue[]>([])
  const [filter, setFilter] = useState<IssueStatus | ''>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    listIssues(filter || undefined)
      .then(setIssues)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [filter, refreshKey])

  return (
    <section className="issue-list-panel" aria-label="Issue list">
      <div className="issue-list-panel__header">
        <h2 className="issue-list-panel__title">Issues</h2>
        <div className="status-filter" role="group" aria-label="Filter by status">
          <button
            type="button"
            className={`filter-btn${filter === '' ? ' filter-btn--active' : ''}`}
            onClick={() => setFilter('')}
          >
            All
          </button>
          {ALL_STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              className={`filter-btn filter-btn--${s}${filter === s ? ' filter-btn--active' : ''}`}
              onClick={() => setFilter(s)}
            >
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="state-loading">Loading issues…</p>}
      {error && (
        <p className="state-error" role="alert">
          Failed to load issues: {error}
        </p>
      )}
      {!loading && !error && issues.length === 0 && (
        <p className="state-empty">
          No issues{filter ? ` with status "${STATUS_LABELS[filter]}"` : ''}.
        </p>
      )}
      {!loading && !error && issues.length > 0 && (
        <ul className="issue-list">
          {issues.map((issue) => (
            <li key={issue.id} className="issue-list__item">
              <button
                type="button"
                className="issue-card"
                onClick={() => onSelectIssue(issue)}
              >
                <span className="issue-card__title">{issue.title}</span>
                <StatusBadge status={issue.status} />
                <span className="issue-card__meta">
                  {new Date(issue.createdAt).toLocaleDateString()}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
