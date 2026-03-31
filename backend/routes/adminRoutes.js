import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { admin } from '../middleware/adminMiddleware.js';
import {
  createJob,
  updateJob,
  deleteJob,
  updatePreparation,
  getJobsWithStats,
  triggerDeadlineEmails,  
  getAllApplications,
  updateApplicationStatus,
  getAllStudents,
  getStudentDetail,
  toggleStudentStatus,
  getAnalytics,
} from '../controllers/adminController.js';

const router = express.Router();

// All routes require authentication + admin role
router.use(protect, admin);

// Job management
router.route('/jobs').get(getJobsWithStats).post(createJob);
router.post('/jobs/trigger-deadline-emails', triggerDeadlineEmails); 
router.route('/jobs/:id').put(updateJob).delete(deleteJob);
router.put('/jobs/:id/preparation', updatePreparation);

// Application management
router.get('/applications', getAllApplications);
router.put('/applications/:id/status', updateApplicationStatus);

// Student management
router.get('/students', getAllStudents);
router.get('/students/:id', getStudentDetail);
router.put('/students/:id/toggle', toggleStudentStatus);

// Analytics
router.get('/analytics', getAnalytics);

export default router;
