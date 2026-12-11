import express from 'express';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const app = express();
const port = Number(process.env.PORT ?? 3001);
const dataPath = fileURLToPath(new URL('../data/team-tickets.json', import.meta.url));

app.disable('x-powered-by');

app.get('/api/health', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ ok: true, service: 'hackutsav-ticket-sample-api' });
});

app.get('/api/team-tickets', async (_req, res) => {
  try {
    const raw = await readFile(dataPath, 'utf8');
    const data = JSON.parse(raw);

    if (!data.team || !Array.isArray(data.team.members) || !Array.isArray(data.passes)) {
      res.status(500).json({ error: 'The sample ticket dataset has an invalid structure.' });
      return;
    }

    res.set('Cache-Control', 'no-store');
    res.json(data);
  } catch (error) {
    console.error('Could not load the sample ticket dataset:', error);
    res.status(500).json({ error: 'The sample ticket dataset could not be loaded.' });
  }
});

app.listen(port, '127.0.0.1', () => {
  console.log(`HACKUTSAV sample ticket API listening on http://127.0.0.1:${port}`);
});
