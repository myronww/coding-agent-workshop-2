const { Router } = require('express');
const issueService = require('../services/issueService');

const router = Router();

router.post('/', (req, res) => {
  const result = issueService.createIssue(req.body);
  if (result.error) {
    return res.status(result.status).json({ error: result.error });
  }
  res.status(result.status).json(result.data);
});

router.get('/', (req, res) => {
  const result = issueService.listIssues(req.query.status);
  if (result.error) {
    return res.status(result.status).json({ error: result.error });
  }
  res.status(result.status).json(result.data);
});

router.get('/summary', (req, res) => {
  const result = issueService.getSummary();
  res.status(result.status).json(result.data);
});

router.patch('/:id/status', (req, res) => {
  const result = issueService.transitionStatus(req.params.id, req.body);
  if (result.error) {
    return res.status(result.status).json({ error: result.error });
  }
  res.status(result.status).json(result.data);
});

router.post('/:id/comments', (req, res) => {
  const result = issueService.addComment(req.params.id, req.body);
  if (result.error) {
    return res.status(result.status).json({ error: result.error });
  }
  res.status(result.status).json(result.data);
});

router.get('/:id/comments', (req, res) => {
  const result = issueService.listComments(req.params.id);
  if (result.error) {
    return res.status(result.status).json({ error: result.error });
  }
  res.status(result.status).json(result.data);
});

module.exports = router;
