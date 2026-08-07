const path = require('path');

const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS issues (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS comments (
    id TEXT PRIMARY KEY,
    issue_id TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (issue_id) REFERENCES issues(id)
  );

  CREATE INDEX IF NOT EXISTS idx_issues_status ON issues(status);
  CREATE INDEX IF NOT EXISTS idx_comments_issue_id ON comments(issue_id);
`;

function getDbPath() {
  return process.env.DB_PATH || path.join(process.cwd(), 'data', 'issues.db');
}

function initializeSchema(db) {
  db.exec(SCHEMA_SQL);
}

module.exports = { getDbPath, initializeSchema };
