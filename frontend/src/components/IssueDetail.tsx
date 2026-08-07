import type { Issue } from '../types'
import { StatusBadge } from './StatusBadge'
import { StatusTransition } from './StatusTransition'
import { CommentThread } from './CommentThread'

interface IssueDetailProps {
  issue: Issue
  onBack: () => void
  onIssueUpdated: (issue: Issue) => void
}

export function IssueDetail({ issue, onBack, onIssueUpdated }: IssueDetailProps) {
  return (
    <article className="issue-detail" aria-label={`Issue: ${issue.title}`}>
      <div className="issue-detail__header">
        <button
          type="button"
          className="btn btn--ghost btn--back"
          onClick={onBack}
        >
          ← Back to list
        </button>
      </div>

      <div className="issue-detail__body">
        <div className="issue-detail__meta">
          <StatusBadge status={issue.status} />
          <span className="issue-detail__id">#{issue.id.slice(0, 8)}</span>
        </div>
        <h2 className="issue-detail__title">{issue.title}</h2>
        {issue.description ? (
          <p className="issue-detail__description">{issue.description}</p>
        ) : (
          <p className="issue-detail__description issue-detail__description--empty">
            No description provided.
          </p>
        )}
        <div className="issue-detail__timestamps">
          <span>
            Created{' '}
            <time dateTime={issue.createdAt}>
              {new Date(issue.createdAt).toLocaleString()}
            </time>
          </span>
          {issue.updatedAt !== issue.createdAt && (
            <span>
              {' '}· Updated{' '}
              <time dateTime={issue.updatedAt}>
                {new Date(issue.updatedAt).toLocaleString()}
              </time>
            </span>
          )}
        </div>
      </div>

      <div className="issue-detail__transition">
        <StatusTransition issue={issue} onTransitioned={onIssueUpdated} />
      </div>

      <div className="issue-detail__comments">
        <CommentThread issueId={issue.id} />
      </div>
    </article>
  )
}
