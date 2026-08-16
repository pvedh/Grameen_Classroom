import {Router} from 'express';
import {authenticate} from '../middleware/auth.js';
import {generate,mine,downloadCard} from '../controllers/reportController.js';
const r=Router();
r.use(authenticate);
r.post('/generate',generate);
r.get('/me',mine);
r.get('/card.pdf',downloadCard);
export default r;
