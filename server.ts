import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { errorHandler } from './server/middleware/errorHandler.ts';
import { ensureUploadsDir } from './server/middleware/upload.ts';
import summaryRoutes from './server/routes/summaryRoutes.ts';
import { ensureHistoryStore } from './server/services/historyStore.ts';

async function startServer(): Promise<void> {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd =
    process.env.NODE_ENV === 'production' || process.argv.includes('--prod');

  ensureUploadsDir();
  await ensureHistoryStore();

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || '*',
      methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  app.use('/api', summaryRoutes);
  app.use(errorHandler);

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`[DocuMind AI] Server running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('[DocuMind AI] Failed to start server:', err);
  process.exit(1);
});
