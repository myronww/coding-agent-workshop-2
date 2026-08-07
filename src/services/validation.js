const VALID_STATUSES = ['open', 'in_progress', 'done'];

const ALLOWED_TRANSITIONS = {
  open: ['in_progress'],
  in_progress: ['done'],
  done: []
};

function validateCreateIssue(body) {
  const errors = [];

  if (!body || typeof body.title !== 'string' || body.title.trim() === '') {
    errors.push('Title is required and must be a non-empty string');
  }

  if (body && typeof body.description !== 'string' && body.description !== undefined) {
    errors.push('Description must be a string');
  }

  if (body && body.description === undefined) {
    errors.push('Description is required');
  }

  return errors;
}

function validateStatusFilter(status) {
  if (status && !VALID_STATUSES.includes(status)) {
    return `Invalid status filter: '${status}'. Must be one of: ${VALID_STATUSES.join(', ')}`;
  }
  return null;
}

function validateStatusTransition(currentStatus, newStatus) {
  if (!VALID_STATUSES.includes(newStatus)) {
    return { code: 422, message: `Invalid status value: '${newStatus}'. Must be one of: ${VALID_STATUSES.join(', ')}` };
  }

  if (!ALLOWED_TRANSITIONS[currentStatus].includes(newStatus)) {
    return { code: 409, message: `Cannot transition from '${currentStatus}' to '${newStatus}'. Allowed transitions: ${ALLOWED_TRANSITIONS[currentStatus].join(', ') || 'none'}` };
  }

  return null;
}

function validateCreateComment(body) {
  if (!body || typeof body.body !== 'string' || body.body.trim() === '') {
    return 'Comment body is required and must be a non-empty string';
  }
  return null;
}

module.exports = {
  VALID_STATUSES,
  ALLOWED_TRANSITIONS,
  validateCreateIssue,
  validateStatusFilter,
  validateStatusTransition,
  validateCreateComment
};
