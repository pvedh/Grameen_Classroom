import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { me, status } from '../controllers/recommendationController.js';
const r = Router();
r.get('/status', status);
r.use(authenticate);
r.get('/me', me);
export default r;
