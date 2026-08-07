/**
 * API service module.
 *
 * Address resolution order (first match wins):
 *   1. ?endpoint=<url> query parameter
 *   2. window.__API_BASE__ global set by the hosting page
 *   3. The page's own origin (default – works when the backend serves this page)
 *
 * All paths are relative to /api/v1, so the same-origin default needs no
 * configuration and cross-origin overrides are trivial.
 */

import type { Issue, IssueStatus, Comment, StatusSummary } from '../types'

declare global {
  interface Window {
    __API_BASE__?: string
  }
}

function resolveBase(): string {
  // 1. Query parameter
  const params = new URLSearchParams(window.location.search)
  const qp = params.get('endpoint')
  if (qp) return qp.replace(/\/$/, '')

  // 2. Host-injected global
  if (window.__API_BASE__) return window.__API_BASE__.replace(/\/$/, '')

  // 3. Same origin (default)
  return window.location.origin
}

export function getApiBase(): string {
  return resolveBase()
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  const base = resolveBase()
  const url = `${base}${path}`

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    // Parse the backend's own error message and rethrow it
    let message = `HTTP ${res.status}`
    try {
      const errBody = (await res.json()) as { error?: string }
      if (errBody.error) message = errBody.error
    } catch {
      // ignore parse failures
    }
    const err = new ApiError(message, res.status)
    throw err
  }

  // 204 No Content
  if (res.status === 204) return undefined as T

  return res.json() as Promise<T>
}

export class ApiError extends Error {
  constructor(
    public readonly message: string,
    public readonly status: number
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// ── Issues ────────────────────────────────────────────────────────────────────

export async function createIssue(
  title: string,
  description: string
): Promise<Issue> {
  return request<Issue>('POST', '/api/v1/issues', { title, description })
}

export async function listIssues(status?: IssueStatus): Promise<Issue[]> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : ''
  return request<Issue[]>('GET', `/api/v1/issues${qs}`)
}

export async function transitionStatus(
  id: string,
  status: IssueStatus
): Promise<Issue> {
  return request<Issue>('PATCH', `/api/v1/issues/${id}/status`, { status })
}

// ── Comments ──────────────────────────────────────────────────────────────────

export async function addComment(
  issueId: string,
  body: string
): Promise<Comment> {
  return request<Comment>('POST', `/api/v1/issues/${issueId}/comments`, { body })
}

export async function listComments(issueId: string): Promise<Comment[]> {
  return request<Comment[]>('GET', `/api/v1/issues/${issueId}/comments`)
}

// ── Summary ───────────────────────────────────────────────────────────────────

export async function getSummary(): Promise<StatusSummary> {
  return request<StatusSummary>('GET', '/api/v1/issues/summary')
}
