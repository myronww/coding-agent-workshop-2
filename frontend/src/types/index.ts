// Shared domain types matching the backend contract

export type IssueStatus = 'open' | 'in_progress' | 'done'

export interface Issue {
  id: string
  title: string
  description: string
  status: IssueStatus
  createdAt: string
  updatedAt: string
}

export interface Comment {
  id: string
  issueId: string
  body: string
  createdAt: string
}

export interface StatusSummary {
  open: number
  in_progress: number
  done: number
}

export interface ApiError {
  error: string
}

// Valid next statuses for a given status (per the legal transition rules)
export const NEXT_STATUSES: Record<IssueStatus, IssueStatus[]> = {
  open: ['in_progress'],
  in_progress: ['done'],
  done: [],
}

export const STATUS_LABELS: Record<IssueStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  done: 'Done',
}

export const ALL_STATUSES: IssueStatus[] = ['open', 'in_progress', 'done']
