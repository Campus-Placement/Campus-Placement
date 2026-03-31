import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  createAchievement,
  getAchievementFeed,
  toggleLike,
  addComment,
} from '../controllers/achievementController.js';

const router = express.Router();

router.post('/create', protect, createAchievement);
router.get('/feed', protect, getAchievementFeed);
router.post('/like', protect, toggleLike);
router.post('/comment', protect, addComment);

export default router;
