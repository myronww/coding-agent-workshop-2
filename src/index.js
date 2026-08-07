const path = require('path');
const express = require('express');
const issueRoutes = require('./routes/issues');
const errorHandler = require('./middleware/errorHandler');

const app = express();

const PORT = parseInt(process.env.PORT, 10) || 3000;
const HOST = process.env.HOST || '127.0.0.1';

app.use(express.json());

app.use('/api/v1/issues', issueRoutes);

const STATIC_DIR = process.env.STATIC_DIR || path.join(__dirname, '..', 'public');
app.use(express.static(STATIC_DIR));
app.get('/', (req, res) => {
  res.sendFile(path.join(STATIC_DIR, 'index.html'));
});

app.use(errorHandler);

const server = app.listen(PORT, HOST, () => {
  console.log(`Issue tracker backend listening on http://${HOST}:${PORT}`);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down...');
  server.close(() => process.exit(0));
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down...');
  server.close(() => process.exit(0));
});

module.exports = app;
