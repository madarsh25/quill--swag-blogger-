import { Router } from 'express';
import { addComment, viewAllComments } from '../controller/comments.controller.js';
import { verifyToken } from '../middleware/auth.middleware.js';

const router = Router({ mergeParams: true });

router.post('/', verifyToken, addComment);
router.get('/', viewAllComments);

export default router;