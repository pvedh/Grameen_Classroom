import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { start, submit, history } from '../controllers/quizController.js';
const r=Router();
r.use(authenticate);
r.post('/start',start);
r.post('/submit',submit);
r.get('/history',history);
export default r;
