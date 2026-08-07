const { v4: uuidv4 } = require('uuid');
const { getDatabase } = require('./connection');

function createComment(issueId, body) {
  const db = getDatabase();
  const id = uuidv4();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO comments (id, issue_id, body, created_at)
    VALUES (?, ?, ?, ?)
  `).run(id, issueId, body, now);

  return findCommentById(id);
}

function findCommentById(id) {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM comments WHERE id = ?').get(id);
  if (!row) return null;
  return mapRow(row);
}

function listCommentsByIssue(issueId) {
  const db = getDatabase();
  return db.prepare('SELECT * FROM comments WHERE issue_id = ? ORDER BY created_at ASC')
    .all(issueId)
    .map(mapRow);
}

function mapRow(row) {
  return {
    id: row.id,
    issueId: row.issue_id,
    body: row.body,
    createdAt: row.created_at
  };
}

module.exports = { createComment, listCommentsByIssue };
