import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { queryGameReviews, ReviewQueryError, type ReviewQueryInput } from './api/_lib/reviewQuery.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/reviews/ask', async (req: Request, res: Response) => {
    try {
      const body = req.body as Partial<ReviewQueryInput> | undefined;
      const question = typeof body?.question === 'string' ? body.question.trim() : '';
      const gameTitle = typeof body?.gameTitle === 'string' ? body.gameTitle.trim() : '';

      if (!question || question.length < 3) {
        res.status(400).json({ error: 'Enter a question at least 3 characters long.' });
        return;
      }

      if (question.length > 500) {
        res.status(400).json({ error: 'Keep questions under 500 characters.' });
        return;
      }

      if (gameTitle.length > 120) {
        res.status(400).json({ error: 'Keep the game title under 120 characters.' });
        return;
      }

      const result = await queryGameReviews({
        gameTitle: gameTitle || undefined,
        question,
        archiveNotes: body?.archiveNotes,
      });

      res.json(result);
    } catch (err: unknown) {
      if (err instanceof ReviewQueryError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      console.error('Review query failure:', err);
      res.status(500).json({ error: 'Unexpected server error while looking up reviews.' });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fieldnotes server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
