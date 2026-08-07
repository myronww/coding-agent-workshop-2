const { v4: uuidv4 } = require('uuid');
const { getDatabase } = require('./connection');

function createIssue(title, description) {
  const db = getDatabase();
  const id = uuidv4();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO issues (id, title, description, status, created_at, updated_at)
    VALUES (?, ?, ?, 'open', ?, ?)
  `);

  stmt.run(id, title, description, now, now);

  return findIssueById(id);
}

function findIssueById(id) {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM issues WHERE id = ?').get(id);
  if (!row) return null;
  return mapRow(row);
}

function listIssues(status) {
  const db = getDatabase();
  if (status) {
    return db.prepare('SELECT * FROM issues WHERE status = ? ORDER BY created_at DESC')
      .all(status)
      .map(mapRow);
  }
  return db.prepare('SELECT * FROM issues ORDER BY created_at DESC')
    .all()
    .map(mapRow);
}

function updateIssueStatus(id, newStatus) {
  const db = getDatabase();
  const now = new Date().toISOString();

  db.prepare('UPDATE issues SET status = ?, updated_at = ? WHERE id = ?')
    .run(newStatus, now, id);

  return findIssueById(id);
}

function getStatusCounts() {
  const db = getDatabase();
  const rows = db.prepare(`
    SELECT status, COUNT(*) as count FROM issues GROUP BY status
  `).all();

  const counts = { open: 0, in_progress: 0, done: 0 };
  for (const row of rows) {
    counts[row.status] = row.count;
  }
  return counts;
}

function mapRow(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

module.exports = { createIssue, findIssueById, listIssues, updateIssueStatus, getStatusCounts };
