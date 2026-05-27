import { Router } from 'express';
import { createShortUrl, redirectUrl } from '../controllers/urlController';

const router = Router();

router.post('/api/shorten', createShortUrl);
router.get('/:shortId', redirectUrl);

export default router;