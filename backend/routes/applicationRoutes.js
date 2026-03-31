import express from 'express';
const router = express.Router();
import {
  submitApplication,
  getApplicationStatusByToken,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/authMiddleware.js';

// @desc    Submit a new application for the currently logged-in user
// @route   POST /api/applications
// @access  Private (uses the 'protect' middleware)
router.route('/').post(protect, submitApplication);

// @desc    Get the status of a specific application by its unique token
// @route   GET /api/applications/token/:token
// @access  Public
router.route('/token/:token').get(getApplicationStatusByToken);

export default router;

