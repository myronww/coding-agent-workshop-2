import { useState } from 'react'
import { getApiBase } from './services/api'
import type { Issue } from './types'
import { StatusSummaryPanel } from './components/StatusSummaryPanel'
import { IssueCreateForm } from './components/IssueCreateForm'
import { IssueList } from './components/IssueList'
import { IssueDetail } from './components/IssueDetail'

type View = { kind: 'list' } | { kind: 'detail'; issue: Issue }

export function App() {
  const [view, setView] = useState<View>({ kind: 'list' })
  const [listRefreshKey, setListRefreshKey] = useState(0)
  const apiBase = getApiBase()

  function handleIssueCreated(_issue: Issue) {
    // Refresh the list and summary after a new issue is created
    setListRefreshKey((k) => k + 1)
  }

  function handleSelectIssue(issue: Issue) {
    setView({ kind: 'detail', issue })
  }

  function handleBack() {
    setView({ kind: 'list' })
    // Refresh on back so any status changes are reflected
    setListRefreshKey((k) => k + 1)
  }

  function handleIssueUpdated(updated: Issue) {
    // Keep the detail view showing the fresh issue
    setView({ kind: 'detail', issue: updated })
    setListRefreshKey((k) => k + 1)
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__inner">
          <h1 className="app-header__title">
            <button
              type="button"
              className="app-header__logo-btn"
              onClick={() => setView({ kind: 'list' })}
            >
              Issue Tracker
            </button>
          </h1>
          <span className="app-header__api-base" title="API base URL">
            API: {apiBase}
          </span>
        </div>
      </header>

      <main className="app-main">
        {view.kind === 'list' && (
          <div className="list-layout">
            <div className="list-layout__sidebar">
              <StatusSummaryPanel refreshKey={listRefreshKey} />
              <IssueCreateForm onCreated={handleIssueCreated} />
            </div>
            <div className="list-layout__content">
              <IssueList
                refreshKey={listRefreshKey}
                onSelectIssue={handleSelectIssue}
              />
            </div>
          </div>
        )}

        {view.kind === 'detail' && (
          <IssueDetail
            issue={view.issue}
            onBack={handleBack}
            onIssueUpdated={handleIssueUpdated}
          />
        )}
      </main>
    </div>
  )
}
