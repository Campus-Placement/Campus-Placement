import express from 'express';
import multer from 'multer';
import {
  generateResume, generateResumeV2, extractSkills, parseResumeFile, downloadResume,
  getTemplates, improveContent, generateFromTemplate, downloadTemplate,
} from '../controllers/resumeController.js';

const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only PDF, DOC, and DOCX files are allowed'));
  }
});

// Template system
router.get('/templates', getTemplates);
router.post('/improve-content', improveContent);
router.post('/generate-from-template', generateFromTemplate);
router.post('/download-template', downloadTemplate);

// Skill-based flow
router.post('/extract-skills', extractSkills);
router.post('/parse-file', upload.single('resume'), parseResumeFile);
router.post('/generate-resume', generateResumeV2);

// Legacy
router.post('/generate', upload.single('resume'), generateResume);
router.post('/download', downloadResume);

export default router;
