const issueRepo = require('../db/issues');
const commentRepo = require('../db/comments');
const { validateCreateIssue, validateStatusFilter, validateStatusTransition, validateCreateComment } = require('./validation');

function createIssue(body) {
  const errors = validateCreateIssue(body);
  if (errors.length > 0) {
    return { error: errors[0], status: 422 };
  }

  const issue = issueRepo.createIssue(body.title.trim(), body.description ?? '');
  return { data: issue, status: 201 };
}

function listIssues(statusFilter) {
  const filterError = validateStatusFilter(statusFilter);
  if (filterError) {
    return { error: filterError, status: 422 };
  }

  const issues = issueRepo.listIssues(statusFilter || null);
  return { data: issues, status: 200 };
}

function transitionStatus(issueId, body) {
  if (!body || typeof body.status !== 'string') {
    return { error: 'Status is required and must be a string', status: 422 };
  }

  const issue = issueRepo.findIssueById(issueId);
  if (!issue) {
    return { error: `Issue '${issueId}' not found`, status: 404 };
  }

  const transitionError = validateStatusTransition(issue.status, body.status);
  if (transitionError) {
    return { error: transitionError.message, status: transitionError.code };
  }

  const updated = issueRepo.updateIssueStatus(issueId, body.status);
  return { data: updated, status: 200 };
}

function getSummary() {
  const counts = issueRepo.getStatusCounts();
  return { data: counts, status: 200 };
}

function addComment(issueId, body) {
  const validationError = validateCreateComment(body);
  if (validationError) {
    return { error: validationError, status: 422 };
  }

  const issue = issueRepo.findIssueById(issueId);
  if (!issue) {
    return { error: `Issue '${issueId}' not found`, status: 404 };
  }

  const comment = commentRepo.createComment(issueId, body.body.trim());
  return { data: comment, status: 201 };
}

function listComments(issueId) {
  const issue = issueRepo.findIssueById(issueId);
  if (!issue) {
    return { error: `Issue '${issueId}' not found`, status: 404 };
  }

  const comments = commentRepo.listCommentsByIssue(issueId);
  return { data: comments, status: 200 };
}

module.exports = { createIssue, listIssues, transitionStatus, getSummary, addComment, listComments };
