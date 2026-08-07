import { useState } from 'react'
import { createIssue } from '../services/api'
import { ApiError } from '../services/api'
import type { Issue } from '../types'

interface IssueCreateFormProps {
  onCreated: (issue: Issue) => void
}

export function IssueCreateForm({ onCreated }: IssueCreateFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const issue = await createIssue(title, description)
      onCreated(issue)
      setTitle('')
      setDescription('')
      setOpen(false)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Unexpected error — please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (!open) {
    return (
      <div className="create-form-trigger">
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => setOpen(true)}
        >
          + New Issue
        </button>
      </div>
    )
  }

  return (
    <section className="create-form-panel" aria-label="Create new issue">
      <h2 className="create-form-panel__title">New Issue</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="issue-title" className="form-label">
            Title <span aria-hidden="true">*</span>
          </label>
          <input
            id="issue-title"
            type="text"
            className="form-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Short description of the issue"
            disabled={submitting}
          />
        </div>
        <div className="form-field">
          <label htmlFor="issue-desc" className="form-label">
            Description
          </label>
          <textarea
            id="issue-desc"
            className="form-textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="Optional details, steps to reproduce, etc."
            disabled={submitting}
          />
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="form-actions">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={submitting}
          >
            {submitting ? 'Creating…' : 'Create Issue'}
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              setOpen(false)
              setError(null)
            }}
            disabled={submitting}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  )
}
