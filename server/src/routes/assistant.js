import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { ask } from '../controllers/assistantController.js';
const router=Router(); router.post('/ask',authenticate,ask); export default router;
