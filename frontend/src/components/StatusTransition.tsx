import { useState } from 'react'
import { transitionStatus } from '../services/api'
import { ApiError } from '../services/api'
import type { Issue, IssueStatus } from '../types'
import { NEXT_STATUSES, STATUS_LABELS } from '../types'

interface StatusTransitionProps {
  issue: Issue
  onTransitioned: (updated: Issue) => void
}

export function StatusTransition({ issue, onTransitioned }: StatusTransitionProps) {
  const [transitioning, setTransitioning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const nextStatuses: IssueStatus[] = NEXT_STATUSES[issue.status]

  async function handleTransition(next: IssueStatus) {
    setError(null)
    setTransitioning(true)
    try {
      const updated = await transitionStatus(issue.id, next)
      onTransitioned(updated)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Unexpected error — please try again.')
      }
    } finally {
      setTransitioning(false)
    }
  }

  if (nextStatuses.length === 0) {
    return (
      <div className="status-transition">
        <p className="status-transition__terminal">
          This issue is in its final state.
        </p>
      </div>
    )
  }

  return (
    <div className="status-transition">
      <p className="status-transition__label">Move to:</p>
      <div className="status-transition__actions">
        {nextStatuses.map((next) => (
          <button
            key={next}
            type="button"
            className={`btn btn--status btn--status-${next}`}
            onClick={() => handleTransition(next)}
            disabled={transitioning}
          >
            {transitioning ? '…' : STATUS_LABELS[next]}
          </button>
        ))}
      </div>
      {error && (
        <p className="form-error" role="alert">
          Transition rejected: {error}
        </p>
      )}
    </div>
  )
}
