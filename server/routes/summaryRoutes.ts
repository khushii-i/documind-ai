import { Router } from 'express';
import {
  handleConfig,
  handleHealth,
  handleSummarize,
} from '../controllers/summaryController.ts';
import { uploadDocument } from '../middleware/upload.ts';

const router = Router();

router.get('/health', handleHealth);
router.get('/config', handleConfig);
router.post('/summarize', uploadDocument.single('file'), handleSummarize);

export default router;
