import { useEffect, useState } from 'react'
import { listComments, addComment } from '../services/api'
import { ApiError } from '../services/api'
import type { Comment } from '../types'

interface CommentThreadProps {
  issueId: string
}

export function CommentThread({ issueId }: CommentThreadProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [body, setBody] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setLoadError(null)
    listComments(issueId)
      .then(setComments)
      .catch((e: Error) => setLoadError(e.message))
      .finally(() => setLoading(false))
  }, [issueId])

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault()
    setSubmitError(null)
    setSubmitting(true)
    try {
      const comment = await addComment(issueId, body)
      setComments((prev) => [...prev, comment])
      setBody('')
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message)
      } else {
        setSubmitError('Unexpected error — please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="comment-thread" aria-label="Comments">
      <h3 className="comment-thread__title">Comments</h3>

      {loading && <p className="state-loading">Loading comments…</p>}
      {loadError && (
        <p className="state-error" role="alert">
          Failed to load comments: {loadError}
        </p>
      )}
      {!loading && !loadError && comments.length === 0 && (
        <p className="state-empty">No comments yet.</p>
      )}
      {!loading && !loadError && comments.length > 0 && (
        <ol className="comment-list">
          {comments.map((c) => (
            <li key={c.id} className="comment-item">
              <p className="comment-item__body">{c.body}</p>
              <time
                className="comment-item__time"
                dateTime={c.createdAt}
              >
                {new Date(c.createdAt).toLocaleString()}
              </time>
            </li>
          ))}
        </ol>
      )}

      <form
        className="comment-form"
        onSubmit={handleAddComment}
        noValidate
        aria-label="Add a comment"
      >
        <div className="form-field">
          <label htmlFor={`comment-body-${issueId}`} className="form-label">
            Add a comment
          </label>
          <textarea
            id={`comment-body-${issueId}`}
            className="form-textarea"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            placeholder="Write your comment here…"
            disabled={submitting}
          />
        </div>
        {submitError && (
          <p className="form-error" role="alert">
            {submitError}
          </p>
        )}
        <button
          type="submit"
          className="btn btn--primary"
          disabled={submitting}
        >
          {submitting ? 'Posting…' : 'Post Comment'}
        </button>
      </form>
    </section>
  )
}
