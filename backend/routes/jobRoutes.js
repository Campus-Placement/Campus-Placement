import express from 'express';
const router = express.Router();
import { getJobs, seedJobs } from '../controllers/jobController.js';

// @desc    Fetch all available jobs
// @route   GET /api/jobs
// @access  Public
router.route('/').get(getJobs);

// @desc    Seed the database with sample jobs (for development purposes)
// @route   POST /api/jobs/seed
// @access  Public
router.route('/seed').post(seedJobs);

export default router;

