import { Router } from 'express';
import {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
  likePost,
  unlikePost,
  getPostLikes,
} from '../controller/posts.controller.js';
import { verifyToken, optionalAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/', verifyToken, createPost);
router.get('/', getAllPosts);
router.get('/:id', getPostById);
router.put('/:id', verifyToken, updatePost);
router.delete('/:id', verifyToken, deletePost);

router.post('/:id/like', verifyToken, likePost);
router.delete('/:id/like', verifyToken, unlikePost);
router.get('/:id/likes', optionalAuth, getPostLikes);

export default router;
