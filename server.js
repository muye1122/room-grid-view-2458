import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { apiRouter } from './mock-server/index.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 4173);
const app = express();

app.use(express.json());
app.use('/api', apiRouter);
app.use(express.static(path.join(root, 'dist')));

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Unknown API route' });
  }
  res.sendFile(path.join(root, 'dist', 'index.html'));
});

app.listen(port, '127.0.0.1', () => {
  console.log(`Room grid service listening on http://127.0.0.1:${port}`);
});
