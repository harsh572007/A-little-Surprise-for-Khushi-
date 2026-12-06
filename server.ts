import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  handleCreateWish,
  handleGetWishes,
  handleHealth,
  handleSubmitFeedback,
} from './server/handlers';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', async (_req, res) => {
    const result = await handleHealth();
    res.status(result.status).json(result.body);
  });

  app.get('/api/wishes', async (_req, res) => {
    const result = await handleGetWishes();
    res.status(result.status).json(result.body);
  });

  app.post('/api/wishes', async (req, res) => {
    const result = await handleCreateWish(req.body);
    res.status(result.status).json(result.body);
  });

  app.post('/api/feedback', async (req, res) => {
    const result = await handleSubmitFeedback(req.body);
    res.status(result.status).json(result.body);
  });

  if (process.env.NODE_ENV !== 'production') {
    app.use(
      '/assets',
      express.static(path.resolve(__dirname, 'public', 'assets'), {
        maxAge: '1h',
        acceptRanges: true,
      }),
    );
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Khushi Birthday server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
