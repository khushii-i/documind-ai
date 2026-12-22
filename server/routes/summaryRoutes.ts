import { Router } from 'express';
import {
  handleClearHistory,
  handleConfig,
  handleDeleteHistoryItem,
  handleHealth,
  handleListHistory,
  handleSaveHistory,
  handleSummarize,
} from '../controllers/summaryController.ts';
import { uploadDocument } from '../middleware/upload.ts';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    service: 'DocuMind AI Backend API',
    status: 'ok',
    endpoints: {
      health: 'GET /api/health',
      config: 'GET /api/config',
      summarize: 'POST /api/summarize',
      listHistory: 'GET /api/history',
      saveHistory: 'POST /api/history',
      deleteHistoryItem: 'DELETE /api/history/:id',
      clearHistory: 'DELETE /api/history',
    },
  });
});

router.get('/health', handleHealth);
router.get('/config', handleConfig);
router.post('/summarize', uploadDocument.single('file'), handleSummarize);
router.get('/history', handleListHistory);
router.post('/history', handleSaveHistory);
router.delete('/history/:id', handleDeleteHistoryItem);
router.delete('/history', handleClearHistory);

export default router;
