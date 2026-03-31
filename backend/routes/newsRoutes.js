import express from 'express';
const router = express.Router();
import { getNews, seedNews } from '../controllers/newsController.js';

// @desc    Fetch all news items
// @route   GET /api/news
// @access  Public
router.route('/').get(getNews);

// @desc    Seed the database with sample news (for development purposes)
// @route   POST /api/news/seed
// @access  Public
router.route('/seed').post(seedNews);

export default router;

